# SmartShelf AI - Architecture & Workflow

## High-Level Architecture Diagram
The system follows an edge-to-cloud decoupled architecture where visual inference operates asynchronously from the user-facing web dashboard.

```mermaid
graph TD
    classDef hardware fill:#0f172a,stroke:#3b82f6,stroke-width:2px,color:#fff
    classDef ai fill:#4c1d95,stroke:#8b5cf6,stroke-width:2px,color:#fff
    classDef storage fill:#064e3b,stroke:#10b981,stroke-width:2px,color:#fff
    classDef backend fill:#1e3a8a,stroke:#3b82f6,stroke-width:2px,color:#fff
    classDef frontend fill:#3f3f46,stroke:#a1a1aa,stroke-width:2px,color:#fff

    subgraph "Edge Inference Device"
    Cam(Live Camera Feed) ::: hardware
    YOLO(YOLOv8 Detection) ::: ai
    ByteTrack(Temporal Tracking) ::: ai
    
    Cam --> |Frames| YOLO
    YOLO --> |Detections| ByteTrack
    end

    subgraph "Intelligence Engine"
    Risk(Predictive Risk Engine) ::: ai
    Anomaly(Isolation Forest) ::: ai
    AlertGen(Explainable Alerts) ::: ai

    ByteTrack --> |Stable Detections| Risk
    ByteTrack --> |Activity| Anomaly
    Risk --> AlertGen
    Anomaly --> AlertGen
    end

    subgraph "Data Layer"
    Mongo[(MongoDB)] ::: storage
    
    AlertGen --> |Write Events| Mongo
    ByteTrack --> |Historical Snapshots| Mongo
    end

    subgraph "Web Application"
    FastAPI(FastAPI REST/WS) ::: backend
    Dashboard(React Dashboard) ::: frontend

    Mongo --> |Read| FastAPI
    FastAPI <--> |JSON / WebSockets| Dashboard
    Cam --> |MJPEG Stream| FastAPI
    FastAPI --> |Video Feed| Dashboard
    end
```

---

## Intelligence Workflow

How the AI actively monitors and interprets retail anomalies in real-time.

```mermaid
sequenceDiagram
    autonumber
    participant Camera
    participant DetectionLoop as YOLO+ByteTrack
    participant InventoryEngine as AI Intelligence Engine
    participant MongoDB
    participant WebDashboard as React UI

    Camera->>DetectionLoop: Captures raw physical frame
    Note over DetectionLoop: Applies Privacy Face-Blur
    DetectionLoop->>DetectionLoop: YOLOv8 Inference on Frame
    DetectionLoop->>InventoryEngine: Sends stable product counts via ByteTrack
    
    InventoryEngine->>MongoDB: Queries baseline (last 1 hour stats)
    
    rect rgb(30, 41, 59)
    Note over InventoryEngine: Predictve Risk Check
    InventoryEngine->>InventoryEngine: Calculate (Velocity*40 + Misplacement*25...)
    end

    rect rgb(30, 41, 59)
    Note over InventoryEngine: Behavioral Anomaly Check
    InventoryEngine->>InventoryEngine: Predict IsolationForest(CurrentStock, Velocity, Disturbance)
    end

    InventoryEngine->>MongoDB: Write Explainable Alert (Risk, Reason, Action)
    InventoryEngine->>WebDashboard: Broadcast via WebSocket
    WebDashboard->>WebDashboard: Update Dashboard Manager Insights & Alerts
```

---

## Core Modules Description

1. **Detection Module:** YOLO-based object detection framework localized for physical product recognition.
2. **Tracking Module:** ByteTrack integrates temporal consistency, preventing flickering and ghostly object detections across video frames.
3. **Privacy Filter:** Real-time Haar Cascade facial mapping obscures customer identities instantly upon detection.
4. **Risk Scoring Engine:** Determines proactive restock importance by prioritizing shelves experiencing high displacement velocity or rapid disturbances.
5. **Anomaly Engine:** Unsupervised Isolation Forest model that passively maps normal shelf flow and triggers warnings automatically upon unnatural behaviors (e.g. sweep-the-shelf theft).
6. **Alert Engine:** Compiles triggers into explainable formats, issuing specific Reasons and Actions.
7. **FastAPI & React Layer:** Delivers low-latency real-time visualizations and KPI monitoring capabilities to store administrators securely via JWT over WebSockets/REST.
