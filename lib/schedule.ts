import { db, hasDb } from "@/lib/db";
import { applyRetention, expirePending, sendReminders } from "@/lib/jobs";

const HOUR = 3600_000;

async function runJobs() {
  for (const [name, job] of Object.entries({ expire: expirePending, reminders: sendReminders, retention: applyRetention })) {
    try {
      const done = await job(db(), new Date());
      if (done) console.info(`[job] ${name}: ${done}`);
    } catch (e) {
      console.error(`[job] ${name} failed:`, e); // the next hour tries again
    }
  }
}

/** Expiry, reminders and RODO deletion: a minute after the server starts, then every hour. */
export function startJobs() {
  if (!hasDb()) return;
  setTimeout(() => {
    void runJobs();
    setInterval(() => void runJobs(), HOUR);
  }, 60_000);
}
