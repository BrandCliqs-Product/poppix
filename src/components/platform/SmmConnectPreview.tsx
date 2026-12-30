"use client";

import { useState } from "react";
import { SMM_LINKS } from "@/data/smm";
import { BrandMark } from "../ui/BrandMark";
import { BRAND_SVGS } from "../ui/SocialIcons";

const RADIUS = 38;

export function SmmConnectPreview() {
  const [lit, setLit] = useState<number[]>([0]);

  const toggle = (idx: number) =>
    setLit((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );

  const coords = SMM_LINKS.map((_, idx) => {
    const angle = (Math.PI * 2 * idx) / SMM_LINKS.length - Math.PI / 2;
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

        {SMM_LINKS.map((smm, idx) => (
          <button
            key={smm.name}
            className={`hub-node ${lit.includes(idx) ? "on" : ""}`}
            style={{ left: `${coords[idx].x}%`, top: `${coords[idx].y}%` }}
            onClick={() => toggle(idx)}
            aria-pressed={lit.includes(idx)}
            aria-label={`${smm.name} channel`}
          >
            <svg
              className="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {BRAND_SVGS[smm.name]}
            </svg>
            <span className="hub-label">
              {smm.name === "X (Twitter)" ? "X" : smm.name}
            </span>
          </button>
        ))}
      </div>

      <p className="smm-caption">
        Tap a social channel to light it up · <strong>{lit.length}</strong> of{" "}
        {SMM_LINKS.length} lit
      </p>
    </div>
  );
}
