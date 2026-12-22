import { Lightbulb } from "lucide-react";
import { InsightsClient } from "@/components/insights/InsightsClient";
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
          Internal app updates and external marketing blogs &amp; case studies.
        </p>
      </div>
      <InsightsClient items={items} />
    </div>
  );
}
