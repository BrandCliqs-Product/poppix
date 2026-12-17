import { Lightbulb } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { InsightItem } from "@/types/app";

export default async function InsightsPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("pop_insights")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
    : { data: [] };

  const items = (data as InsightItem[]) || [];

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="pp-card">
        <h1 style={{ fontSize: "1.3rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <Lightbulb className="icon" style={{ color: "var(--lime)" }} />
          Pop Insights
        </h1>
        <p className="pp-muted">
          Internal community insights &amp; external marketing trends.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="pp-card pp-empty">
          <Lightbulb className="icon pp-empty-icon" />
          <h3>No insights published yet</h3>
          <p className="pp-muted">
            Super Admins can publish Internal and External marketing insights
            from the Admin Console.
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {items.map((item) => (
            <article key={item.id} className="pp-card" style={{ display: "grid", gap: "0.6rem" }}>
              <div className="pp-between">
                <span className="pp-pill">
                  {item.scope === "internal" ? "Internal Insight" : "External Insight"}
                </span>
                <span className="pp-dim">
                  {new Date(item.created_at).toLocaleDateString()}
                </span>
              </div>
              <h2 style={{ fontSize: "1.1rem" }}>{item.title}</h2>
              <p style={{ fontWeight: 600, color: "var(--text)" }}>{item.summary}</p>
              <p className="pp-muted" style={{ whiteSpace: "pre-wrap", lineHeight: 1.65 }}>
                {item.body}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
