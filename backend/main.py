from fastapi import FastAPI, WebSocket, HTTPException, BackgroundTasks, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import List, Dict, Any
import asyncio
import logging

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)
import json
import time
from datetime import datetime
from fastapi.responses import StreamingResponse
import detection

from database import init_db, get_db
from detection import start_detection_loop, latest_detections, frame_lock
from inventory_engine import (
    get_dashboard_stats, get_inventory, get_alerts, 
    get_hourly_analytics, get_product_analytics, get_shelf_analytics,
    get_hourly_misplacements
)
from alerts import resolve_alert
from pydantic import BaseModel

class LoginAuth(BaseModel):
    username: str
    password: str

class SystemStateUpdate(BaseModel):
    state: str

class InventoryUpdate(BaseModel):
    threshold: int
    current_stock: int


# Create the FastAPI app
app = FastAPI(title="Shelf Monitor API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event
@app.on_event("startup")
def startup_event():
    logger.info("Initializing database...")
    init_db()
    logger.info("Starting detection loops...")
    start_detection_loop()

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if credentials.credentials != "dummy-jwt-token":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return credentials.credentials

# WebSocket Connection Manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except:
                pass

manager = ConnectionManager()

def get_latest_data():
    """Generates the full state object for WebSocket broadcast."""
    with frame_lock:
        dets = latest_detections.copy()
        try:
            vis_fullness = detection.latest_fullness
        except Exception:
            vis_fullness = 0
            
    summary = get_dashboard_stats()
    summary['visual_fullness_percent'] = vis_fullness
    summary['system_state'] = detection.system_state
        
    return {
        "type": "frame_update",
        "timestamp": datetime.now().isoformat(),
        "camera_id": "CAM_001",
        "fps": 30,
        "frame_count": 0,
        "detections": dets,
        "inventory": {
            "summary": summary,
            "products": get_inventory()
        },
        "new_alerts": get_alerts(limit=5)
    }

# WebSocket Endpoint
@app.websocket("/ws/monitor")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await asyncio.sleep(1) # Broadcast every 1 second
            data = json.dumps(get_latest_data())
            await manager.broadcast(data)
    except Exception as e:
        print(f"WS Exception: {e}")
    finally:
        manager.disconnect(websocket)

# REST Endpoints
@app.get("/api/dashboard/stats")
def api_dashboard_stats(token: str = Depends(get_current_user)):
    try:
        return get_dashboard_stats()
    except Exception as e:
        logger.error(f"Dashboard stats error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@app.get("/api/inventory")
def api_inventory(token: str = Depends(get_current_user)):
    return get_inventory()

@app.get("/api/alerts")
def api_alerts(limit: int = 20, token: str = Depends(get_current_user)):
    return get_alerts(limit)

@app.get("/api/analytics/hourly")
def api_analytics_hourly(token: str = Depends(get_current_user)):
    return get_hourly_analytics()

@app.get("/api/analytics/products")
def api_analytics_products(token: str = Depends(get_current_user)):
    return get_product_analytics()

@app.get("/api/shelves")
def api_shelves(token: str = Depends(get_current_user)):
    return get_shelf_analytics()

@app.get("/api/analytics/trend")
def api_analytics_trend(token: str = Depends(get_current_user)):
    from inventory_engine import get_analytics_trend
    return get_analytics_trend()

def video_generator():
    while True:
        with detection.frame_lock:
            frame = detection.latest_frame_bytes
        if frame:
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
            time.sleep(0.04)
        else:
            time.sleep(0.1)

@app.get("/api/video_feed")
def api_video_feed():
    return StreamingResponse(video_generator(), media_type="multipart/x-mixed-replace; boundary=frame")

@app.post("/api/alerts/{alert_id}/resolve")
def api_resolve_alert(alert_id: int, token: str = Depends(get_current_user)):
    try:
        resolve_alert(alert_id)
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/login")
def api_login(auth: LoginAuth):
    logger.info(f"Login attempt for user: {auth.username}")
    if auth.username == "admin" and auth.password == "admin":
        return {"token": "dummy-jwt-token"}
    raise HTTPException(status_code=401, detail="Invalid credentials")

@app.post("/api/system/state")
def api_update_system_state(update: SystemStateUpdate, token: str = Depends(get_current_user)):
    if update.state in ["initialization", "baseline", "active"]:
        detection.system_state = update.state
        logger.info(f"System state changed to: {update.state}")
        return {"status": "success", "state": update.state}
    raise HTTPException(status_code=400, detail="Invalid state")

@app.put("/api/inventory/{product_id}")
def api_update_inventory(product_id: int, update: InventoryUpdate, token: str = Depends(get_current_user)):
    db = get_db()
    product = db.products.find_one({"id": product_id})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    db.products.update_one(
        {"id": product_id}, 
        {"$set": {"threshold": update.threshold, "current_stock": update.current_stock}}
    )
    logger.info(f"Inventory updated for product {product_id}")
    return {"status": "success"}

@app.get("/api/misplacements/sessions")
def api_get_misplacements(token: str = Depends(get_current_user)):
    return get_hourly_misplacements()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
