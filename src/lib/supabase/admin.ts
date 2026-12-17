import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv, getSupabaseSecretKey } from "./env";

export function createSupabaseAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("Admin client must only be used on the server.");
  }

  const { url } = getSupabasePublicEnv();
  const secretKey = getSupabaseSecretKey();

  if (!url || !secretKey) {
    return null;
  }

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
