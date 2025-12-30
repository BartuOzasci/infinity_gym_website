const images = [
  {
    src: "../img/galeriAnadolu1.webp",
    bgSrc: "../img/galeriAnadolu1.webp",
    name: "Yoga & Pilates",
    location: "Esneklik ve Denge",
    description: "Zihin ve beden uyumu",
  },
  {
    src: "../img/galeriAnadolu2.webp",
    bgSrc: "../img/galeriAnadolu2.webp",
    name: "Germe Egzersizleri",
    location: "Esneklik Çalışması",
    description: "Sakatlık önleme ve toparlanma",
  },
  {
    src: "../img/galeriAnadolu3.webp",
    bgSrc: "../img/galeriAnadolu3.webp",
    name: "Core Antrenmanı",
    location: "Gövde Kuvvetlendirme",
    description: "Güçlü bir merkez, güçlü bir vücut",
  },
  {
    src: "../img/galeriAnadolu4.webp",
    bgSrc: "../img/galeriAnadolu4.webp",
    name: "Fonksiyonel Antrenman",
    location: "Tüm Vücut Çalışması",
    description: "Dayanıklılık ve güç",
  },
  {
    src: "../img/galeriAnadolu5.webp",
    bgSrc: "../img/galeriAnadolu5.webp",
    name: "Kardiyo",
    location: "Kalp Sağlığı",
    description: "Enerji ve yağ yakımı",
  },
  {
    src: "../img/galeriAnadolu6.webp",
    bgSrc: "../img/galeriAnadolu6.webp",
    name: "Ağırlık Antrenmanı",
    location: "Kas Gelişimi",
    description: "Güçlü kaslar",
  },
  {
    src: "../img/galeriAnadolu7.webp",
    bgSrc: "../img/galeriAnadolu7.webp",
    name: "Gruplarla Egzersiz",
    location: "Motivasyon",
    description: "Birlikte daha güçlü",
  },
  {
    src: "../img/galeriAnadolu8.webp",
    bgSrc: "../img/galeriAnadolu8.webp",
    name: "Dinlenme ve Esneme",
    location: "Toparlanma",
    description: "Vücudu yenile",
  },
];

let currentIndex = 0;
let isAnimating = false;
let autoPlayInterval;

// DOM Elements
const currentCard = document.querySelector(".current--card .card__image img");
const nextCard = document.querySelector(".next--card .card__image img");
const prevCard = document.querySelector(".previous--card .card__image img");

const currentBg = document.querySelector(".current--image img");
const nextBg = document.querySelector(".next--image img");
const prevBg = document.querySelector(".previous--image img");

const currentInfo = document.querySelector(".current--info");
const nextInfo = document.querySelector(".next--info");
const prevInfo = document.querySelector(".previous--info");

const btnLeft = document.querySelector(".btn--left");
const btnRight = document.querySelector(".btn--right");
const loadingWrapper = document.querySelector(".loading__wrapper");

// Initialize
function init() {
  updateContent();

  // Hide loading after images load
  setTimeout(() => {
    loadingWrapper.classList.add("hide");
  }, 1000);
}

function updateContent() {
  const curr = currentIndex;
  const next = (currentIndex + 1) % images.length;
  const prev = (currentIndex - 1 + images.length) % images.length;

  // Update cards
  currentCard.src = images[curr].src;
  nextCard.src = images[next].src;
  prevCard.src = images[prev].src;

  // Update backgrounds
  currentBg.src = images[curr].bgSrc;
  nextBg.src = images[next].bgSrc;
  prevBg.src = images[prev].bgSrc;

  // Update info
  updateInfo(currentInfo, images[curr]);
  updateInfo(nextInfo, images[next]);
  updateInfo(prevInfo, images[prev]);
}

function updateInfo(element, data) {
  element.querySelector(".name").textContent = data.name;
  element.querySelector(".location").textContent = data.location;
  element.querySelector(".description").textContent = data.description;
}

function goNext() {
  if (isAnimating) return;
  isAnimating = true;

  currentIndex = (currentIndex + 1) % images.length;

  animateTransition(() => {
    updateContent();
    isAnimating = false;
  });
}

function goPrev() {
  if (isAnimating) return;
  isAnimating = true;

  currentIndex = (currentIndex - 1 + images.length) % images.length;

  animateTransition(() => {
    updateContent();
    isAnimating = false;
  });
}

function animateTransition(callback) {
  const cards = document.querySelectorAll(".card");
  const infos = document.querySelectorAll(".info");
  const backgrounds = document.querySelectorAll(".app__bg__image");

  // Fade out
  gsap.to([cards, infos, backgrounds], {
    opacity: 0,
    duration: 0.3,
    onComplete: () => {
      callback();
      // Fade in
      gsap.to([cards, infos, backgrounds], {
        opacity: 1,
        duration: 0.3,
      });
    },
  });
}

// Event Listeners
btnRight.addEventListener("click", () => {
  goNext();
  resetAutoPlay();
});
btnLeft.addEventListener("click", () => {
  goPrev();
  resetAutoPlay();
});

// Keyboard navigation
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") {
    goNext();
    resetAutoPlay();
  }
  if (e.key === "ArrowLeft") {
    goPrev();
    resetAutoPlay();
  }
});

// Touch swipe support
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener("touchend", (e) => {
  touchEndX = e.changedTouches[0].screenX;
  handleSwipe();
});

function handleSwipe() {
  const swipeThreshold = 50;
  if (touchEndX < touchStartX - swipeThreshold) {
    goNext();
    resetAutoPlay();
  }
  if (touchEndX > touchStartX + swipeThreshold) {
    goPrev();
    resetAutoPlay();
  }
}

// Auto play functions
function startAutoPlay() {
  autoPlayInterval = setInterval(() => {
    goNext();
  }, 3000);
}

function resetAutoPlay() {
  clearInterval(autoPlayInterval);
  startAutoPlay();
}

// Start
init();
