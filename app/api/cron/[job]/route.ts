import { connection } from "next/server";
import { db } from "@/lib/db";
import { applyRetention, expirePending, sendReminders } from "@/lib/jobs";

const jobs = { expire: expirePending, reminders: sendReminders, retention: applyRetention };

// Vercel Cron calls these with "Authorization: Bearer $CRON_SECRET".
export async function GET(req: Request, { params }: RouteContext<"/api/cron/[job]">) {
  await connection();
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const job = jobs[(await params).job as keyof typeof jobs];
  if (!job) return new Response("Not found", { status: 404 });
  return Response.json({ done: await job(db(), new Date()) });
}
