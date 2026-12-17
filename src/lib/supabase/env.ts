export function getSupabasePublicEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  return {
    url: url || "",
    publishableKey: publishableKey || "",
    isConfigured: Boolean(url && publishableKey),
  };
}

export function getSupabaseSecretKey(): string {
  return process.env.SUPABASE_SECRET_KEY?.trim() || "";
}
