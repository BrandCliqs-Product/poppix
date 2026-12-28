"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2, Wrench } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export interface ToolStackItem {
  id: string;
  tool_name: string;
  category: string;
}

const SUGGESTED_TOOLS = [
  "GA4",
  "Canva",
  "Semrush",
  "Meta Ads Manager",
  "Google Ads",
  "HubSpot",
  "Figma",
  "Ahrefs",
];

export function ToolStackSection({
  profileId,
  initialItems,
  editable,
}: {
  profileId: string;
  initialItems: ToolStackItem[];
  editable: boolean;
}) {
  const [items, setItems] = useState<ToolStackItem[]>(initialItems);
  const [adding, setAdding] = useState(false);
  const [toolName, setToolName] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!toolName.trim()) {
      setError("Please enter a tool name.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { data, error: insErr } = await supabase
      .from("profile_tool_stack")
      .insert({
        profile_id: profileId,
        tool_name: toolName.trim(),
        category: category.trim(),
      })
      .select("*")
      .single();

    if (insErr) {
      setError(toFriendlyError(insErr));
      return;
    }

    setItems((prev) => [...prev, data as ToolStackItem]);
    setToolName("");
    setCategory("");
    setAdding(false);
  };

  const handleDelete = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const prev = items;
    setItems((curr) => curr.filter((i) => i.id !== id));
    const { error: dErr } = await supabase
      .from("profile_tool_stack")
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
          <Wrench className="icon" style={{ color: "var(--lime)" }} />
          Marketing Toolkit
        </h2>
        {editable && (
          <button
            className="btn btn-outline"
            style={{ fontSize: "0.8rem", padding: "0.35rem 0.7rem" }}
            onClick={() => setAdding((a) => !a)}
          >
            <Plus className="icon" /> Add Tool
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
            placeholder="Tool Name (e.g. GA4, Canva, Semrush)"
            value={toolName}
            onChange={(e) => setToolName(e.target.value)}
          />
          <input
            className="pp-input"
            placeholder="Use Case (Optional, e.g. Analytics, Design, SEO)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <div className="pp-row-gap" style={{ gap: "0.4rem" }}>
            {SUGGESTED_TOOLS.map((t) => (
              <button
                key={t}
                type="button"
                className="pp-pill"
                style={{ cursor: "pointer" }}
                onClick={() => setToolName(t)}
              >
                + {t}
              </button>
            ))}
          </div>
          <div className="pp-row-gap">
            <button type="submit" className="btn btn-primary" style={{ padding: "0.45rem 0.9rem" }}>
              Save Tool
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setAdding(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <p className="pp-dim">Add the tools you use to run campaigns.</p>
      ) : (
        <div className="pp-row-gap" style={{ gap: "0.55rem" }}>
          {items.map((tool) => (
            <div
              key={tool.id}
              className="pp-row-gap"
              style={{
                padding: "0.45rem 0.8rem",
                background: "var(--bg-alt)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                gap: "0.45rem",
              }}
            >
              <span style={{ fontWeight: 700, fontSize: "0.86rem" }}>{tool.tool_name}</span>
              {tool.category && <span className="pp-dim">· {tool.category}</span>}
              {editable && (
                <button
                  type="button"
                  onClick={() => handleDelete(tool.id)}
                  aria-label="Remove tool"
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
