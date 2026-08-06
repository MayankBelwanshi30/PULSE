import { Hash, Camera, MessageSquare, Video, Newspaper, Music2, TrendingUp, TrendingDown, Minus, Briefcase, Users2, MessagesSquare } from "lucide-react";

export const PLATFORM_ICONS = {
  x: Hash,
  instagram: Camera,
  reddit: MessageSquare,
  youtube: Video,
  news: Newspaper,
  tiktok: Music2,
  linkedin: Briefcase,
  facebook: Users2,
  forums: MessagesSquare,
};

export const SENTIMENT_COLOR = {
  positive: "var(--positive)",
  negative: "var(--negative)",
  neutral: "var(--neutral)",
};

export const SENTIMENT_ICON = { positive: TrendingUp, negative: TrendingDown, neutral: Minus };

export function formatCount(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return String(n);
}

export function timeAgo(isoString) {
  const s = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (s < 5) return "now";
  if (s < 60) return s + "s ago";
  const m = Math.floor(s / 60);
  return m + "m ago";
}

export const ICON_SCALE = 1.5;
export const ic = (base) => Math.round(base * ICON_SCALE);
