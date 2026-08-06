# Pulse — Real-Time Brand Reputation Tracker

A real-time system to detect and analyze the current reputation and
popularity of a brand across multiple social media platforms.

**Tools & technologies:** Python, React.js, Pandas, NumPy, FastAPI,
WebSockets, REST APIs. Sentiment analysis is lexicon-based out of the
box and designed as a drop-in swap point for a Hugging Face
transformer model. Username/account cross-referencing is a documented
extension point for Sherlock-style OSINT lookups (see below).

## What it does

- **Sentiment & stance analysis** — classifies every mention as
  positive, negative, or neutral (`backend/sentiment.py`).
- **Entity extraction** — pulls the brand and any competitor names out
  of each mention's text (`backend/generator.py::_extract_entities`).
- **Hashtag trend analysis** — tracks hashtag volume and engagement
  over time.
- **Graph network analysis** — classifies accounts as **hub** (high-reach
  repeat poster), **bridge** (posting across 3+ platforms), or **fringe**
  (small, isolated, negative), and flags **coordinated** negative
  activity when a hashtag gets hit by multiple negative posts at once.
- **Engagement analytics** — pandas/numpy-powered breakdown of
  engagement by platform and sentiment distribution
  (`backend/analytics.py`, `GET /api/analytics`).
- **Threshold-based alert system** — fires when negative mentions cross
  a configurable share of the recent rolling window
  (`ALERT_THRESHOLD` in `store.py`).
- **Real-time interactive dashboard** — React frontend, live over
  WebSocket, dark/light mode, refresh-on-demand.

## Structure

```
backend/
  main.py            FastAPI app (REST + WebSocket)
  generator.py         Mock multi-platform mention generator (swap for real APIs)
  sentiment.py           Lexicon-based sentiment analyzer (swap for a HF model)
  analytics.py              Pandas/NumPy engagement analytics
  store.py                    In-memory aggregation: counts, influencers, hashtags, alerts
  data/sample_mentions.json     Example dataset
  requirements.txt

frontend/
  src/App.js               Layout, theme state, WebSocket wiring
  src/api.js                 REST + WebSocket client
  src/components/              Header, StatsRow, SentimentPulse, InfluencerLeaderboard,
                                PlatformDistribution, LiveFeed, TrendingHashtags, NetworkAlerts
  src/styles.css                Dark + light theme
```

## Run the backend

```
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Run the frontend

```
cd frontend
npm install
npm start
```

Opens at http://localhost:3000, talking to the API at
http://localhost:8000 (configurable in `frontend/.env`).

## API

| Method | Path              | Purpose                                  |
|--------|-------------------|-------------------------------------------|
| GET    | `/api/health`     | Health check                              |
| GET    | `/api/state`      | Current snapshot for the tracked brand    |
| GET    | `/api/analytics`  | Pandas-powered engagement breakdown       |
| POST   | `/api/track`      | `{"brand": "..."}` — start tracking a brand |
| POST   | `/api/refresh`    | Pull a fresh batch of mentions on demand  |
| WS     | `/ws`              | Live snapshot pushed on every new mention |

## Swapping in real data sources

Replace `generator.next_mention()` with real calls to the X API, Reddit
API, Instagram Graph API, LinkedIn API, YouTube Data API, and a news
API — keep the returned dict shape the same and nothing else needs to
change. Swap `sentiment.analyze()` for a Hugging Face
`transformers` pipeline the same way. For cross-platform account
resolution on flagged hub/bridge accounts, `sherlock-project` can be
run out-of-band on a `username` and the results attached to that
author's profile in `store.py`.
