import { AdminUsersClient } from "@/components/admin/AdminUsersClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/app";

export default async function AdminUsersPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [] };

  return <AdminUsersClient initialUsers={(data as Profile[]) || []} />;
}
