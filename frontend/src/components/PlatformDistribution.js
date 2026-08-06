import React from "react";
import { PLATFORM_ICONS, ic } from "../utils";

export default function PlatformDistribution({ platforms }) {
  const max = Math.max(1, ...platforms.map((p) => p.count));

  return (
    <div className="prm-card prm-platform-card">
      <div className="prm-platform-head">
        <div>
          <div className="prm-platform-title">Platform distribution</div>
          <div className="prm-platform-subtitle">Mentions by platform</div>
        </div>
        <span className="prm-pill">Live</span>
      </div>
      <div className="prm-platform-chart">
        {platforms.map((p) => {
          const heightPct = Math.max(6, (p.count / max) * 100);
          const Icon = PLATFORM_ICONS[p.id];
          return (
            <div className="prm-platform-bar-col" key={p.id}>
              <div className="prm-platform-bar-value">{p.count}</div>
              <div className="prm-platform-bar-track">
                <div className="prm-platform-bar-vertical" style={{ height: `${heightPct}%` }}>
                  <Icon size={ic(14)} className="prm-platform-bar-icon" />
                </div>
              </div>
              <div className="prm-platform-bar-label">{p.name}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}