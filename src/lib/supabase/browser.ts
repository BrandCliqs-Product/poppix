import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicEnv } from "./env";

let cachedClient: ReturnType<typeof createBrowserClient> | null = null;

export function createSupabaseBrowserClient() {
  const { url, publishableKey, isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createBrowserClient(url, publishableKey);
  }
  return cachedClient;
}
