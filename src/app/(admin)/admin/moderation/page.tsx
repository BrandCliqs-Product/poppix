import { Flag } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireSuperAdmin } from "@/services/session";

export default async function AdminModerationPage() {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("reports")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50)
    : { data: [] };

  const reports = data || [];

  return (
    <div className="pp-card" style={{ display: "grid", gap: "1rem" }}>
      <h1 style={{ fontSize: "1.25rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
        <Flag className="icon" style={{ color: "var(--lime)" }} />
        Moderation Queue
      </h1>
      {reports.length === 0 ? (
        <p className="pp-muted">No reports in the queue right now.</p>
      ) : (
        <ul style={{ display: "grid", gap: "0.65rem" }}>
          {reports.map((r) => (
            <li
              key={r.id}
              className="pp-between"
              style={{
                padding: "0.75rem",
                background: "var(--bg-alt)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <div>
                <p style={{ fontWeight: 700, fontSize: "0.9rem" }}>
                  {r.target_type.toUpperCase()} · {r.reason}
                </p>
                <p className="pp-dim">
                  Status: {r.status} · {new Date(r.created_at).toLocaleString()}
                </p>
              </div>
              <span className="pp-pill">{r.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
