"use client";

import { useState, type FormEvent } from "react";
import { Award, Plus, ThumbsUp, Trash2 } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export interface SkillBadgeItem {
  id: string;
  name: string;
  source: string;
  endorsements_count: number;
  endorsed_by_me?: boolean;
}

const SUGGESTED_SKILLS = [
  "SEO",
  "Meta Ads",
  "Google Ads",
  "Content Marketing",
  "Copywriting",
  "Email Marketing",
  "Analytics & CRO",
];

export function SkillBadgesSection({
  profileId,
  currentUserId,
  initialItems,
  editable,
}: {
  profileId: string;
  currentUserId: string | null;
  initialItems: SkillBadgeItem[];
  editable: boolean;
}) {
  const [items, setItems] = useState<SkillBadgeItem[]>(initialItems);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("Please enter a skill badge name.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { data, error: insErr } = await supabase
      .from("profile_skill_badges")
      .insert({
        profile_id: profileId,
        name: name.trim(),
        source: "peer_endorsed",
      })
      .select("*")
      .single();

    if (insErr) {
      setError(toFriendlyError(insErr));
      return;
    }

    setItems((prev) => [...prev, { ...(data as SkillBadgeItem), endorsed_by_me: false }]);
    setName("");
    setAdding(false);
  };

  const toggleEndorse = async (skill: SkillBadgeItem) => {
    if (!currentUserId || currentUserId === profileId) return;
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const nextEndorsed = !skill.endorsed_by_me;
    setItems((prev) =>
      prev.map((s) =>
        s.id === skill.id
          ? {
              ...s,
              endorsed_by_me: nextEndorsed,
              endorsements_count: Math.max(
                0,
                s.endorsements_count + (nextEndorsed ? 1 : -1)
              ),
            }
          : s
      )
    );

    try {
      if (nextEndorsed) {
        const { error: e } = await supabase
          .from("profile_skill_endorsements")
          .insert({ skill_id: skill.id, endorser_id: currentUserId });
        if (e) throw e;
      } else {
        const { error: e } = await supabase
          .from("profile_skill_endorsements")
          .delete()
          .eq("skill_id", skill.id)
          .eq("endorser_id", currentUserId);
        if (e) throw e;
      }
    } catch (err) {
      setItems((prev) =>
        prev.map((s) =>
          s.id === skill.id
            ? {
                ...s,
                endorsed_by_me: !nextEndorsed,
                endorsements_count: Math.max(
                  0,
                  s.endorsements_count + (nextEndorsed ? -1 : 1)
                ),
              }
            : s
        )
      );
      setError(toFriendlyError(err));
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const prev = items;
    setItems((curr) => curr.filter((i) => i.id !== id));
    const { error: dErr } = await supabase
      .from("profile_skill_badges")
      .delete()
      .eq("id", id);
    if (dErr) {
      setItems(prev);
      setError(toFriendlyError(dErr));
    }
  };

  return (
    <section className="pp-card" style={{ display: "grid", gap: "0.85rem" }}>
      <div className="pp-between">
        <h2 style={{ fontSize: "1.05rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <Award className="icon" style={{ color: "var(--lime)" }} />
          Skill Badges
        </h2>
        {editable && (
          <button
            className="btn btn-outline"
            style={{ fontSize: "0.8rem", padding: "0.35rem 0.7rem" }}
            onClick={() => setAdding((a) => !a)}
          >
            <Plus className="icon" /> Add Badge
          </button>
        )}
      </div>

      <p className="pp-dim">
        Earned through short tasks or peer endorsements from fellow marketers.
      </p>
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
            placeholder="Skill (e.g. SEO, Meta Ads, Content)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="pp-row-gap" style={{ gap: "0.4rem" }}>
            {SUGGESTED_SKILLS.map((s) => (
              <button
                key={s}
                type="button"
                className="pp-pill"
                style={{ cursor: "pointer" }}
                onClick={() => setName(s)}
              >
                + {s}
              </button>
            ))}
          </div>
          <div className="pp-row-gap">
            <button type="submit" className="btn btn-primary" style={{ padding: "0.45rem 0.9rem" }}>
              Save Badge
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setAdding(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <p className="pp-dim">Earn badges through short tasks or peer endorsements.</p>
      ) : (
        <div className="pp-row-gap" style={{ gap: "0.55rem" }}>
          {items.map((skill) => (
            <div
              key={skill.id}
              className="pp-row-gap"
              style={{
                padding: "0.42rem 0.75rem",
                background: "var(--bg-alt)",
                border: "1px solid var(--border-strong)",
                borderRadius: "999px",
                gap: "0.5rem",
              }}
            >
              <span style={{ fontWeight: 700, fontSize: "0.86rem" }}>{skill.name}</span>
              <span className="pp-pill" style={{ padding: "0.12rem 0.5rem", fontSize: "0.74rem" }}>
                {skill.endorsements_count} endorsed
              </span>
              {!editable && currentUserId && currentUserId !== profileId && (
                <button
                  type="button"
                  onClick={() => toggleEndorse(skill)}
                  className="btn btn-outline"
                  style={{
                    padding: "0.2rem 0.55rem",
                    fontSize: "0.74rem",
                    borderColor: skill.endorsed_by_me ? "var(--lime)" : undefined,
                    color: skill.endorsed_by_me ? "var(--lime)" : undefined,
                  }}
                >
                  <ThumbsUp style={{ width: 12, height: 12 }} />
                  {skill.endorsed_by_me ? "Endorsed" : "Endorse"}
                </button>
              )}
              {editable && (
                <button
                  type="button"
                  onClick={() => handleDelete(skill.id)}
                  aria-label="Remove skill"
                  style={{ background: "none", border: "none", color: "var(--text-dim)", cursor: "pointer", padding: 0 }}
                >
                  <Trash2 style={{ width: 14, height: 14 }} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
