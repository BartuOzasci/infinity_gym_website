/**
 * Görsel optimizasyonu
 *
 * Kullanım: npm run images
 *
 * - public/img altındaki tüm .png/.jpg/.jpeg dosyalarını WebP'ye çevirir
 *   (en fazla 1920px genişlik) ve orijinal dosyayı siler.
 * - Galeri, şube ve stok fotoğrafları için duyarlı (responsive) boyutlar üretir:
 *   foto.webp -> foto-640.webp, foto-1280.webp
 * - Ana logodan koyu zemin için beyaz yazılı bir kopya üretir.
 *
 * Yeni bir görsel eklediğinizde ilgili klasöre bırakıp bu komutu çalıştırmanız yeterli.
 */
import { readdir, stat, unlink, access } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve("public/img");
const MAX_WIDTH = 1920;
const VARIANT_WIDTHS = [640, 1280];
const VARIANT_DIRS = ["gallery", "branches", "stock"];
const LOGO_DIRS = ["logo", "partners"];
const VARIANT_RE = /-(\d+)\.webp$/;

const exists = (p) => access(p).then(() => true, () => false);

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const topDir = (file) => path.relative(ROOT, file).split(path.sep)[0];
const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;

let before = 0;
let after = 0;

// 1) PNG / JPG -> WebP
for await (const file of walk(ROOT)) {
  if (!/\.(png|jpe?g)$/i.test(file)) continue;
  const out = file.replace(/\.(png|jpe?g)$/i, ".webp");
  const isLogo = LOGO_DIRS.includes(topDir(file));
  const { size } = await stat(file);

  await sharp(file)
    .rotate()
    .resize({ width: isLogo ? 600 : MAX_WIDTH, withoutEnlargement: true })
    .webp(isLogo ? { quality: 90, alphaQuality: 100, effort: 6 } : { quality: 78, effort: 6 })
    .toFile(out);

  const { size: newSize } = await stat(out);
  before += size;
  after += newSize;
  await unlink(file);
  console.log(`webp  ${path.relative(ROOT, out)}  ${kb(size)} -> ${kb(newSize)}`);
}

// 2) Duyarlı boyutlar
for await (const file of walk(ROOT)) {
  if (!file.endsWith(".webp") || VARIANT_RE.test(file)) continue;
  if (!VARIANT_DIRS.includes(topDir(file))) continue;
  const { width = 0 } = await sharp(file).metadata();

  for (const w of VARIANT_WIDTHS) {
    if (width <= w) continue;
    const out = file.replace(/\.webp$/, `-${w}.webp`);
    if (await exists(out)) continue;
    await sharp(file).resize({ width: w }).webp({ quality: w <= 640 ? 72 : 75, effort: 6 }).toFile(out);
    console.log(`size  ${path.relative(ROOT, out)}`);
  }
}

// 3) Koyu zemin için beyaz yazılı logo (yeşil kısımlar korunur)
const logo = path.join(ROOT, "logo/infinity-gym.webp");
const logoLight = path.join(ROOT, "logo/infinity-gym-light.webp");
if ((await exists(logo)) && !(await exists(logoLight))) {
  const { data, info } = await sharp(logo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const isGreen = g > r + 30 && g > b + 30;
    if (!isGreen) data[i] = data[i + 1] = data[i + 2] = 255;
  }
  await sharp(data, { raw: info }).webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(logoLight);
  console.log("logo  logo/infinity-gym-light.webp");
}

if (before) console.log(`\nToplam: ${kb(before)} -> ${kb(after)}`);
