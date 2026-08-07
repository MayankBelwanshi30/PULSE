import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { FaXTwitter, FaRedditAlien, FaRegNewspaper, FaLinkedinIn, FaFacebookF } from "react-icons/fa6";
import { LuInstagram } from "react-icons/lu";
import { FiYoutube } from "react-icons/fi";
import { AiOutlineTikTok } from "react-icons/ai";
import { MdForum } from "react-icons/md";

export const PLATFORM_ICONS = {
  x: FaXTwitter,
  instagram: LuInstagram,
  reddit: FaRedditAlien,
  youtube: FiYoutube,
  news: FaRegNewspaper,
  tiktok: AiOutlineTikTok,
  linkedin: FaLinkedinIn,
  facebook: FaFacebookF,
  forums: MdForum,
};

export const SENTIMENT_COLOR = {
  positive: "var(--positive)",
  negative: "var(--negative)",
  neutral: "var(--neutral)",
};

export const SENTIMENT_ICON = {
  positive: TrendingUp,
  negative: TrendingDown,
  neutral: Minus,
};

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