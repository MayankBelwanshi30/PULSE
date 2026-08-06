import React from "react";
import { AreaChart, Area, ResponsiveContainer, YAxis, XAxis, CartesianGrid, Tooltip } from "recharts";
import { Activity } from "lucide-react";
import { ic } from "../utils";

const ACCENT = { dark: "#E50914", light: "#00A8E8" };

export default function SentimentPulse({ data, theme }) {
  const gridColor = theme === "light" ? "#D6ECFB" : "#2B2B2B";
  const axisColor = theme === "light" ? "#5B7A8C" : "#B3B3B3";
  const accent = ACCENT[theme] || ACCENT.dark;

  return (
    <div className="prm-card prm-row-card">
      <div className="prm-card-title">
        <Activity size={ic(14)} color={accent} />
        Sentiment pulse
        <span className="sub">rolling avg, last 8 mentions</span>
      </div>
      <div className="prm-chart-fill">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 14, left: 0, bottom: 18 }}>
            <defs>
              <linearGradient id="pulseFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity={0.4} />
                <stop offset="100%" stopColor={accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <YAxis
              domain={[-100, 100]}
              stroke={axisColor}
              tick={{ fill: axisColor, fontSize: 11 }}
              label={{ value: "Sentiment score", angle: -90, position: "insideLeft", fill: axisColor, fontSize: 11 }}
            />
            <XAxis
              dataKey="t"
              stroke={axisColor}
              tick={{ fill: axisColor, fontSize: 11 }}
              label={{ value: "Time (ticks)", position: "insideBottom", offset: -10, fill: axisColor, fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "var(--text-muted)" }}
            />
            <Area type="monotone" dataKey="score" stroke={accent} strokeWidth={2.5} fill="url(#pulseFill)" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
