"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Image as ImageIcon, Loader2, Send, Video, X } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { validatePostMediaFile } from "@/lib/validators/media";
import type { PostItem } from "@/types/app";

const MAX_IMAGES = 3;

interface SelectedMedia {
  file: File;
  previewUrl: string;
  mediaType: "image" | "video";
}

interface PostComposerProps {
  userId: string;
  onPostCreated: (post: PostItem) => void;
}

export function PostComposer({ userId, onPostCreated }: PostComposerProps) {
  const [content, setContent] = useState("");
  const [items, setItems] = useState<SelectedMedia[]>([]);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImagePick = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const picked = Array.from(e.target.files || []);
    e.target.value = "";
    if (picked.length === 0) return;

    if (items.some((i) => i.mediaType === "video")) {
      setError("You can attach either up to 3 photos or 1 video per post.");
      return;
    }

    if (items.length + picked.length > MAX_IMAGES) {
      setError("You can upload a maximum of 3 photos per post.");
      return;
    }

    const nextItems: SelectedMedia[] = [];
    for (const file of picked) {
      const check = validatePostMediaFile(file);
      if (!check.ok) {
        setError(check.error);
        return;
      }
      if (check.mediaType !== "image") {
        setError("Please select image files (JPG, PNG, WebP, or GIF).");
        return;
      }
      nextItems.push({
        file,
        previewUrl: URL.createObjectURL(file),
        mediaType: "image",
      });
    }

    setItems((prev) => [...prev, ...nextItems]);
  };

  const handleVideoPick = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;

    if (items.length > 0) {
      setError("Remove existing photos first — a post can have up to 3 photos or 1 video.");
      return;
    }

    const check = validatePostMediaFile(picked);
    if (!check.ok) {
      setError(check.error);
      return;
    }
    if (check.mediaType !== "video") {
      setError("Please select a valid video file (MP4, WebM, or MOV).");
      return;
    }

    setItems([
      {
        file: picked,
        previewUrl: URL.createObjectURL(picked),
        mediaType: "video",
      },
    ]);
  };

  const removeItem = (idx: number) => {
    setItems((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!content.trim() && items.length === 0) {
      setError("Write something or attach photos or a video before posting.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    setPosting(true);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < items.length; i++) {
        const entry = items[i];
        const ext = entry.file.name.split(".").pop() || "bin";
        const path = `${userId}/${Date.now()}-${i}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("post-media")
          .upload(path, entry.file);
        if (upErr) {
          setError(toFriendlyError(upErr, "Could not upload your media."));
          return;
        }
        uploadedUrls.push(
          supabase.storage.from("post-media").getPublicUrl(path).data.publicUrl
        );
      }

      const firstType = items[0]?.mediaType ?? null;
      const { data, error: insErr } = await supabase
        .from("posts")
        .insert({
          author_id: userId,
          content: content.trim(),
          media_url: uploadedUrls[0] ?? null,
          media_urls: firstType === "image" ? uploadedUrls : [],
          media_type: firstType,
        })
        .select(
          "*, author:profiles!posts_author_id_fkey(id, username, full_name, headline, avatar_url)"
        )
        .single();

      if (insErr) {
        setError(toFriendlyError(insErr, "Could not publish your post."));
        return;
      }

      items.forEach((it) => URL.revokeObjectURL(it.previewUrl));
      setContent("");
      setItems([]);
      onPostCreated({ ...(data as PostItem), liked_by_me: false });
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setPosting(false);
    }
  };

  const photoCount = items.filter((i) => i.mediaType === "image").length;

  return (
    <form className="pp-card" onSubmit={handleSubmit} style={{ display: "grid", gap: "0.75rem" }}>
      <ErrorBanner message={error} />
      <textarea
        rows={3}
        className="pp-textarea"
        placeholder="Share a marketing win, campaign idea, or question..."
        maxLength={2000}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      {items.length > 0 && items[0].mediaType === "video" && (
        <div className="pp-media-preview">
          <video src={items[0].previewUrl} controls />
          <button
            type="button"
            onClick={() => removeItem(0)}
            aria-label="Remove video"
            style={{
              position: "absolute", top: 8, right: 8, width: 30, height: 30,
              borderRadius: "50%", background: "rgba(0,0,0,0.75)", border: "none",
              color: "#fff", display: "grid", placeItems: "center", cursor: "pointer",
            }}
          >
            <X className="icon" />
          </button>
        </div>
      )}

      {photoCount > 0 && (
        <div className={`pp-img-grid cols-${photoCount}`}>
          {items.map((entry, idx) => (
            <div key={entry.previewUrl} className="pp-img-tile" style={{ cursor: "default" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={entry.previewUrl} alt={`Selected photo ${idx + 1}`} />
              <button
                type="button"
                onClick={() => removeItem(idx)}
                aria-label={`Remove photo ${idx + 1}`}
                style={{
                  position: "absolute", top: 6, right: 6, width: 26, height: 26,
                  borderRadius: "50%", background: "rgba(0,0,0,0.78)", border: "none",
                  color: "#fff", display: "grid", placeItems: "center", cursor: "pointer",
                }}
              >
                <X style={{ width: 14, height: 14 }} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="pp-between">
        <div className="pp-row-gap">
          <label className="pp-act-btn" style={{ padding: "0.4rem 0.7rem" }}>
            <ImageIcon className="icon" style={{ color: "var(--lime)" }} />
            <span>Photos ({photoCount}/{MAX_IMAGES})</span>
            <input type="file" accept="image/*" multiple hidden onChange={handleImagePick} />
          </label>
          <label className="pp-act-btn" style={{ padding: "0.4rem 0.7rem" }}>
            <Video className="icon" style={{ color: "var(--lime)" }} />
            <span>Video</span>
            <input type="file" accept="video/*" hidden onChange={handleVideoPick} />
          </label>
        </div>

        <button type="submit" className="btn btn-primary" disabled={posting}>
          {posting ? <Loader2 className="icon" /> : <Send className="icon" />}
          {posting ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
}
