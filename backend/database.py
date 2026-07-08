import os
import random
from datetime import datetime, timedelta
from pymongo import MongoClient

PRODUCTS = [
    {"id": 1, "name": "coca_cola_500ml", "category": "beverage", "threshold": 5, "max_stock": 20, "expected_zone": "Shelf A - Row 1"},
    {"id": 2, "name": "pepsi_500ml", "category": "beverage", "threshold": 5, "max_stock": 20, "expected_zone": "Shelf A - Row 1"},
    {"id": 3, "name": "lays_classic", "category": "snack", "threshold": 3, "max_stock": 15, "expected_zone": "Shelf A - Row 2"},
    {"id": 4, "name": "britannia_biscuits", "category": "snack", "threshold": 4, "max_stock": 12, "expected_zone": "Shelf A - Row 2"},
    {"id": 5, "name": "amul_butter_500g", "category": "dairy", "threshold": 2, "max_stock": 10, "expected_zone": "Shelf B - Row 1"},
    {"id": 6, "name": "parle_g", "category": "snack", "threshold": 5, "max_stock": 25, "expected_zone": "Shelf B - Row 1"},
    {"id": 7, "name": "maggi_noodles", "category": "food", "threshold": 4, "max_stock": 20, "expected_zone": "Shelf B - Row 2"},
    {"id": 8, "name": "horlicks_500g", "category": "beverage", "threshold": 1, "max_stock": 8, "expected_zone": "Shelf B - Row 2"},
    {"id": 9, "name": "dettol_soap", "category": "hygiene", "threshold": 3, "max_stock": 15, "expected_zone": "Shelf C - Row 1"},
    {"id": 10, "name": "colgate_200g", "category": "hygiene", "threshold": 2, "max_stock": 10, "expected_zone": "Shelf C - Row 1"},
    {"id": 11, "name": "surf_excel_1kg", "category": "home", "threshold": 1, "max_stock": 6, "expected_zone": "Shelf C - Row 2"},
    {"id": 12, "name": "lifebuoy_soap", "category": "hygiene", "threshold": 3, "max_stock": 15, "expected_zone": "Shelf C - Row 2"},
]

ZONES = ["Shelf A - Row 1", "Shelf A - Row 2", "Shelf B - Row 1", "Shelf B - Row 2", "Shelf C - Row 1", "Shelf C - Row 2"]

# Connect to MongoDB
# You can connect to your own MongoDB by setting the MONGODB_URI environment variable
# Example in terminal: export MONGODB_URI="mongodb://your-mongo-url:27017/"
mongo_uri = os.environ.get("MONGODB_URI", "mongodb://127.0.0.1:27017/")
client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
db = client["shelf_inventory"]

def get_db():
    return db

def get_db_connection():
    # Leaving this for backwards compatibility if needed, but it shouldn't be used
    return None

def init_db():
    # Only seed if collections are empty to ensure persistence
    # Check if products already exist
    if db.products.count_documents({}) == 0:
        # Seed 12 product catalog with 0 stock as requested
        for p in PRODUCTS:
            p["current_stock"] = 0
            # Ensure other simulation fields are initialized
            p["status"] = "out_of_stock"
            p["last_seen"] = "Never"
            p["first_seen"] = "Never"
        
        db.products.insert_many(PRODUCTS)
        
        # Seed 24 hours of history
        now = datetime.now()
        history_records = []
        for i in range(24): # 24 hourly snapshots
            dt = now - timedelta(hours=(24-i))
            dt_str = dt.strftime('%Y-%m-%d %H:%M:%S')
            for p in PRODUCTS:
                # Random count between 0 and max_stock
                c = random.randint(max(0, int(p['threshold'])-2), int(p['max_stock']))
                z = random.choice(ZONES)
                history_records.append({
                    "product_id": p['id'],
                    "detected_count": c,
                    "shelf_zone": z,
                    "timestamp": dt_str
                })
                
        db.inventory_logs.insert_many(history_records)
        print("Database seeded with 12 products and 24-hours of history.")

if __name__ == "__main__":
    init_db()
