/**
 * Derleme zamanında çalışan küçük HTML yardımcıları.
 *
 *   <!-- @include header active="home" -->   partials/header.html içeriğini ekler; aktif menüyü işaretler
 *   <!-- @gallery dir="capella" alt="Capella görsel" -->   public/img/gallery/capella içinden galeri ızgarası üretir
 *   <i data-icon="phone" class="size-5"></i>    lucide ikonunu satır içi SVG olarak ekler
 *   <i data-icon="brand:instagram"></i>         marka ikonları (Font Awesome Brands)
 *
 * Böylece ortak header/footer tek yerde durur ve tarayıcıya ikon kütüphanesi yüklenmez.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import sharp from "sharp";
import { faInstagram, faWhatsapp } from "@fortawesome/free-brands-svg-icons";

const ROOT = process.cwd();
const PARTIALS = path.join(ROOT, "partials");
const LUCIDE = path.join(ROOT, "node_modules/lucide-static/icons");

const DIRECTIVE_RE = /<!--\s*@(include|gallery)\b(.*?)-->/g;
const ATTR_RE = /([\w-]+)="([^"]*)"/g;
const ICON_RE = /<i\s+data-icon="([\w:-]+)"(?:\s+class="([^"]*)")?\s*><\/i>/g;

const brands = { instagram: faInstagram, whatsapp: faWhatsapp } as const;

function parseAttrs(source: string): Record<string, string> {
  return Object.fromEntries([...source.matchAll(ATTR_RE)].map(([, k, v]) => [k, v]));
}

function include(name: string, attrs: Record<string, string>, depth = 0): string {
  if (depth > 5) throw new Error(`@include döngüsü: ${name}`);
  let html = readFileSync(path.join(PARTIALS, `${name}.html`), "utf8");
  html = html.replace(/\{\{\s*([\w-]+)\s*\}\}/g, (_, key: string) => attrs[key] ?? "");
  if (attrs.active) {
    html = html.replaceAll(`data-nav="${attrs.active}"`, `data-nav="${attrs.active}" aria-current="page"`);
  }
  return expand(html, depth + 1);
}

/** Galeri: tam boy görsele giden bağlantı + küçük önizleme (JS kapalıyken de çalışır). */
function gallery(attrs: Record<string, string>): string {
  const dir = attrs.dir;
  const alt = attrs.alt ?? "Galeri görseli";
  const folder = path.join(ROOT, "public/img/gallery", dir);
  const files = readdirSync(folder)
    .filter((f) => f.endsWith(".webp") && !/-\d+\.webp$/.test(f))
    .sort();

  return files
    .map((file, i) => {
      const base = `/img/gallery/${dir}/${file.replace(/\.webp$/, "")}`;
      const { width, height } = dimensions(path.join(folder, file));
      return `<a href="${base}.webp" class="gallery-item group" data-index="${i}" data-width="${width}" data-height="${height}">
        <img src="${base}-640.webp" srcset="${base}-640.webp 640w, ${base}-1280.webp 1280w"
          sizes="(min-width: 1440px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          width="640" height="${Math.round((640 * height) / width)}" alt="${alt} ${i + 1}" loading="lazy" decoding="async" />
      </a>`;
    })
    .join("\n");
}

const dimensionCache = new Map<string, { width: number; height: number }>();
function dimensions(file: string) {
  // Ölçüler build sırasında okunur; okunamazsa (ör. LFS pointer) galeri fotoğraflarının standart oranı kullanılır
  return dimensionCache.get(file) ?? { width: 1920, height: 1280 };
}

async function warmDimensions() {
  const base = path.join(ROOT, "public/img/gallery");
  for (const dir of readdirSync(base)) {
    for (const file of readdirSync(path.join(base, dir))) {
      if (!file.endsWith(".webp") || /-\d+\.webp$/.test(file)) continue;
      const full = path.join(base, dir, file);
      try {
        const { width, height } = await sharp(full).metadata();
        if (width && height) dimensionCache.set(full, { width, height });
      } catch {
        /* varsayılan ölçü kullanılır */
      }
    }
  }
}

function icon(name: string, className = ""): string {
  const cls = ["icon", className].filter(Boolean).join(" ");
  if (name.startsWith("brand:")) {
    const def = brands[name.slice(6) as keyof typeof brands];
    if (!def) throw new Error(`Bilinmeyen marka ikonu: ${name}`);
    const [w, h, , , d] = def.icon;
    return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" fill="currentColor" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
  }
  const svg = readFileSync(path.join(LUCIDE, `${name}.svg`), "utf8");
  return svg
    .replace(/<!--.*?-->\s*/gs, "")
    .replace(/\s(width|height|class)="[^"]*"/g, "")
    .replace("<svg", `<svg class="${cls}" aria-hidden="true" focusable="false"`)
    .replace(/\s*\n\s*/g, " ")
    .replace(/>\s+</g, "><")
    .trim();
}

function expand(html: string, depth = 0): string {
  return html
    .replace(DIRECTIVE_RE, (_, kind: string, body: string) => {
      if (kind === "gallery") return gallery(parseAttrs(body));
      const [, name = "", rest = ""] = body.trim().match(/^([\w-]+)(.*)$/s) ?? [];
      return include(name, parseAttrs(rest), depth);
    })
    .replace(ICON_RE, (_, name: string, cls?: string) => icon(name, cls));
}

export function htmlPartials(): Plugin {
  return {
    name: "infinity:html-partials",
    async buildStart() {
      await warmDimensions();
    },
    configureServer(server) {
      // partials değişince sayfayı yenile
      server.watcher.add(PARTIALS);
      server.watcher.on("change", (file) => {
        if (file.startsWith(PARTIALS)) server.ws.send({ type: "full-reload" });
      });
    },
    transformIndexHtml: {
      order: "pre",
      handler: (html) => expand(html),
    },
  };
}
