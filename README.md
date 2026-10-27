# Infinity Gym Web Sitesi

Vite + Tailwind CSS v4 + TypeScript ile hazırlanmış, PWA destekli çok sayfalı site.

## Komutlar

```bash
npm install        # bağımlılıkları kur
npm run dev        # geliştirme sunucusu (http://localhost:5173)
npm run build      # tip kontrolü + üretim derlemesi (dist/)
npm run preview    # derlenmiş siteyi yerelde aç
npm run images     # yeni görselleri WebP'ye çevir ve boyutlandır
```

## Klasör yapısı

| Yol | İçerik |
| --- | --- |
| `index.html`, `templates/`, `gallery/` | Sayfalar (adresler eski siteyle aynı) |
| `partials/` | Ortak parçalar: `head`, `header`, `footer`, `copyright`, `whatsapp`, `schema` (Google için şube bilgileri), `gallery-page` |
| `src/styles/main.css` | Tailwind tema renkleri, yazı tipleri ve ortak bileşen sınıfları |
| `src/scripts/` | TypeScript: menü, slider, daktilo efekti, video, galeri, iletişim formu |
| `public/img/` | Görseller (`gallery/<şube>/` altındaki fotoğraflar galerilere otomatik eklenir) |
| `public/icons/` | PWA ikonları ve favicon |
| `vite-plugins/html.ts` | `<!-- @include ... -->`, `<!-- @gallery ... -->` ve `<i data-icon="...">` etiketlerini derlemede işler |
| `scripts/` | Görsel optimizasyonu ve ikon üretimi |

## Yeni görsel eklemek

1. Görseli (`.png`, `.jpg` veya `.webp`) `public/img/` altındaki ilgili klasöre koyun.
   Galeriye eklenecekse `public/img/gallery/capella|kampus|anadolu/` içine koyun.
2. `npm run images` çalıştırın. PNG/JPG dosyaları WebP'ye çevrilir, 640 ve 1280 piksellik küçük kopyalar üretilir.
3. Galeri sayfaları derlemede klasördeki fotoğrafları kendiliğinden listeler.

Logo değişirse `node scripts/generate-icons.mjs` ile PWA ikonlarını ve paylaşım görselini yeniden üretin.

## İkonlar

Arayüz ikonları [Lucide](https://lucide.dev/icons/) setinden gelir ve derlemede satır içi SVG'ye dönüşür:

```html
<i data-icon="phone" class="text-xl text-brand-500"></i>
<i data-icon="brand:instagram"></i>
```

## Yayın (Netlify / Vercel)

`netlify.toml` ve `vercel.json` hazırdır: derleme komutu `npm run build`, çıktı klasörü `dist`. Node 22.12 veya üzeri gerekir.

Görseller Git LFS ile saklanır. **Vercel** kullanıyorsanız *Project Settings → Git → Git LFS* seçeneğini açın, yoksa görseller yayında boş görünür.
