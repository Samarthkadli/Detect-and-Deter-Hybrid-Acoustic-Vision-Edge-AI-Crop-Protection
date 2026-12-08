# Detect and Deter: Hybrid Acoustic-Vision Edge AI with Ultrasonic Sound Emission for Bird and Animal Crop Protection

A production-grade full-stack research dashboard and edge telemetry fusion server built for M.Tech Capstone Evaluation. The platform fuses TinyML acoustic inferences (ESP32-S3 + INMP441 I2S microphone) with computer-vision verification (Raspberry Pi 4/5 + Pi Camera v2) to drive species-specific non-lethal deterrents and segment site-level wildlife intrusion episodes.

---

## Architecture & Folder Structure

```
capstonprojectmtech/
├── backend/
│   ├── app.py              # Flask REST + SSE server, SQLite persistence, Fusion & Habituation Engine
│   ├── simulator.py        # Standalone CLI telemetry generator (mimics ESP32 + RPi HTTP payloads)
│   ├── requirements.txt    # Python dependencies (flask, flask-cors, requests)
│   └── events.db           # Auto-created SQLite database pre-seeded with 12 historical episodes
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js      # Proxies /api/* to http://localhost:5001
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── components/
│       │   ├── Sidebar.jsx
│       │   ├── TopBar.jsx
│       │   ├── KpiRow.jsx
│       │   ├── SiteTimelineTable.jsx
│       │   ├── FusionInspector.jsx
│       │   ├── AnalyticsView.jsx
│       │   └── SimulatorDrawer.jsx
│       └── utils/formatters.js
└── README.md
```

---

## Fusion State Machine & Deterrence Rules

All telemetry arrives via `POST /api/events` as standardized JSON so simulated scripts and physical ESP32/Raspberry Pi boards share the exact same ingestion contract:

```json
{
  "node_id": "Node-01-NorthField",
  "timestamp": "2026-12-08T13:15:00Z",
  "species": "dog",
  "audio_conf": 0.92,
  "vision_conf": 0.89,
  "pir_triggered": true,
  "latency_ms": 159,
  "edge_metrics": {
    "esp32_ram_kb": 14.8,
    "esp32_flash_kb": 52.4,
    "audio_ms": 51,
    "vision_ms": 108
  }
}
```

### Server-Side Logic (`backend/app.py`)
1. **Verified Trigger (`FUSED`):** Deterrent activates **only** when `(audio_conf >= 0.75 AND vision_conf >= 0.70)` **OR** `repeated_detection_count >= 2` within a `10s` window.
2. **Species-Specific Actuation:**
   - `dog` → `Ultrasonic Sweep (22–25 kHz)`
   - `bird` → `Audible Distress Pattern (3.5 kHz)`
3. **Adaptive Habituation Loop:** If the same animal remains detected after `N = 8` seconds, `attempt_count` escalates automatically:
   - `Attempt 1: Standard` → `Attempt 2: Frequency Shift` → `Attempt 3: Pulse Modulation`
4. **False Alarm Suppression (`LOGGED_ONLY`):** Single-sensor triggers where `vision_conf < 0.70` and no repeat occurs are logged as `"Suppressed (Unverified)"` with `deterrent_fired = false`.
5. **Site-Level Segmentation (`GET /api/site-events`):** Consecutive same-species detections on a node are grouped into episodes tracking `arrival_time`, `peak_time`, `departure_time` (`"Active"` until clear for `>15s`), `duration_sec`, `deterrent_used`, `adaptations_count`, and `outcome`.

---

## Quick Start

### 1. Start the Backend (Flask + SQLite)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

The backend listens on `http://localhost:5001`, initializes `events.db`, and seeds **12 realistic historical site-level episodes** on first run.

### 2. Start the Frontend (React + Vite + Tailwind)

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## Running Live Evaluation Demos

You can trigger all 4 demo scenarios directly from the **Demo Simulator** toolbar on the dashboard, from the **"Simulate Live Event"** drawer, or from the CLI using `simulator.py`:

```bash
cd backend
source .venv/bin/activate

# Scenario A: Stray Dog Intrusion (Audio + Vision Agree -> Ultrasonic Fired -> Animal Leaves)
python simulator.py --scenario A

# Scenario B: Persistent Bird Flock (Adapts at N=8s -> Frequency Shift -> Birds Depart)
python simulator.py --scenario B

# Scenario C: Ambient Wind / Distant Bark (Audio Only -> False Alarm Suppressed)
python simulator.py --scenario C

# Scenario D: Automated 2-Minute Realistic Field Stream
python simulator.py --scenario D
```

---

## Key API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/events` | Ingest raw ESP32 + RPi JSON telemetry & run fusion state machine |
| `GET` | `/api/events` | List raw detections (`?limit=50`) |
| `GET` | `/api/site-events` | List segmented site-level episodes (`?species=&outcome=&node_id=`) |
| `GET` | `/api/dashboard` | Unified KPIs, site events, analytics, and simulator state |
| `GET` | `/api/analytics` | Single-sensor vs. fused comparison, hourly trends, edge footprint |
| `GET` | `/api/export?format=csv\|json` | Download site-level evaluation report (`CSV` or `JSON`) |
| `GET` | `/api/stream` | Server-Sent Events (SSE) stream for live dashboard updates |
| `POST` | `/api/simulate/scenario` | Trigger built-in Scenario `A`, `B`, `C`, or `D` |
| `POST` | `/api/reset-demo` | Restore database to the 12 seeded historical episodes |
