import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

export type LinkPreview = { href: string; site: string; title: string; image: File | null };

const MAX_HTML = 2 * 1024 * 1024;
const MAX_IMAGE = 5 * 1024 * 1024; // the photo bucket's limit
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Addresses inside the hosting network: the server must not open these on anyone's request.
const internal = new BlockList();
for (const [net, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.168.0.0", 16], ["224.0.0.0", 3]] as const) internal.addSubnet(net, bits, "ipv4");
// Only 2000::/3 is public IPv6.
const publicV6 = new BlockList();
publicV6.addSubnet("2000::", 3, "ipv6");

export function isInternal(ip: string): boolean {
  return isIP(ip) === 4 ? internal.check(ip, "ipv4") : !publicV6.check(ip, "ipv6");
}

async function assertPublic(url: URL) {
  if (!/^https?:$/.test(url.protocol)) throw new Error("not a web address");
  if (process.env.USE_MEMORY_DB === "1") return; // tests serve their pages from localhost
  const found = await lookup(url.hostname.replace(/^\[|\]$/g, ""), { all: true });
  if (found.some((a) => isInternal(a.address))) throw new Error("internal address");
}

/** Fetches a public address, checking every redirect, and reads at most `max` bytes. */
async function get(address: string, max: number, accept: string) {
  let url = new URL(address);
  const signal = AbortSignal.timeout(8000);
  for (let hop = 0; hop < 5; hop++) {
    await assertPublic(url);
    const res = await fetch(url, {
      redirect: "manual",
      signal,
      cache: "no-store",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; LinkPreview/1.0)", Accept: accept, "Accept-Language": "pl" },
    });
    const next = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && next) {
      await res.body?.cancel();
      url = new URL(next, url);
      continue;
    }
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
    const chunks: Uint8Array[] = [];
    let size = 0;
    const reader = res.body.getReader();
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      chunks.push(part.value);
      size += part.value.length;
      if (size > max) {
        await reader.cancel();
        break;
      }
    }
    return { url, type: res.headers.get("content-type") ?? "", bytes: Buffer.concat(chunks), tooBig: size > max };
  }
  throw new Error("too many redirects");
}

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", bdquo: "„", rdquo: "”", ldquo: "“", oacute: "ó", Oacute: "Ó" };

function decode(text: string): string {
  return text
    .replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w+));/gi, (all, hex, dec, name) => {
      if (name) return NAMED[name] ?? all;
      const code = hex ? parseInt(hex, 16) : Number(dec);
      return code <= 0x10ffff ? String.fromCodePoint(code) : all;
    })
    .replace(/\s+/g, " ")
    .trim();
}

/** The title and picture a page offers for sharing (the same tags Facebook reads). */
export function readPreviewTags(html: string): { title: string; image: string } {
  const meta: Record<string, string> = {};
  for (const [tag] of html.matchAll(/<meta\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi)) {
    const attrs: Record<string, string> = {};
    for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4];
    const key = (attrs.property ?? attrs.name ?? "").toLowerCase();
    if (attrs.content) meta[key] ??= decode(attrs.content);
  }
  return {
    title: meta["og:title"] || meta["twitter:title"] || decode(html.match(/<title\b[^>]*>([^<]*)/i)?.[1] ?? ""),
    image: meta["og:image"] || meta["og:image:url"] || meta["og:image:secure_url"] || meta["twitter:image"] || "",
  };
}

function toText(bytes: Buffer, type: string): string {
  const charset = /charset=["']?([\w-]+)/i.exec(type)?.[1] ?? /<meta[^>]+charset=["']?([\w-]+)/i.exec(bytes.toString("latin1", 0, 4096))?.[1];
  try {
    return new TextDecoder(charset ?? "utf-8").decode(bytes);
  } catch {
    return bytes.toString("utf8");
  }
}

async function getImage(address: string): Promise<File | null> {
  try {
    const { type, bytes, tooBig } = await get(address, MAX_IMAGE, IMAGE_TYPES.join(","));
    const mime = type.split(";")[0].trim().toLowerCase();
    return !tooBig && IMAGE_TYPES.includes(mime) ? new File([new Uint8Array(bytes)], "podglad", { type: mime }) : null;
  } catch (e) {
    console.error("Link preview picture:", e);
    return null; // the card still works without its picture
  }
}

export const siteName = (href: string) => new URL(href).hostname.replace(/^www\./, "");

export async function fetchLinkPreview(href: string): Promise<LinkPreview> {
  const page = await get(href, MAX_HTML, "text/html");
  if (!/html/i.test(page.type)) throw new Error(`not a page: ${page.type}`);
  const { title, image } = readPreviewTags(toText(page.bytes, page.type));
  return { href, site: siteName(href), title, image: image ? await getImage(new URL(image, page.url).href) : null };
}
