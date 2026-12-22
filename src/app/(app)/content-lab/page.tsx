import { Video } from "lucide-react";
import { ContentLabClient } from "@/components/lab/ContentLabClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionContext } from "@/services/session";
import type { ContentLabItem } from "@/types/app";

export default async function ContentLabPage() {
  const { userId } = await getSessionContext();
  const supabase = await createSupabaseServerClient();

  const [itemsRes, likesRes] = supabase
    ? await Promise.all([
        supabase
          .from("content_lab_items")
          .select("*")
          .eq("is_published", true)
          .order("created_at", { ascending: false }),
        userId
          ? supabase
              .from("content_lab_likes")
              .select("item_id")
              .eq("user_id", userId)
          : Promise.resolve({ data: [] }),
      ])
    : [{ data: [] }, { data: [] }];

  const likedSet = new Set((likesRes.data || []).map((l) => l.item_id));
  const items: ContentLabItem[] = ((itemsRes.data as ContentLabItem[]) || []).map(
    (i) => ({ ...i, liked_by_me: likedSet.has(i.id) })
  );

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="pp-card">
        <h1 style={{ fontSize: "1.3rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <Video className="icon" style={{ color: "var(--lime)" }} />
          Content Lab
        </h1>
        <p className="pp-muted">
          AI marketing videos &amp; creative showcases curated by Poppix AI.
        </p>
      </div>
      <ContentLabClient items={items} userId={userId} />
    </div>
  );
}
