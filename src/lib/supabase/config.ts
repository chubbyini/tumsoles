export interface SupabasePublicEnv {
  url: string;
  key: string;
}

/**
 * Resolves public Supabase URL and publishable/anon key from environment variables.
 * Returns null if either value is missing or blank.
 */
export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const key = publishableKey || anonKey;

  if (!url || !key) {
    return null;
  }

  return { url, key };
}

/**
 * Returns true when public Supabase environment variables are configured.
 */
export function isSupabaseConfigured(): boolean {
  return getSupabasePublicEnv() !== null;
}
