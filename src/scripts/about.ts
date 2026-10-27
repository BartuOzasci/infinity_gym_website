/**
 * Hakkımızda: rakamlar ekrana gelince 0'dan sayarak yükselir.
 */
import { prefersReducedMotion } from "./main";

const DURATION = 1800;

function animateCount(el: HTMLElement): void {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix ?? "";
  const start = performance.now();

  const frame = (now: number) => {
    const progress = Math.min((now - start) / DURATION, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    el.textContent = `${Math.round(target * eased)}${suffix}`;
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function initCounters(): void {
  const counters = document.querySelectorAll<HTMLElement>("[data-count]");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        animateCount(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.6 },
  );
  counters.forEach((counter) => observer.observe(counter));
}

initCounters();
