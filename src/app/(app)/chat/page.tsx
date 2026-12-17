import { ChatClient, type ConversationSummary } from "@/components/chat/ChatClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionContext } from "@/services/session";

export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const { c } = await searchParams;
  const { configured, userId } = await getSessionContext();

  if (!configured || !userId) {
    return (
      <div className="pp-card pp-empty">
        <h2>Chat</h2>
        <p className="pp-muted">
          Connect your Supabase credentials to message your marketing network.
        </p>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: convos } = await supabase!
    .from("conversations")
    .select(
      "id, user_a, user_b, profile_a:profiles!conversations_user_a_fkey(id, full_name, avatar_url), profile_b:profiles!conversations_user_b_fkey(id, full_name, avatar_url)"
    )
    .or(`user_a.eq.${userId},user_b.eq.${userId}`)
    .order("last_message_at", { ascending: false });

  type RawConvo = {
    id: string;
    user_a: string;
    profile_a: { id: string; full_name: string; avatar_url: string | null };
    profile_b: { id: string; full_name: string; avatar_url: string | null };
  };

  const summaries: ConversationSummary[] = ((convos as unknown as RawConvo[]) || []).map(
    (row) => ({
      id: row.id,
      otherUser: row.user_a === userId ? row.profile_b : row.profile_a,
    })
  );

  return (
    <ChatClient
      userId={userId}
      conversations={summaries}
      initialConvoId={c}
    />
  );
}
