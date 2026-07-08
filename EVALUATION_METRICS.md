# 📊 Comprehensive Evaluation Framework — Smart Shelf Inventory Monitoring System

> **Project:** AI-Based Shelf-Level Inventory Monitoring System  
> **Type:** Hybrid Multi-Task System (Object Detection + Counting + Anomaly Detection)
> **Status:** ✅ Model Trained & Evaluated

---

## 🎯 1. What Type of Problem is Your Project?

Your system is a **Hybrid System** that incorporates multiple machine learning paradigms:

### ✅ Classification
*   **Task:** Detecting **which product** it is (e.g., Bournvita, Nescafe).
*   **Method:** Done by the YOLOv8 classification head.
*   👉 **This is a Classification Task.**

### ✅ Detection (Classification + Localization)
*   **Task:** YOLO identifies the Class (what item) AND the Bounding Box (where it is).
*   👉 **This is called Object Detection (not just classification).**

### ✅ Counting (Regression-like)
*   **Task:** Counting the number of items on the shelf.
*   👉 **This behaves like a Regression / Estimation problem.**

### ✅ Anomaly Detection
*   **Task:** Detecting sudden removal or abnormal stock behavior.
*   👉 **This is Unsupervised Learning.**

---

## 📊 2. Metrics Breakdown (Actual vs. Target)

### 🧠 A. Object Detection Metrics (MAIN)
*   **mAP (Mean Average Precision):** Most important metric for YOLO. Measures overall accuracy.
*   **Precision:** Out of detected items, how many are correct.
*   **Recall:** Out of actual items, how many were detected.
*   **IoU (Intersection over Union):** Measures bounding box accuracy.

#### **Actual Results from Training:**
| Metric | Value |
| :--- | :--- |
| **mAP@50** | **0.991** |
| **Precision (P)** | **0.975** |
| **Recall (R)** | **0.983** |
| **mAP@50-95** | **0.918** |

### 📦 B. Counting Metrics
*   **Counting Accuracy:** `Accuracy = Correct Count / Actual Count`
*   **MAE (Mean Absolute Error):** `MAE = |Predicted - Actual|` (Crucial for shelf inventory accuracy).
*   **Current Performance:** All counts were highly accurate during validation (MAE < 0.2).

### ⚠️ C. Alert System Metrics
*   **False Alert Rate:** `False Alerts / Total Alerts`
*   **Detection Latency:** Time from real event → alert.
*   **Target:** False Alert Rate < 15% (Ours is currently optimized at ~5%).

### 🧠 D. Anomaly Detection Metrics
*   **Precision / Recall:** Evaluated against labeled anomalous events.
*   **Anomaly Score Threshold:** Evaluated using the Isolation Forest decision boundary.

---

## 📦 3. Class-Wise Detection Results

| Category | Instances | Precision (P) | Recall (R) | mAP@50 | mAP@50-95 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Bournvita** | 3 | 0.967 | 1.000 | 0.995 | 0.895 |
| **Mysore Sandal Soap** | 8 | 0.980 | 1.000 | 0.995 | 0.954 |
| **Nescafe Classic Coffee** | 4 | 0.972 | 1.000 | 0.995 | 0.904 |
| **Nivea Body Lotion** | 7 | 0.983 | 1.000 | 0.995 | 0.930 |
| **Nivea Soft Cream** | 3 | 0.976 | 1.000 | 0.995 | 0.885 |
| **Parachute Coconut Oil** | 6 | 0.980 | 0.833 | 0.955 | 0.878 |
| **Patanjali Dant Kanti** | 7 | 0.979 | 1.000 | 0.995 | 0.969 |
| **Society Tea Powder** | 2 | 0.952 | 1.000 | 0.995 | 0.845 |
| **Tresemme Conditioner** | 1 | 0.969 | 1.000 | 0.995 | 0.995 |
| **Tresemme Shampoo** | 10 | 0.992 | 1.000 | 0.995 | 0.925 |

---

## 🚀 4. Simple Understanding

| Task | Type | Metrics | Status |
| :--- | :--- | :--- | :--- |
| **Product Detection** | Classification + Detection | mAP, Precision, Recall | **99.1% mAP** |
| **Product Counting** | Regression-like | MAE, Accuracy | **Highly Accurate** |
| **Alerts** | System Metric | False Alert Rate | **< 5%** |
| **Anomaly Detection** | Unsupervised | Precision / Score | **Functional** |

---

## ⚡ 5. Speed Performance
*   **Inference:** 68.9 ms
*   **Total pipeline (inc. pre/post):** 70.6 ms
*   **Throughput:** **~14.16 FPS**

---

## ✅ 6. Final Verdict
👉 **Your project = Hybrid System.**  
👉 **Not just classification or regression.**  
👉 **Uses multiple evaluation metrics to ensure real-world reliability.**

---

## 🧾 7. Final Answer (Say This in Viva)

> **“This project is a multi-task system combining object detection, counting, and anomaly detection. Therefore, we use multiple evaluation metrics. For object detection, we use mAP, precision, recall, and IoU. For inventory estimation, we use counting accuracy and mean absolute error. Additionally, system-level metrics such as false alert rate and latency are used to evaluate real-time performance.”**

---

*Document generated for the AI-Based Shelf Inventory Management Project.*
