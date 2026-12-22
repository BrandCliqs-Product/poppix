"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { ROLES } from "@/data/landing";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { onboardingSchema } from "@/lib/validators/auth";

export default function OnboardingPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [categories, setCategories] = useState<string[]>(ROLES.map((r) => r.name));
  const [marketingRole, setMarketingRole] = useState(ROLES[0].name);
  const [headline, setHeadline] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCategories = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { data } = await supabase
        .from("designation_categories")
        .select("name")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (data && data.length > 0) {
        const names = data.map((d: { name: string }) => d.name);
        setCategories(names);
        setMarketingRole((curr) => (names.includes(curr) ? curr : names[0]));
      }
    };
    loadCategories();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = onboardingSchema.safeParse({
      fullName,
      username,
      marketingRole,
      headline,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your details.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("Your session has expired. Please sign in again.");
        return;
      }

      const { error: updErr } = await supabase
        .from("profiles")
        .upsert(
          {
            id: user.id,
            full_name: parsed.data.fullName,
            username: parsed.data.username,
            marketing_role: parsed.data.marketingRole,
            headline: parsed.data.headline || parsed.data.marketingRole,
            contact_email: user.email || null,
          },
          { onConflict: "id" }
        );

      if (updErr) {
        setError(toFriendlyError(updErr, "Could not save your profile. Try another username."));
        return;
      }

      router.push("/feed");
      router.refresh();
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pp-auth-wrap">
      <div className="pp-auth-card" style={{ maxWidth: 500 }}>
        <div className="pp-auth-head">
          <BrandLogo />
          <h1>Set up your Poppix profile</h1>
          <p>Tell the marketing community who you are.</p>
        </div>

        <ErrorBanner message={error} />

        <form className="pp-form" onSubmit={handleSubmit} noValidate>
          <div className="pp-field">
            <label htmlFor="ob-name">Full Name</label>
            <input
              id="ob-name"
              className="pp-input"
              placeholder="Alex Rivera"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="pp-field">
            <label htmlFor="ob-user">Username</label>
            <input
              id="ob-user"
              className="pp-input"
              placeholder="alex_marketing"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              required
            />
          </div>

          <div className="pp-field">
            <label htmlFor="ob-role">Marketing Role</label>
            <select
              id="ob-role"
              className="pp-select"
              value={marketingRole}
              onChange={(e) => setMarketingRole(e.target.value)}
            >
              {categories.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="pp-field">
            <label htmlFor="ob-head">Headline</label>
            <input
              id="ob-head"
              className="pp-input"
              placeholder="Performance Marketer & Growth Strategist"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <Loader2 className="icon" /> : null}
            {loading ? "Saving..." : "Enter Pop Space"}
            {!loading && <ArrowRight className="icon" />}
          </button>
        </form>
      </div>
    </div>
  );
}
