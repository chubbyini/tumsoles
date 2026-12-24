import { isSupabaseConfigured } from "./config";
import { createServerSupabaseClient } from "./server";

export { isSupabaseConfigured };

export interface CurrentAdmin {
  id: string;
  email: string;
}

/**
 * Verifies the current Supabase session user and checks membership in `public.admin_users`.
 * Returns null if Supabase is unconfigured, the user is unauthenticated, or the user is not a Vendor admin.
 */
export async function getCurrentAdmin(): Promise<CurrentAdmin | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    return null;
  }

  return {
    id: user.id,
    email: user.email ?? "",
  };
}
