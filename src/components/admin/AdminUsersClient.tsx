"use client";

import { useState } from "react";
import { ShieldBan, UserCheck } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { Profile } from "@/types/app";

export function AdminUsersClient({ initialUsers }: { initialUsers: Profile[] }) {
  const [users, setUsers] = useState<Profile[]>(initialUsers);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  const toggleBan = async (user: Profile) => {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const nextBan = !user.is_banned;
    const { error: updErr } = await supabase
      .from("profiles")
      .update({ is_banned: nextBan })
      .eq("id", user.id);

    if (updErr) {
      setError(toFriendlyError(updErr));
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, is_banned: nextBan } : u))
    );
  };

  const filtered = users.filter((u) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      u.full_name.toLowerCase().includes(q) ||
      (u.username || "").toLowerCase().includes(q) ||
      (u.marketing_role || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="pp-card" style={{ display: "grid", gap: "1rem" }}>
      <h1 style={{ fontSize: "1.25rem" }}>User Management</h1>
      <input
        className="pp-input"
        placeholder="Search by name, username, or role..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ErrorBanner message={error} />

      <div style={{ display: "grid", gap: "0.6rem" }}>
        {filtered.map((u) => (
          <div
            key={u.id}
            className="pp-between"
            style={{
              padding: "0.75rem",
              background: "var(--bg-alt)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            <div>
              <p style={{ fontWeight: 700 }}>
                {u.full_name || "Unnamed"}{" "}
                <span className="pp-dim">@{u.username || "unset"}</span>
              </p>
              <p className="pp-dim">
                {u.marketing_role} · {u.role}
              </p>
            </div>
            <button
              className="btn btn-outline"
              style={{ fontSize: "0.8rem", padding: "0.38rem 0.75rem" }}
              onClick={() => toggleBan(u)}
            >
              {u.is_banned ? (
                <>
                  <UserCheck className="icon" /> Unban
                </>
              ) : (
                <>
                  <ShieldBan className="icon" /> Ban
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
