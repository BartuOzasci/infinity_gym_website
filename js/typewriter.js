document.addEventListener("DOMContentLoaded", function () {
  const typewriterText = document.getElementById("typewriter-text");

  // Tek bir kelime bloğumuz var, ama renk ayrımı için kod içinde işleyeceğiz
  const fullText = "#HEPDAHAFAZLASI";

  let charIndex = 0;
  let isDeleting = false;

  // Hız Ayarları
  const typingSpeed = 150; // Yazma hızı (daha doğal olması için biraz yavaşlattım)
  const deletingSpeed = 75; // Silme hızı (yazmadan daha hızlı)
  const pauseTime = 3000; // Yazdıktan sonra bekleme süresi (3 saniye)

  function typeWriterEffect() {
    // Mevcut kesiti al
    const currentString = fullText.substring(0, charIndex);

    // HTML Oluşturucu (Renk Ayrımı İçin)
    // İlk 4 karakter (#HEP) Siyah, geri kalanı Yeşil
    let htmlContent = "";

    if (charIndex <= 4) {
      // Henüz sadece #HEP kısmındayız veya siliyoruz
      htmlContent = `<span class="text-black">${currentString}</span>`;
    } else {
      // Hem siyah hem yeşil kısım var
      const partBlack = currentString.substring(0, 4); // #HEP
      const partGreen = currentString.substring(4); // DAHAFAZLASI...
      htmlContent = `<span class="text-black">${partBlack}</span><span class="text-custom">${partGreen}</span>`;
    }

    // HTML'i bas
    typewriterText.innerHTML = htmlContent;

    // Hız kontrolü
    let currentSpeed = isDeleting ? deletingSpeed : typingSpeed;

    if (!isDeleting && charIndex === fullText.length) {
      // === TAMAMEN YAZILDI ===
      currentSpeed = pauseTime; // 3 Saniye bekle
      isDeleting = true; // Sonra silme moduna geç
    } else if (isDeleting && charIndex === 0) {
      // === TAMAMEN SİLİNDİ ===
      isDeleting = false; // Tekrar yazma moduna geç
      currentSpeed = 500; // Başlamadan önce yarım saniye nefes al
    }

    // Sayaçları güncelle
    if (isDeleting) {
      charIndex--;
    } else {
      charIndex++;
    }

    setTimeout(typeWriterEffect, currentSpeed);
  }

  // Başlat
  if (typewriterText) {
    typeWriterEffect();
  }
});
