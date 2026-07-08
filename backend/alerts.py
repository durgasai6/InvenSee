import threading
import uuid
from datetime import datetime
from database import get_db

# 60-second cooldown per product dictionary
last_alert_time = {}
alert_lock = threading.Lock()

def add_alert(product_id, product_name, alert_type, severity="warning", message=None, risk_score=None, reason=None, suggested_action=None):
    """
    Creates an alert for a product if it hasn't fired in the last 60 seconds.
    """
    now = datetime.now()
    cooldown_key = f"{product_id}_{alert_type}"
    
    with alert_lock:
        if cooldown_key in last_alert_time:
            if (now - last_alert_time[cooldown_key]).total_seconds() < 60:
                return False # Cooldown active
        
        # Store alert
        db = get_db()
        dt_str = now.strftime('%Y-%m-%d %H:%M:%S')
        
        # Check if an unresolved alert for this product already exists
        exists = db.alerts.find_one({"product_id": product_id, "resolved": 0, "alert_type": alert_type})
        
        if not exists:
            # Generate a custom int ID or logic for alert_id since sqlite used AUTOINCREMENT
            # Better to use a timestamp-based ID or read the current max ID
            max_alert = db.alerts.find_one(sort=[("id", -1)])
            next_id = 1 if not max_alert else max_alert.get("id", 0) + 1
            
            db.alerts.insert_one({
                "id": next_id, # Integer ID needed for frontend resolve_alert
                "product_id": product_id,
                "product_name": product_name,
                "alert_type": alert_type,
                "severity": severity,
                "message": message,
                "risk_score": risk_score,
                "reason": reason,
                "suggested_action": suggested_action,
                "timestamp": dt_str,
                "resolved": 0
            })
            
        last_alert_time[cooldown_key] = now
        
        return True # Created new

def resolve_alert(alert_id):
    """
    Marks an alert as resolved
    """
    db = get_db()
    db.alerts.update_one({"id": alert_id}, {"$set": {"resolved": 1}})
