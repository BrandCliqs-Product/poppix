"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

interface CareerItem {
  id: string;
  title?: string;
  company?: string;
  school?: string;
  degree?: string;
  name?: string;
  issuer?: string;
  start_date?: string;
  end_date?: string;
}

interface CareerSectionProps {
  profileId: string;
  table:
    | "profile_experiences"
    | "profile_education"
    | "profile_certifications"
    | "profile_skills"
    | "profile_honors";
  heading: string;
  primaryLabel: string;
  secondaryLabel?: string;
  initialItems: CareerItem[];
  editable: boolean;
}

export function CareerSectionManager({
  profileId,
  table,
  heading,
  primaryLabel,
  secondaryLabel,
  initialItems,
  editable,
}: CareerSectionProps) {
  const [items, setItems] = useState<CareerItem[]>(initialItems);
  const [adding, setAdding] = useState(false);
  const [primaryVal, setPrimaryVal] = useState("");
  const [secondaryVal, setSecondaryVal] = useState("");
  const [error, setError] = useState<string | null>(null);

  const getPrimaryText = (item: CareerItem) =>
    item.title || item.school || item.name || "";

  const getSecondaryText = (item: CareerItem) =>
    item.company || item.degree || item.issuer || "";

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!primaryVal.trim()) {
      setError(`Please enter ${primaryLabel.toLowerCase()}.`);
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    const payload: Record<string, string> = { profile_id: profileId };
    if (table === "profile_experiences") {
      payload.title = primaryVal.trim();
      payload.company = secondaryVal.trim() || "Independent";
      payload.start_date = "Present";
    } else if (table === "profile_education") {
      payload.school = primaryVal.trim();
      payload.degree = secondaryVal.trim() || "Marketing";
    } else if (table === "profile_certifications") {
      payload.name = primaryVal.trim();
      payload.issuer = secondaryVal.trim() || "Marketing Institute";
    } else if (table === "profile_skills") {
      payload.name = primaryVal.trim();
    } else {
      payload.title = primaryVal.trim();
      payload.issuer = secondaryVal.trim();
    }

    try {
      const { data, error: insErr } = await supabase
        .from(table)
        .insert(payload)
        .select("*")
        .single();
      if (insErr) {
        setError(toFriendlyError(insErr));
        return;
      }
      setItems((prev) => [data as CareerItem, ...prev]);
      setPrimaryVal("");
      setSecondaryVal("");
      setAdding(false);
    } catch (err) {
      setError(toFriendlyError(err));
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const prev = items;
    setItems((curr) => curr.filter((i) => i.id !== id));
    const { error: delErr } = await supabase.from(table).delete().eq("id", id);
    if (delErr) {
      setItems(prev);
      setError(toFriendlyError(delErr));
    }
  };

  return (
    <section className="pp-card" style={{ display: "grid", gap: "0.85rem" }}>
      <div className="pp-between">
        <h2 style={{ fontSize: "1.05rem" }}>{heading}</h2>
        {editable && (
          <button
            className="btn btn-outline"
            style={{ fontSize: "0.8rem", padding: "0.35rem 0.7rem" }}
            onClick={() => setAdding((a) => !a)}
          >
            <Plus className="icon" /> Add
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
            placeholder={primaryLabel}
            value={primaryVal}
            onChange={(e) => setPrimaryVal(e.target.value)}
          />
          {secondaryLabel && (
            <input
              className="pp-input"
              placeholder={secondaryLabel}
              value={secondaryVal}
              onChange={(e) => setSecondaryVal(e.target.value)}
            />
          )}
          <div className="pp-row-gap">
            <button type="submit" className="btn btn-primary" style={{ padding: "0.45rem 0.9rem" }}>
              Save
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setAdding(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <p className="pp-dim">No {heading.toLowerCase()} added yet.</p>
      ) : (
        <ul style={{ display: "grid", gap: "0.65rem" }}>
          {items.map((item) => (
            <li
              key={item.id}
              className="pp-between"
              style={{
                padding: "0.65rem 0.85rem",
                background: "var(--bg-alt)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <div>
                <p style={{ fontWeight: 600, fontSize: "0.92rem" }}>
                  {getPrimaryText(item)}
                </p>
                {getSecondaryText(item) && (
                  <p className="pp-muted" style={{ fontSize: "0.82rem" }}>
                    {getSecondaryText(item)}
                  </p>
                )}
              </div>
              {editable && (
                <button
                  onClick={() => handleDelete(item.id)}
                  aria-label="Remove item"
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--text-dim)",
                    cursor: "pointer",
                  }}
                >
                  <Trash2 className="icon" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
