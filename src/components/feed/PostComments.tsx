"use client";

import { useState, type FormEvent } from "react";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { CommentItem } from "@/types/app";

interface PostCommentsProps {
  postId: string;
  currentUserId: string;
  comments: CommentItem[];
  onCommentAdded: (comment: CommentItem) => void;
  onError: (msg: string) => void;
}

export function PostComments({
  postId,
  currentUserId,
  comments,
  onCommentAdded,
  onError,
}: PostCommentsProps) {
  const [draft, setDraft] = useState("");

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setDraft("");

    const { data, error } = await supabase
      .from("post_comments")
      .insert({ post_id: postId, author_id: currentUserId, content: text })
      .select(
        "*, author:profiles!post_comments_author_id_fkey(id, username, full_name, headline, avatar_url)"
      )
      .single();

    if (error) {
      onError(toFriendlyError(error));
      return;
    }
    onCommentAdded(data as CommentItem);
  };

  return (
    <div
      style={{
        borderTop: "1px solid var(--border)",
        paddingTop: "0.75rem",
        display: "grid",
        gap: "0.65rem",
      }}
    >
      {comments.map((c) => (
        <div
          key={c.id}
          style={{
            background: "var(--bg-alt)",
            padding: "0.6rem 0.8rem",
            borderRadius: "var(--radius-sm)",
          }}
        >
          <p style={{ fontSize: "0.82rem", fontWeight: 700 }}>
            {c.author?.full_name || "Member"}
          </p>
          <p className="pp-muted" style={{ fontSize: "0.86rem" }}>
            {c.content}
          </p>
        </div>
      ))}

      <form onSubmit={handleAdd} className="pp-row-gap">
        <input
          className="pp-input"
          style={{ flex: 1 }}
          placeholder="Write a comment..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button
          type="submit"
          className="btn btn-primary"
          style={{ padding: "0.55rem 0.9rem" }}
        >
          Reply
        </button>
      </form>
    </div>
  );
}
