// Runs the migrations on a throwaway database and checks Row Level Security.
// Needs TEST_DATABASE_URL pointing at a Postgres 15+ server as a superuser; skipped otherwise.
import { readdirSync, readFileSync } from "node:fs";
import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.TEST_DATABASE_URL;
const dbName = `kancelaria_test_${process.pid}`;
const ADMIN = "11111111-1111-1111-1111-111111111111";
let db: Client;

type Who = "anon" | "authenticated" | "service_role";

async function as<T>(role: Who, claims: object, fn: () => Promise<T>): Promise<T> {
  await db.query("begin");
  try {
    await db.query(`set local role ${role}`);
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    return await fn();
  } finally {
    await db.query("rollback");
  }
}

const booking = (start: string, end: string, token: string) =>
  db.query(
    `insert into bookings (type_id, starts_at, ends_at, name, phone, email, manage_token_hash)
     values (1, $1, $2, 'Jan Kowalski', '600100200', 'jan@example.com', $3)`,
    [start, end, token],
  );

describe.skipIf(!url)("database and RLS", () => {
  beforeAll(async () => {
    const root = new Client({ connectionString: url });
    await root.connect();
    await root.query(`drop database if exists ${dbName}`);
    await root.query(`create database ${dbName}`);
    await root.end();
    const u = new URL(url!);
    u.pathname = `/${dbName}`;
    db = new Client({ connectionString: u.toString() });
    await db.connect();
    await db.query(readFileSync("tests/db/supabase-shim.sql", "utf8"));
    for (const f of readdirSync("supabase/migrations").sort()) {
      await db.query(readFileSync(`supabase/migrations/${f}`, "utf8"));
    }
    await db.query("insert into admins values ($1)", [ADMIN]);
    await booking("2027-01-11T09:00:00Z", "2027-01-11T10:00:00Z", "t1");
    await db.query(`insert into posts (type, title, slug, status, published_at) values
      ('aktualnosc', 'Opublikowany', 'opublikowany', 'published', now() - interval '1 day'),
      ('notatka', 'Szkic', 'szkic', 'draft', null),
      ('notatka', 'Zaplanowany', 'zaplanowany', 'scheduled', now() + interval '1 day')`);
  });

  afterAll(async () => {
    await db?.end();
    const root = new Client({ connectionString: url });
    await root.connect();
    await root.query(`drop database if exists ${dbName}`);
    await root.end();
  });

  it.each(["bookings", "settings", "audit_log", "admins", "availability_rules", "availability_exceptions"])(
    "anon cannot read %s",
    async (table) => {
      const { rows } = await as("anon", {}, () => db.query(`select * from ${table}`));
      expect(rows).toEqual([]);
    },
  );

  it("anon cannot insert a booking directly", async () => {
    await expect(as("anon", {}, () => booking("2027-01-12T09:00:00Z", "2027-01-12T10:00:00Z", "x"))).rejects.toThrow(
      /row-level security/,
    );
  });

  it("anon sees only published posts", async () => {
    const { rows } = await as("anon", {}, () => db.query("select slug from posts"));
    expect(rows.map((r) => r.slug)).toEqual(["opublikowany"]);
  });

  it("anon gets busy times without personal data", async () => {
    const { rows } = await as("anon", {}, () =>
      db.query("select availability_snapshot('2027-01-01', '2027-02-01') as s"),
    );
    const s = rows[0].s;
    expect(s.busy).toHaveLength(1);
    expect(Object.keys(s.busy[0]).sort()).toEqual(["ends_at", "starts_at"]);
    expect(s.rules).toHaveLength(5);
    expect(s.settings.min_notice_hours).toBe(24);
  });

  it("a logged-in admin without TOTP (aal1) sees nothing", async () => {
    const { rows } = await as("authenticated", { sub: ADMIN, aal: "aal1" }, () => db.query("select * from bookings"));
    expect(rows).toEqual([]);
  });

  it("another authenticated user sees nothing", async () => {
    const other = "22222222-2222-2222-2222-222222222222";
    const { rows } = await as("authenticated", { sub: other, aal: "aal2" }, () => db.query("select * from bookings"));
    expect(rows).toEqual([]);
  });

  it("the admin with TOTP (aal2) sees bookings and drafts", async () => {
    const claims = { sub: ADMIN, aal: "aal2" };
    const b = await as("authenticated", claims, () => db.query("select * from bookings"));
    expect(b.rows).toHaveLength(1);
    const p = await as("authenticated", claims, () => db.query("select * from posts"));
    expect(p.rows).toHaveLength(3);
  });

  it("a second booking for the same or an overlapping slot fails", async () => {
    await expect(as("service_role", {}, () => booking("2027-01-11T09:00:00Z", "2027-01-11T10:00:00Z", "t2"))).rejects.toThrow(
      /bookings_no_overlap/,
    );
    await expect(as("service_role", {}, () => booking("2027-01-11T09:30:00Z", "2027-01-11T10:00:00Z", "t3"))).rejects.toThrow(
      /bookings_no_overlap/,
    );
  });

  it("a declined booking frees its slot", async () => {
    await as("service_role", {}, async () => {
      await db.query("update bookings set status = 'declined'");
      await booking("2027-01-11T09:00:00Z", "2027-01-11T10:00:00Z", "t4");
    });
  });
});
