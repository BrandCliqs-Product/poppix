import { FileText } from "lucide-react";
import { FeedClient } from "@/components/feed/FeedClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionContext } from "@/services/session";
import type { PostItem } from "@/types/app";

export default async function MyPostsPage() {
  const { configured, userId } = await getSessionContext();

  if (!configured || !userId) {
    return (
      <div className="pp-card pp-empty">
        <FileText className="icon pp-empty-icon" />
        <h2>My Posts</h2>
        <p className="pp-muted">
          Connect your Supabase credentials to view and manage your posts.
        </p>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const [{ data: postsData }, { data: likesData }] = await Promise.all([
    supabase!
      .from("posts")
      .select(
        "*, author:profiles!posts_author_id_fkey(id, username, full_name, headline, avatar_url)"
      )
      .eq("author_id", userId)
      .order("created_at", { ascending: false }),
    supabase!.from("post_likes").select("post_id").eq("user_id", userId),
  ]);

  const likedSet = new Set((likesData || []).map((l) => l.post_id));
  const posts: PostItem[] = ((postsData as PostItem[]) || []).map((p) => ({
    ...p,
    liked_by_me: likedSet.has(p.id),
  }));

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="pp-card">
        <h1 style={{ fontSize: "1.3rem" }}>My Posts</h1>
        <p className="pp-muted">
          All posts you&apos;ve published on Poppix AI ({posts.length})
        </p>
      </div>
      <FeedClient userId={userId} initialPosts={posts} connectedIds={[]} />
    </div>
  );
}
