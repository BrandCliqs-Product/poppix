"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Heart, Loader2, MessageCircle, Trash2, Upload, Video } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { ContentLabItem } from "@/types/app";

export default function AdminContentLabPage() {
  const [items, setItems] = useState<ContentLabItem[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("AI Marketing");
  const [caption, setCaption] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("content_lab_items")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }: { data: ContentLabItem[] | null }) => {
        if (active && data) setItems(data);
      });
    return () => {
      active = false;
    };
  }, []);

  const onPickVideo = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("video/")) {
      setError("Please select a valid video file (MP4 or WebM).");
      return;
    }
    if (f.size > 50 * 1024 * 1024) {
      setError("Video must be 50 MB or smaller.");
      return;
    }
    setVideoFile(f);
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError("Please enter a title for the video.");
      return;
    }
    if (!videoFile && !videoUrl.trim()) {
      setError("Please upload an AI video file or provide a video URL.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    setSaving(true);
    try {
      let finalUrl = videoUrl.trim();
      if (videoFile) {
        const ext = videoFile.name.split(".").pop() || "mp4";
        const path = `lab/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("curated-media")
          .upload(path, videoFile);
        if (upErr) {
          setError(toFriendlyError(upErr, "Could not upload video."));
          return;
        }
        finalUrl = supabase.storage.from("curated-media").getPublicUrl(path)
          .data.publicUrl;
      }

      const { data: inserted, error: insErr } = await supabase
        .from("content_lab_items")
        .insert({
          title: title.trim(),
          category: category.trim() || "AI Marketing",
          description: caption.trim(),
          media_type: "video",
          media_url: finalUrl,
          is_published: true,
        })
        .select("*")
        .single();

      if (insErr) {
        setError(toFriendlyError(insErr));
        return;
      }

      setItems((prev) => [inserted as ContentLabItem, ...prev]);
      setTitle("");
      setCaption("");
      setVideoFile(null);
      setVideoUrl("");
      setSuccess("AI video uploaded to Content Lab!");
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error: delErr } = await supabase
      .from("content_lab_items")
      .delete()
      .eq("id", id);
    if (delErr) {
      setError(toFriendlyError(delErr));
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="pp-card" style={{ display: "grid", gap: "1rem" }}>
        <h1 style={{ fontSize: "1.25rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <Video className="icon" style={{ color: "var(--lime)" }} />
          Upload Content Lab AI Video
        </h1>
        <ErrorBanner message={error} />
        <ErrorBanner message={success} type="success" />

        <form className="pp-form" onSubmit={handlePublish}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
            <div className="pp-field">
              <label htmlFor="lab-title">Video Title</label>
              <input id="lab-title" className="pp-input" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="pp-field">
              <label htmlFor="lab-cat">Category</label>
              <input id="lab-cat" className="pp-input" value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
          </div>

          <div className="pp-field">
            <label htmlFor="lab-cap">Caption (1–3 lines)</label>
            <textarea
              id="lab-cap"
              rows={3}
              className="pp-textarea"
              placeholder="Write a 1-3 line caption for this AI marketing video..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
          </div>

          <div className="pp-field">
            <label>Upload Video File (MP4 / WebM, max 50 MB)</label>
            <label className="btn btn-outline" style={{ width: "fit-content", cursor: "pointer" }}>
              <Upload className="icon" />
              {videoFile ? videoFile.name : "Choose AI Video"}
              <input type="file" accept="video/*" hidden onChange={onPickVideo} />
            </label>
          </div>

          <div className="pp-field">
            <label htmlFor="lab-url">Or Paste Video URL</label>
            <input id="lab-url" className="pp-input" placeholder="https://..." value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
          </div>

          <div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <Loader2 className="icon" /> : <Upload className="icon" />}
              {saving ? "Uploading..." : "Publish Video"}
            </button>
          </div>
        </form>
      </div>

      <div className="pp-card" style={{ display: "grid", gap: "0.75rem" }}>
        <h2 style={{ fontSize: "1.05rem" }}>Published Content Lab Videos ({items.length})</h2>
        {items.map((item) => (
          <div key={item.id} className="pp-between" style={{ padding: "0.75rem", background: "var(--bg-alt)", borderRadius: "var(--radius-sm)", flexWrap: "wrap" }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <p style={{ fontWeight: 700 }}>{item.title}</p>
              <p className="pp-dim">{item.description}</p>
            </div>
            <div className="pp-row-gap">
              <span className="pp-pill"><Heart className="icon" /> {item.likes_count ?? 0}</span>
              <span className="pp-pill"><MessageCircle className="icon" /> {item.comments_count ?? 0}</span>
              <button onClick={() => handleDelete(item.id)} className="btn btn-outline" style={{ padding: "0.35rem 0.6rem" }} title="Delete">
                <Trash2 className="icon" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
