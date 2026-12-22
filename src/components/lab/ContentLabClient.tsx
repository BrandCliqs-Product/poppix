"use client";

import { useState, type FormEvent } from "react";
import { Check, Heart, MessageCircle, Share2, Video } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { ContentLabItem, PostAuthor } from "@/types/app";

interface LabComment {
  id: string;
  item_id: string;
  author_id: string;
  content: string;
  created_at: string;
  author?: PostAuthor;
}

function LabVideoCard({
  item,
  userId,
}: {
  item: ContentLabItem;
  userId: string | null;
}) {
  const [liked, setLiked] = useState(Boolean(item.liked_by_me));
  const [likesCount, setLikesCount] = useState(item.likes_count ?? 0);
  const [commentsCount, setCommentsCount] = useState(item.comments_count ?? 0);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<LabComment[]>([]);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleLike = async () => {
    if (!userId) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const next = !liked;
    setLiked(next);
    setLikesCount((c) => Math.max(0, c + (next ? 1 : -1)));
    try {
      if (next) {
        const { error: e } = await supabase
          .from("content_lab_likes")
          .insert({ item_id: item.id, user_id: userId });
        if (e) throw e;
      } else {
        const { error: e } = await supabase
          .from("content_lab_likes")
          .delete()
          .eq("item_id", item.id)
          .eq("user_id", userId);
        if (e) throw e;
      }
    } catch (err) {
      setLiked(!next);
      setLikesCount((c) => Math.max(0, c + (next ? -1 : 1)));
      setError(toFriendlyError(err));
    }
  };

  const toggleComments = async () => {
    const next = !showComments;
    setShowComments(next);
    if (!next || comments.length > 0) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { data, error: cErr } = await supabase
      .from("content_lab_comments")
      .select("*, author:profiles!content_lab_comments_author_id_fkey(id, username, full_name, headline, avatar_url)")
      .eq("item_id", item.id)
      .order("created_at", { ascending: true });
    if (cErr) {
      setError(toFriendlyError(cErr));
      return;
    }
    setComments((data as LabComment[]) || []);
  };

  const addComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId || !draft.trim()) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const text = draft.trim();
    setDraft("");

    const { data, error: insErr } = await supabase
      .from("content_lab_comments")
      .insert({ item_id: item.id, author_id: userId, content: text })
      .select("*, author:profiles!content_lab_comments_author_id_fkey(id, username, full_name, headline, avatar_url)")
      .single();
    if (insErr) {
      setError(toFriendlyError(insErr));
      return;
    }
    setComments((prev) => [...prev, data as LabComment]);
    setCommentsCount((c) => c + 1);
  };

  const handleShare = async () => {
    await navigator.clipboard?.writeText(`${window.location.origin}/content-lab#lab-${item.id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article id={`lab-${item.id}`} className="pp-card" style={{ display: "grid", gap: "0.75rem" }}>
      <ErrorBanner message={error} />
      <div className="pp-between" style={{ flexWrap: "wrap" }}>
        <h2 style={{ fontSize: "1.05rem" }}>{item.title}</h2>
        <span className="pp-pill">{item.category}</span>
      </div>
      {item.description && (
        <p className="pp-muted" style={{ whiteSpace: "pre-wrap", lineHeight: 1.55 }}>
          {item.description}
        </p>
      )}
      <div className="pp-media-preview">
        {item.media_type === "video" ? (
          <video src={item.media_url} controls poster={item.thumbnail_url || undefined} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.media_url} alt={item.title} />
        )}
      </div>

      <div className="pp-between pp-dim">
        <span>{likesCount} Likes</span>
        <span>{commentsCount} Comments</span>
      </div>

      <div className="pp-post-actions">
        <button className={`pp-act-btn ${liked ? "liked" : ""}`} onClick={toggleLike}>
          <Heart className="icon" /> Like
        </button>
        <button className="pp-act-btn" onClick={toggleComments}>
          <MessageCircle className="icon" /> Comment
        </button>
        <button className="pp-act-btn" onClick={handleShare}>
          {copied ? <Check className="icon" /> : <Share2 className="icon" />}
          {copied ? "Link Copied" : "Share"}
        </button>
      </div>

      {showComments && (
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", display: "grid", gap: "0.6rem" }}>
          {comments.map((c) => (
            <div key={c.id} style={{ background: "var(--bg-alt)", padding: "0.55rem 0.75rem", borderRadius: "var(--radius-sm)" }}>
              <p style={{ fontSize: "0.82rem", fontWeight: 700 }}>{c.author?.full_name || "Member"}</p>
              <p className="pp-muted" style={{ fontSize: "0.86rem" }}>{c.content}</p>
            </div>
          ))}
          {userId && (
            <form onSubmit={addComment} className="pp-row-gap">
              <input
                className="pp-input"
                style={{ flex: 1 }}
                placeholder="Write a comment..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: "0.5rem 0.9rem" }}>
                Reply
              </button>
            </form>
          )}
        </div>
      )}
    </article>
  );
}

export function ContentLabClient({
  items,
  userId,
}: {
  items: ContentLabItem[];
  userId: string | null;
}) {
  if (items.length === 0) {
    return (
      <div className="pp-card pp-empty">
        <Video className="icon pp-empty-icon" />
        <h3>Content Lab is warming up</h3>
        <p className="pp-muted">
          AI marketing videos uploaded by the Poppix admin team will appear here.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      {items.map((item) => (
        <LabVideoCard key={item.id} item={item} userId={userId} />
      ))}
    </div>
  );
}
