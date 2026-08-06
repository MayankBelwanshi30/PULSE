import React from "react";
import { Flame } from "lucide-react";
import { formatCount, ic } from "../utils";

export default function TrendingHashtags({ hashtags }) {
  return (
    <div className="prm-card prm-row-card">
      <div className="prm-card-title">
        <Flame size={ic(14)} color="var(--neutral)" />
        Trending hashtags
      </div>
      <div className="prm-scroll-area">
      {hashtags.length === 0 && <div className="prm-empty">No hashtags yet</div>}
      <div className="prm-tags-grid">
        {hashtags.map((h) => (
          <div className="prm-tag-pill" key={h.tag}>
            <span className="tag-name">{h.tag}</span>
            <span className="tag-meta">{formatCount(h.engagement)} engagements · {h.count} posts</span>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
