import React from "react";

export default function StatsRow({ totalMentions, overallScore, negativeCount }) {
  return (
    <div className="prm-stats">
      <div className="prm-stat-card">
        <div className="prm-stat-label">Total mentions</div>
        <div className="prm-stat-value">{totalMentions.toLocaleString()}</div>
      </div>
      <div className="prm-stat-card">
        <div className="prm-stat-label">Reputation score</div>
        <div
          className="prm-stat-value"
          style={{ color: overallScore >= 0 ? "var(--positive)" : "var(--negative)" }}
        >
          {overallScore > 0 ? "+" : ""}{overallScore}
        </div>
      </div>
      <div className="prm-stat-card">
        <div className="prm-stat-label">Negative mentions</div>
        <div className="prm-stat-value" style={{ color: "var(--negative)" }}>{negativeCount.toLocaleString()}</div>
      </div>
    </div>
  );
}
