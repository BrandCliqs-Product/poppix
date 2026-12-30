import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/app";

export const getSessionContext = cache(async (): Promise<{
  configured: boolean;
  userId: string | null;
  profile: Profile | null;
  unreadMessages: number;
  pendingRequests: number;
}> => {
  await connection();
  const { isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return {
      configured: false,
      userId: null,
      profile: null,
      unreadMessages: 0,
      pendingRequests: 0,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      configured: false,
      userId: null,
      profile: null,
      unreadMessages: 0,
      pendingRequests: 0,
    };
  }

  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (!userId) {
    redirect("/login");
  }

  const [{ data: profile }, { count: unreadCount }, { count: pendingCount }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).single(),
      supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .neq("sender_id", userId)
        .is("read_at", null),
      supabase
        .from("connections")
        .select("id", { count: "exact", head: true })
        .eq("addressee_id", userId)
        .eq("status", "pending"),
    ]);

  if (profile?.is_banned) {
    await supabase.auth.signOut();
    redirect("/login?error=Your+account+has+been+suspended.");
  }

  return {
    configured: true,
    userId,
    profile: (profile as Profile) || null,
    unreadMessages: unreadCount || 0,
    pendingRequests: pendingCount || 0,
  };
});

export async function requireSuperAdmin() {
  const ctx = await getSessionContext();
  if (ctx.configured && ctx.profile?.role !== "super_admin") {
    redirect("/admin");
  }
  return ctx;
}
