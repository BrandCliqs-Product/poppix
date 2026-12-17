"use client";

import { useState } from "react";
import { Icon } from "../ui/Icon";

const INSIGHT_MODES = {
  internal: {
    label: "Internal insights",
    text: "Insights from within the Poppix community.",
  },
  external: {
    label: "External insights",
    text: "Insights from the wider marketing world, beyond Poppix.",
  },
} as const;

type InsightMode = keyof typeof INSIGHT_MODES;

export function PopInsightsPreview() {
  const [mode, setMode] = useState<InsightMode>("internal");

  return (
    <div className={`pv-insights mode-${mode}`}>
      <div className="ins-toggle" role="radiogroup" aria-label="Insight type">
        {(Object.keys(INSIGHT_MODES) as InsightMode[]).map((key) => (
          <button
            key={key}
            role="radio"
            aria-checked={mode === key}
            className={mode === key ? "on" : ""}
            onClick={() => setMode(key)}
          >
            {key === "internal" ? "Internal" : "External"}
          </button>
        ))}
      </div>

      <div className="ins-rings">
        <button
          className="ring ring-out"
          onClick={() => setMode("external")}
          aria-label="Show external insights"
        >
          <span>External</span>
        </button>
        <button
          className="ring ring-in"
          onClick={() => setMode("internal")}
          aria-label="Show internal insights"
        >
          <span>Internal</span>
        </button>
        <Icon name="bulb" className="ins-core" />
      </div>

      <p key={mode} className="ins-caption" aria-live="polite">
        <strong>{INSIGHT_MODES[mode].label}.</strong> {INSIGHT_MODES[mode].text}
      </p>
    </div>
  );
}
