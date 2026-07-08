import threading
import time
import cv2
import random
from datetime import datetime
from ultralytics import YOLO
from database import get_db
from alerts import add_alert

SIMULATION_INTERVAL = 1.0  # seconds

USE_REAL_CAMERA = True
USE_REAL_MODEL = True

# Global state for latest frame
latest_frame_bytes = None
latest_detections = []
latest_fullness = 0
system_state = "initialization"
frame_lock = threading.Lock()

# Simple subset mapping of 80 COCO classes -> 12 Demo Products
COCO_MAPPING = {
    "bottle": [1, 2],       # Coca Cola, Pepsi
    "cup": [8],             # Horlicks
    "apple": [3],           # Lays
    "sandwich": [4, 6],     # Biscuits
    "orange": [7],          # Maggi
    "book": [11, 12]        # Soaps / Detergent
}

def real_time_tracking():
    global latest_frame_bytes, latest_detections
    
    print("[INFO] Loading YOLOv8 model...")
    model = YOLO("yolov8n.pt")
    
    print("[INFO] Starting VideoCapture(0)...")
    # Add a small wait for camera hardware initialization
    cap = cv2.VideoCapture(0, cv2.CAP_DSHOW) # Use CAP_DSHOW for faster initialization on Windows
    
    # Try alternate camera indices if 0 is unavailable
    if not cap.isOpened():
        print("[INFO] Camera 0 failed, trying VideoCapture(1)...")
        cap = cv2.VideoCapture(1, cv2.CAP_DSHOW)
        
    if not cap.isOpened():
        print("[WARNING] Could not open webcam. Falling back to SIMULATION MODE.")
        # Instead of returning, we run the simulation logic to keep the API alive
        run_simulation_fallback()
        return
        
    db = get_db()
    last_inventory_update = time.time()
    last_log_time = time.time()

    print("[INFO] Live tracking started successfully.")
    
    import numpy as np
    from datetime import datetime
    
    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    prev_gray = None
    last_results = None
    last_annotated_frame = None

    # Temporal Hysteresis Tracker State (Simplified via ByteTrack)
    tracker_state = {}
    
    def get_stable_counts(current_dets):
        # With ByteTrack, we rely on the tracker's assigned IDs to ensure stability.
        # We only count unique IDs per class currently visible in the tracked frame.
        now = time.time()
        stable = {}
        visible_ids_per_class = {}
        
        for det in current_dets:
            cls_name = det['product']
            track_id = det.get('track_id')
            if track_id is not None:
                if cls_name not in visible_ids_per_class:
                    visible_ids_per_class[cls_name] = set()
                visible_ids_per_class[cls_name].add(track_id)
                
        for cls_name, ids in visible_ids_per_class.items():
            stable[cls_name] = len(ids)
            
        return stable

    while True:
        ret, frame = cap.read()
        if not ret:
            time.sleep(0.1)
            continue
            
        # 🟢 PRIVACY: Face Blurring
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)
        for (x, y, w, h) in faces:
            roi = frame[y:y+h, x:x+w]
            blur_kernel = (w | 1, h | 1) # Must be odd
            if blur_kernel[0] > 1 and blur_kernel[1] > 1:
                blurred = cv2.GaussianBlur(roi, blur_kernel, 0)
                frame[y:y+h, x:x+w] = blurred

        # 🟡 EFFICIENCY: Motion Buffer Gate
        gray_blur = cv2.GaussianBlur(gray, (21, 21), 0)
        motion_detected = True
        
        if prev_gray is not None:
            diff = cv2.absdiff(prev_gray, gray_blur)
            thresh = cv2.threshold(diff, 25, 255, cv2.THRESH_BINARY)[1]
            motion_score = np.sum(thresh) / 255
            # > 500 pixels changed threshold
            if motion_score < 500:
                motion_detected = False
                
        prev_gray = gray_blur
            
        if motion_detected or last_results is None:
            # Use native YOLOv8 Object Tracking (ByteTrack)
            results = model.track(frame, persist=True, tracker="bytetrack.yaml", verbose=False)
            annotated_frame = results[0].plot()
            last_results = results
            last_annotated_frame = annotated_frame
        else:
            # Native reuse of old inference on static physical frames
            results = last_results
            annotated_frame = last_annotated_frame
        
        # Parse detections and calculate Pixel-Area Fullness
        raw_counts = {}
        current_dets = []
        total_bbox_area = 0
        img_area = frame.shape[0] * frame.shape[1]
        
        for box in results[0].boxes:
            cls_id = int(box.cls[0])
            conf = float(box.conf[0])
            cls_name = model.names[cls_id]
            track_id = int(box.id[0]) if box.id is not None else None
            
            bbox = box.xyxy[0].tolist()
            
            if conf > 0.4:
                raw_counts[cls_name] = raw_counts.get(cls_name, 0) + 1
                current_dets.append({
                    "product": cls_name,
                    "count": 1,
                    "confidence": round(float(conf), 2),
                    "bbox": [int(b) for b in bbox],
                    "shelf_zone": "Camera View",
                    "track_id": track_id
                })
                
                # Pixel area summing for physical visual fullness metric
                x1, y1, x2, y2 = bbox
                total_bbox_area += (x2 - x1) * (y2 - y1)
                
        # Calculate stable counts using ByteTrack IDs
        detected_counts = get_stable_counts(current_dets)
        visual_fullness = min(100, int((total_bbox_area / img_area) * 100 * 2.5)) # x2.5 compensates for empty gaps
            
        # Encode Frame to JPEG for MJPEG stream
        ret_jpg, buffer = cv2.imencode('.jpg', annotated_frame)
        if ret_jpg:
            with frame_lock:
                latest_frame_bytes = buffer.tobytes()
                latest_detections = current_dets
                
                global latest_fullness
                latest_fullness = visual_fullness
                
        # Database mapping and Smart Alerts every 2 seconds
        if time.time() - last_inventory_update > 2.0:
            products = list(db.products.find())
            
            for p in products:
                # Find if this product belongs to a detected COCO class
                p_cls = None
                for c_name, p_ids in COCO_MAPPING.items():
                    if p['id'] in p_ids:
                        p_cls = c_name
                        break
                        
                current = p.get('current_stock', 0)
                max_stock = p.get('max_stock', 15)
                
                # Fetch actual detected counts for this class
                new_count = detected_counts.get(p_cls, 0) if p_cls else 0
                        
                now_str_time = datetime.now().strftime('%H:%M:%S')
                
                # Phase 3 Temporal Fields structure mapping
                first_seen = p.get('first_seen', now_str_time) if current == 0 and new_count > 0 else p.get('first_seen')
                last_seen = now_str_time if new_count > 0 else p.get('last_seen')
                status = "confirmed" if new_count > 0 else "missing"
                avg_conf = 0.94 if p_cls and p_cls in detected_counts else p.get('confidence', 0.90)

                update_fields = {
                    "current_stock": new_count,
                    "first_seen": first_seen,
                    "last_seen": last_seen,
                    "status": status,
                    "confidence": avg_conf,
                    "detection_count": new_count
                }
                
                if current != new_count or 'first_seen' not in p:
                    db.products.update_one({"id": p['id']}, {"$set": update_fields})
                    
                    if system_state == 'active':
                        threshold = int(p.get('threshold', 0))
                        name = p.get('name', 'Unknown')
                        expected_zone = p.get('expected_zone', 'Unknown')
                        
                        if new_count <= threshold and current > threshold:
                            add_alert(
                                p['id'], name, "Stock Critical", "critical", f"{name} critically low ({new_count} detected).",
                                risk_score=90, reason="Stock fell below minimum operational threshold", suggested_action="Restock immediately"
                            )
                        elif new_count > threshold and new_count <= threshold * 1.5 and current > threshold * 1.5:
                            add_alert(
                                p['id'], name, "Stock Warning", "warning", f"{name} is approaching minimum threshold.",
                                risk_score=60, reason="Depletion trend approaching critical limit", suggested_action="Schedule restock soon"
                            )
                        
                # Predictive Risk checking every 10 seconds?
                # It's better to calculate inside inventory_engine and let frontend poll, or actively trigger alerts here.
                # Since we already compute it in dashboard polling, we can just optionally emit an alert here if risk > 75.
                # For efficiency, we will skip emitting risk alerts in the strict detection loop to prevent spam,
                # as the frontend will surface the numeric risk directly in Phase 1 setup.
                            
            # Write historical snapshot to logs every ~10 seconds
            if time.time() - last_log_time > 10.0:
                logs_to_insert = []
                now_str = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
                
                # We also lazily load the risk calculator to evaluate predictive thresholds
                from inventory_engine import calculate_predictive_risk
                
                for p in products:
                    logs_to_insert.append({
                        "product_id": p['id'],
                        "detected_count": p.get('current_stock', 0),
                        "shelf_zone": 'Camera View',
                        "timestamp": now_str
                    })
                    
                    # 🟣 Feature: Predictive Risk > 75 Alert Loop
                    if system_state == 'active':
                        risk_score = calculate_predictive_risk(p)
                        if risk_score > 75:
                            add_alert(
                                p['id'], p.get('name', 'Unknown'), "Predictive Risk", "predictive", 
                                f"{p.get('name', 'Unknown')} faces high stockout probability (Risk Score: {risk_score}/100).",
                                risk_score=risk_score, reason="High depletion velocity combined with recent disturbances", suggested_action="Monitor shelf closely"
                            )
                        
                if logs_to_insert:
                    db.inventory_logs.insert_many(logs_to_insert)
                last_log_time = time.time()

            last_inventory_update = time.time()

        time.sleep(0.01)

def run_simulation_fallback():
    """Runs a background loop that maintains the '0 stock' state for the dashboard"""
    print("[INFO] Simulation Fallback Loop Started.")
    db = get_db()
    
    while True:
        # We just keep the state at 0 stock as requested by the user
        # This keeps the 'OFFLINE' indicator in check and provides data for the UI
        try:
            products = list(db.products.find())
            for p in products:
                # Keep stock at 0 as requested: "keep all in 0 stock"
                if p.get('current_stock') != 0:
                    db.products.update_one({"id": p['id']}, {"$set": {"current_stock": 0, "status": "out_of_stock"}})
            
            # Update latest detections to empty list for UI
            global latest_detections, latest_fullness, latest_frame_bytes
            with frame_lock:
                latest_detections = []
                latest_fullness = 0
                # Could set a placeholder 'No Camera' frame here if desired
                
        except Exception as e:
            print(f"[Error] Simulation fallback error: {e}")
            
        time.sleep(5.0)

def start_detection_loop():
    """Starts the background processing loops based on toggles"""
    if USE_REAL_MODEL and USE_REAL_CAMERA:
        print("[Mode 1] Live Camera with YOLO Inference enabled")
        t = threading.Thread(target=real_time_tracking, daemon=True)
        t.start()
    else:
        print("[Mode 3] Full Simulation mode. Starting background loop.")
        run_simulation_fallback()
