import React from "react";
import { Users, Link2, UserX, AlertTriangle } from "lucide-react";
import { ic } from "../utils";

const ICON_MAP = { hub: Users, bridge: Link2, fringe: UserX, coordinated: AlertTriangle };
const COLOR_MAP = {
  hub: "var(--accent)",
  bridge: "var(--neutral)",
  fringe: "var(--text-muted)",
  coordinated: "var(--negative)",
};

export default function NetworkAlerts({ alerts, threshold }) {
  return (
    <div className="prm-card prm-row-card">
      <div className="prm-card-title">
        Network &amp; coordination alerts
        <span className="sub">graph analysis · threshold {Math.round((threshold || 0.5) * 100)}%</span>
      </div>
      <div className="prm-scroll-area">
      {alerts.length === 0 && <div className="prm-empty">No unusual account activity detected</div>}
      {alerts.map((a) => {
        const Icon = ICON_MAP[a.type];
        const color = COLOR_MAP[a.type];
        return (
          <div className="prm-alert-card" key={a.key}>
            <div className="prm-alert-icon-wrap" style={{ background: `${color}22`, width: ic(26), height: ic(26) }}>
              <Icon size={ic(13)} color={color} />
            </div>
            <div>
              <div className="prm-alert-text">{a.message}</div>
              <div className="prm-alert-sev" style={{ color }}>{a.severity.toUpperCase()} · {a.type.toUpperCase()}</div>
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}
