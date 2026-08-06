import React from "react";
import { MapPin, BadgeCheck } from "lucide-react";
import { PLATFORM_ICONS, SENTIMENT_COLOR, SENTIMENT_ICON, formatCount, timeAgo, ic } from "../utils";

export default function LiveFeed({ mentions, brand }) {
  return (
    <div className="prm-card prm-row-card">
      <div className="prm-card-title">
        Live mention feed
        <span className="sub">{mentions.length} tracked</span>
      </div>
      <div className="prm-feed">
        {mentions.length === 0 && <div className="prm-empty">Listening for mentions of {brand}...</div>}
        {mentions.map((m) => {
          const Icon = PLATFORM_ICONS[m.platform.id];
          const SentIcon = SENTIMENT_ICON[m.sentiment.label];
          return (
            <div className="prm-mention" key={m.id}>
              <div className="prm-mention-top">
                <div className="prm-avatar" style={{ width: ic(30), height: ic(30), fontSize: ic(11) }}>
                  {m.author.slice(0, 2).toUpperCase()}
                </div>
                <div className="prm-mention-identity">
                  <div className="prm-mention-author-row">
                    <span className="prm-mention-author">@{m.author}</span>
                    {m.verified && <BadgeCheck size={ic(12)} color="var(--accent)" />}
                    <div className="prm-mention-icon" style={{ width: ic(20), height: ic(20) }}>
                      <Icon size={ic(11)} />
                    </div>
                  </div>
                  <div className="prm-mention-account-meta">
                    {formatCount(m.followers)} followers · {formatCount(m.following)} following · joined {m.joined}
                    {m.location && <> · <MapPin size={ic(10)} style={{ verticalAlign: "-1px" }} /> {m.location}</>}
                  </div>
                </div>
                <span className="prm-mention-time">{timeAgo(m.timestamp)}</span>
              </div>

              <p className="prm-mention-text">{m.text}</p>

              <div className="prm-chip-row">
                {m.tags.map((t) => <span className="prm-chip prm-chip-tag" key={t}>{t}</span>)}
                {m.entities.filter((e) => e !== brand).map((e) => (
                  <span className="prm-chip prm-chip-entity" key={e}>{e}</span>
                ))}
              </div>

              <div className="prm-mention-foot">
                <span className="prm-sent-pill" style={{ color: SENTIMENT_COLOR[m.sentiment.label] }}>
                  <SentIcon size={ic(12)} /> {m.sentiment.label}
                </span>
                <span>{formatCount(m.likes)} likes</span>
                <span>{formatCount(m.comments)} comments</span>
                <span>{formatCount(m.shares)} shares</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
