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
  const [linkOpen, setLinkOpen] = useState(false);
  const [slugOpen, setSlugOpen] = useState(false);
  const [excerptLen, setExcerptLen] = useState(post?.excerpt?.length ?? 0);
  const [photoError, setPhotoError] = useState("");

  const hints = ethicsHints(`${title} ${plain}`);
  const tool = (label: string, on: boolean | undefined, run: () => void) => (
    <button type="button" aria-pressed={Boolean(on)} onClick={run} className={`min-h-9 cursor-pointer rounded-sm px-3 text-sm ${on ? "bg-green text-white" : "hover:bg-tint-3"}`}>
      {label}
    </button>
  );
  const sep = <span aria-hidden className="mx-1 h-6 w-px bg-rule" />;
  const chain = () => editor!.chain().focus();
  const hint = "text-sm text-text-3";
  const field = "flex flex-col gap-1.5";
  const kinds = [
    { value: "aktualnosc", name: "Aktualność", desc: "Krótka informacja z kancelarii, np. zmiana godzin pracy." },
    { value: "notatka", name: "Notatka prawna", desc: "Artykuł o przepisach, przypisany do dziedziny prawa." },
  ] as const;

  return (
    <form action={action} className="grid max-w-200 gap-7">
      {post && <input type="hidden" name="id" value={post.id} />}
      <input type="hidden" name="body" value={body} />
      {post?.published_at && <input type="hidden" name="published_at" value={post.published_at} />}

      <div className={field}>
        <label htmlFor="post-title" className="font-semibold">Tytuł</label>
        <input
          id="post-title"
          name="title"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          className={`${input} h-12 text-lg`}
        />
        <div className={`${hint} flex flex-wrap items-center gap-x-2`}>
          <span>Adres na stronie: /aktualnosci/{slug || "…"}</span>
          {!slugOpen && (
            <button type="button" onClick={() => setSlugOpen(true)} className="cursor-pointer text-green underline">zmień</button>
          )}
        </div>
        {slugOpen ? (
          <label className={`${field} mt-1 text-sm`}>
            Adres wpisu
            <input name="slug" value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} className={`${input} max-w-96`} />
          </label>
        ) : (
          <input type="hidden" name="slug" value={slug} />
        )}
      </div>

      <fieldset className={field}>
        <legend className="mb-1.5 font-semibold">Rodzaj wpisu</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {kinds.map((k) => (
            <label key={k.value} className={`flex cursor-pointer gap-3 rounded-sm border p-4 ${type === k.value ? "border-green bg-tint-1" : "border-rule bg-white"}`}>
              <input type="radio" name="type" value={k.value} checked={type === k.value} onChange={() => setType(k.value)} className="mt-1 accent-green" />
              <span>
                <span className="block font-semibold">{k.name}</span>
                <span className={hint}>{k.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {type === "notatka" && (
        <div className="flex flex-wrap gap-5">
          <label className={field}>
            Dziedzina prawa
            <select name="area" defaultValue={post?.area ?? ""} className={input}>
              <option value="">Bez dziedziny</option>
              {areas.map((a) => <option key={a.slug} value={a.slug}>{a.title}</option>)}
            </select>
          </label>
          <label className={field}>
            Stan prawny na dzień
            <input type="date" name="legal_state_date" defaultValue={post?.legal_state_date ?? ""} className={input} />
            <span className={hint}>Data, na którą opis przepisów jest aktualny.</span>
          </label>
        </div>
      )}

      <div className={field}>
        <label htmlFor="post-excerpt" className="font-semibold">Krótki opis</label>
        <span id="excerpt-hint" className={hint}>Jedno lub dwa zdania widoczne na liście wpisów i w wynikach Google.</span>
        <textarea
          id="post-excerpt"
          name="excerpt"
          maxLength={200}
          rows={2}
          aria-describedby="excerpt-hint"
          defaultValue={post?.excerpt ?? ""}
          onChange={(e) => setExcerptLen(e.target.value.length)}
          className="rounded-sm border border-border bg-white p-3"
        />
        <span className={`${hint} self-end`}>{excerptLen} / 200 znaków</span>
      </div>

      <div className={field}>
        <label htmlFor="post-image" className="font-semibold">Zdjęcie (opcjonalnie)</label>
        <span className={hint}>Widoczne na liście wpisów. JPG, PNG lub WebP, do 5 MB.</span>
        {post?.image_url && <input type="hidden" name="image_url" value={post.image_url} />}
        {post?.image_url && (
          <div className="flex items-end gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- photos come from Supabase Storage */}
            <img src={post.image_url} alt="" className="h-28 w-40 rounded-sm object-cover" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="remove_image" className="h-4 w-4 accent-green" /> Usuń zdjęcie
            </label>
          </div>
        )}
        <input
          id="post-image"
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            // Bigger files would be refused by the server before the form is read: stop them here.
            const tooBig = (e.target.files?.[0]?.size ?? 0) > 5 * 1024 * 1024;
            setPhotoError(tooBig ? "To zdjęcie ma ponad 5 MB. Wybierz mniejsze." : "");
            if (tooBig) e.target.value = "";
          }}
          className="text-sm file:mr-3 file:cursor-pointer file:rounded-sm file:border file:border-ink file:bg-white file:px-4 file:py-2"
        />
        {photoError && <p role="alert" className="text-sm text-error">{photoError}</p>}
      </div>

      <div className={field}>
        <p className="font-semibold" id="body-label">Treść</p>
        <div>
          <div role="toolbar" aria-label="Formatowanie" className="flex flex-wrap items-center gap-1 rounded-t-sm border border-b-0 border-border bg-tint-2 px-2 py-1.5">
            {editor && (
              <>
                {tool("Nagłówek", active?.h2, () => chain().toggleHeading({ level: 2 }).run())}
                {tool("Podtytuł", active?.h3, () => chain().toggleHeading({ level: 3 }).run())}
                {sep}
                {tool("Pogrubienie", active?.bold, () => chain().toggleBold().run())}
                {tool("Kursywa", active?.italic, () => chain().toggleItalic().run())}
                {sep}
                {tool("Wypunktowanie", active?.bullet, () => chain().toggleBulletList().run())}
                {tool("Numeracja", active?.ordered, () => chain().toggleOrderedList().run())}
                {tool("Cytat", active?.quote, () => chain().toggleBlockquote().run())}
                {sep}
                {active?.link
                  ? tool("Usuń link", true, () => chain().unsetLink().run())
                  : tool("Link", linkOpen, () => setLinkOpen(!linkOpen))}
              </>
            )}
          </div>
          {linkOpen && !active?.link && (
            <div className="flex flex-wrap items-center gap-2 border border-b-0 border-border bg-tint-2 px-3 py-2">
              <input aria-label="Adres linku" placeholder="https://" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className={`${input} h-9 w-72`} />
              <button
                type="button"
                className={`${smallBtn} min-h-9 bg-green text-white`}
                onClick={() => {
                  if (linkUrl) chain().extendMarkRange("link").setLink({ href: linkUrl }).run();
                  setLinkUrl("");
                  setLinkOpen(false);
                }}
              >
                Wstaw link
              </button>
              <span className={hint}>Najpierw zaznacz w tekście słowa, które mają być linkiem.</span>
            </div>
          )}
          <div className="rounded-b-sm border border-border bg-white">
            <EditorContent editor={editor} />
          </div>
        </div>
      </div>

      {hints.length > 0 && (
        <p role="status" className="bg-tint-1 px-4 py-3 text-sm">
          Sprawdź sformułowania: {hints.map((h) => `„${h}…”`).join(", ")}. Zasady etyki adwokackiej nie pozwalają obiecywać wyników ani porównywać się z innymi.
        </p>
      )}
      {state.error && <p role="alert" className="text-error">{state.error}</p>}
      {state.saved && <p role="status" className="text-success">{state.saved}</p>}

      <section aria-label="Publikacja" className="grid gap-5 border border-rule bg-tint-2 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <button name="intent" value="draft" className={plainBtn} disabled={pending}>Zapisz szkic</button>
          <button name="intent" value="publish" className={okBtn} disabled={pending}>Opublikuj</button>
        </div>
        <div className="flex flex-wrap items-end gap-3 border-t border-rule pt-5">
          <label className={`${field} text-sm`}>
            Data i godzina publikacji
            <input type="datetime-local" name="schedule_at" className={input} />
          </label>
          <button name="intent" value="schedule" className={plainBtn} disabled={pending}>Zaplanuj</button>
        </div>
      </section>
    </form>
  );
}
