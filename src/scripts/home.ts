/**
 * Ana sayfa: hero slider, daktilo efekti, video ve marka şeridi.
 */
import { prefersReducedMotion } from "./main";

const SLIDE_INTERVAL = 5000;

function initHeroSlider(): void {
  const slides = [...document.querySelectorAll<HTMLImageElement>("[data-hero-slides] img")];
  const dots = [...document.querySelectorAll<HTMLButtonElement>("[data-hero-dot]")];
  if (slides.length < 2) return;

  let current = 0;
  let timer: number | undefined;

  const show = (index: number) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      if (active) slide.loading = "eager";
      slide.classList.toggle("opacity-100", active);
      slide.classList.toggle("opacity-0", !active);
      slide.toggleAttribute("data-active", active);
    });
    dots.forEach((dot, i) => {
      // aria-current'i kaldırıp tekrar eklemek ilerleme çubuğu animasyonunu baştan başlatır
      dot.removeAttribute("aria-current");
      if (i === current) {
        void dot.offsetWidth;
        dot.setAttribute("aria-current", "true");
      }
    });
  };

  const schedule = () => {
    window.clearInterval(timer);
    if (!prefersReducedMotion) timer = window.setInterval(() => show(current + 1), SLIDE_INTERVAL);
  };

  dots.forEach((dot, i) =>
    dot.addEventListener("click", () => {
      show(i);
      schedule();
    }),
  );

  // Sekme arka plandayken slider'ı durdur
  document.addEventListener("visibilitychange", () => (document.hidden ? window.clearInterval(timer) : schedule()));

  show(0);
  schedule();
}

/** "#HEP" beyaz, "DAHAFAZLASI" yeşil olacak şekilde yazar, bekler, siler ve tekrar eder. */
function initTypewriter(): void {
  const el = document.querySelector<HTMLElement>("[data-typewriter]");
  if (!el || prefersReducedMotion) return;

  const text = el.dataset.text ?? "";
  const split = Number(el.dataset.split ?? 0);
  const TYPE_SPEED = 150;
  const DELETE_SPEED = 75;
  const PAUSE = 3000;

  const first = document.createElement("span");
  first.className = "text-white";
  const second = document.createElement("span");
  second.className = "text-brand-400";
  el.replaceChildren(first, second);

  let index = 0;
  let deleting = false;

  const tick = () => {
    const visible = text.slice(0, index);
    first.textContent = visible.slice(0, split);
    second.textContent = visible.slice(split);

    let delay = deleting ? DELETE_SPEED : TYPE_SPEED;
    if (!deleting && index === text.length) {
      deleting = true;
      delay = PAUSE;
    } else if (deleting && index === 0) {
      deleting = false;
      delay = 500;
    }
    index += deleting ? -1 : 1;
    window.setTimeout(tick, delay);
  };

  tick();
}

/** Video yalnızca ekrana gelince indirilir ve oynatılır; ekrandan çıkınca durur. */
function initLazyVideo(): void {
  const video = document.querySelector<HTMLVideoElement>("[data-lazy-video]");
  if (!video) return;

  let loaded = false;
  const load = () => {
    video.querySelectorAll<HTMLSourceElement>("source[data-src]").forEach((source) => {
      source.src = source.dataset.src ?? "";
    });
    video.load();
    loaded = true;
  };

  if (prefersReducedMotion) {
    video.controls = true;
    video.preload = "metadata";
    load();
    return;
  }

  new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        if (!loaded) load();
        video.play().catch(() => {
          video.controls = true;
        });
      } else if (loaded) {
        video.pause();
      }
    },
    { rootMargin: "200px 0px" },
  ).observe(video);
}

/** Kayan marka şeridini ekranı dolduracak kadar çoğaltır (kesintisiz döngü için iki kopya gerekir). */
function initMarquee(): void {
  const track = document.querySelector<HTMLElement>("[data-marquee]");
  if (!track) return;

  const originals = [...track.children];
  const cloneSet = () =>
    originals.forEach((item) => {
      const clone = item.cloneNode(true) as HTMLElement;
      clone.setAttribute("aria-hidden", "true");
      track.append(clone);
    });

  while (track.scrollWidth < window.innerWidth * 1.2) cloneSet();
  // Şimdiki içeriğin tamamını bir kez daha ekle: animasyon -%50'de başa döner
  [...track.children].forEach((item) => {
    const clone = item.cloneNode(true) as HTMLElement;
    clone.setAttribute("aria-hidden", "true");
    track.append(clone);
  });
}

initHeroSlider();
initTypewriter();
initLazyVideo();
initMarquee();
