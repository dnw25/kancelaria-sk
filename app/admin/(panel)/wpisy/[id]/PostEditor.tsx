"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { useActionState, useState } from "react";
import { areas } from "@/content/areas";
import type { Post } from "@/lib/db/types";
import { ethicsHints, postExtensions, slugify } from "@/lib/editor";
import { savePostAction, type PostState } from "../../actions";
import { input, okBtn, plainBtn, smallBtn } from "../../ui";

export function PostEditor({ post }: { post: Post | null }) {
  const [state, action, pending] = useActionState<PostState, FormData>(savePostAction, {});
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [type, setType] = useState(post?.type ?? "aktualnosc");
  const [body, setBody] = useState(JSON.stringify(post?.body_json ?? { type: "doc", content: [{ type: "paragraph" }] }));
  const [plain, setPlain] = useState("");

  const editor = useEditor({
    extensions: postExtensions,
    content: post?.body_json && Object.keys(post.body_json).length ? post.body_json : "",
    immediatelyRender: false,
    editorProps: { attributes: { class: "prose-admin min-h-80 px-4 py-3 focus:outline-none", "aria-label": "Treść wpisu", "aria-multiline": "true", role: "textbox" } },
    onUpdate: ({ editor }) => {
      setBody(JSON.stringify(editor.getJSON()));
      setPlain(editor.getText());
    },
  });
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e?.isActive("heading", { level: 2 }), h3: e?.isActive("heading", { level: 3 }), bold: e?.isActive("bold"), italic: e?.isActive("italic"),
      bullet: e?.isActive("bulletList"), ordered: e?.isActive("orderedList"), quote: e?.isActive("blockquote"), link: e?.isActive("link"),
    }),
  });
  const [linkUrl, setLinkUrl] = useState("");

  const hints = ethicsHints(`${title} ${plain}`);
  const tool = (label: string, on: boolean | undefined, run: () => void) => (
    <button type="button" aria-pressed={Boolean(on)} onClick={run} className={`${smallBtn} border ${on ? "border-green bg-green text-white" : "border-rule bg-white"}`}>
      {label}
    </button>
  );
  const chain = () => editor!.chain().focus();

  return (
    <form action={action} className="grid max-w-200 gap-5">
      {post && <input type="hidden" name="id" value={post.id} />}
      <input type="hidden" name="body" value={body} />
      {post?.published_at && <input type="hidden" name="published_at" value={post.published_at} />}

      <label className="flex flex-col gap-1">
        Tytuł
        <input
          name="title"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          className={`${input} h-12 text-lg`}
        />
      </label>
      <label className="flex flex-col gap-1">
        Adres (slug)
        <input name="slug" value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} className={input} />
        <span className="text-sm text-text-3">/aktualnosci/{slug || "…"}</span>
      </label>
      <div className="flex flex-wrap gap-4">
        <label className="flex flex-col gap-1">
          Rodzaj
          <select name="type" value={type} onChange={(e) => setType(e.target.value as Post["type"])} className={input}>
            <option value="aktualnosc">Aktualność</option>
            <option value="notatka">Notatka</option>
          </select>
        </label>
        {type === "notatka" && (
          <>
            <label className="flex flex-col gap-1">
              Dziedzina
              <select name="area" defaultValue={post?.area ?? ""} className={input}>
                <option value="">Bez dziedziny</option>
                {areas.map((a) => <option key={a.slug} value={a.slug}>{a.title}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              Stan prawny na dzień
              <input type="date" name="legal_state_date" defaultValue={post?.legal_state_date ?? ""} className={input} />
            </label>
          </>
        )}
      </div>
      <label className="flex flex-col gap-1">
        Zajawka (do 200 znaków, w listach i w opisie dla wyszukiwarek)
        <textarea name="excerpt" maxLength={200} rows={2} defaultValue={post?.excerpt ?? ""} className="rounded-sm border border-border bg-white p-3" />
      </label>

      <div>
        <p className="mb-1" id="body-label">Treść</p>
        <div role="toolbar" aria-label="Formatowanie" className="flex flex-wrap gap-1.5 border border-b-0 border-border bg-tint-2 p-2">
          {editor && (
            <>
              {tool("Nagłówek", active?.h2, () => chain().toggleHeading({ level: 2 }).run())}
              {tool("Podtytuł", active?.h3, () => chain().toggleHeading({ level: 3 }).run())}
              {tool("Pogrubienie", active?.bold, () => chain().toggleBold().run())}
              {tool("Kursywa", active?.italic, () => chain().toggleItalic().run())}
              {tool("Lista", active?.bullet, () => chain().toggleBulletList().run())}
              {tool("Lista numerowana", active?.ordered, () => chain().toggleOrderedList().run())}
              {tool("Cytat", active?.quote, () => chain().toggleBlockquote().run())}
              <span className="flex items-center gap-1">
                <input aria-label="Adres linku" placeholder="https://…" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className={`${input} h-10 w-44`} />
                {tool(active?.link ? "Usuń link" : "Dodaj link", active?.link, () => {
                  if (active?.link) chain().unsetLink().run();
                  else if (linkUrl) chain().extendMarkRange("link").setLink({ href: linkUrl }).run();
                  setLinkUrl("");
                })}
              </span>
            </>
          )}
        </div>
        <div className="border border-border bg-white">
          <EditorContent editor={editor} />
        </div>
      </div>

      {hints.length > 0 && (
        <p role="status" className="bg-tint-1 px-4 py-3 text-sm">
          Sprawdź sformułowania: {hints.map((h) => `„${h}…”`).join(", ")}. Zasady etyki adwokackiej nie pozwalają obiecywać wyników ani porównywać się z innymi. To tylko podpowiedź.
        </p>
      )}
      {state.error && <p role="alert" className="text-error">{state.error}</p>}
      {state.saved && <p role="status" className="text-success">{state.saved}</p>}

      <div className="flex flex-wrap items-end gap-3">
        <button name="intent" value="draft" className={plainBtn} disabled={pending}>Zapisz szkic</button>
        <button name="intent" value="publish" className={okBtn} disabled={pending}>Opublikuj</button>
        <span className="flex items-end gap-2">
          <label className="flex flex-col gap-1 text-sm">Data publikacji<input type="datetime-local" name="schedule_at" className={input} /></label>
          <button name="intent" value="schedule" className={plainBtn} disabled={pending}>Zaplanuj</button>
        </span>
      </div>
    </form>
  );
}
