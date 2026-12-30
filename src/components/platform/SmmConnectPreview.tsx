"use client";

import { useState } from "react";
import type { IconName } from "@/data/types";
import { BrandMark } from "../ui/BrandMark";
import { Icon } from "../ui/Icon";
import { SocialIcons } from "../ui/SocialIcons";

const CHANNELS: { icon: IconName; label: string }[] = [
  { icon: "play", label: "Video" },
  { icon: "camera", label: "Photo" },
  { icon: "chat", label: "Messaging" },
  { icon: "share", label: "Sharing" },
  { icon: "megaphone", label: "Campaigns" },
  { icon: "users", label: "Communities" },
];

const RADIUS = 38;

export function SmmConnectPreview() {
  const [lit, setLit] = useState<number[]>([0]);

  const toggle = (idx: number) =>
    setLit((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );

  const coords = CHANNELS.map((_, idx) => {
    const angle = (Math.PI * 2 * idx) / CHANNELS.length - Math.PI / 2;
    return {
      x: 50 + RADIUS * Math.cos(angle),
      y: 50 + RADIUS * Math.sin(angle),
    };
  });

  return (
    <div className="pv-smm">
      <div className="hub">
        <svg className="hub-lines" viewBox="0 0 100 100" aria-hidden="true">
          {coords.map((pt, idx) => (
            <line
              key={idx}
              x1="50"
              y1="50"
              x2={pt.x}
              y2={pt.y}
              className={lit.includes(idx) ? "on" : ""}
            />
          ))}
        </svg>

        <div className={`hub-center ${lit.length ? "live" : ""}`}>
          <BrandMark />
        </div>

        {CHANNELS.map((ch, idx) => (
          <button
            key={ch.label}
            className={`hub-node ${lit.includes(idx) ? "on" : ""}`}
            style={{ left: `${coords[idx].x}%`, top: `${coords[idx].y}%` }}
            onClick={() => toggle(idx)}
            aria-pressed={lit.includes(idx)}
            aria-label={`${ch.label} channel`}
          >
            <Icon name={ch.icon} />
            <span className="hub-label">{ch.label}</span>
          </button>
        ))}
      </div>

      <p className="smm-caption">
        Tap a channel to light it up · <strong>{lit.length}</strong> of{" "}
        {CHANNELS.length} lit
      </p>
      <div style={{ display: "grid", placeItems: "center" }}>
        <SocialIcons size={15} />
      </div>
    </div>
  );
}
