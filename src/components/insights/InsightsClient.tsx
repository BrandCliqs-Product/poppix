"use client";

import { useState } from "react";
import { Lightbulb } from "lucide-react";
import type { InsightItem } from "@/types/app";

export function InsightsClient({ items }: { items: InsightItem[] }) {
  const [tab, setTab] = useState<"internal" | "external">("internal");
  const visible = items.filter((i) => i.scope === tab);

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="pp-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "internal"}
          className={`pp-tab ${tab === "internal" ? "active" : ""}`}
          onClick={() => setTab("internal")}
        >
          Internal (App Updates)
        </button>
        <button
          role="tab"
          aria-selected={tab === "external"}
          className={`pp-tab ${tab === "external" ? "active" : ""}`}
          onClick={() => setTab("external")}
        >
          External (Blogs &amp; Case Studies)
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="pp-card pp-empty">
          <Lightbulb className="icon pp-empty-icon" />
          <h3>
            No {tab === "internal" ? "app updates" : "blogs or case studies"} yet
          </h3>
          <p className="pp-muted">
            {tab === "internal"
              ? "Normal Poppix app updates published by the admin team will appear here."
              : "Marketing blogs and case studies published by the admin team will appear here."}
          </p>
        </div>
      ) : (
        visible.map((item) => (
          <article key={item.id} className="pp-card" style={{ display: "grid", gap: "0.65rem" }}>
            <div className="pp-between">
              <span className="pp-pill">
                {item.scope === "internal" ? "App Update" : "Blog / Case Study"}
              </span>
              <span className="pp-dim">
                {new Date(item.created_at).toLocaleDateString()}
              </span>
            </div>
            <h2 style={{ fontSize: "1.15rem" }}>{item.title}</h2>
            {item.summary && (
              <p style={{ fontWeight: 600, color: "var(--text)" }}>{item.summary}</p>
            )}
            <div
              className="pp-muted pp-prose"
              dangerouslySetInnerHTML={{ __html: item.body }}
            />
          </article>
        ))
      )}
    </div>
  );
}
