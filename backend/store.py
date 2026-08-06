"""In-memory aggregation store for one tracked brand.

Everything lives in process memory, which is fine for a demo / hackathon
build. To make this production-grade, swap this class for a Postgres
table (mentions) + Redis (rolling counters) — the `snapshot()` shape is
the contract the frontend depends on, so keep that stable.
"""

import threading
from collections import deque

from generator import PLATFORMS

MAX_MENTIONS = 2000
CHART_WINDOW = 40
ALERT_WINDOW = 10
ALERT_THRESHOLD = 0.5  # threshold-based alert: fires when >=50% of the last ALERT_WINDOW mentions are negative


class BrandStore:
    def __init__(self, brand: str):
        self.brand = brand
        self.mentions = deque(maxlen=MAX_MENTIONS)
        self.counts = {"positive": 0, "negative": 0, "neutral": 0}
        self.platform_counts = {}
        self.authors = {}
        self.hashtags = {}
        self.chart = deque(maxlen=CHART_WINDOW)
        self._recent_labels = deque(maxlen=ALERT_WINDOW)
        self._tick = 0
        self.last_alert = None
        self.lock = threading.Lock()

    def add_mention(self, m: dict):
        with self.lock:
            self.mentions.appendleft(m)
            self.counts[m["sentiment"]["label"]] += 1

            pid = m["platform"]["id"]
            self.platform_counts[pid] = self.platform_counts.get(pid, 0) + 1

            a = self.authors.setdefault(m["author"], {
                "author": m["author"], "followers": 0, "engagement": 0,
                "mentions": 0, "netSentiment": 0.0, "platforms": [], "lastLabel": None,
            })
            a["followers"] = max(a["followers"], m["followers"])
            a["engagement"] += m["engagement"]
            a["mentions"] += 1
            a["netSentiment"] += m["sentiment"]["score"]
            if pid not in a["platforms"]:
                a["platforms"].append(pid)
            a["lastLabel"] = m["sentiment"]["label"]

            for tag in m["tags"]:
                h = self.hashtags.setdefault(tag, {"tag": tag, "count": 0, "engagement": 0, "negCount": 0})
                h["count"] += 1
                h["engagement"] += m["engagement"]
                if m["sentiment"]["label"] == "negative":
                    h["negCount"] += 1

            self._recent_labels.append(m["sentiment"]["label"])
            neg_ratio = list(self._recent_labels).count("negative") / max(1, len(self._recent_labels))
            self.last_alert = None
            if len(self._recent_labels) >= 6 and neg_ratio >= ALERT_THRESHOLD:
                self.last_alert = (
                    f"Negative sentiment spike detected for {self.brand} — "
                    f"{round(neg_ratio * 100)}% of recent mentions are negative."
                )

            self._tick += 1
            window = list(self.mentions)[:8]
            avg = sum(x["sentiment"]["score"] for x in window) / len(window) if window else 0
            self.chart.append({"t": self._tick, "score": round(avg * 100)})

    def _network_alerts(self):
        role_alerts = []
        for a in self.authors.values():
            if a["followers"] > 50_000 and a["mentions"] >= 2:
                role_alerts.append({
                    "key": f"hub-{a['author']}", "type": "hub",
                    "message": f"@{a['author']} is a high-reach amplifier "
                               f"({a['followers']:,} followers, {a['mentions']} mentions)",
                    "severity": "medium",
                })
            elif len(a["platforms"]) >= 3:
                role_alerts.append({
                    "key": f"bridge-{a['author']}", "type": "bridge",
                    "message": f"@{a['author']} is posting across {len(a['platforms'])} "
                               f"platforms — cross-platform bridge account",
                    "severity": "medium",
                })
            elif a["mentions"] == 1 and a["followers"] < 300 and a["lastLabel"] == "negative":
                role_alerts.append({
                    "key": f"fringe-{a['author']}", "type": "fringe",
                    "message": f"@{a['author']} — low-follower account posting a single "
                               f"negative mention, worth watching",
                    "severity": "low",
                })

        coordinated = [
            {
                "key": f"coord-{h['tag']}", "type": "coordinated",
                "message": f"Coordinated negative activity around {h['tag']} — "
                           f"{h['negCount']} negative mentions",
                "severity": "high",
            }
            for h in self.hashtags.values() if h["negCount"] >= 3
        ]

        return (coordinated + role_alerts)[:6]

    def snapshot(self) -> dict:
        with self.lock:
            total = sum(self.counts.values())
            overall_score = round(((self.counts["positive"] - self.counts["negative"]) / total) * 100) if total else 0

            influencers = sorted(
                self.authors.values(),
                key=lambda a: a["followers"] / 1000 + a["engagement"] * 1.5,
                reverse=True,
            )[:5]

            trending = sorted(self.hashtags.values(), key=lambda h: h["engagement"], reverse=True)[:8]

            max_count = max([1] + list(self.platform_counts.values()))
            platforms = sorted(
                [
                    {
                        **p,
                        "count": self.platform_counts.get(p["id"], 0),
                        "pct": (self.platform_counts.get(p["id"], 0) / max_count) * 100,
                    }
                    for p in PLATFORMS
                ],
                key=lambda p: p["count"],
                reverse=True,
            )

            return {
                "brand": self.brand,
                "totalMentions": total,
                "overallScore": overall_score,
                "counts": self.counts,
                "chart": list(self.chart),
                "mentions": list(self.mentions)[:40],
                "alertThreshold": ALERT_THRESHOLD,
                "influencers": influencers,
                "platforms": platforms,
                "hashtags": trending,
                "networkAlerts": self._network_alerts(),
                "alert": self.last_alert,
            }
