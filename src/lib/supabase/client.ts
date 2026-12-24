import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicEnv, isSupabaseConfigured } from "./config";

export { isSupabaseConfigured };

/**
 * Creates a Supabase client for browser/Client Component usage.
 */
export function createBrowserSupabaseClient() {
  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error("Supabase environment variables are not configured.");
  }

  return createBrowserClient(env.url, env.key);
}
