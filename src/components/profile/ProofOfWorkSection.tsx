"use client";

import { useState, type FormEvent } from "react";
import { Plus, Rocket, Trash2 } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export interface ProofOfWorkItem {
  id: string;
  campaign_title: string;
  goal: string;
  what_they_did: string;
  result: string;
}

export function ProofOfWorkSection({
  profileId,
  initialItems,
  editable,
}: {
  profileId: string;
  initialItems: ProofOfWorkItem[];
  editable: boolean;
}) {
  const [items, setItems] = useState<ProofOfWorkItem[]>(initialItems);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("");
  const [whatDid, setWhatDid] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !goal.trim() || !whatDid.trim() || !result.trim()) {
      setError("Please fill in campaign name, goal, what you did, and result.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    const { data, error: insErr } = await supabase
      .from("profile_proof_of_work")
      .insert({
        profile_id: profileId,
        campaign_title: title.trim(),
        goal: goal.trim(),
        what_they_did: whatDid.trim(),
        result: result.trim(),
      })
      .select("*")
      .single();

    if (insErr) {
      setError(toFriendlyError(insErr));
      return;
    }

    setItems((prev) => [data as ProofOfWorkItem, ...prev]);
    setTitle("");
    setGoal("");
    setWhatDid("");
    setResult("");
    setAdding(false);
  };

  const handleDelete = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const prev = items;
    setItems((curr) => curr.filter((i) => i.id !== id));
    const { error: delErr } = await supabase
      .from("profile_proof_of_work")
      .delete()
      .eq("id", id);
    if (delErr) {
      setItems(prev);
      setError(toFriendlyError(delErr));
    }
  };

  return (
    <section className="pp-card" style={{ display: "grid", gap: "0.85rem" }}>
      <div className="pp-between">
        <h2 style={{ fontSize: "1.05rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <Rocket className="icon" style={{ color: "var(--lime)" }} />
          Campaign Highlights
        </h2>
        {editable && (
          <button
            className="btn btn-outline"
            style={{ fontSize: "0.8rem", padding: "0.35rem 0.7rem" }}
            onClick={() => setAdding((a) => !a)}
          >
            <Plus className="icon" /> Add Campaign
          </button>
        )}
      </div>

      <ErrorBanner message={error} />

      {adding && editable && (
        <form
          onSubmit={handleAdd}
          style={{
            display: "grid",
            gap: "0.65rem",
            padding: "0.85rem",
            background: "var(--bg-alt)",
            borderRadius: "var(--radius-sm)",
          }}
        >
          <input
            className="pp-input"
            placeholder="Campaign Name (e.g. Q4 SaaS Launch)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className="pp-input"
            placeholder="Goal (e.g. Generate qualified demo bookings)"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />
          <textarea
            rows={2}
            className="pp-textarea"
            placeholder="What you did (e.g. Built Meta retargeting funnel + landing page)"
            value={whatDid}
            onChange={(e) => setWhatDid(e.target.value)}
          />
          <input
            className="pp-input"
            placeholder="Result (e.g. 140K reach · 380 leads · 4.2x ROAS)"
            value={result}
            onChange={(e) => setResult(e.target.value)}
          />
          <div className="pp-row-gap">
            <button type="submit" className="btn btn-primary" style={{ padding: "0.45rem 0.9rem" }}>
              Save Campaign
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setAdding(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <p className="pp-dim">Showcase your first campaign and its results.</p>
      ) : (
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {items.map((item) => (
            <article
              key={item.id}
              style={{
                padding: "0.9rem",
                background: "var(--bg-alt)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                display: "grid",
                gap: "0.45rem",
              }}
            >
              <div className="pp-between">
                <h3 style={{ fontSize: "0.96rem" }}>{item.campaign_title}</h3>
                {editable && (
                  <button
                    onClick={() => handleDelete(item.id)}
                    aria-label="Remove campaign"
                    style={{ background: "none", border: "none", color: "var(--text-dim)", cursor: "pointer" }}
                  >
                    <Trash2 className="icon" />
                  </button>
                )}
              </div>
              <p className="pp-muted" style={{ fontSize: "0.86rem" }}>
                <strong>Goal:</strong> {item.goal}
              </p>
              <p className="pp-muted" style={{ fontSize: "0.86rem" }}>
                <strong>What they did:</strong> {item.what_they_did}
              </p>
              <p style={{ fontSize: "0.86rem", color: "var(--lime)", fontWeight: 700 }}>
                Result: {item.result}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
