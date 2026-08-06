import React, { useState } from "react";
import { Search, RefreshCw, Sun, Moon, Radar } from "lucide-react";
import { ic } from "../utils";

export default function Header({ brand, onTrack, onRefresh, theme, onToggleTheme }) {
  const [input, setInput] = useState(brand);

  return (
    <div className="prm-header">
      <div>
        <div className="prm-brandmark">
          <Radar size={ic(18)} color="var(--accent)" />
          <span>PULSE</span>
        </div>
        <div className="prm-eyebrow">Real-time brand reputation tracker</div>
        <p className="prm-subtitle">
          Sentiment &amp; stance analysis · entity extraction · hashtag trend and graph
          network analysis · threshold-based alerts
        </p>
      </div>
      <div className="prm-controls">
        <div className="prm-search-wrap">
          <Search size={ic(14)} />
          <input
            className="prm-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onTrack(input)}
            placeholder="Brand name"
          />
        </div>
        <button className="prm-btn prm-btn-primary" onClick={() => onTrack(input)}>Track</button>
        <button className="prm-btn" onClick={onRefresh} title="Pull a fresh batch of mentions">
          <RefreshCw size={ic(14)} /> Refresh
        </button>
        <button className="prm-icon-btn" onClick={onToggleTheme} title="Toggle theme">
          {theme === "dark" ? <Sun size={ic(15)} /> : <Moon size={ic(15)} />}
        </button>
        <span className="prm-live"><span className="prm-dot" />LIVE</span>
      </div>
    </div>
  );
}
