"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { resetPasswordSchema } from "@/lib/validators/auth";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your password.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    setLoading(true);
    try {
      const { error: updErr } = await supabase.auth.updateUser({
        password: parsed.data.password,
      });
      if (updErr) {
        setError(toFriendlyError(updErr));
        return;
      }
      setSuccess("Password updated! Redirecting you to Pop Space...");
      setTimeout(() => {
        router.push("/feed");
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pp-auth-wrap">
      <div className="pp-auth-card">
        <div className="pp-auth-head">
          <BrandLogo />
          <h1>Choose a new password</h1>
          <p>Make sure it&apos;s at least 8 characters long.</p>
        </div>

        <ErrorBanner message={error} />
        <ErrorBanner message={success} type="success" />

        <form className="pp-form" onSubmit={handleSubmit} noValidate>
          <div className="pp-field">
            <label htmlFor="rp-pass">New Password</label>
            <input
              id="rp-pass"
              type="password"
              className="pp-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="pp-field">
            <label htmlFor="rp-confirm">Confirm New Password</label>
            <input
              id="rp-confirm"
              type="password"
              className="pp-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <Loader2 className="icon" /> : null}
            {loading ? "Saving..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
