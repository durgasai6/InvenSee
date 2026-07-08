from database import get_db
from datetime import datetime, timedelta
from sklearn.ensemble import IsolationForest
import numpy as np

def get_dashboard_stats():
    db = get_db()
    products = list(db.products.find())
    
    total = len(products)
    low = sum(1 for p in products if p.get('current_stock', 0) <= p.get('threshold', 0) and p.get('current_stock', 0) > 0)
    oos = sum(1 for p in products if p.get('current_stock', 0) <= 0)
    
    category_map = {}
    for p in products:
        cat = p.get('category')
        if cat not in category_map:
            category_map[cat] = {'category': cat, 'low': 0, 'oos': 0}
        c_stock = p.get('current_stock', 0)
        c_thresh = p.get('threshold', 0)
        if c_stock <= c_thresh and c_stock > 0:
            category_map[cat]['low'] += 1
        if c_stock <= 0:
            category_map[cat]['oos'] += 1
            
    category_stats = list(category_map.values())
    
    # Calculate an arbitrary health score based on stock
    health = max(0, 100 - (low * 5) - (oos * 10))
    
    total_max = sum(p.get('max_stock', 1) for p in products)
    total_current = sum(p.get('current_stock', 0) for p in products)
    overall_fullness = round((total_current / total_max) * 100) if total_max > 0 else 0
    total_empty = total_max - total_current
    
    # Calculate average predictive risk across all products
    total_risk = sum(calculate_predictive_risk(p) for p in products)
    avg_risk = round(total_risk / max(1, total))
    
    # Check for behavior anomalies across products
    anomalies = detect_anomalies(products)
    
    insights = get_manager_insights(products)
    
    return {
        "total_products": total,
        "low_stock": low,
        "out_of_stock": oos,
        "health_score": health,
        "overall_fullness_percent": overall_fullness,
        "total_empty_spaces": total_empty,
        "average_system_risk": avg_risk,
        "category_stats": category_stats,
        "recent_anomalies": anomalies,
        "manager_insights": insights
    }

def get_manager_insights(products):
    db = get_db()
    
    # 1. Top Misplaced Product
    misplaced_pipeline = [
        {"$match": {"alert_type": "Misplacement", "resolved": 0}},
        {"$group": {"_id": "$product_name", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 1}
    ]
    misplaced_res = list(db.alerts.aggregate(misplaced_pipeline))
    top_misplaced = misplaced_res[0] if misplaced_res else {"_id": "None", "count": 0}
    
    # 2. Highest Risk Item
    highest_risk = {"name": "None", "score": 0}
    for p in products:
        score = calculate_predictive_risk(p)
        if score > highest_risk["score"]:
            highest_risk = {"name": p.get("name"), "score": score}
            
    # 3. Repeated Anomaly Zone (Most alerts per zone approx)
    zone_alerts = {}
    twenty_four_hrs = (datetime.now() - timedelta(hours=24)).strftime('%Y-%m-%d %H:%M:%S')
    alerts_24h = list(db.alerts.find({"timestamp": {"$gt": twenty_four_hrs}}))
    
    for a in alerts_24h:
        # Approximate zone from message if possible, or fallback to product's expected zone
        p_name = a.get("product_name")
        zone = "Unknown"
        for p in products:
            if p.get("name") == p_name:
                zone = p.get("expected_zone", "Unknown")
                break
        zone_alerts[zone] = zone_alerts.get(zone, 0) + 1
        
    top_zone = max(zone_alerts.items(), key=lambda x: x[1], default=("None", 0))

    return {
        "top_misplaced": {"product": top_misplaced["_id"], "count": top_misplaced["count"]},
        "highest_risk": {"product": highest_risk["name"], "score": highest_risk["score"]},
        "attention_zone": {"zone": top_zone[0], "alert_count": top_zone[1]},
        "total_alerts_24h": len(alerts_24h)
    }

def get_inventory():
    db = get_db()
    products = list(db.products.find({}, {"_id": 0}))
    for p in products:
        p['count'] = p.get('current_stock', 0)
    return products

def get_alerts(limit=20):
    db = get_db()
    alerts = list(db.alerts.find({"resolved": 0}, {"_id": 0}).sort("timestamp", -1).limit(limit))
    for a in alerts:
        a['product'] = a.get('product_name')
        a['type'] = a.get('alert_type')
    return alerts

def get_hourly_misplacements():
    db = get_db()
    
    # Get misplacement alerts in the last 24h
    last_24h = (datetime.now() - timedelta(hours=24)).strftime('%Y-%m-%d %H:%M:%S')
    alerts = list(db.alerts.find({
        "timestamp": {"$gt": last_24h},
        "alert_type": "Misplacement"
    }).sort("timestamp", -1))
    
    hour_map = {}
    for alert in alerts:
        try:
            hour = alert['timestamp'][11:13] # Extract hour
            date = alert['timestamp'][:10]
            session_key = f"{date} {hour}:00"
            
            if session_key not in hour_map:
                hour_map[session_key] = []
                
            hour_map[session_key].append({
                "product": alert.get("product_name"),
                "message": alert.get("message"),
                "timestamp": alert.get("timestamp")
            })
        except:
            pass
            
    result = [{"session": k, "events": v} for k, v in hour_map.items()]
    return sorted(result, key=lambda x: x['session'], reverse=True)

def get_hourly_analytics():
    db = get_db()
    # MongoDB grouping by hour, fallback to python aggregation for simplicity
    last_24h = (datetime.now() - timedelta(hours=24)).strftime('%Y-%m-%d %H:%M:%S')
    logs = list(db.inventory_logs.find({"timestamp": {"$gt": last_24h}}))
    
    hour_map = {}
    for log in logs:
        # Assuming timestamp format 'Y-m-d H:M:S'
        try:
            hour = log['timestamp'][11:13] # Extract hour from "YYYY-MM-DD HH:MM:SS"
            if hour not in hour_map:
                hour_map[hour] = 0
            hour_map[hour] += log.get('detected_count', 0)
        except:
            pass
            
    # Sort by recent based on original sqlite behavior
    result = [{"hour": k, "detections": v} for k, v in hour_map.items()]
    return sorted(result, key=lambda x: x['hour'])

def get_product_analytics():
    return get_inventory()

def get_shelf_analytics():
    db = get_db()
    products = list(db.products.find())
    
    zone_stats = {}
    for p in products:
        zone = p.get('expected_zone', 'Unknown Zone')
        if zone not in zone_stats:
            zone_stats[zone] = {'current': 0, 'max': 0}
            
        zone_stats[zone]['current'] += p.get('current_stock', 0)
        zone_stats[zone]['max'] += p.get('max_stock', 1)
        
    result = []
    # Query active misplacement alerts
    misplacement_alerts = list(db.alerts.find({"resolved": 0, "alert_type": "Misplacement"}))
    
    for zone, stats in zone_stats.items():
        fullness = round((stats['current'] / stats['max']) * 100) if stats['max'] > 0 else 0
        empty = stats['max'] - stats['current']
        
        # approximate misplaced count by detecting if this zone is mentioned in misplacement alerts. 
        # (Since we store actual_zone in the alert text, we can do a text search just for this aggregated dashboard view)
        misplaced_in_zone = sum(1 for a in misplacement_alerts if zone in a.get('message', ''))
        
        result.append({
            "shelf": zone,
            "fullness_percent": fullness,
            "empty_spaces": empty,
            "items": stats['current'],
            "misplaced_flags": misplaced_in_zone
        })
        
    return sorted(result, key=lambda x: x['shelf'])

def get_analytics_trend():
    """Fetches the last 12 historical snapshots and converts them for the chart."""
    db = get_db()
    
    pipeline = [
        # Group by the exact timestamp (each batch has identical timestamps)
        {"$group": {
            "_id": "$timestamp",
            "detected": {"$sum": "$detected_count"}
        }},
        {"$sort": {"_id": -1}},
        {"$limit": 12}
    ]
    results = list(db.inventory_logs.aggregate(pipeline))
    
    trend = []
    for r in results:
        # Extract just HH:MM:SS to look nice on the graph
        time_str = r["_id"].split(" ")[1] if " " in r["_id"] else r["_id"]
        trend.append({
            "time": time_str,
            "detected": r.get("detected", 0),
            "low_stock": 0,      # Simplification for demo
            "out_of_stock": 0    # Simplification for demo
        })
        
    trend.reverse() # chronological order (oldest -> newest)
    
    # Pad out if we don't have enough history points yet
    while len(trend) < 12:
        trend.insert(0, {"time": "—", "detected": 0, "low_stock": 0, "out_of_stock": 0})
        
    return trend

def calculate_predictive_risk(product):
    """
    Implements the specified rule-based Risk Score formula:
    Risk Score = min(100, (Velocity*40 + Misplacement*25 + Disturbance*20 + RestockTime*15))
    """
    db = get_db()
    pid = product.get('id')
    current_stock = product.get('current_stock', 0)
    max_stock = product.get('max_stock', 15)
    
    # 1. Depletion Velocity (approximate drops in the last 15 mins)
    fifteen_mins_ago = (datetime.now() - timedelta(minutes=15)).strftime('%Y-%m-%d %H:%M:%S')
    past_logs = list(db.inventory_logs.find({"product_id": pid, "timestamp": {"$gt": fifteen_mins_ago}}).sort("timestamp", 1))
    
    depletion_count = 0
    disturbance_score = 0
    if past_logs:
        oldest_stock = past_logs[0].get('detected_count', current_stock)
        depletion_count = max(0, oldest_stock - current_stock)
        
        # 3. Disturbance Score (count number of times stock went up and down rapidly)
        last_val = oldest_stock
        for log in past_logs:
            val = log.get('detected_count', 0)
            if val != last_val:
                disturbance_score += 1
                last_val = val
                
    max_expected_velocity = max_stock * 0.5  # Expect max 50% drop per 15 mins normally
    velocity_ratio = min(1.0, depletion_count / max(1, max_expected_velocity))
    
    # 2. Misplacement Count
    # Count unresolved misplacements for this product
    misplacements = db.alerts.count_documents({"product_id": pid, "alert_type": "Misplacement Detected", "resolved": 0})
    m_ratio = min(1.0, misplacements / 2.0) # Threshold=2
    
    # 3. Disturbance Score Ratio
    d_ratio = min(1.0, disturbance_score / 10.0)
    
    # 4. Time Since Restock
    # For demo purposes, we approximate this by seeing how long since stock was > 80%
    # If we lack long history, we default to 0.5
    t_ratio = 0.5
    
    risk_score = (velocity_ratio * 40) + (m_ratio * 25) + (d_ratio * 20) + (t_ratio * 15)
    return min(100, round(risk_score))

def detect_anomalies(products=None):
    """
    Uses an Isolation Forest to dynamically detect anomalies in product behavior 
    (e.g., highly unusual depletion rates or disturbance patterns) across the catalog.
    """
    db = get_db()
    
    if products is None:
        products = list(db.products.find())
        
    if len(products) < 2:
        return [] # Too few products to establish a baseline
        
    features = []
    product_mapping = []
    
    # We use a 1-hour window for the anomaly baseline
    one_hour_ago = (datetime.now() - timedelta(hours=1)).strftime('%Y-%m-%d %H:%M:%S')
    
    for p in products:
        pid = p.get('id')
        current_stock = p.get('current_stock', 0)
        
        # Calculate velocity and disturbance
        past_logs = list(db.inventory_logs.find({"product_id": pid, "timestamp": {"$gt": one_hour_ago}}).sort("timestamp", 1))
        
        velocity = 0
        disturbance = 0
        
        if past_logs:
            oldest_stock = past_logs[0].get('detected_count', current_stock)
            velocity = max(0, oldest_stock - current_stock)
            
            last_val = oldest_stock
            for log in past_logs:
                val = log.get('detected_count', 0)
                if val != last_val:
                    disturbance += 1
                    last_val = val
                    
        # Feature vector: [current_stock, hourly_velocity, hourly_disturbance]
        features.append([current_stock, velocity, disturbance])
        product_mapping.append(p)
        
    # Fit Isolation Forest
    X = np.array(features)
    
    # We use a simple configuration: expecting ~10% of items to be anomalous at most
    # Auto uses the data to determine the contamination, or we set a strict limit
    clf = IsolationForest(contamination=0.1, random_state=42)
    
    try:
        preds = clf.fit_predict(X)
    except Exception as e:
        print(f"[Warning] Isolation Forest failed to fit: {e}")
        return []
        
    anomalies = []
    for i, pred in enumerate(preds):
        if pred == -1: # -1 indicates an anomaly
            p = product_mapping[i]
            anomalies.append({
                "product_id": p.get('id'),
                "name": p.get('name'),
                "metrics": {
                    "stock": features[i][0],
                    "velocity": features[i][1],
                    "disturbance": features[i][2]
                }
            })
            
            # Fire an alert if an anomaly is detected and one doesn't already exist recently
            from alerts import add_alert
            # Check if we already alerted recently to avoid spam
            recent_alert = db.alerts.find_one({
                "product_id": p.get('id'), 
                "alert_type": "Behavioral Anomaly",
                "timestamp": {"$gt": (datetime.now() - timedelta(minutes=10)).strftime('%Y-%m-%d %H:%M:%S')}
            })
            
            if not recent_alert:
                add_alert(
                    product_id=p.get('id'),
                    product_name=p.get('name', 'Unknown'),
                    alert_type="Behavioral Anomaly",
                    severity="warning",
                    message=f"Unusual behavior detected: {features[i][1]} items removed rapidly with high disturbance.",
                    risk_score=min(100, int((features[i][1] * 10) + (features[i][2] * 5))),
                    reason="Rapid stock drop + repeated disturbance + anomaly pattern",
                    suggested_action="Staff verification recommended"
                )
                
    return anomalies


