"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Image as ImageIcon, Loader2, Send, Video, X } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { validatePostMediaFile } from "@/lib/validators/media";
import type { PostItem } from "@/types/app";

interface PostComposerProps {
  userId: string;
  onPostCreated: (post: PostItem) => void;
}

export function PostComposer({ userId, onPostCreated }: PostComposerProps) {
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const picked = e.target.files?.[0];
    if (!picked) return;

    const check = validatePostMediaFile(picked);
    if (!check.ok) {
      setError(check.error);
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setMediaType(check.mediaType);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const clearMedia = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setMediaType(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!content.trim() && !file) {
      setError("Write something or attach an image or video before posting.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    setPosting(true);
    try {
      let uploadedUrl: string | null = null;
      if (file) {
        const ext = file.name.split(".").pop() || "bin";
        const path = `${userId}/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("post-media")
          .upload(path, file);
        if (upErr) {
          setError(toFriendlyError(upErr, "Could not upload your media."));
          return;
        }
        uploadedUrl = supabase.storage.from("post-media").getPublicUrl(path)
          .data.publicUrl;
      }

      const { data, error: insErr } = await supabase
        .from("posts")
        .insert({
          author_id: userId,
          content: content.trim(),
          media_url: uploadedUrl,
          media_type: mediaType,
        })
        .select(
          "*, author:profiles!posts_author_id_fkey(id, username, full_name, headline, avatar_url)"
        )
        .single();

      if (insErr) {
        setError(toFriendlyError(insErr, "Could not publish your post."));
        return;
      }

      setContent("");
      clearMedia();
      onPostCreated({ ...(data as PostItem), liked_by_me: false });
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setPosting(false);
    }
  };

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

      {previewUrl && (
        <div className="pp-media-preview">
          {mediaType === "video" ? (
            <video src={previewUrl} controls />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Upload preview" />
          )}
          <button
            type="button"
            onClick={clearMedia}
            aria-label="Remove attachment"
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: "rgba(0,0,0,0.75)",
              border: "none",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            <X className="icon" />
          </button>
        </div>
      )}

      <div className="pp-between">
        <div className="pp-row-gap">
          <label className="pp-act-btn" style={{ padding: "0.4rem 0.7rem" }}>
            <ImageIcon className="icon" style={{ color: "var(--lime)" }} />
            <span>Photo</span>
            <input type="file" accept="image/*" hidden onChange={handleFilePick} />
          </label>
          <label className="pp-act-btn" style={{ padding: "0.4rem 0.7rem" }}>
            <Video className="icon" style={{ color: "var(--lime)" }} />
            <span>Video</span>
            <input type="file" accept="video/*" hidden onChange={handleFilePick} />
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
