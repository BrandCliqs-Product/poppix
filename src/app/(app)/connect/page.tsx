import { ConnectClient, type ConnectionRecord } from "@/components/connect/ConnectClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionContext } from "@/services/session";
import type { Profile } from "@/types/app";

export default async function ConnectPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const { configured, userId } = await getSessionContext();

  if (!configured || !userId) {
    return (
      <div className="pp-card pp-empty">
        <h2>Pop Connect</h2>
        <p className="pp-muted">
          Add your Supabase credentials to discover and connect with marketers.
        </p>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const [{ data: members }, { data: connections }] = await Promise.all([
    supabase!
      .from("profiles")
      .select("*")
      .neq("id", userId)
      .eq("is_banned", false)
      .limit(60),
    supabase!
      .from("connections")
      .select("*")
      .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`),
  ]);

  const visibleMembers = (members as Profile[]) || [];

  return (
    <ConnectClient
      userId={userId}
      members={visibleMembers}
      initialConnections={(connections as ConnectionRecord[]) || []}
      initialQuery={q || ""}
    />
  );
}
