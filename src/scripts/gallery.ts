/**
 * Galeri lightbox'ı: ileri/geri, klavye (← → Esc), parmakla kaydırma ve "5 / 34" sayacı.
 * JS çalışmazsa her küçük görsel zaten tam boy görsele bağlantıdır.
 */
import "./main";

interface Slide {
  src: string;
  alt: string;
}

function initLightbox(): void {
  const dialog = document.querySelector<HTMLDialogElement>("[data-lightbox]");
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-gallery] a")];
  if (!dialog || links.length === 0) return;

  const image = dialog.querySelector<HTMLImageElement>("[data-lightbox-image]")!;
  const counter = dialog.querySelector<HTMLElement>("[data-lightbox-counter]")!;
  const spinner = dialog.querySelector<HTMLElement>("[data-lightbox-spinner]")!;
  const stage = dialog.querySelector<HTMLElement>("[data-lightbox-stage]")!;

  const slides: Slide[] = links.map((link) => ({
    src: link.href,
    alt: link.querySelector("img")?.alt ?? "",
  }));

  let current = 0;
  let opener: HTMLElement | null = null;

  const preload = (index: number) => {
    const slide = slides[(index + slides.length) % slides.length];
    if (slide) new Image().src = slide.src;
  };

  const show = (index: number) => {
    current = (index + slides.length) % slides.length;
    const slide = slides[current]!;

    spinner.hidden = false;
    image.style.opacity = "0.4";
    const next = new Image();
    next.onload = next.onerror = () => {
      if (slides[current] !== slide) return; // bu arada başka görsele geçildi
      image.src = slide.src;
      image.alt = slide.alt;
      image.style.opacity = "";
      spinner.hidden = true;
    };
    next.src = slide.src;

    counter.textContent = `${current + 1} / ${slides.length}`;
    preload(current + 1);
    preload(current - 1);
  };

  const open = (index: number, trigger: HTMLElement) => {
    opener = trigger;
    show(index);
    dialog.showModal();
    document.documentElement.classList.add("overflow-hidden");
  };

  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("overflow-hidden");
    opener?.focus();
  });

  links.forEach((link, index) =>
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return; // yeni sekmede açmaya izin ver
      event.preventDefault();
      open(index, link);
    }),
  );

  dialog.querySelector("[data-lightbox-close]")?.addEventListener("click", () => dialog.close());
  dialog.querySelector("[data-lightbox-prev]")?.addEventListener("click", () => show(current - 1));
  dialog.querySelector("[data-lightbox-next]")?.addEventListener("click", () => show(current + 1));

  // Görselin dışındaki boş alana tıklayınca kapat
  stage.addEventListener("click", (event) => {
    if (event.target === stage) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") show(current + 1);
    else if (event.key === "ArrowLeft") show(current - 1);
  });

  // Kaydırma (swipe)
  let startX = 0;
  let startY = 0;
  stage.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.touches[0];
      if (!touch) return;
      startX = touch.clientX;
      startY = touch.clientY;
    },
    { passive: true },
  );
  stage.addEventListener(
    "touchend",
    (event) => {
      const touch = event.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
    },
    { passive: true },
  );
}

initLightbox();
