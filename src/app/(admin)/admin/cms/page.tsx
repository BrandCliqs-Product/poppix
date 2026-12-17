"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function AdminCmsPage() {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [scope, setScope] = useState<"internal" | "external">("internal");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const publishInsight = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim() || !summary.trim() || !body.trim()) {
      setError("Please fill in title, summary, and body.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    setSaving(true);
    try {
      const { error: insErr } = await supabase.from("pop_insights").insert({
        title: title.trim(),
        summary: summary.trim(),
        body: body.trim(),
        scope,
      });
      if (insErr) {
        setError(toFriendlyError(insErr));
        return;
      }
      setTitle("");
      setSummary("");
      setBody("");
      setSuccess("Pop Insight published!");
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pp-card" style={{ display: "grid", gap: "1rem" }}>
      <h1 style={{ fontSize: "1.25rem" }}>Publish Pop Insight</h1>
      <ErrorBanner message={error} />
      <ErrorBanner message={success} type="success" />

      <form className="pp-form" onSubmit={publishInsight}>
        <div className="pp-field">
          <label htmlFor="ins-scope">Scope</label>
          <select
            id="ins-scope"
            className="pp-select"
            value={scope}
            onChange={(e) => setScope(e.target.value as "internal" | "external")}
          >
            <option value="internal">Internal Insight (Poppix Community)</option>
            <option value="external">External Insight (Wider Marketing World)</option>
          </select>
        </div>
        <div className="pp-field">
          <label htmlFor="ins-title">Title</label>
          <input
            id="ins-title"
            className="pp-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="pp-field">
          <label htmlFor="ins-sum">Summary</label>
          <input
            id="ins-sum"
            className="pp-input"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>
        <div className="pp-field">
          <label htmlFor="ins-body">Full Article</label>
          <textarea
            id="ins-body"
            rows={5}
            className="pp-textarea"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>
        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <Loader2 className="icon" /> : <Plus className="icon" />}
            {saving ? "Publishing..." : "Publish Insight"}
          </button>
        </div>
      </form>
    </div>
  );
}
