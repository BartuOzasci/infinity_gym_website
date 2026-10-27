import { resolve } from "node:path";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { htmlPartials } from "./vite-plugins/html.ts";

const pages = {
  index: "index.html",
  about: "templates/about.html",
  shops: "templates/shops.html",
  contact: "templates/contact.html",
  gallery1: "gallery/gallery1.html",
  gallery2: "gallery/gallery2.html",
  gallery3: "gallery/gallery3.html",
};

export default defineConfig({
  plugins: [
    htmlPartials(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "script-defer",
      includeAssets: ["favicon.ico", "icons/*.png", "img/logo/*.webp"],
      manifest: {
        id: "/",
        name: "Infinity Gym",
        short_name: "Infinity Gym",
        description: "Infinity Gym ile potansiyelinizi keşfedin. Modern ekipmanlar ve profesyonel eğitmenler.",
        lang: "tr",
        dir: "ltr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#0b0b0c",
        theme_color: "#0b0b0c",
        categories: ["fitness", "health", "sports"],
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
        shortcuts: [
          { name: "Şubeler", url: "/templates/shops.html", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
          { name: "İletişim", url: "/templates/contact.html", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
        ],
      },
      workbox: {
        // Çok sayfalı site: her sayfa kendi HTML'i ile önbelleğe alınır, SPA yönlendirmesi yok
        navigateFallback: null,
        globPatterns: ["**/*.{html,js,css,woff2}", "icons/*.png", "img/logo/*.webp", "favicon.ico"],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith("/img/"),
            handler: "CacheFirst",
            options: {
              cacheName: "images",
              expiration: { maxEntries: 250, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  build: {
    target: "es2022",
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([name, file]) => [name, resolve(import.meta.dirname, file)])),
    },
  },
});
