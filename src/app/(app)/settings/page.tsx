"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, LogOut, ShieldBan, UserCheck } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

interface BlockedRow {
  id: string;
  blocked_id: string;
  blocked?: { full_name: string; username: string | null };
}

export default function SettingsPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [blocked, setBlocked] = useState<BlockedRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const loadBlocked = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("blocked_users")
        .select("id, blocked_id, blocked:profiles!blocked_users_blocked_id_fkey(full_name, username)")
        .eq("blocker_id", user.id);
      if (data) setBlocked(data as unknown as BlockedRow[]);
    };
    loadBlocked();
  }, []);

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    setSaving(true);
    try {
      const { error: updErr } = await supabase.auth.updateUser({ password });
      if (updErr) {
        setError(toFriendlyError(updErr));
        return;
      }
      setPassword("");
      setConfirm("");
      setSuccess("Password updated successfully.");
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleUnblock = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const prev = blocked;
    setBlocked((b) => b.filter((row) => row.id !== id));
    const { error: delErr } = await supabase
      .from("blocked_users")
      .delete()
      .eq("id", id);
    if (delErr) {
      setBlocked(prev);
      setError(toFriendlyError(delErr));
    }
  };

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="pp-card" style={{ display: "grid", gap: "1rem" }}>
        <h1 style={{ fontSize: "1.35rem" }}>Settings</h1>
        <ErrorBanner message={error} />
        <ErrorBanner message={success} type="success" />

        <form className="pp-form" onSubmit={handlePasswordChange}>
          <h2 style={{ fontSize: "1rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <KeyRound className="icon" style={{ color: "var(--lime)" }} />
            Change Password
          </h2>
          <div className="pp-field">
            <label htmlFor="st-pass">New Password</label>
            <input
              id="st-pass"
              type="password"
              className="pp-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="pp-field">
            <label htmlFor="st-conf">Confirm Password</label>
            <input
              id="st-conf"
              type="password"
              className="pp-input"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <Loader2 className="icon" /> : null}
              {saving ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>

      <div className="pp-card" style={{ display: "grid", gap: "0.85rem" }}>
        <h2 style={{ fontSize: "1rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <ShieldBan className="icon" style={{ color: "var(--lime)" }} />
          Blocked Members
        </h2>
        {blocked.length === 0 ? (
          <p className="pp-dim">You haven&apos;t blocked any members.</p>
        ) : (
          <ul style={{ display: "grid", gap: "0.6rem" }}>
            {blocked.map((row) => (
              <li
                key={row.id}
                className="pp-between"
                style={{
                  padding: "0.65rem 0.85rem",
                  background: "var(--bg-alt)",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                <span>{row.blocked?.full_name || "Blocked User"}</span>
                <button
                  className="btn btn-outline"
                  style={{ fontSize: "0.8rem", padding: "0.35rem 0.7rem" }}
                  onClick={() => handleUnblock(row.id)}
                >
                  <UserCheck className="icon" /> Unblock
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="pp-card pp-between">
        <div>
          <h2 style={{ fontSize: "1rem" }}>Sign Out</h2>
          <p className="pp-dim">Log out of your Poppix AI session on this device.</p>
        </div>
        <button className="btn btn-outline" onClick={handleLogout}>
          <LogOut className="icon" /> Logout
        </button>
      </div>
    </div>
  );
}
