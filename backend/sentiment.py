"""Lightweight lexicon-based sentiment analyzer.

No external ML dependency — keeps the backend easy to run anywhere.
Swap this module out for a transformer/HF model later without touching
any other file; `analyze(text) -> {"label": str, "score": float}` is the
only contract the rest of the app relies on.
"""

POSITIVE_WORDS = {
    "love", "great", "amazing", "excellent", "best", "awesome", "fantastic",
    "happy", "recommend", "impressed", "quality", "reliable", "innovative",
    "favorite", "outstanding", "smooth", "fast", "friendly", "solid", "worth",
}

NEGATIVE_WORDS = {
    "hate", "terrible", "worst", "bad", "awful", "broken", "scam",
    "disappointed", "poor", "slow", "rude", "overpriced", "useless",
    "horrible", "avoid", "refund", "delayed", "glitchy", "unacceptable",
    "ignored",
}


def analyze(text: str) -> dict:
    words = "".join(c for c in text.lower() if c.isalnum() or c.isspace()).split()
    pos = sum(1 for w in words if w in POSITIVE_WORDS)
    neg = sum(1 for w in words if w in NEGATIVE_WORDS)

    raw = (pos - neg) / max(2, len(words) / 4)
    score = max(-1.0, min(1.0, raw))

    if score > 0.12:
        label = "positive"
    elif score < -0.12:
        label = "negative"
    else:
        label = "neutral"

    return {"label": label, "score": round(score, 4)}
