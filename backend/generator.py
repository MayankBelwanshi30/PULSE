"""Mock multi-platform mention generator.

Stands in for real ingestion (X/Twitter API, Reddit API, Instagram Graph
API, LinkedIn API, YouTube Data API, news scrapers, etc). Swap
`next_mention()` for real API calls and nothing downstream (sentiment,
entity extraction, aggregation, websocket fan-out) needs to change — it
only depends on the returned dict shape.
"""

import random
import uuid
from datetime import datetime, timezone

from sentiment import analyze

PLATFORMS = [
    {"id": "x", "name": "X"},
    {"id": "instagram", "name": "Instagram"},
    {"id": "reddit", "name": "Reddit"},
    {"id": "youtube", "name": "YouTube"},
    {"id": "news", "name": "News"},
    {"id": "tiktok", "name": "TikTok"},
    {"id": "linkedin", "name": "LinkedIn"},
    {"id": "facebook", "name": "Facebook"},
    {"id": "forums", "name": "Forums"},
]

TEMPLATES = {
    "positive": [
        "Just got my {b} order and I'm obsessed, the quality is amazing.",
        "{b} customer support fixed my issue in minutes, so impressed.",
        "Been using {b} for a year now, still my favorite.",
        "Honestly {b} is the best in the category right now, highly recommend.",
        "Shoutout to {b}, fast shipping and reliable product every time.",
        "{b}'s new release is outstanding, exactly what I wanted.",
        "Switched to {b} last month and it's been a smooth, great experience.",
        "{b} vs {c} isn't even close, {b} wins on quality easily.",
        "The new {b} update fixed everything I was hoping for, excellent work.",
        "My whole team switched to {b} this quarter, reliable and fast.",
        "{b}'s onboarding flow is the smoothest I've seen, genuinely impressed.",
        "Been recommending {b} to everyone, quality has been consistent for months.",
        "{b} just announced a feature I've wanted for ages, awesome.",
        "Five stars for {b}, support team was friendly and quick to help.",
        "{b} pricing is actually worth it, quality justifies the cost.",
        "Tried {c} before but {b} is just more reliable overall.",
        "{b}'s packaging and delivery experience felt premium and thoughtful.",
        "Our {b} rollout went smoothly, the team was impressed with reliability.",
        "{b} keeps innovating while competitors like {c} stay stagnant.",
        "Loyal {b} customer for three years now, never disappointed.",
    ],
    "negative": [
        "{b} shipped my order two weeks late, terrible service.",
        "Contacted {b} support three times, still broken. So disappointed.",
        "{b} is way overpriced for what you actually get, would avoid.",
        "Another glitchy update from {b}, unacceptable at this point.",
        "Asked {b} for a refund, got ignored for a week.",
        "{b} customer service was rude and unhelpful today.",
        "Worst experience with {b}, will not be buying again.",
        "Switched from {b} to {c}, wish I'd done it sooner honestly.",
        "{b}'s app has been crashing constantly since the last update.",
        "Paid for {b} premium and it's basically the same as free, scam.",
        "{b} support ticket has been open for two weeks with no reply.",
        "Regret choosing {b} over {c}, quality has really slipped.",
        "{b} charged me twice this month and support won't respond.",
        "The {b} quality control has gotten noticeably worse lately.",
        "Never using {b} again after how they handled my complaint.",
        "{b} is overhyped, {c} does the same thing for half the price.",
        "Delivery from {b} was damaged and replacement process was a nightmare.",
        "{b}'s new pricing tiers feel like a bait and switch, avoid.",
        "Waited on hold with {b} for over an hour, unacceptable service.",
        "{b} silently removed features I paid for, disappointed customer.",
    ],
    "neutral": [
        "Does anyone know if {b} ships internationally?",
        "Comparing {b} vs {c}, still deciding which to pick.",
        "Saw an ad for {b} today, curious what people think.",
        "{b} announced a new product line this week.",
        "Anyone tried the {b} loyalty program? Worth it?",
        "{b} is having a sale this weekend apparently.",
        "Reading up on {b}'s history before I decide to order.",
        "How does {b}'s warranty policy compare to {c}?",
        "{b} just posted a hiring update, seems like they're expanding.",
        "Watching a review comparing {b} and {c} side by side.",
        "Is {b} available in the EU yet, or still US only?",
        "{b} mentioned in a roundup article about the industry today.",
        "Trying to decide between {b} and {c} for a work project.",
        "{b} released their quarterly numbers this morning.",
        "Does {b} have a student discount program?",
        "Neutral take: {b} is fine, nothing special but does the job.",
        "{b} sponsored a panel at the conference I'm attending.",
        "Anyone know {b}'s return window for online orders?",
    ],
}

TAGS = {
    "positive": ["#lovethisbrand", "#recommend", "#qualityfirst", "#happycustomer", "#worthit"],
    "negative": ["#disappointed", "#avoidthis", "#refundme", "#doNotBuy", "#customerservicefail"],
    "neutral": ["#thinking", "#comparison", "#justasking", "#review"],
}

ENTITIES = ["RivalCo", "NextGen", "ZenBrand", "Orbitly", "Nimbus Labs", "Vertex Goods", "Northline"]

AUTHORS = [
    "jordan.k", "mira_writes", "dev_theo", "sunny.codes", "priya.raw",
    "alex_reviews", "quietstorm", "noah.builds", "lena_v", "kabir.tv",
    "fresh_takes", "omar_reacts", "zoe.unfiltered", "the_critic",
    "maya_daily", "ravi_speaks", "chloe.notes", "big_signal",
    "tinytruths", "ember_says", "harper_online", "leo_reports",
    "nina_writes", "cole_reviews", "aisha_talks", "felix_notes",
    "ruby_speaks", "theo_daily", "sana_reacts", "wes_online",
    "ivy_critic", "jonah_builds", "dara_writes", "milo_reviews",
    "tess_signal", "arjun_codes", "vera_notes", "sam_thinks",
    "nadia_reports", "eli_reacts",
]

LOCATIONS = ["Austin, TX", "Toronto, ON", "London, UK", "Berlin, DE", "Mumbai, IN",
             "Sydney, AU", "Chicago, IL", "Lisbon, PT", "Singapore", "Denver, CO"]


def _random_followers() -> int:
    r = random.random()
    if r > 0.94:
        return random.randint(50_000, 500_000)
    if r > 0.75:
        return random.randint(5_000, 50_000)
    return random.randint(50, 4_950)


def _extract_entities(text: str, brand: str) -> list:
    found = [brand]
    for e in ENTITIES:
        if e in text:
            found.append(e)
    return found


def next_mention(brand: str, force_label: str | None = None) -> dict:
    label = force_label or random.choices(
        ["positive", "neutral", "negative"], weights=[0.45, 0.28, 0.27]
    )[0]

    template = random.choice(TEMPLATES[label])
    competitor = random.choice(ENTITIES)
    text = template.replace("{b}", brand).replace("{c}", competitor)
    sentiment = analyze(text)
    platform = random.choice(PLATFORMS)
    author = random.choice(AUTHORS) + (str(random.randint(0, 99)) if random.random() > 0.7 else "")
    followers = _random_followers()
    engagement = max(
        1, int((followers / random.uniform(40, 240)) * (1 + abs(sentiment["score"])))
    )
    likes = int(engagement * random.uniform(0.55, 0.7))
    comments = int(engagement * random.uniform(0.1, 0.25))
    shares = max(0, engagement - likes - comments)
    tags = [f"#{brand.replace(' ', '')}", random.choice(TAGS[label])]
    entities = _extract_entities(text, brand)

    return {
        "id": str(uuid.uuid4()),
        "brand": brand,
        "platform": platform,
        "author": author,
        "followers": followers,
        "following": random.randint(80, 3000),
        "verified": followers > 50_000,
        "location": random.choice(LOCATIONS),
        "joined": random.randint(2015, 2024),
        "text": text,
        "tags": tags,
        "entities": entities,
        "sentiment": sentiment,
        "engagement": engagement,
        "likes": likes,
        "comments": comments,
        "shares": shares,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
