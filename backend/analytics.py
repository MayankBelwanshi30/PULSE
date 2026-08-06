"""Engagement analytics over the tracked mention history.

Uses pandas/numpy for the aggregation work — kept separate from store.py
so it's easy to swap in a real warehouse query (BigQuery/Snowflake) later
without touching the live aggregation path.
"""

import numpy as np
import pandas as pd


def engagement_analytics(mentions: list) -> dict:
    if not mentions:
        return {"byPlatform": [], "sentimentDistribution": [], "avgEngagement": 0}

    df = pd.DataFrame(mentions)
    df["platform_id"] = df["platform"].apply(lambda p: p["id"])
    df["sentiment_label"] = df["sentiment"].apply(lambda s: s["label"])

    by_platform = (
        df.groupby("platform_id")["engagement"]
        .agg(["mean", "sum", "count"])
        .reset_index()
        .rename(columns={"mean": "avgEngagement", "sum": "totalEngagement", "count": "mentions"})
    )
    by_platform["avgEngagement"] = by_platform["avgEngagement"].round(1)

    dist = (
        df["sentiment_label"].value_counts(normalize=True).mul(100).round(1).reset_index()
    )
    dist.columns = ["label", "pct"]

    return {
        "byPlatform": by_platform.to_dict(orient="records"),
        "sentimentDistribution": dist.to_dict(orient="records"),
        "avgEngagement": float(np.round(df["engagement"].mean(), 1)),
    }
