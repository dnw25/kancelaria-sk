import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { sessionCookie } from "@/lib/supabase/cookies";

// Admin pages: keeps the Supabase session cookies fresh (see @supabase/ssr) and sends visitors without
// a session to the login page before anything renders, so the panel never flashes. Each page still
// checks the full rights itself (requireAdmin).
export async function proxy(request: NextRequest) {
  const isLogin = request.nextUrl.pathname.startsWith("/admin/logowanie");
  const toLogin = () => NextResponse.redirect(new URL("/admin/logowanie", request.url));

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return isLogin || request.cookies.has("ks_admin") ? NextResponse.next() : toLogin();
  }
  let response = NextResponse.next({ request });
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, sessionCookie(options)));
      },
    },
  });
  const { data } = await sb.auth.getUser();
  if (isLogin) return response;
  if (!data.user) return toLogin();
  const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  return aal?.currentLevel === "aal2" ? response : toLogin();
}

export const config = { matcher: "/admin/:path*" };
