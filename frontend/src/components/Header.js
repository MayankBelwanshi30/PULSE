import React, { useState } from "react";
import { Search, RefreshCw, Sun, Moon } from "lucide-react";
import { ic } from "../utils";
import darkLogo from "../assets/dark_logo3.svg";
import lightLogo from "../assets/light_logo3.svg";

export default function Header({ brand, onTrack, onRefresh, theme, onToggleTheme }) {
  const [input, setInput] = useState(brand);
  const logo = theme === "light" ? lightLogo : darkLogo;

  return (
    <div className="prm-header">
      <div>
        <div className="prm-brandmark">
          <img src={logo} alt="Pulse logo" className="prm-logo-img" />
          <span>PULSE</span>
        </div>
        <div className="prm-eyebrow">Real-time brand reputation tracker</div>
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