"""Brand Reputation Monitor — backend.

Run:
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000

Endpoints:
    GET  /api/health
    GET  /api/state                 -> current snapshot for the tracked brand
    POST /api/track   {"brand": ""} -> start/switch tracking a brand
    POST /api/refresh               -> pull a fresh batch of mentions on demand
    WS   /ws                        -> live snapshot pushed on every new mention
"""

import asyncio
from typing import List

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from generator import next_mention
from store import BrandStore
from analytics import engagement_analytics

app = FastAPI(title="Brand Reputation Monitor API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DEFAULT_BRAND = "Solene"
store = BrandStore(DEFAULT_BRAND)


class TrackRequest(BaseModel):
    brand: str


class ConnectionManager:
    def __init__(self):
        self.active: List[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.active:
            self.active.remove(ws)

    async def broadcast(self, payload: dict):
        dead = []
        for ws in self.active:
            try:
                await ws.send_json(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


manager = ConnectionManager()


async def _emit_new_mention(force_label: str | None = None):
    m = next_mention(store.brand, force_label)
    store.add_mention(m)
    await manager.broadcast({"type": "snapshot", "data": store.snapshot()})


async def _generation_loop():
    while True:
        await asyncio.sleep(2.2)
        await _emit_new_mention()


@app.on_event("startup")
async def startup():
    asyncio.create_task(_generation_loop())


@app.get("/api/health")
async def health():
    return {"ok": True}


@app.get("/api/state")
async def get_state():
    return store.snapshot()


@app.get("/api/analytics")
async def get_analytics():
    return engagement_analytics(list(store.mentions))


@app.post("/api/track")
async def track(req: TrackRequest):
    global store
    brand = req.brand.strip() or DEFAULT_BRAND
    store = BrandStore(brand)
    await manager.broadcast({"type": "snapshot", "data": store.snapshot()})
    return {"ok": True, "brand": brand}


@app.post("/api/refresh")
async def refresh():
    """Pull a fresh batch of mentions on demand (e.g. user hits Refresh)."""
    for _ in range(20):
        m = next_mention(store.brand)
        store.add_mention(m)
    await manager.broadcast({"type": "snapshot", "data": store.snapshot()})
    return {"ok": True}


@app.websocket("/ws")
async def ws_endpoint(ws: WebSocket):
    await manager.connect(ws)
    await ws.send_json({"type": "snapshot", "data": store.snapshot()})
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(ws)
