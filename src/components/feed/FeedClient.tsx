"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { PostCard } from "./PostCard";
import { PostComposer } from "./PostComposer";
import type { PostItem } from "@/types/app";

interface FeedClientProps {
  userId: string;
  initialPosts: PostItem[];
  connectedIds: string[];
}

export function FeedClient({
  userId,
  initialPosts,
  connectedIds,
}: FeedClientProps) {
  const [posts, setPosts] = useState<PostItem[]>(initialPosts);
  const [tab, setTab] = useState<"all" | "network">("all");

  const visiblePosts =
    tab === "network"
      ? posts.filter(
          (p) => p.author_id === userId || connectedIds.includes(p.author_id)
        )
      : posts;

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <PostComposer
        userId={userId}
        onPostCreated={(newPost) => setPosts((prev) => [newPost, ...prev])}
      />

      <div className="pp-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "all"}
          className={`pp-tab ${tab === "all" ? "active" : ""}`}
          onClick={() => setTab("all")}
        >
          For You
        </button>
        <button
          role="tab"
          aria-selected={tab === "network"}
          className={`pp-tab ${tab === "network" ? "active" : ""}`}
          onClick={() => setTab("network")}
        >
          Network
        </button>
      </div>

      {visiblePosts.length === 0 ? (
        <div className="pp-card pp-empty">
          <Sparkles className="icon pp-empty-icon" />
          <h3>No posts here yet</h3>
          <p className="pp-muted">
            {tab === "network"
              ? "Connect with marketers in Pop Connect to see their updates here."
              : "Be the first to share something with the Poppix community!"}
          </p>
        </div>
      ) : (
        visiblePosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            currentUserId={userId}
            onRemoved={(id) =>
              setPosts((curr) => curr.filter((p) => p.id !== id))
            }
            onAuthorBlocked={(authorId) =>
              setPosts((curr) => curr.filter((p) => p.author_id !== authorId))
            }
          />
        ))
      )}
    </div>
  );
}
