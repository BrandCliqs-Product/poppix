import { AdminCharts, type DailyMetric } from "@/components/admin/AdminCharts";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminOverviewPage() {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return (
      <div className="pp-card pp-empty">
        <h2>Super Admin Console</h2>
        <p className="pp-muted">
          Connect Supabase credentials to view live community analytics.
        </p>
      </div>
    );
  }

  const [usersRes, postsRes, reportsRes, ticketsRes] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("posts").select("id", { count: "exact", head: true }),
    supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("status", "open"),
    supabase
      .from("care_tickets")
      .select("id", { count: "exact", head: true })
      .eq("status", "open"),
  ]);

  const kpis = [
    { label: "Total Members", value: usersRes.count ?? 0 },
    { label: "Total Posts", value: postsRes.count ?? 0 },
    { label: "Open Reports", value: reportsRes.count ?? 0 },
    { label: "Open Care Tickets", value: ticketsRes.count ?? 0 },
  ];

  const chartData: DailyMetric[] = [
    { day: "Mon", posts: 0, users: 0 },
    { day: "Tue", posts: 0, users: 0 },
    { day: "Wed", posts: 0, users: 0 },
    { day: "Thu", posts: 0, users: 0 },
    { day: "Fri", posts: 0, users: 0 },
    { day: "Sat", posts: 0, users: 0 },
    { day: "Today", posts: postsRes.count ?? 0, users: usersRes.count ?? 0 },
  ];

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="pp-stat-grid">
        {kpis.map((k) => (
          <div key={k.label} className="pp-card">
            <p className="pp-dim">{k.label}</p>
            <p style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--lime)" }}>
              {k.value}
            </p>
          </div>
        ))}
      </div>

      <AdminCharts data={chartData} />
    </div>
  );
}
