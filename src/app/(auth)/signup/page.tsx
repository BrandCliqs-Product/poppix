"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { signupSchema } from "@/lib/validators/auth";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = signupSchema.safeParse({
      fullName,
      email,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your details.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Supabase credentials are not configured yet. Please add your environment variables."
      );
      return;
    }

    setLoading(true);
    try {
      const origin = window.location.origin;
      const { data, error: authErr } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: { full_name: parsed.data.fullName },
          emailRedirectTo: `${origin}/api/auth/callback?next=/onboarding`,
        },
      });

      if (authErr) {
        setError(toFriendlyError(authErr));
        return;
      }

      if (data.session) {
        router.push("/onboarding");
        router.refresh();
      } else {
        setSuccess(
          "Account created! Please check your email inbox to confirm your address before signing in."
        );
      }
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
          <h1>Join Poppix AI</h1>
          <p>Free forever for marketers, creators, influencers &amp; agencies.</p>
        </div>

        <ErrorBanner message={error} />
        <ErrorBanner message={success} type="success" />

        <form className="pp-form" onSubmit={handleSubmit} noValidate>
          <div className="pp-field">
            <label htmlFor="su-name">Full Name</label>
            <input
              id="su-name"
              type="text"
              className="pp-input"
              placeholder="Alex Rivera"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="pp-field">
            <label htmlFor="su-email">Email</label>
            <input
              id="su-email"
              type="email"
              className="pp-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="pp-field">
            <label htmlFor="su-pass">Password</label>
            <input
              id="su-pass"
              type="password"
              className="pp-input"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="pp-field">
            <label htmlFor="su-confirm">Confirm Password</label>
            <input
              id="su-confirm"
              type="password"
              className="pp-input"
              placeholder="Repeat your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <Loader2 className="icon" /> : null}
            {loading ? "Creating account..." : "Create Free Account"}
            {!loading && <ArrowRight className="icon" />}
          </button>
        </form>

        <p className="pp-muted" style={{ marginTop: "1.25rem", textAlign: "center" }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "var(--lime)", fontWeight: 700 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
