import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "@/lib/supabase/config";

export const config = {
  matcher: ["/admin/:path*"],
};

/**
 * Next.js 16 Proxy guard for `/admin/*` routes.
 * Refreshes Supabase session cookies and redirects unauthenticated or non-admin
 * requests (excluding `/admin/login`) to `/admin/login`.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginRoute = pathname === "/admin/login";
  const env = getSupabasePublicEnv();

  if (!env) {
    if (isLoginRoute) {
      return NextResponse.next({ request });
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user && !userError) {
    const { data: adminRow, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    isAdmin = Boolean(adminRow && !adminError);
  }

  if (!isLoginRoute && !isAdmin) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return response;
}
