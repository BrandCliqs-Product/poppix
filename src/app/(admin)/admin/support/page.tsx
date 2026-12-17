import { LifeBuoy } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminSupportPage() {
  const supabase = await createSupabaseServerClient();

  const [ticketsRes, contactRes] = supabase
    ? await Promise.all([
        supabase
          .from("care_tickets")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30),
        supabase
          .from("contact_submissions")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30),
      ])
    : [{ data: [] }, { data: [] }];

  const tickets = ticketsRes.data || [];
  const contacts = contactRes.data || [];

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="pp-card" style={{ display: "grid", gap: "0.75rem" }}>
        <h1 style={{ fontSize: "1.25rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <LifeBuoy className="icon" style={{ color: "var(--lime)" }} />
          POP Care Tickets ({tickets.length})
        </h1>
        {tickets.length === 0 ? (
          <p className="pp-muted">No POP Care tickets yet.</p>
        ) : (
          tickets.map((t) => (
            <div
              key={t.id}
              style={{
                padding: "0.75rem",
                background: "var(--bg-alt)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <div className="pp-between">
                <strong>{t.topic}</strong>
                <span className="pp-pill">{t.status}</span>
              </div>
              <p className="pp-muted" style={{ marginTop: "0.35rem" }}>
                {t.message}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="pp-card" style={{ display: "grid", gap: "0.75rem" }}>
        <h2 style={{ fontSize: "1.1rem" }}>
          Landing Page Contact Submissions ({contacts.length})
        </h2>
        {contacts.length === 0 ? (
          <p className="pp-muted">No contact form submissions yet.</p>
        ) : (
          contacts.map((c) => (
            <div
              key={c.id}
              style={{
                padding: "0.75rem",
                background: "var(--bg-alt)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <div className="pp-between">
                <strong>
                  {c.name} ({c.email})
                </strong>
                <span className="pp-dim">{c.subject}</span>
              </div>
              <p className="pp-muted" style={{ marginTop: "0.35rem" }}>
                {c.message}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
