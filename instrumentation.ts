/** Runs once when the server starts. The site runs on Railway, which has no use for the crons in vercel.json. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && !process.env.VERCEL) (await import("@/lib/schedule")).startJobs();
}
