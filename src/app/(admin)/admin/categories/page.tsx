"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

interface CategoryRow {
  id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("designation_categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .then(({ data }: { data: CategoryRow[] | null }) => {
        if (active && data) setCategories(data);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!newName.trim()) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { data, error: insErr } = await supabase
      .from("designation_categories")
      .insert({ name: newName.trim(), sort_order: categories.length + 1 })
      .select("*")
      .single();
    if (insErr) {
      setError(toFriendlyError(insErr));
      return;
    }
    setCategories((prev) => [...prev, data as CategoryRow]);
    setNewName("");
  };

  const handleRename = async (id: string) => {
    setError(null);
    if (!editingName.trim()) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error: uErr } = await supabase
      .from("designation_categories")
      .update({ name: editingName.trim() })
      .eq("id", id);
    if (uErr) {
      setError(toFriendlyError(uErr));
      return;
    }
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, name: editingName.trim() } : c))
    );
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error: dErr } = await supabase
      .from("designation_categories")
      .delete()
      .eq("id", id);
    if (dErr) {
      setError(toFriendlyError(dErr));
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="pp-card" style={{ display: "grid", gap: "1rem" }}>
      <h1 style={{ fontSize: "1.25rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
        <Tags className="icon" style={{ color: "var(--lime)" }} />
        Designation Categories (Signup &amp; Profile)
      </h1>
      <ErrorBanner message={error} />

      <form onSubmit={handleCreate} className="pp-row-gap">
        <input
          className="pp-input"
          style={{ flex: 1 }}
          placeholder="Add new designation (e.g. Growth Hacker)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          <Plus className="icon" /> Add Category
        </button>
      </form>

      <div style={{ display: "grid", gap: "0.55rem" }}>
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="pp-between"
            style={{ padding: "0.65rem 0.85rem", background: "var(--bg-alt)", borderRadius: "var(--radius-sm)" }}
          >
            {editingId === cat.id ? (
              <div className="pp-row-gap" style={{ flex: 1 }}>
                <input
                  className="pp-input"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                />
                <button className="btn btn-primary" style={{ padding: "0.4rem 0.8rem" }} onClick={() => handleRename(cat.id)}>
                  Save
                </button>
                <button className="btn btn-ghost" onClick={() => setEditingId(null)}>
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <span style={{ fontWeight: 600 }}>{cat.name}</span>
                <div className="pp-row-gap" style={{ gap: "0.4rem" }}>
                  <button
                    className="btn btn-outline"
                    style={{ padding: "0.32rem 0.6rem" }}
                    onClick={() => {
                      setEditingId(cat.id);
                      setEditingName(cat.name);
                    }}
                    title="Edit"
                  >
                    <Pencil className="icon" />
                  </button>
                  <button
                    className="btn btn-outline"
                    style={{ padding: "0.32rem 0.6rem" }}
                    onClick={() => handleDelete(cat.id)}
                    title="Delete"
                  >
                    <Trash2 className="icon" />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
