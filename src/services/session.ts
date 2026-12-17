import { redirect } from "next/navigation";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/app";

export async function getSessionContext(): Promise<{
  configured: boolean;
  userId: string | null;
  profile: Profile | null;
  unreadMessages: number;
}> {
  const { isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return { configured: false, userId: null, profile: null, unreadMessages: 0 };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { configured: false, userId: null, profile: null, unreadMessages: 0 };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profile?.is_banned) {
    await supabase.auth.signOut();
    redirect("/login?error=Your+account+has+been+suspended.");
  }

  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .neq("sender_id", user.id)
    .is("read_at", null);

  return {
    configured: true,
    userId: user.id,
    profile: (profile as Profile) || null,
    unreadMessages: count || 0,
  };
}
