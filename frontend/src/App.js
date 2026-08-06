import React, { useEffect, useState, useCallback } from "react";
import Header from "./components/Header";
import AlertBanner from "./components/AlertBanner";
import StatsRow from "./components/StatsRow";
import SentimentPulse from "./components/SentimentPulse";
import InfluencerLeaderboard from "./components/InfluencerLeaderboard";
import PlatformDistribution from "./components/PlatformDistribution";
import LiveFeed from "./components/LiveFeed";
import TrendingHashtags from "./components/TrendingHashtags";
import NetworkAlerts from "./components/NetworkAlerts";
import { getState, trackBrand, refreshData, connectSocket } from "./api";

const EMPTY_STATE = {
  brand: "Solene",
  totalMentions: 0,
  overallScore: 0,
  counts: { positive: 0, negative: 0, neutral: 0 },
  chart: [],
  mentions: [],
  influencers: [],
  platforms: [],
  hashtags: [],
  networkAlerts: [],
  alertThreshold: 0.5,
  alert: null,
};

function getInitialTheme() {
  if (typeof window === "undefined") return "dark";
  return window.localStorage.getItem("prm-theme") || "dark";
}

export default function App() {
  const [state, setState] = useState(EMPTY_STATE);
  const [dismissedAlert, setDismissedAlert] = useState(false);
  const [connected, setConnected] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    window.localStorage.setItem("prm-theme", theme);
  }, [theme]);

  useEffect(() => {
    getState().then(setState).catch(() => {});

    const close = connectSocket((msg) => {
      setConnected(true);
      if (msg.type === "snapshot") {
        setState(msg.data);
        setDismissedAlert(false);
      }
    });

    return close;
  }, []);

  const handleTrack = useCallback((brand) => {
    trackBrand(brand);
    setDismissedAlert(false);
  }, []);

  const handleRefresh = useCallback(() => {
    refreshData();
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  return (
    <div className={`prm-root prm-theme-${theme}`}>
      <Header
        brand={state.brand}
        onTrack={handleTrack}
        onRefresh={handleRefresh}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {!connected && (
        <div className="prm-alert prm-alert-info">
          Connecting to backend at {process.env.REACT_APP_API_URL || "http://localhost:8000"}...
        </div>
      )}

      {!dismissedAlert && (
        <AlertBanner message={state.alert} onDismiss={() => setDismissedAlert(true)} />
      )}

      <div className="prm-row-stats">
        <StatsRow
          totalMentions={state.totalMentions}
          overallScore={state.overallScore}
          negativeCount={state.counts.negative}
        />
      </div>

      <div className="prm-row-main">
        <SentimentPulse data={state.chart} theme={theme} />
        <InfluencerLeaderboard influencers={state.influencers} />
      </div>

      <div className="prm-row-triple">
        <LiveFeed mentions={state.mentions} brand={state.brand} />
        <NetworkAlerts alerts={state.networkAlerts} threshold={state.alertThreshold} />
        <TrendingHashtags hashtags={state.hashtags} />
      </div>

      <div className="prm-row-platform">
        <PlatformDistribution platforms={state.platforms} />
      </div>
    </div>
  );
}
