/**
 * Tüm sayfalarda çalışan ortak davranışlar:
 * header'ın kaydırma durumu, mobil menü ve kaydırınca beliren içerikler.
 */
import "../styles/main.css";

export const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initHeader(): void {
  const header = document.querySelector<HTMLElement>("[data-header]");
  if (!header) return;

  const update = () => header.toggleAttribute("data-scrolled", window.scrollY > 40);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

function initMobileMenu(): void {
  const toggle = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
  const menu = document.getElementById("mobile-menu");
  const header = document.querySelector<HTMLElement>("[data-header]");
  if (!toggle || !menu || !header) return;

  const setOpen = (open: boolean) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menüyü Kapat" : "Menüyü Aç");
    menu.hidden = !open;
    document.documentElement.classList.toggle("overflow-hidden", open);
    // Menü açıkken header arka planı da koyu kalsın
    header.toggleAttribute("data-scrolled", open || window.scrollY > 40);
    if (open) menu.querySelector<HTMLAnchorElement>("a")?.focus();
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (event) => {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
  window.matchMedia("(min-width: 1024px)").addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
}

function initReveal(): void {
  const items = document.querySelectorAll<HTMLElement>(".reveal");
  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
  );
  items.forEach((item) => observer.observe(item));
}

initHeader();
initMobileMenu();
initReveal();
