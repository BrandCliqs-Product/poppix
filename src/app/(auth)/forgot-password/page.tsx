"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { forgotPasswordSchema } from "@/lib/validators/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please enter a valid email.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    setLoading(true);
    try {
      const origin = window.location.origin;
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        parsed.data.email,
        { redirectTo: `${origin}/api/auth/callback?next=/reset-password` }
      );
      if (resetErr) {
        setError(toFriendlyError(resetErr));
        return;
      }
      setSuccess(
        "If an account exists for that email, we've sent a password reset link."
      );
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
          <h1>Reset your password</h1>
          <p>Enter your email and we&apos;ll send you a reset link.</p>
        </div>

        <ErrorBanner message={error} />
        <ErrorBanner message={success} type="success" />

        <form className="pp-form" onSubmit={handleSubmit} noValidate>
          <div className="pp-field">
            <label htmlFor="fp-email">Email</label>
            <input
              id="fp-email"
              type="email"
              className="pp-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <Loader2 className="icon" /> : null}
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p style={{ marginTop: "1.25rem", textAlign: "center" }}>
          <Link href="/login" className="pp-muted" style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
            <ArrowLeft className="icon" /> Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
