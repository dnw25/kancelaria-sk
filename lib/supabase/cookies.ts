import type { CookieOptions } from "@supabase/ssr";

const WEEK = 7 * 24 * 3600;

/** Login cookies: hidden from page scripts and kept at most 7 days (the library's own default is 400). */
export const sessionCookie = (options: CookieOptions): CookieOptions => ({
  ...options,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  maxAge: Math.min(options.maxAge ?? WEEK, WEEK),
});
