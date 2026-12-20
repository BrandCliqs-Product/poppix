import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, Heart, MessageCircle, Repeat2 } from "lucide-react";
import { PostMediaGallery } from "@/components/feed/PostMediaGallery";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CommentItem, PostItem } from "@/types/app";

async function PublicPostContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return (
      <div className="pp-card pp-empty">
        <p className="pp-muted">Post service is not configured yet.</p>
      </div>
    );
  }

  const { data: post } = await supabase
    .from("posts")
    .select(
      "*, author:profiles!posts_author_id_fkey(id, username, full_name, headline, avatar_url)"
    )
    .eq("id", id)
    .eq("is_hidden", false)
    .maybeSingle();

  if (!post) notFound();

  const { data: comments } = await supabase
    .from("post_comments")
    .select(
      "*, author:profiles!post_comments_author_id_fkey(id, username, full_name, headline, avatar_url)"
    )
    .eq("post_id", id)
    .order("created_at", { ascending: true })
    .limit(20);

  const p = post as PostItem;
  const authorName = p.author?.full_name || "Poppix Member";

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <article className="pp-card" style={{ display: "grid", gap: "0.85rem" }}>
        <div className="pp-row-gap">
          <div className="pp-avatar">
            {p.author?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.author.avatar_url}
                alt={authorName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              authorName.slice(0, 1).toUpperCase()
            )}
          </div>
          <div>
            <p style={{ fontWeight: 700 }}>{authorName}</p>
            <p className="pp-dim">
              {p.author?.headline || "Poppix Member"} ·{" "}
              {new Date(p.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        {p.content && (
          <p style={{ whiteSpace: "pre-wrap", fontSize: "1rem", lineHeight: 1.65 }}>
            {p.content}
          </p>
        )}

        <PostMediaGallery
          mediaUrl={p.media_url}
          mediaUrls={p.media_urls}
          mediaType={p.media_type}
        />

        <div className="pp-row-gap pp-dim" style={{ paddingTop: "0.5rem", borderTop: "1px solid var(--border)" }}>
          <span className="pp-row-gap" style={{ gap: "0.3rem" }}>
            <Heart className="icon" /> {p.likes_count} Pops
          </span>
          <span className="pp-row-gap" style={{ gap: "0.3rem" }}>
            <MessageCircle className="icon" /> {p.comments_count} Comments
          </span>
          <span className="pp-row-gap" style={{ gap: "0.3rem" }}>
            <Repeat2 className="icon" /> {p.shares_count} Shares
          </span>
        </div>
      </article>

      {comments && comments.length > 0 && (
        <div className="pp-card" style={{ display: "grid", gap: "0.65rem" }}>
          <h2 style={{ fontSize: "0.95rem" }}>Comments</h2>
          {(comments as CommentItem[]).map((c) => (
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
        </div>
      )}

      <div className="pp-card pp-between" style={{ flexWrap: "wrap" }}>
        <div>
          <p style={{ fontWeight: 700 }}>Want to pop, comment, or connect?</p>
          <p className="pp-muted" style={{ fontSize: "0.86rem" }}>
            Poppix AI is 100% free for the marketing community.
          </p>
        </div>
        <div className="pp-row-gap">
          <Link href="/login" className="btn btn-outline">
            Sign In
          </Link>
          <Link href="/signup" className="btn btn-primary">
            Join Poppix <ArrowRight className="icon" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PublicPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", padding: "2rem var(--gutter) 4rem" }}>
      <div style={{ maxWidth: 680, margin: "0 auto", display: "grid", gap: "1.25rem" }}>
        <div className="pp-between">
          <BrandLogo />
          <Link href="/feed" className="btn btn-outline" style={{ fontSize: "0.84rem" }}>
            Open Pop Space
          </Link>
        </div>

        <Suspense fallback={<div className="pp-card pp-muted">Loading post...</div>}>
          <PublicPostContent params={params} />
        </Suspense>
      </div>
    </div>
  );
}
