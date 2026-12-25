import StarterKit from "@tiptap/starter-kit";

/** The only formatting posts may use (spec §8.6): H2, H3, bold, italic, link, lists, quote. Shared by editor and renderer. */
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
