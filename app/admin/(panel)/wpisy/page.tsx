import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateShort } from "@/lib/format";
import { AdminTitle, Loading, okBtn } from "../ui";

export const metadata = { title: "Wpisy" };

const STATUS = { draft: "Szkic", published: "Opublikowany", scheduled: "Zaplanowany" };

async function Posts() {
  await connection();
  await requireAdmin();
  const posts = await db().allPosts();
  return (
    <>
      <AdminTitle title="Wpisy" actions={<Link href="/admin/wpisy/nowy" className={`${okBtn} hover:text-white`}>Nowy wpis</Link>} />
      <div className="border border-rule bg-white">
        {posts.length === 0 && <p className="px-6 py-5 text-text-3">Nie ma jeszcze wpisów.</p>}
        {posts.map((p) => (
          <Link key={p.id} href={`/admin/wpisy/${p.id}`} className="grid gap-x-5 gap-y-1 border-b border-tint-3 px-6 py-4 text-ink last:border-b-0 hover:bg-tint-2 hover:text-ink md:grid-cols-[minmax(0,1fr)_120px_130px_110px]">
            <span>{p.title}</span>
            <span className="text-sm text-text-3">{p.type === "notatka" ? "Notatka" : "Aktualność"}</span>
            <span className="text-sm">{STATUS[p.status]}</span>
            <span className="text-sm text-text-3 tabular-nums">{formatDateShort(new Date(p.published_at ?? p.updated_at))}</span>
          </Link>
        ))}
      </div>
    </>
  );
}

export default function Wpisy() {
  return (
    <Suspense fallback={<Loading />}>
      <Posts />
    </Suspense>
  );
}
