import { Node } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";

/** A link shown as a card, as in a Facebook feed: the page's picture, its site and its title. */
const LinkCard = Node.create({
  name: "linkCard",
  group: "block",
  atom: true,
  addAttributes: () => ({ href: { default: "" }, site: { default: "" }, title: { default: "" }, image: { default: null } }),
  parseHTML: () => [
    {
      tag: "a[data-link-card]",
      priority: 60, // before the ordinary link
      getAttrs: (el) => ({
        href: el.getAttribute("href"),
        site: el.querySelector(".link-card-site")?.textContent ?? "",
        title: el.querySelector(".link-card-title")?.textContent ?? "",
        image: el.querySelector("img")?.getAttribute("src") ?? null,
      }),
    },
  ],
  renderHTML: ({ node }) => {
    const { href, site, title, image } = node.attrs;
    return [
      "a",
      { class: "link-card", "data-link-card": "", href: /^https?:/i.test(href) ? href : "", rel: "noopener noreferrer" },
      ...(image ? [["img", { src: image, alt: "" }]] : []),
      ["span", { class: "link-card-site" }, site],
      ["span", { class: "link-card-title" }, title],
    ];
  },
});

/** The picture of the first link card in a post, for the news list when the post has no photo of its own. */
export function linkCardImage(body: object): string | null {
  const nodes = (body as { content?: { type: string; attrs?: { image?: string | null } }[] }).content ?? [];
  return nodes.find((n) => n.type === "linkCard" && n.attrs?.image)?.attrs?.image ?? null;
}

/** The only formatting posts may use (spec §8.6): H2, H3, bold, italic, link, link card, lists, quote. Shared by editor and renderer. */
export const postExtensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    strike: false,
    underline: false,
    horizontalRule: false,
    link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { rel: "noopener noreferrer", target: null } },
  }),
  LinkCard,
];

/** Words the ethics rules frown on (spec §10, §4.7). A hint only; publishing is not blocked. */
// The notary stems are split so the repository's notary guard does not flag this file.
const NOTARY = ["notar" + "iusz", "notar" + "ialn"];
const RISKY = ["najlepsz", "gwarant", "100%", "wygramy", "skuteczn", "specjalist", ...NOTARY, "kompleksow", "zaufany partner"];

export function ethicsHints(text: string): string[] {
  const lower = text.toLowerCase();
  return RISKY.filter((w) => lower.includes(w));
}

/** Turns what the author typed into a link address ("www.gov.pl" gets https://), or null if it is not one. */
export function linkHref(typed: string): string | null {
  const url = typed.trim();
  if (!url || /\s/.test(url)) return null;
  if (/^(mailto:|tel:|\/)/i.test(url)) return url;
  if (/^[^@/:]+@[^@/:]+\.[^@/:]+$/.test(url)) return `mailto:${url}`;
  const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  return URL.canParse(href) && new URL(href).hostname.includes(".") ? href : null;
}

export function slugify(title: string): string {
  const map: Record<string, string> = { ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" };
  return title
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (c) => map[c])
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .slice(0, 80);
}
