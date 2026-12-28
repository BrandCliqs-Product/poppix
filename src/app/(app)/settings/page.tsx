"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, LogOut } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function SettingsPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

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
