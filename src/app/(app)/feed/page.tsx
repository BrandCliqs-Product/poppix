import { FeedClient } from "@/components/feed/FeedClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionContext } from "@/services/session";
import type { PostItem } from "@/types/app";

export default async function FeedPage() {
  const { configured, userId } = await getSessionContext();

  if (!configured || !userId) {
    return (
      <div className="pp-card pp-empty">
        <h2>Pop Space Feed</h2>
        <p className="pp-muted">
          Add your Supabase credentials in <code>.env.local</code> to load the
          live community feed.
        </p>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const [{ data: postsData }, { data: likesData }, { data: connData }, { data: blockData }] =
    await Promise.all([
      supabase!
        .from("posts")
        .select(
          "*, author:profiles!posts_author_id_fkey(id, username, full_name, headline, avatar_url)"
        )
        .eq("is_hidden", false)
        .order("created_at", { ascending: false })
        .limit(40),
      supabase!.from("post_likes").select("post_id").eq("user_id", userId),
      supabase!
        .from("connections")
        .select("requester_id, addressee_id")
        .eq("status", "accepted")
        .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`),
      supabase!
        .from("blocked_users")
        .select("blocked_id")
        .eq("blocker_id", userId),
    ]);

  const likedSet = new Set((likesData || []).map((l) => l.post_id));
  const blockedSet = new Set((blockData || []).map((b) => b.blocked_id));
  const connectedIds = (connData || []).map((c) =>
    c.requester_id === userId ? c.addressee_id : c.requester_id
  );

  const posts: PostItem[] = ((postsData as PostItem[]) || [])
    .filter((p) => !blockedSet.has(p.author_id))
    .map((p) => ({
      ...p,
      liked_by_me: likedSet.has(p.id),
    }));

  return (
    <FeedClient
      userId={userId}
      initialPosts={posts}
      connectedIds={connectedIds}
    />
  );
}
