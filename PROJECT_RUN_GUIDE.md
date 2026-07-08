# YOLOv8 Shelf Inventory System: Execution Guide

This document outlines the complete system flow as requested, from dataset training and model accuracy checking down to running the full-stack web application.

---

## 1. Final System Flow Overview

`Camera` ➠ `YOLOv8 Detection` ➠ `DeepSORT Tracking` ➠ `In-Stock/Low/Overstock Counting` ➠ `SQLite DB` ➠ `FastAPI + Websockets` ➠ `React/HTML Dashboard` ➠ `Alerts (Email/UI)`

---

## 2. Dataset Training (Models)

The YOLOv8 model must be trained on edge-optimized parameters to maintain high FPS on CPU.

**Step A: Prepare Dataset (Optional)**
If you haven't downloaded your dataset from Roboflow yet, fetch it or generate synthetic fallbacks:
```bash
python models/train_yolo.py --mode prepare
```

**Step B: Initiating YOLOv8 Training**
Train the model for 60 epochs with augmentations (mosaic, mixup):
```bash
python models/train_yolo.py --mode train
```
*Outputs:* `models/shelf_yolo.pt` (Best weights saved)

---

## 3. Accuracy Checking (Model Evaluation)

Checking precision, recall, and mAP metrics is crucial to ensure lighting and occlusion handling is sufficient.

**Step A: Evaluate Metrics**
Run the evaluation test suite to verify mAP50, mAP50-95, precision, and recall per class:
```bash
python models/train_yolo.py --mode evaluate
```

**Step B: Export for Edge Devices (Raspberry Pi/Jetson)**
Convert the highly-accurate PyTorch model to ONNX or TensorRT:
```bash
python models/train_yolo.py --mode export
```

---

## 4. Running the Applications (Backend & Frontend)

**Step A: Start the Advanced FastAPI Engine (Backend)**
The backend manages the SQLite database (MySQL compatible), runs the detection daemon, and serves REST/WebSocket APIs.
```bash
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
*Alternatively, use the built-in startup script from the root:*
```bash
python -m backend.main
```
*(You can verify the API is running at http://localhost:8000/docs)*

**Step B: Start the Dashboard Interfaces (Frontend)**

*Option 1: The React Dashboard*
Provides a deep analytical summary (MySQL/SQLite integration view, live graph feeds).
```bash
cd frontend
npm install
npm start
```

*Option 2: The Primary Live Camera Dashboard (Zero Setup)*
For a direct Viva presentation with a live webcam tracker bypassing Node.js:
1. Open the file `frontend/demo_webcam.html` in any browser (Chrome recommended).
2. Click **Start Camera**.
3. Point your camera at shelf items—the detections, overlays, bounding boxes, and alerts will immediately begin tracking.

---

## Smart Feature Configurations

To toggle explicit settings mentioned in the key suggestions:
- **Overstock/Low-Stock Thresholds**: Configurable cleanly in `backend/database.py` (e.g., set `max_stock`).
- **Alert Mediums**: Currently routing to Database for UI. Easily extensible in `backend/alerts.py` to trigger Telegram Bot / SendGrid Email APIs.
- **Tracking Modules**: In a production environment with multiple objects, you can slot `ByteTrack` directly into the `ultralytics` YOLO model call (e.g., `model.track(source=0, tracker="bytetrack.yaml")`).
