"use client";

import { useState } from "react";
import { PostCard } from "@/components/feed/PostCard";
import type { PostItem } from "@/types/app";

export function ProfilePostsList({
  initialPosts,
  currentUserId,
  authorName,
}: {
  initialPosts: PostItem[];
  currentUserId: string;
  authorName: string;
}) {
  const [posts, setPosts] = useState<PostItem[]>(initialPosts);

  return (
    <section style={{ display: "grid", gap: "0.85rem" }}>
      <div className="pp-card pp-between">
        <h2 style={{ fontSize: "1.05rem" }}>Posts by {authorName}</h2>
        <span className="pp-dim">{posts.length} posts</span>
      </div>

      {posts.length === 0 ? (
        <div className="pp-card pp-empty">
          <p className="pp-muted">No posts shared yet.</p>
        </div>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            currentUserId={currentUserId}
            onRemoved={(id) => setPosts((curr) => curr.filter((p) => p.id !== id))}
          />
        ))
      )}
    </section>
  );
}
