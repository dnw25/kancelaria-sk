import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { deletePostAction } from "../../actions";
import { AdminTitle, Loading, noBtn } from "../../ui";
import { PostEditor } from "./PostEditor";

export const metadata = { title: "Wpis" };

async function Edit({ params }: { params: PageProps<"/admin/wpisy/[id]">["params"] }) {
  await connection();
  await requireAdmin();
  const { id } = await params;
  const post = id === "nowy" ? null : await db().postById(id);
  if (id !== "nowy" && !post) notFound();
  return (
    <>
      <AdminTitle title={post ? "Edycja wpisu" : "Nowy wpis"} />
      <PostEditor key={post?.id ?? "nowy"} post={post} />
      {post && (
        <details className="mt-12">
          <summary className={`${noBtn} list-none`}>Usuń wpis</summary>
          <form action={deletePostAction} className="mt-3 flex items-center gap-3">
            <input type="hidden" name="id" value={post.id} />
            <span>Wpis zostanie usunięty na stałe.</span>
            <button className={noBtn}>Tak, usuń</button>
          </form>
        </details>
      )}
    </>
  );
}

export default function WpisPage(props: PageProps<"/admin/wpisy/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Edit params={props.params} />
    </Suspense>
  );
}
