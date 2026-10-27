/**
 * PWA ikonları, favicon ve sosyal paylaşım görseli üretir.
 *
 * Kullanım: node scripts/generate-icons.mjs
 *
 * Kaynak: public/img/logo/infinity-gym-light.webp (npm run images ile üretilir).
 * Logonun solundaki kettlebell + sonsuzluk sembolü kırpılıp koyu zemine yerleştirilir.
 */
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const LOGO = "public/img/logo/infinity-gym-light.webp";
const OG_PHOTO = "public/img/gallery/capella/dsc06609.webp";
const OUT = "public/icons";
const BG = "#0b0b0c";

await mkdir(OUT, { recursive: true });

// Sembol, logonun sol tarafındaki ilk ~150 px'lik bölümde
const crop = await sharp(LOGO).extract({ left: 0, top: 0, width: 150, height: 150 }).png().toBuffer();
const symbol = await sharp(crop).trim().png().toBuffer();

/** Sembolü, kenar boşluğu `padding` oranında olacak şekilde kare bir zemine yerleştirir. */
async function icon(size, padding, background = BG) {
  const inner = Math.round(size * (1 - padding * 2));
  const glyph = await sharp(symbol)
    .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: glyph, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

const files = {
  "icon-192.png": await icon(192, 0.12),
  "icon-512.png": await icon(512, 0.12),
  // Maskable ikonlarda güvenli alan merkezdeki %80'lik dairedir
  "maskable-512.png": await icon(512, 0.22),
  "apple-touch-icon.png": await icon(180, 0.14),
  "favicon-32.png": await icon(32, 0.06),
  "favicon-48.png": await icon(48, 0.06),
};

for (const [name, buffer] of Object.entries(files)) {
  await writeFile(`${OUT}/${name}`, buffer);
  console.log(`icon  ${OUT}/${name}`);
}

// favicon.ico: içinde PNG barındıran tek görüntülü ICO dosyası
const png = await icon(48, 0.06);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // image count
header.writeUInt8(48, 6); // width
header.writeUInt8(48, 7); // height
header.writeUInt8(0, 8); // palette
header.writeUInt8(0, 9); // reserved
header.writeUInt16LE(1, 10); // color planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png.length, 14); // data size
header.writeUInt32LE(22, 18); // data offset
await writeFile("public/favicon.ico", Buffer.concat([header, png]));
console.log("icon  public/favicon.ico");

// Open Graph paylaşım görseli (1200x630): şube fotoğrafı + koyu degrade + logo
const shade = Buffer.from(
  `<svg width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".85"/>
  </linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>`,
);
const ogLogo = await sharp(LOGO).resize({ width: 640 }).toBuffer();
await sharp(OG_PHOTO)
  .resize(1200, 630, { fit: "cover" })
  .composite([
    { input: shade, top: 0, left: 0 },
    { input: ogLogo, gravity: "south", top: 630 - 161 - 64, left: 280 },
  ])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile("public/img/og-image.jpg");
console.log("og    public/img/og-image.jpg");
