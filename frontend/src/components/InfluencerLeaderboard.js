import React from "react";
import { formatCount, SENTIMENT_COLOR, ic } from "../utils";

export default function InfluencerLeaderboard({ influencers }) {
  return (
    <div className="prm-card prm-row-card">
      <div className="prm-card-title">Top influencers</div>
      <div className="prm-scroll-area">
      {influencers.length === 0 && <div className="prm-empty">Waiting for mentions...</div>}
      {influencers.map((inf) => {
        const avgSent = inf.netSentiment / inf.mentions;
        const label = avgSent > 0.1 ? "positive" : avgSent < -0.1 ? "negative" : "neutral";
        return (
          <div className="prm-influencer-row" key={inf.author}>
            <div className="prm-avatar" style={{ width: ic(32), height: ic(32), fontSize: ic(12) }}>
              {inf.author.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="prm-inf-name">@{inf.author}</div>
              <div className="prm-inf-meta">{formatCount(inf.followers)} followers · {inf.mentions} mentions</div>
            </div>
            <div className="prm-inf-score">
              <span className="prm-badge" style={{ background: `${SENTIMENT_COLOR[label]}22`, color: SENTIMENT_COLOR[label] }}>
                {label}
              </span>
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}
