"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { loginSchema } from "@/lib/validators/auth";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextUrl = params.get("next") || "/feed";
  const initialErr = params.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialErr);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ email, password });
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
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });
      if (authErr) {
        setError(toFriendlyError(authErr));
        return;
      }
      router.push(nextUrl);
      router.refresh();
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
          <h1>Welcome back</h1>
          <p>Sign in to your Poppix AI community space.</p>
        </div>

        <ErrorBanner message={error} />

        <form className="pp-form" onSubmit={handleSubmit} noValidate>
          <div className="pp-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              className="pp-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="pp-field">
            <div className="pp-between">
              <label htmlFor="login-password">Password</label>
              <Link href="/forgot-password" className="pp-dim" style={{ color: "var(--lime)" }}>
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              className="pp-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <Loader2 className="icon" /> : null}
            {loading ? "Signing in..." : "Sign In"}
            {!loading && <ArrowRight className="icon" />}
          </button>
        </form>

        <p className="pp-muted" style={{ marginTop: "1.25rem", textAlign: "center" }}>
          New to Poppix AI?{" "}
          <Link href="/signup" style={{ color: "var(--lime)", fontWeight: 700 }}>
            Create a free account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
