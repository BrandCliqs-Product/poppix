import Link from "next/link";
import { ArrowRight, Lightbulb, Video } from "lucide-react";
import { LEGAL_DOCS, LEGAL_SLUG_MAP } from "@/data/legal";
import { SMM_LINKS } from "@/data/smm";

export function RightRail() {
  return (
    <aside className="pp-rail pp-right-rail">
      <div className="pp-card" style={{ display: "grid", gap: "0.75rem" }}>
        <div className="pp-between">
          <h3 style={{ fontSize: "0.95rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <Lightbulb className="icon" style={{ color: "var(--lime)" }} />
            Pop Insights
          </h3>
          <Link href="/insights" className="pp-dim" style={{ color: "var(--lime)" }}>
            View all
          </Link>
        </div>
        <p className="pp-muted" style={{ fontSize: "0.84rem" }}>
          Product updates &amp; marketing insights curated by Poppix.
        </p>
        <Link href="/insights" className="btn btn-outline" style={{ fontSize: "0.82rem", padding: "0.45rem 0.75rem" }}>
          Explore Insights <ArrowRight className="icon" />
        </Link>
      </div>

      <div className="pp-card" style={{ display: "grid", gap: "0.75rem" }}>
        <div className="pp-between">
          <h3 style={{ fontSize: "0.95rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <Video className="icon" style={{ color: "var(--lime)" }} />
            Content Lab
          </h3>
          <Link href="/content-lab" className="pp-dim" style={{ color: "var(--lime)" }}>
            Open
          </Link>
        </div>
        <p className="pp-muted" style={{ fontSize: "0.84rem" }}>
          AI marketing videos &amp; creative templates organized by category.
        </p>
      </div>

      <div className="pp-card" style={{ display: "grid", gap: "0.65rem" }}>
        <p style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-muted)" }}>
          Follow Poppix AI
        </p>
        <div className="pp-row-gap" style={{ gap: "0.5rem" }}>
          {SMM_LINKS.map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="pp-pill"
              style={{ fontSize: "0.72rem" }}
            >
              {s.name}
            </a>
          ))}
        </div>
        <div
          className="pp-row-gap"
          style={{ gap: "0.55rem", paddingTop: "0.5rem", borderTop: "1px solid var(--border)" }}
        >
          {LEGAL_DOCS.slice(0, 5).map((doc) => (
            <Link
              key={doc.slug}
              href={LEGAL_SLUG_MAP[doc.title] || `/${doc.slug}`}
              className="pp-dim"
            >
              {doc.title}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
