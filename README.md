# Pulse — Real-Time Brand Reputation Tracker
---
## Description
A real-time system built to detect and analyze the current reputation and popularity of a brand across multiple social media platforms. **Pulse** ingests mentions from six+ platforms, runs sentiment & stance classification, extracts entities and hashtags, performs graph-based network analysis to surface influencers and coordinated activity, and streams everything live to an interactive dashboard.

Built end-to-end: **Python/FastAPI backend, React frontend, WebSocket live feed, Pandas/NumPy analytics engine.**

![Project Preview](frontend/src/assets/Screenshot1.png)

**Live demo:** [pulse-mayankbelwanshi.vercel.app](https://pulse-reputation.vercel.app/)

**API:** [pulse-backend.onrender.com](https://pulse-backend-b3dq.onrender.com)

---
## Features

- **Sentiment & stance analysis** — classifies every mention positive, negative, or neutral
- **Entity extraction** — pulls the brand and competitor names out of mention text
- **Hashtag trend analysis** — tracks hashtag volume and engagement over time
- **Graph network analysis** — flags accounts as **hub** (high-reach repeat poster), **bridge** (cross-platform poster), or **fringe** (isolated negative account), and detects **coordinated** negative activity around a hashtag
- **Engagement analytics** — Pandas/NumPy breakdown of engagement by platform and sentiment distribution
- **Threshold-based alert system** — fires when negative mentions cross a configurable share of the recent rolling window
- **Real-time dashboard** — pushed live over WebSocket, dark/light mode, on-demand refresh

![Dashboard](frontend/src/assets/Screenshot2.png)
![Live feed , Hastags & Alerts](frontend/src/assets/Screenshot4.png)
![Platform distribution](frontend/src/assets/Screenshot3.png)

---
## Tech Stack

- **Backend:** Python, FastAPI, WebSockets, Pandas, NumPy, Pydantic
- **Frontend:** React.js, Recharts, react-icons, lucide-react
- **Deployment:** Vercel (frontend), Render (backend)
- **Data:** Simulated multi-platform ingestion (schema-compatible with real API sources)

---
## Project Structure
```text
pulse/
│
├── backend/
│   ├── main.py                 FastAPI app — REST + WebSocket
│   ├── generator.py             Multi-platform mention generator
│   ├── sentiment.py               Lexicon-based sentiment engine
│   ├── analytics.py                 Pandas/NumPy engagement analytics
│   ├── store.py                       In-memory aggregation & network analysis
│   ├── data/sample_mentions.json        Example dataset
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.js               Layout, theme state, WebSocket wiring
│   │   ├── api.js                 REST + WebSocket client
│   │   ├── utils.js                 Icon maps, formatters
│   │   ├── styles.css                Dark + light themes
│   │   └── components/
│   │       ├── Header.js
│   │       ├── StatsRow.js
│   │       ├── SentimentPulse.js
│   │       ├── InfluencerLeaderboard.js
│   │       ├── PlatformDistribution.js
│   │       ├── LiveFeed.js
│   │       ├── TrendingHashtags.js
│   │       └── NetworkAlerts.js
│   └── package.json
│
└── README.md
```

---
## System Architecture

1. `generator.py` simulates mentions arriving from X, Instagram, Reddit, YouTube, News, TikTok, LinkedIn, Facebook, and Forums every ~2.2s
2. `sentiment.py` scores each mention positive / neutral / negative
3. `store.py` maintains rolling aggregates — sentiment trend, top influencers (reach × engagement), platform distribution, trending hashtags, and network alerts
4. `analytics.py` computes engagement analytics (avg/total engagement per platform, sentiment distribution) using Pandas
5. Every new mention is broadcast to all connected clients over `/ws` as a full snapshot — the frontend just renders whatever it's given
6. React frontend subscribes over WebSocket, falls back to REST polling on reconnect, and re-syncs on demand via a **Refresh** button

![Live Feed](frontend/src/assets/Screenshot2.png)

---
## API Reference

| Method | Path              | Purpose                                     |
|--------|-------------------|----------------------------------------------|
| GET    | `/api/health`     | Health check                                 |
| GET    | `/api/state`      | Current snapshot for the tracked brand       |
| GET    | `/api/analytics`  | Pandas-powered engagement breakdown          |
| POST   | `/api/track`      | `{"brand": "..."}` — start tracking a brand  |
| POST   | `/api/refresh`    | Pull a fresh batch of mentions on demand     |
| WS     | `/ws`              | Live snapshot pushed on every new mention    |

---
## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/MayankBelwanshi30/PULSE.git
cd PULSE
```

### 2. Run the backend
```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3. Run the frontend
```bash
cd frontend
npm install
npm start
```

Frontend runs at `http://localhost:3000`, talking to the API at `http://localhost:8000` (configurable via `REACT_APP_API_URL` in `frontend/.env`).

---
## Deployment

- **Frontend** deployed on **Vercel** (Create React App preset, root directory `frontend`)
- **Backend** deployed on **Render** (Web Service, root directory `backend`, start command `uvicorn main:app --host 0.0.0.0 --port $PORT`)
- Connected via the `REACT_APP_API_URL` environment variable on Vercel, pointing to the Render service URL

---
## Future Improvements

- Swap the mock generator for live X, Reddit, Instagram, LinkedIn, and YouTube APIs
- Replace the lexicon-based sentiment engine with a Hugging Face transformer model
- Persist aggregation state to Postgres/Redis instead of in-memory storage
- Add OSINT-style cross-platform account resolution on flagged hub/bridge accounts
- Historical trend view beyond the live rolling window
- Auth + multi-tenant brand tracking
- Dockerize both services for one-command local spin-up

---
## Learning Outcomes

- Designing a full-stack real-time system with WebSocket-driven state sync
- Building a lightweight NLP pipeline (sentiment, entity extraction) without heavy ML dependencies
- Applying graph-analysis heuristics (hub/bridge/fringe/coordinated) to social data
- Structuring a FastAPI backend around a clean, swappable data-source contract
- Theming a React dashboard with CSS custom properties for dark/light mode
- Deploying a split frontend/backend architecture across two platforms (Vercel + Render)
