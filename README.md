# SmartShelf AI: AI-Powered Shelf Monitoring and Inventory Intelligence System

A retail intelligence system designed to automate manual inventory tracking and replace it with real-time, explainable AI analytics. By leveraging edge computer vision, temporal tracking, predictive analytics, and behavioral anomaly detection, SmartShelf AI generates actionable insights for modern retail administrators.

---

## 🎯 Problem Statement

Traditional retail spaces struggle with operational blindspots such as:
- **Silent stock depletion**: Shelves go empty without immediate staff awareness.
- **Misplaced products**: Customers frequently abandon goods in incorrect zones, leading to stock discrepancies.
- **Delayed staff response**: Manual shelf auditing is inherently inefficient and error-prone.
- **Inaccurate monitoring**: Retailers lack granular insights into rapid stock disturbances and unusual item removal behaviors.

**SmartShelf AI** solves this by bridging the gap between physical retail space and digital management. It uses continuous real-time video feeds interpreted by advanced AI modules to generate explainable alerts before a problem impacts a customer.

---

## ✨ System Features

* **Visual Inventory Tracking:** Real-time YOLOv8 recognition integrated with ByteTrack for high-retention product tracking.
* **Intelligent Alerts:** Gated 3-stage reporting (`Initialization`, `Baseline`, `Active Monitoring`) ensures false positives are ignored.
* **Manager Reporting Insights:** Top Misplaced Product, Attention Zones, and Predictive Risk prioritization dashboards.
* **Behavioral Anomaly Engine:** Unsupervised Isolation Forest detection spots unnatural disturbance patterns instantly.
* **Algorithmic Risk Scoring:** Mathematical computation of threat levels using Depletion Velocity and Disturbance Ratios.
* **Face-Blurring Privacy:** Native OpenCV Haar cascades obscure customer identities at the edge before recording or analytics processing.
* **Premium Glassmorphism Dashboard:** Real-time WebSocket connectivity seamlessly integrated with React & Recharts.

---

## 🏗️ Technology Stack

1. **FastAPI (Backend):** High-performance Python async backend providing REST and MJPEG WebSocket streams.
2. **MongoDB (Database):** NoSQL document store flexible enough to handle evolving AI telemetry logs and alerts.
3. **React.js & Lucide (Frontend):** Responsive, dynamic Single Page Application featuring dark-mode glass styling.
4. **Ultralytics YOLOv8:** State-of-the-art computer vision models fine-tuned for edge object detection.
5. **ByteTrack:** Highly robust multi-object tracking protocol to prevent ID switches and ghost-counting.
6. **Scikit-Learn (Analytics):** Machine learning module handling the Isolation Forest anomaly recognition pipeline.

---

## 🗺️ Project Architecture

A decoupled edge-to-cloud architecture allows the intense detection loop to run asynchronously from the fast REST interface, minimizing bottlenecking.

*(For detailed visual breakdown, see [docs/architecture_document.md](docs/architecture_document.md) containing full Mermaid diagrams.)*

---

## 📂 Folder Structure

```
SmartShelf-AI/
├── backend/                  # FastAPI & AI Engine
│   ├── main.py               # REST Endpoints & WebSocket Manager
│   ├── detection.py          # YOLOv8 + ByteTrack & Face Blur
│   ├── inventory_engine.py   # Machine Learning Risk & Analytics
│   ├── database.py           # MongoDB Integration
│   └── yolov8n.pt            # Pretrained Model File
│
├── frontend-new/             # React App Workspace
│   ├── src/                  # React Source Code
│   │   ├── api.js            # JWT Validation wrapper
│   │   ├── config.js         # API Base Environment handling
│   │   ├── pages/            # Dashboard Route Components
│   │   └── index.css         # Glassmorphism Stylesheet
│   ├── public/               # HTML Asset Bundles
│   └── package.json          # Node Dependencies
│
├── docs/                     # Diagram Definitions
└── README.md                 # Project Overview
```

---

## 🚀 Installation & Setup

1. **Database Requirements:**
   Install MongoDB locally and ensure it is running on `mongodb://127.0.0.1:27017/`. (Alternatively, set a different path in your environment).

2. **Backend Setup:**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # Or `venv\Scripts\activate` on Windows
   pip install -r requirements.txt
   python main.py
   ```
   > The API will launch on `http://localhost:8000`

3. **Frontend Setup:**
   ```bash
   cd frontend-new
   npm install
   npm start
   ```
   > The React dashboard will automatically open on `http://localhost:3000`

---

## 🔮 Future Scope

While the prototype performs flawlessly in controlled simulations, future enhancements can adapt it for large commercial scaling:
- **RFID Camera Hybrids:** Cross-referencing computer vision telemetry with RFID gateways to handle massive occlusion (e.g. products behind products).
- **Automated Restocking Pipelines:** Connecting the API webhook to automated warehouse robotics systems to automatically signal out-of-stock fulfillments.
- **Edge Deployment Optimization:** Quantizing the YOLOv8 model via TensorRT to run directly on Jetson Nano clusters.
- **Cross-Referenced Branch Analytics:** A central cloud system analyzing data streams from thousands of distinct retail nodes globally.

---

## ⚠️ Known Limitations

For honest capability presentation:
- **Occlusion Limits:** Detection accuracy can drop significantly depending on camera angles and poor lighting geometry.
- **Similarity Confusion:** Highly structurally similar SKUs (e.g., Coke Zero vs Diet Coke) may challenge pure YOLOv8 accuracy without fine-grained model tweaking.
- **Scale Simulation:** The current anomaly threshold algorithms are mathematically tuned for small prototype zones and would require significantly longer baseline calibration times in a true super-retail environment.
