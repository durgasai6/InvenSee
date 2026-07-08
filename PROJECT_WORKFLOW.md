# 🏪 SmartShelf AI — Comprehensive Project Workflow

> **Project:** AI-Based Shelf-Level Inventory Monitoring System  
> **Stack:** YOLOv8 · ByteTrack · Isolation Forest · FastAPI · MongoDB · React.js  
> **Author:** Venkatesh  
> **Status:** ✅ Production-Ready Prototype

---

## 📌 Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Repository Structure](#3-repository-structure)
4. [Technology Stack Deep Dive](#4-technology-stack-deep-dive)
5. [Module 1 — AI Model Training Pipeline](#5-module-1--ai-model-training-pipeline)
6. [Module 2 — Backend & Detection Engine](#6-module-2--backend--detection-engine)
7. [Module 3 — Intelligence & Analytics Engine](#7-module-3--intelligence--analytics-engine)
8. [Module 4 — Database Layer (MongoDB)](#8-module-4--database-layer-mongodb)
9. [Module 5 — Alert System](#9-module-5--alert-system)
10. [Module 6 — Frontend Dashboard (React)](#10-module-6--frontend-dashboard-react)
11. [Real-Time Data Flow (End-to-End)](#11-real-time-data-flow-end-to-end)
12. [3-Stage System State Machine](#12-3-stage-system-state-machine)
13. [Key AI Algorithms Explained](#13-key-ai-algorithms-explained)
14. [API Reference](#14-api-reference)
15. [Setup & Execution Guide](#15-setup--execution-guide)
16. [Evaluation Metrics Summary](#16-evaluation-metrics-summary)
17. [Known Limitations & Future Scope](#17-known-limitations--future-scope)

---

## 1. Project Overview

### 🎯 Problem Statement

Traditional retail stores suffer from critical operational blind spots:

| Problem | Impact |
|---|---|
| Silent stock depletion | Shelves go empty without staff awareness |
| Misplaced products | Customers abandon goods in wrong zones, causing stock discrepancies |
| Delayed staff response | Manual auditing is slow and error-prone |
| Lack of granular insights | No visibility into rapid stock disturbances or behavioral anomalies |

### ✅ Solution

**SmartShelf AI** is a full-stack intelligent retail monitoring system that:
- Uses a **live webcam feed** to continuously observe shelves.
- Runs **YOLOv8 object detection** to identify and count products in real time.
- Applies **ByteTrack** for stable object identity across video frames.
- Feeds detection data into an **AI Intelligence Engine** that calculates predictive risk scores and detects behavioral anomalies using an **Isolation Forest** model.
- Streams all insights live to a **React.js Manager Dashboard** via WebSockets.
- Fires **explainable, contextualized alerts** with AI-generated diagnosis and suggested actions.

---

## 2. System Architecture

The system follows a **decoupled edge-to-cloud architecture**:

```
┌────────────────────────────────────────────────────────────────────┐
│                       EDGE INFERENCE DEVICE                        │
│                                                                    │
│   [Live Webcam] ──► [YOLOv8 Detection] ──► [ByteTrack IDs]        │
│         │                   │                      │               │
│         │            Face-Blur (OpenCV)        Stable Counts       │
└─────────┼───────────────────┼──────────────────────┼──────────────┘
          │                   │                      │
          ▼                   ▼                      ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     INTELLIGENCE ENGINE                              │
│                                                                     │
│   [Predictive Risk Engine]    [Isolation Forest Anomaly Detector]   │
│        (Velocity × 40 +           (Unsupervised ML on stock,        │
│     Misplacement × 25 +            velocity, disturbance)           │
│      Disturbance × 20 +                     │                       │
│     RestockTime × 15)                       │                       │
│              │                              │                       │
│              └──────────► [Explainable Alert Generator] ◄──────────┘
└────────────────────────────────────┬────────────────────────────────┘
                                     │
                                     ▼
┌────────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                                 │
│                                                                    │
│              [MongoDB: shelf_inventory]                            │
│    ┌──────────────┬──────────────────┬────────────────┐           │
│    │  products    │  inventory_logs  │    alerts      │           │
│    └──────────────┴──────────────────┴────────────────┘           │
└────────────────────────────┬───────────────────────────────────────┘
                             │
                             ▼
┌────────────────────────────────────────────────────────────────────┐
│                      WEB APPLICATION LAYER                         │
│                                                                    │
│   [FastAPI Backend]  ◄──► [React.js Dashboard]                    │
│    REST /api/*                                                     │
│    WebSocket /ws/monitor  ──► Real-time UI updates                 │
│    MJPEG /api/video_feed  ──► Live annotated camera stream         │
└────────────────────────────────────────────────────────────────────┘
```

---

## 3. Repository Structure

```
AI based shelf inventory management/
│
├── backend/                          # 🐍 Python FastAPI Server & AI Engine
│   ├── main.py                       #    API entry point, WebSocket manager, all routes
│   ├── detection.py                  #    YOLOv8+ByteTrack loop, face-blur, motion gate
│   ├── inventory_engine.py           #    Risk scoring, anomaly detection, analytics
│   ├── database.py                   #    MongoDB setup, schema seeding
│   ├── alerts.py                     #    Alert creation with cooldown & deduplication
│   ├── yolov8n.pt                    #    Pretrained YOLOv8 Nano weights
│   └── requirements.txt              #    Python dependencies
│
├── frontend-new/                     # ⚛️  React.js Dashboard
│   └── src/
│       ├── App.js                    #    Root component, router, WebSocket client
│       ├── api.js                    #    JWT-authenticated fetch helper
│       ├── config.js                 #    API base URL config
│       ├── contexts.js               #    React contexts (AuthContext, AppDataContext)
│       ├── index.css                 #    Glassmorphism dark-mode stylesheet
│       ├── components/
│       │   ├── Sidebar.js            #    Navigation sidebar
│       │   └── TopBar.js             #    Header with system status & health score
│       └── pages/
│           ├── Login.js              #    Authentication page
│           ├── Dashboard.js          #    Main overview: camera, KPIs, alerts, trend
│           ├── Inventory.js          #    Full product inventory table
│           ├── Shelves.js            #    Per-shelf zone analytics
│           └── Misplacements.js      #    Hourly misplacement log viewer
│
├── models/                           # 🤖 YOLOv8 Training Scripts
│   ├── train_yolo.py                 #    CLI tool: prepare/train/evaluate/export/test
│   └── dataset.yaml                  #    Dataset config: 12-class custom product labels
│
├── training/                         # 📦 Extended training pipeline
│   └── train_yolo.py                 #    Alternative full-featured training script
│
├── data/                             # 🗃️  Dataset Files (Roboflow format)
│   ├── data.yaml                     #    Roboflow dataset YAML
│   ├── train/                        #    Training images + labels
│   └── valid/                        #    Validation images + labels
│
├── docs/                             # 📄 Documentation
│   ├── README.md                     #    Detailed technical docs
│   └── architecture_document.md      #    Mermaid architecture & sequence diagrams
│
├── README.md                         # 🏠 Project overview
├── PROJECT_RUN_GUIDE.md              # 🚀 Quick startup reference
├── PROJECT_WORKFLOW.md               # 📋 This file (comprehensive workflow)
├── EVALUATION_METRICS.md             # 📊 Evaluation framework & model results
├── list_of_objects.md                # 📝 12 tracked product catalog
└── requirements.txt                  # 📦 Root-level Python deps
```

---

## 4. Technology Stack Deep Dive

| Layer | Technology | Role |
|---|---|---|
| **Object Detection** | YOLOv8 Nano (`yolov8n.pt`) | Real-time product identification at ~14 FPS |
| **Multi-Object Tracking** | ByteTrack (via Ultralytics) | Assigns stable IDs across frames, prevents double-counting |
| **Anomaly Detection** | Scikit-Learn `IsolationForest` | Unsupervised behavioral anomaly detection |
| **Privacy Filter** | OpenCV Haar Cascades | Real-time customer face blurring at edge |
| **Motion Gate** | OpenCV `absdiff` | Skips inference on static frames to save compute |
| **Backend API** | FastAPI + Uvicorn | Async REST + WebSocket server |
| **Database** | MongoDB (via PyMongo) | Flexible NoSQL for telemetry logs and alerts |
| **Frontend** | React.js + Recharts | Single-page app with live WebSocket updates |
| **Styling** | Custom glassmorphism CSS | Premium dark-mode UI |
| **Video Stream** | MJPEG over HTTP | Annotated live camera frames to the browser |
| **Authentication** | Bearer Token (JWT-style) | Admin login guard on all protected routes |

---

## 5. Module 1 — AI Model Training Pipeline

**Location:** `models/train_yolo.py` | `training/train_yolo.py` | `data/`

### 5.1 Dataset Configuration

The custom product dataset is configured in `models/dataset.yaml`:

```yaml
path: datasets/shelf_inventory
train: images/train
val:   images/val
test:  images/test
nc: 12   # 12 product classes
names:
  0: coca_cola_500ml
  1: pepsi_500ml
  2: lays_classic
  3: britannia_biscuits
  4: amul_butter_500g
  5: parle_g
  6: maggi_noodles
  7: horlicks_500g
  8: dettol_soap
  9: colgate_200g
  10: surf_excel_1kg
  11: lifebuoy_soap
```

The Roboflow-sourced dataset (`data/data.yaml`) provides pre-annotated real-world product images with bounding box labels in YOLO format.

### 5.2 Training Pipeline Steps

```
Step 1: Prepare Dataset
  └─► python models/train_yolo.py --mode prepare
      • Downloads from Roboflow (if API key available)
      • Falls back to generating empty synthetic dataset directories

Step 2: Train Model
  └─► python models/train_yolo.py --mode train
      • Loads YOLOv8 Nano pretrained backbone
      • Fine-tunes on custom 12-class shelf dataset
      • 60 epochs, image size 640×640, batch size 16
      • Optimizer: Auto (AdamW)
      • Device: CPU (or auto-detected CUDA GPU)
      • Output: runs/detect/train/weights/best.pt

Step 3: Evaluate
  └─► python models/train_yolo.py --mode evaluate
      • Validates mAP@50, mAP@50-95, Precision, Recall
      • Generates per-class accuracy report

Step 4: Export (Edge Deployment)
  └─► python models/train_yolo.py --mode export
      • Converts best.pt → ONNX (simplified, for edge CPUs)
      • Converts best.pt → TFLite (for Raspberry Pi deployment)

Step 5: Live Test
  └─► python models/train_yolo.py --mode test
      • Opens webcam and runs live inference for verification
      • Press 'q' to quit, 's' to save frame
```

### 5.3 Achieved Model Performance

| Metric | Value |
|---|---|
| mAP@50 | **0.991** (99.1%) |
| mAP@50-95 | **0.918** |
| Precision | **0.975** |
| Recall | **0.983** |
| Inference Latency | **68.9 ms** (~14.16 FPS) |

### 5.4 COCO-Class Fallback Mapping

Since the prototype uses the generic pretrained `yolov8n.pt` (80 COCO classes) in the live detection loop, a mapping bridges COCO classes to demo product IDs:

```python
COCO_MAPPING = {
    "bottle":   [1, 2],   # Coca Cola, Pepsi
    "cup":      [8],      # Horlicks
    "apple":    [3],      # Lays
    "sandwich": [4, 6],   # Biscuits (Britannia, Parle-G)
    "orange":   [7],      # Maggi
    "book":     [11, 12], # Soaps / Detergent
}
```
> In production, this mapping is replaced by the custom-trained fine-tuned model.

---

## 6. Module 2 — Backend & Detection Engine

**Location:** `backend/detection.py` | `backend/main.py`

### 6.1 FastAPI Application (`main.py`)

The backend is structured as a single FastAPI app with:

- **Startup hook:** Initializes MongoDB, then starts the background detection thread.
- **WebSocket Manager:** Maintains a list of active browser connections and broadcasts inventory state every **1 second**.
- **REST Endpoints:** Protected by HTTP Bearer token authentication.
- **Video Streaming Endpoint:** Serves MJPEG frames from the live annotated camera output.

### 6.2 Detection Loop (`detection.py`)

The detection loop runs in a **background daemon thread** and processes camera frames non-stop:

```
SYSTEM STARTUP
     │
     ▼
[start_detection_loop()]
     │
     ├─── IF USE_REAL_CAMERA && USE_REAL_MODEL ──────────────────────┐
     │                                                                │
     │    [real_time_tracking()]                                      │
     │         │                                                      │
     │         ▼                                                      │
     │    Load YOLO model (yolov8n.pt)                               │
     │         │                                                      │
     │         ▼                                                      │
     │    Open cv2.VideoCapture(0) [or fallback to index 1]          │
     │         │                                                      │
     │         ├── Camera FAILED? ─────► [run_simulation_fallback()] │
     │         │                                                      │
     │         ▼                                                      │
     │    ┌─────────────────────────────────────────────┐            │
     │    │           MAIN DETECTION LOOP               │            │
     │    │                                             │            │
     │    │  1. Read frame from webcam                  │            │
     │    │  2. Apply FACE BLUR (Haar Cascade)          │            │
     │    │  3. MOTION GATE: compute absdiff            │            │
     │    │     • If motion < 500 pixels: skip inference│            │
     │    │     • Else: run YOLOv8 with ByteTrack       │            │
     │    │  4. Extract detections:                     │            │
     │    │     • class name, confidence > 0.4          │            │
     │    │     • bounding box, track_id                │            │
     │    │  5. Calculate Visual Fullness %             │            │
     │    │     (bbox_area / img_area × 2.5)            │            │
     │    │  6. JPEG encode → latest_frame_bytes        │            │
     │    │  7. Every 2 sec: update MongoDB products    │            │
     │    │     • Map COCO class → product ID           │            │
     │    │     • Write current_stock, status, seen     │            │
     │    │     • Fire CRITICAL / WARNING alerts        │            │
     │    │  8. Every 10 sec: write inventory_logs      │            │
     │    │     • Insert per-product snapshot           │            │
     │    │     • Calculate predictive risk             │            │
     │    │     • Fire PREDICTIVE RISK alerts (>75)     │            │
     │    │  9. sleep(0.01) → repeat                   │            │
     │    └─────────────────────────────────────────────┘            │
     │                                                                │
     └────────────────────────────────────────────────────────────────┘
```

### 6.3 Face Blurring (Privacy)

```python
face_cascade = cv2.CascadeClassifier('haarcascade_frontalface_default.xml')
faces = face_cascade.detectMultiScale(gray, 1.1, 4)
for (x, y, w, h) in faces:
    roi = frame[y:y+h, x:x+w]
    blurred = cv2.GaussianBlur(roi, (w|1, h|1), 0)
    frame[y:y+h, x:x+w] = blurred
```

Customer privacy is protected **before** any frame is saved, streamed, or analyzed.

### 6.4 Motion Gate (Efficiency Optimization)

```python
diff = cv2.absdiff(prev_gray, gray_blur)
thresh = cv2.threshold(diff, 25, 255, cv2.THRESH_BINARY)[1]
motion_score = np.sum(thresh) / 255

if motion_score < 500:
    motion_detected = False  # Reuse previous inference result
```

YOLOv8 inference is **only triggered when the scene changes**, dramatically reducing CPU usage on static shelves.

### 6.5 ByteTrack Multi-Object Tracking

Stable product counts are maintained by counting unique `track_id` values per class:

```python
results = model.track(frame, persist=True, tracker="bytetrack.yaml", verbose=False)
# Each box has a .id attribute — the ByteTrack numeric identity
```

This prevents:
- **Ghost counting** (same object counted twice)
- **Flickering counts** (object disappearing for 1 frame resets its count)
- **ID switches** (ByteTrack uses low-confidence re-ID)

### 6.6 Simulation Fallback Mode

If no webcam is found, `run_simulation_fallback()` keeps the system alive in **zero-stock mode**, allowing the UI to remain functional while indicating hardware is offline.

---

## 7. Module 3 — Intelligence & Analytics Engine

**Location:** `backend/inventory_engine.py`

### 7.1 Dashboard Stats Aggregation (`get_dashboard_stats`)

Called every WebSocket broadcast. Returns:

| Field | Description |
|---|---|
| `total_products` | Total product types in catalog (12) |
| `low_stock` | Products at/below threshold but > 0 |
| `out_of_stock` | Products with current_stock ≤ 0 |
| `health_score` | `100 - (low × 5) - (oos × 10)` |
| `overall_fullness_percent` | Total current / total max × 100 |
| `average_system_risk` | Mean predictive risk across all products |
| `category_stats` | Per-category low/OOS breakdown |
| `recent_anomalies` | Isolation Forest detected anomalies |
| `manager_insights` | Top misplaced, highest risk, attention zone |

### 7.2 Predictive Risk Engine (`calculate_predictive_risk`)

Computes a **0–100 risk score** for each product using a weighted formula:

```
Risk Score = min(100,
    Velocity    × 40    +    # Depletion speed (last 15 min)
    Misplacement × 25   +    # Unresolved misplacement alerts
    Disturbance  × 20   +    # Number of stock fluctuations
    RestockTime  × 15        # Approximated time since last restock
)
```

**Velocity Calculation:**
```python
oldest_stock = past_logs[0]['detected_count']   # 15 min ago
depletion_count = max(0, oldest_stock - current_stock)
velocity_ratio = depletion_count / (max_stock × 0.5)
```

**Disturbance Calculation:**
```python
for log in past_logs:
    if log['detected_count'] != last_val:
        disturbance_score += 1  # Count every stock fluctuation
```

### 7.3 Isolation Forest Anomaly Detection (`detect_anomalies`)

An **unsupervised ML model** runs over the full product catalog to find behavioral outliers:

```
Feature Vector per Product = [
    current_stock,       # How many items are on shelf right now
    hourly_velocity,     # How many items were removed in last 1 hour
    hourly_disturbance   # How many times stock fluctuated in last 1 hour
]

Model: IsolationForest(contamination=0.1, random_state=42)
       fit_predict([features for all products])
       → -1 = ANOMALY, +1 = NORMAL
```

When an anomaly is detected:
1. The product is added to `recent_anomalies` in the dashboard response.
2. A **"Behavioral Anomaly"** alert is created in MongoDB (with 10-minute deduplication).

### 7.4 Manager Insights (`get_manager_insights`)

Provides executive-level summaries:

| Insight | Source |
|---|---|
| **Top Misplaced Product** | MongoDB `alerts` aggregate by product_name where alert_type = "Misplacement" |
| **Highest Risk Item** | Product with max `calculate_predictive_risk()` score |
| **Attention Zone** | Zone with most alerts in the past 24 hours |
| **Total Alerts 24h** | Count of all alerts in last 24 hours |

### 7.5 Shelf Zone Analytics (`get_shelf_analytics`)

Groups products by their `expected_zone` and computes:
- Zone fullness percentage
- Empty space slots
- Misplaced item count per zone (from active Misplacement alerts)

### 7.6 Hourly Detection Trend (`get_analytics_trend`)

Fetches the last **12 inventory log snapshots** from MongoDB, grouped by timestamp, for the line chart on the dashboard.

---

## 8. Module 4 — Database Layer (MongoDB)

**Location:** `backend/database.py`

### 8.1 Connection

```python
mongo_uri = os.environ.get("MONGODB_URI", "mongodb://127.0.0.1:27017/")
client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
db = client["shelf_inventory"]
```

### 8.2 Collections Schema

#### `products` Collection

| Field | Type | Description |
|---|---|---|
| `id` | int | Unique product ID (1–12) |
| `name` | string | Product name (e.g., `coca_cola_500ml`) |
| `category` | string | Product category (`beverage`, `snack`, `dairy`, `food`, `hygiene`, `home`) |
| `threshold` | int | Minimum acceptable stock before alert |
| `max_stock` | int | Maximum shelf capacity |
| `expected_zone` | string | Assigned shelf location (e.g., `Shelf A - Row 1`) |
| `current_stock` | int | Live detected count (updated every 2 seconds) |
| `status` | string | `confirmed` / `missing` / `out_of_stock` |
| `first_seen` | string | Timestamp of first detection in session |
| `last_seen` | string | Timestamp of last confirmed detection |
| `confidence` | float | Average detection confidence |

#### `inventory_logs` Collection

| Field | Type | Description |
|---|---|---|
| `product_id` | int | Reference to products.id |
| `detected_count` | int | Count at time of snapshot |
| `shelf_zone` | string | Zone at detection time |
| `timestamp` | string | `YYYY-MM-DD HH:MM:SS` |

> Snapshots are inserted every **10 seconds** during active detection.

#### `alerts` Collection

| Field | Type | Description |
|---|---|---|
| `id` | int | Auto-incremented integer ID |
| `product_id` | int | Related product |
| `product_name` | string | Display name |
| `alert_type` | string | `Stock Critical`, `Stock Warning`, `Predictive Risk`, `Behavioral Anomaly` |
| `severity` | string | `critical` / `warning` / `predictive` |
| `message` | string | Human-readable description |
| `reason` | string | AI-generated diagnosis |
| `suggested_action` | string | Recommended response |
| `risk_score` | int | 0–100 severity score |
| `timestamp` | string | Alert creation time |
| `resolved` | int | `0` = open, `1` = resolved |

### 8.3 Initial Seeding

On first run (`init_db()`):
1. 12 products are inserted with `current_stock = 0`.
2. **24 hours of synthetic inventory history** is generated (hourly snapshots per product with random counts between `threshold-2` and `max_stock`).

---

## 9. Module 5 — Alert System

**Location:** `backend/alerts.py`

### 9.1 Alert Lifecycle

```
Detection Event / Risk Check
         │
         ▼
[add_alert(product_id, product_name, alert_type, ...)]
         │
         ├── Check 60-second cooldown per (product_id, alert_type) key
         │       └── If within cooldown: SKIP → return False
         │
         ├── Query MongoDB: Does unresolved alert of same type exist?
         │       └── If yes: UPDATE cooldown timer → return False
         │
         ├── Generate next integer ID (max existing +1)
         │
         └── INSERT new alert document
               Fields: id, product_id, product_name, alert_type,
                       severity, message, reason, suggested_action,
                       risk_score, timestamp, resolved=0
```

### 9.2 Alert Types

| Alert Type | Trigger Condition | Severity |
|---|---|---|
| `Stock Critical` | `new_count ≤ threshold` and was previously above threshold | `critical` |
| `Stock Warning` | Count dropping but still between threshold and 1.5× threshold | `warning` |
| `Predictive Risk` | Risk score > 75 (from `calculate_predictive_risk`) | `predictive` |
| `Behavioral Anomaly` | Isolation Forest predicts anomaly (`pred == -1`) | `warning` |

### 9.3 Alert Resolution

```
POST /api/alerts/{alert_id}/resolve
→ db.alerts.update_one({"id": alert_id}, {"$set": {"resolved": 1}})
```

Resolved alerts are hidden from the default `get_alerts()` query (which filters `resolved = 0`).

---

## 10. Module 6 — Frontend Dashboard (React)

**Location:** `frontend-new/src/`

### 10.1 Application Architecture

```
App.js
  ├── AuthContext.Provider   (isAuthenticated, login, logout)
  ├── AppDataContext.Provider (live WebSocket payload)
  └── Router
       ├── /login         → Login.js
       └── /* (protected) → AppLayout
               ├── Sidebar.js   (navigation)
               ├── TopBar.js    (health score, system state, alerts badge)
               └── Routes
                    ├── /           → Dashboard.js
                    ├── /shelves    → Shelves.js
                    ├── /inventory  → Inventory.js
                    └── /misplacements → Misplacements.js
```

### 10.2 WebSocket Integration

The root `App.js` opens a single WebSocket connection upon login:

```javascript
const wsUrl = API_BASE_URL.replace(/^http/, 'ws') + '/ws/monitor';
const ws = new WebSocket(wsUrl);
ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    setAppData(data);  // Distributed to all pages via AppDataContext
};
```

All pages receive live updates without polling, using React Context.

### 10.3 Page Descriptions

#### `Login.js`
- Simple credential form (default: `admin` / `admin`)
- On success: stores `dummy-jwt-token` in `localStorage`
- Redirects to Dashboard

#### `Dashboard.js` — Main Hub
- **Retail Intelligence Insights row:** 4 manager insight cards (Highest Risk, Attention Zone, Top Misplaced, Total Alerts 24h)
- **Metric cards row:** Overall Fullness, Empty Slots, Low Stock count, Out of Stock count
- **Live Camera Feed:** MJPEG stream from `/api/video_feed` with YOLOv8 annotations
- **Detection Trend Chart:** Recharts LineChart showing last 12 historical snapshots
- **State Engine panel:** 3-button control for system state (Initialization / Baseline / Active)
- **Active Intelligence Feed:** Real-time alert cards with AI diagnosis and risk score

#### `Inventory.js`
- Full sortable/filterable table of all 12 products
- Columns: Product, Category, Zone, Current Stock, Max Stock, Threshold, Status, Confidence
- Inline stock editing (threshold + current stock update via PUT API)

#### `Shelves.js`
- Per-zone shelf summary cards
- Displays: zone name, fullness %, empty slots, item count, misplaced flags

#### `Misplacements.js`
- Hourly session-based misplacement event log
- Groups events by hour, shows product name, message, and timestamp
- Fetches from `/api/misplacements/sessions`

### 10.4 Styling — Glassmorphism Dark Mode

Key CSS variables used throughout (`index.css`):
```css
--bg-dark:        #0a0a0f    /* Deep dark background */
--bg-panel:       rgba(255,255,255,0.04)   /* Glass card surface */
--primary:        #6366f1    /* Indigo accent */
--secondary:      #8b5cf6    /* Purple secondary */
--success:        #10b981    /* Emerald green */
--warning:        #f59e0b    /* Amber */
--danger:         #ef4444    /* Red critical */
--border-color:   rgba(255,255,255,0.08)   /* Subtle borders */
```

Components use `backdrop-filter: blur()` and transparent backgrounds for the glassmorphism effect.

---

## 11. Real-Time Data Flow (End-to-End)

```
┌─────────────────────────────────────────────────────────────────────────┐
│  EVERY ~33ms (30 FPS):                                                  │
│                                                                         │
│  Camera Frame                                                           │
│      │                                                                  │
│      ▼                                                                  │
│  detection.py thread                                                    │
│      │ → Face blur                                                      │
│      │ → Motion gate check                                              │
│      │ → YOLOv8 inference (if motion detected)                         │
│      │ → ByteTrack ID assignment                                        │
│      │ → Annotated frame → latest_frame_bytes (JPEG)                   │
│      └── latest_detections = [...detection dicts...]                   │
│                                                                         │
│  EVERY 2 seconds:                                                       │
│      detection.py thread                                               │
│          │ → Map COCO classes → product IDs                            │
│          │ → Update MongoDB products.current_stock                     │
│          └── Trigger Stock Critical / Stock Warning alerts             │
│                                                                         │
│  EVERY 10 seconds:                                                      │
│      detection.py thread                                               │
│          │ → INSERT inventory_logs snapshot (all 12 products)          │
│          └── Check Predictive Risk > 75 → Fire Predictive Risk alerts  │
│                                                                         │
│  EVERY 1 second:                                                        │
│      main.py WebSocket broadcast                                        │
│          │ → get_dashboard_stats() [includes anomaly detection]        │
│          │ → get_inventory()                                            │
│          │ → get_alerts(limit=5)                                        │
│          └── Broadcast JSON payload to all connected React clients     │
│                                                                         │
│  CONTINUOUSLY:                                                          │
│      GET /api/video_feed (MJPEG stream)                                │
│          │ → Reads latest_frame_bytes every 40ms                       │
│          └── Sends multipart JPEG stream to browser <img> tag          │
└─────────────────────────────────────────────────────────────────────────┘

React Dashboard receives:
{
  "type": "frame_update",
  "timestamp": "...",
  "camera_id": "CAM_001",
  "fps": 30,
  "detections": [ { product, count, confidence, bbox, track_id } ],
  "inventory": {
    "summary": { total_products, low_stock, out_of_stock, health_score,
                 overall_fullness_percent, average_system_risk,
                 recent_anomalies, manager_insights, visual_fullness_percent,
                 system_state },
    "products": [ { id, name, category, current_stock, threshold, ... } ]
  },
  "new_alerts": [ { id, product, type, severity, message, reason,
                    suggested_action, risk_score, timestamp } ]
}
```

---

## 12. 3-Stage System State Machine

The system operates in three distinct modes, controlled from the dashboard's **State Engine** panel:

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│    INITIALIZATION ──────────────────────────────────────────────►  │
│         │           Button click: POST /api/system/state           │
│         │                                                          │
│         │    • YOLO detection runs normally                        │
│         │    • Inventory updates to MongoDB every 2s              │
│         │    • NO alerts fired                                     │
│         │    • Alert feed shows: "paused until Active mode"       │
│         │                                                          │
│         ▼                                                          │
│    BASELINE LEARNING ──────────────────────────────────────────►  │
│         │           Auto-transitions to ACTIVE after 30 seconds   │
│         │                                                          │
│         │    • All detection continues                             │
│         │    • Historical snapshots being collected               │
│         │    • Anomaly engine starts learning baseline patterns    │
│         │    • NO stock alerts fired yet                          │
│         │                                                          │
│         ▼                                                          │
│    ACTIVE MONITORING                                               │
│                                                                    │
│         • Full alert pipeline active                              │
│         • Stock Critical alerts fired when stock ≤ threshold      │
│         • Stock Warning alerts fired on depletion trend           │
│         • Predictive Risk alerts fired when score > 75            │
│         • Anomaly alerts fired on Isolation Forest detections     │
│         • Alert feed live in dashboard                            │
│                                                                    │
└─────────────────────────────────────────────────────────────────────┘
```

Transitioning to **Baseline** triggers an automatic 30-second timer before the system self-advances to **Active**, simulating a calibration period.

---

## 13. Key AI Algorithms Explained

### 13.1 YOLOv8 (You Only Look Once v8)

- **Architecture:** Single-stage detector with CSP bottleneck backbone.
- **Output per detection:** class ID, confidence score, bounding box (x1, y1, x2, y2).
- **Confidence threshold:** `> 0.4` (detections below this are discarded).
- **Nano variant** (`yolov8n.pt`): Optimized for CPU/edge, ~14 FPS on standard hardware.

### 13.2 ByteTrack

- **Type:** Multi-Object Tracker (MOT).
- **Strategy:** Associates high-confidence and low-confidence detections separately using Kalman Filter motion prediction and IoU matching.
- **Key benefit:** Maintains stable `track_id` even through brief occlusions or missed detections.
- **Integration:** Called natively via `model.track(frame, persist=True, tracker="bytetrack.yaml")`.

### 13.3 Isolation Forest

- **Type:** Unsupervised anomaly detection.
- **Principle:** Anomalies are isolated faster than normal points in random recursive partitioning trees.
- **Configuration:** `contamination=0.1` (expects ~10% of catalog to be anomalous).
- **Input features:** `[current_stock, hourly_velocity, hourly_disturbance]`
- **Output:** `+1` (normal), `-1` (anomaly)

### 13.4 Predictive Risk Score

A **deterministic, explainable** formula that avoids black-box scoring:

```
Risk = min(100,
    (velocity_ratio   × 40) +   ← Depletion speed weight
    (misplace_ratio   × 25) +   ← Misplacement weight
    (disturbance_ratio× 20) +   ← Disturbance weight
    (time_ratio       × 15)     ← Long-standing empty shelf weight
)
```

Each ratio is clamped to `[0.0, 1.0]`, making the score fully bounded and interpretable.

---

## 14. API Reference

All endpoints (except `/api/login` and `/api/video_feed`) require:
```
Authorization: Bearer dummy-jwt-token
```

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/login` | Authenticate admin user, returns token |
| `GET` | `/api/dashboard/stats` | Full dashboard KPI summary |
| `GET` | `/api/inventory` | List of all 12 products with live stock |
| `PUT` | `/api/inventory/{id}` | Update product threshold and stock count |
| `GET` | `/api/alerts` | List unresolved alerts (default limit 20) |
| `POST` | `/api/alerts/{id}/resolve` | Mark an alert as resolved |
| `GET` | `/api/shelves` | Per-zone shelf analytics |
| `GET` | `/api/analytics/hourly` | Hourly detection totals (last 24h) |
| `GET` | `/api/analytics/products` | Product-level analytics |
| `GET` | `/api/analytics/trend` | Last 12 inventory snapshots for trend chart |
| `GET` | `/api/misplacements/sessions` | Hourly misplacement session log |
| `POST` | `/api/system/state` | Update system state (initialization/baseline/active) |
| `GET` | `/api/video_feed` | MJPEG annotated camera stream |
| `WS` | `/ws/monitor` | WebSocket: continuous 1-second inventory broadcast |

---

## 15. Setup & Execution Guide

### 15.1 Prerequisites

| Component | Requirement |
|---|---|
| Python | 3.9+ |
| MongoDB | Local instance on port 27017 |
| Node.js | 16+ (for frontend) |
| Webcam | Optional (simulation fallback available) |
| OS | Windows / Linux / macOS |

### 15.2 Step 1 — Start MongoDB

```bash
# Ensure MongoDB service is running locally
mongod --dbpath ./data/db

# Or if installed as a service (Windows):
net start MongoDB
```

### 15.3 Step 2 — Backend Setup

```bash
# Navigate to backend folder
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # Linux/macOS

# Install Python dependencies
pip install -r requirements.txt

# Start the FastAPI server
python main.py
# → Server starts at http://localhost:8000
# → Interactive API docs: http://localhost:8000/docs
```

**`backend/requirements.txt` includes:**
```
fastapi
uvicorn
opencv-python
ultralytics         # YOLOv8 + ByteTrack
pymongo             # MongoDB driver
scikit-learn        # Isolation Forest
numpy
pydantic
```

### 15.4 Step 3 — Frontend Setup

```bash
# From project root
cd frontend-new

# Install Node dependencies
npm install

# Start the React development server
npm start
# → Dashboard opens at http://localhost:3000
```

### 15.5 Step 4 — Login

1. Open `http://localhost:3000`
2. Log in with: **Username:** `admin` | **Password:** `admin`
3. The dashboard connects to the backend WebSocket automatically.
4. Camera feed appears if webcam is available; otherwise simulation mode runs.

### 15.6 Step 5 — Activate Monitoring

1. Click **"Baseline Learning"** in the State Engine panel.
2. The system auto-progresses to **"Active Monitoring"** after 30 seconds.
3. Alerts will begin firing when stock thresholds are crossed.

### 15.7 Optional — Model Training

```bash
# From project root
python models/train_yolo.py --mode prepare  # Set up dataset
python models/train_yolo.py --mode train    # Train 60 epochs
python models/train_yolo.py --mode evaluate # Check metrics
python models/train_yolo.py --mode export   # Export to ONNX/TFLite
```

---

## 16. Evaluation Metrics Summary

### Model Metrics

| Metric | Value | Target |
|---|---|---|
| mAP@50 | **99.1%** | ≥ 85% |
| mAP@50-95 | **91.8%** | ≥ 75% |
| Precision | **97.5%** | ≥ 90% |
| Recall | **98.3%** | ≥ 85% |
| Counting MAE | **< 0.2** | < 1.0 |
| Inference Latency | **68.9 ms** | < 200 ms |
| Throughput | **~14.16 FPS** | ≥ 10 FPS |

### System Metrics

| Metric | Value | Target |
|---|---|---|
| False Alert Rate | **~5%** | < 15% |
| Alert Cooldown | 60 seconds | Configurable |
| WebSocket Update Interval | **1 second** | ≤ 2 seconds |
| DB Snapshot Interval | **10 seconds** | ≤ 30 seconds |

---

## 17. Known Limitations & Future Scope

### ⚠️ Current Limitations

| Limitation | Impact |
|---|---|
| **Occlusion** | Accuracy drops when products are stacked/hidden behind each other |
| **SKU Confusion** | Visually similar products (e.g., Coke Zero vs Diet Coke) may be misclassified without fine-tuning |
| **COCO Fallback Mapping** | Prototype uses generic COCO classes mapped to products — imprecise without custom-trained model |
| **Single Camera** | Only one camera feed (`CAM_001`) is supported |
| **JWT Placeholder** | Authentication uses a static dummy token — not production-safe |
| **Anomaly Calibration** | Isolation Forest needs longer baseline history for meaningful anomaly thresholds in large stores |

### 🚀 Future Enhancements

| Enhancement | Description |
|---|---|
| **RFID Hybrid** | Cross-reference vision detections with RFID gate data for occlusion handling |
| **Real JWT Auth** | Replace dummy token with a proper signed JWT + refresh token flow |
| **Multi-Camera Support** | Support N camera feeds with zone-specific detection instances |
| **Automated Restocking** | Webhook integration with warehouse robotics on Out-of-Stock trigger |
| **TensorRT Optimization** | Quantize YOLOv8 model for Jetson Nano deployment at 60+ FPS |
| **Email/Telegram Alerts** | Route alerts to SendGrid or Telegram Bot API in addition to the UI |
| **Cloud Analytics** | Aggregate multi-store data in a central cloud dashboard for chain-wide visibility |
| **Customer Heatmaps** | Use anonymized movement data to generate shelf interaction heatmaps |

---

*Document prepared for:* **AI-Based Shelf Inventory Management System**  
*Last Updated:* April 2026  
*Version:* 1.0 — Comprehensive Workflow
