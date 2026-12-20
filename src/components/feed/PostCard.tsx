"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  Flag,
  Heart,
  MessageCircle,
  Repeat2,
  ShieldBan,
  Trash2,
} from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { CommentItem, PostItem } from "@/types/app";
import { PostComments } from "./PostComments";
import { PostMediaGallery } from "./PostMediaGallery";

interface PostCardProps {
  post: PostItem;
  currentUserId: string;
  onRemoved: (postId: string) => void;
  onAuthorBlocked?: (authorId: string) => void;
}

export function PostCard({
  post,
  currentUserId,
  onRemoved,
  onAuthorBlocked,
}: PostCardProps) {
  const [liked, setLiked] = useState(Boolean(post.liked_by_me));
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [commentsCount, setCommentsCount] = useState(post.comments_count);
  const [sharesCount, setSharesCount] = useState(post.shares_count);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isOwner = post.author_id === currentUserId;
  const authorName = post.author?.full_name || "Poppix Member";
  const authorHandle = post.author?.username || post.author_id;

  const toggleLike = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikesCount((c) => Math.max(0, c + (nextLiked ? 1 : -1)));
    try {
      if (nextLiked) {
        const { error: e } = await supabase
          .from("post_likes")
          .insert({ post_id: post.id, user_id: currentUserId });
        if (e) throw e;
      } else {
        const { error: e } = await supabase
          .from("post_likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", currentUserId);
        if (e) throw e;
      }
    } catch (err) {
      setLiked(!nextLiked);
      setLikesCount((c) => Math.max(0, c + (nextLiked ? -1 : 1)));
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
      .from("post_comments")
      .select(
        "*, author:profiles!post_comments_author_id_fkey(id, username, full_name, headline, avatar_url)"
      )
      .eq("post_id", post.id)
      .order("created_at", { ascending: true });
    if (cErr) {
      setError(toFriendlyError(cErr));
      return;
    }
    setComments((data as CommentItem[]) || []);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/post/${post.id}`;
    setShareUrl(url);
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      setSharesCount((c) => c + 1);
      const { error: shErr } = await supabase
        .from("post_shares")
        .insert({ post_id: post.id, user_id: currentUserId });
      if (shErr) {
        setSharesCount((c) => Math.max(0, c - 1));
      }
    }
    try {
      await navigator.clipboard?.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked; shareUrl input is visible to copy manually
    }
  };

  const copyShareUrl = async () => {
    if (!shareUrl) return;
    await navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error: delErr } = await supabase.from("posts").delete().eq("id", post.id);
    if (delErr) {
      setError(toFriendlyError(delErr));
      return;
    }
    onRemoved(post.id);
  };

  const handleReport = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error: repErr } = await supabase.from("reports").insert({
      reporter_id: currentUserId,
      target_type: "post",
      target_id: post.id,
      reason: "Reported by community member",
    });
    if (repErr) {
      setError(toFriendlyError(repErr));
      return;
    }
    setStatusMsg("Thank you. This post has been flagged for review.");
  };

  const handleBlock = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error: blkErr } = await supabase
      .from("blocked_users")
      .insert({ blocker_id: currentUserId, blocked_id: post.author_id });
    if (blkErr) {
      setError(toFriendlyError(blkErr));
      return;
    }
    onAuthorBlocked?.(post.author_id);
  };

  return (
    <article id={`post-${post.id}`} className="pp-card" style={{ display: "grid", gap: "0.75rem" }}>
      <ErrorBanner message={error} />
      <ErrorBanner message={statusMsg} type="success" />

      <div className="pp-between">
        <Link href={`/profile/${authorHandle}`} className="pp-row-gap">
          <div className="pp-avatar">
            {post.author?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={post.author.avatar_url}
                alt={authorName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              authorName.slice(0, 1).toUpperCase()
            )}
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: "0.95rem" }}>{authorName}</p>
            <p className="pp-dim">
              {post.author?.headline || "Poppix Member"} ·{" "}
              {new Date(post.created_at).toLocaleDateString()}
            </p>
          </div>
        </Link>

        <div className="pp-row-gap" style={{ gap: "0.35rem" }}>
          {isOwner ? (
            <button onClick={handleDelete} title="Delete post" className="pp-act-btn" style={{ padding: "0.35rem" }}>
              <Trash2 className="icon" />
            </button>
          ) : (
            <>
              <button onClick={handleReport} title="Report post" className="pp-act-btn" style={{ padding: "0.35rem" }}>
                <Flag className="icon" />
              </button>
              <button onClick={handleBlock} title="Block member" className="pp-act-btn" style={{ padding: "0.35rem" }}>
                <ShieldBan className="icon" />
              </button>
            </>
          )}
        </div>
      </div>

      {post.content && (
        <p style={{ whiteSpace: "pre-wrap", fontSize: "0.95rem", lineHeight: 1.6 }}>
          {post.content}
        </p>
      )}

      <PostMediaGallery
        mediaUrl={post.media_url}
        mediaUrls={post.media_urls}
        mediaType={post.media_type}
      />

      <div className="pp-between pp-dim">
        <span>{likesCount} Pops</span>
        <span>{commentsCount} Comments · {sharesCount} Shares</span>
      </div>

      <div className="pp-post-actions">
        <button className={`pp-act-btn ${liked ? "liked" : ""}`} onClick={toggleLike}>
          <Heart className="icon" /> Pop
        </button>
        <button className="pp-act-btn" onClick={toggleComments}>
          <MessageCircle className="icon" /> Comment
        </button>
        <button className="pp-act-btn" onClick={handleShare}>
          <Repeat2 className="icon" /> Share
        </button>
      </div>

      {shareUrl && (
        <div className="pp-share-box">
          <input
            readOnly
            value={shareUrl}
            aria-label="Shareable post link"
            onClick={(e) => e.currentTarget.select()}
          />
          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: "0.32rem 0.65rem", fontSize: "0.78rem" }}
            onClick={copyShareUrl}
          >
            {copied ? <Check className="icon" /> : <Copy className="icon" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <Link
            href={`/post/${post.id}`}
            className="btn btn-outline"
            style={{ padding: "0.32rem 0.6rem", fontSize: "0.78rem" }}
            title="Open public post link"
          >
            <ExternalLink className="icon" />
          </Link>
        </div>
      )}

      {showComments && (
        <PostComments
          postId={post.id}
          currentUserId={currentUserId}
          comments={comments}
          onCommentAdded={(c) => {
            setComments((prev) => [...prev, c]);
            setCommentsCount((cnt) => cnt + 1);
          }}
          onError={setError}
        />
      )}
    </article>
  );
}
