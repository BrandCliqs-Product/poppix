"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, FileEdit, Loader2, Plus, Trash2 } from "lucide-react";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { InsightItem } from "@/types/app";

export default function AdminCmsPage() {
  const [items, setItems] = useState<InsightItem[]>([]);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [scope, setScope] = useState<"internal" | "external">("internal");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("pop_insights")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }: { data: InsightItem[] | null }) => {
        if (active && data) setItems(data);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveInsight = async (e: FormEvent, publish: boolean) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim() || !body.trim()) {
      setError("Please fill in the title and content.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    setSaving(true);
    try {
      const { data, error: insErr } = await supabase
        .from("pop_insights")
        .insert({
          title: title.trim(),
          summary: summary.trim(),
          body: body.trim(),
          scope,
          is_published: publish,
        })
        .select("*")
        .single();
      if (insErr) {
        setError(toFriendlyError(insErr));
        return;
      }
      setItems((prev) => [data as InsightItem, ...prev]);
      setTitle("");
      setSummary("");
      setBody("");
      setSuccess(publish ? "Pop Insight published!" : "Saved as draft!");
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item: InsightItem) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const next = !item.is_published;
    const { error: uErr } = await supabase
      .from("pop_insights")
      .update({ is_published: next })
      .eq("id", item.id);
    if (!uErr) {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, is_published: next } : i))
      );
    }
  };

  const deleteItem = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error: dErr } = await supabase.from("pop_insights").delete().eq("id", id);
    if (!dErr) setItems((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="pp-card" style={{ display: "grid", gap: "1rem" }}>
        <h1 style={{ fontSize: "1.25rem" }}>Pop Insights CMS</h1>
        <ErrorBanner message={error} />
        <ErrorBanner message={success} type="success" />

        <form className="pp-form" onSubmit={(e) => saveInsight(e, true)}>
          <div className="pp-field">
            <label htmlFor="ins-scope">Section</label>
            <select
              id="ins-scope"
              className="pp-select"
              value={scope}
              onChange={(e) => setScope(e.target.value as "internal" | "external")}
            >
              <option value="internal">Internal (App Updates)</option>
              <option value="external">External (Blogs &amp; Case Studies)</option>
            </select>
          </div>
          <div className="pp-field">
            <label htmlFor="ins-title">Title</label>
            <input id="ins-title" className="pp-input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="pp-field">
            <label htmlFor="ins-sum">Short Summary (Optional)</label>
            <input id="ins-sum" className="pp-input" value={summary} onChange={(e) => setSummary(e.target.value)} />
          </div>
          <div className="pp-field">
            <label>
              {scope === "external"
                ? "Blog / Case Study Content (Rich Text Editor)"
                : "App Update Details"}
            </label>
            {scope === "external" ? (
              <RichTextEditor value={body} onChange={setBody} />
            ) : (
              <textarea
                rows={4}
                className="pp-textarea"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            )}
          </div>
          <div className="pp-row-gap">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <Loader2 className="icon" /> : <Plus className="icon" />}
              {saving ? "Saving..." : "Publish"}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={saving}
              onClick={(e) => saveInsight(e, false)}
            >
              <FileEdit className="icon" /> Save as Draft
            </button>
          </div>
        </form>
      </div>

      <div className="pp-card" style={{ display: "grid", gap: "0.75rem" }}>
        <h2 style={{ fontSize: "1.05rem" }}>All Insights &amp; Drafts ({items.length})</h2>
        {items.map((item) => (
          <div
            key={item.id}
            className="pp-between"
            style={{ padding: "0.75rem", background: "var(--bg-alt)", borderRadius: "var(--radius-sm)", flexWrap: "wrap" }}
          >
            <div>
              <p style={{ fontWeight: 700 }}>{item.title}</p>
              <p className="pp-dim">
                {item.scope === "internal" ? "Internal Update" : "External Blog / Case Study"} ·{" "}
                {item.is_published ? "Published" : "Draft"}
              </p>
            </div>
            <div className="pp-row-gap">
              <button className="btn btn-outline" style={{ fontSize: "0.8rem", padding: "0.35rem 0.7rem" }} onClick={() => togglePublish(item)}>
                <CheckCircle2 className="icon" />
                {item.is_published ? "Move to Draft" : "Publish"}
              </button>
              <button className="btn btn-outline" style={{ padding: "0.35rem 0.6rem" }} onClick={() => deleteItem(item.id)} title="Delete">
                <Trash2 className="icon" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
