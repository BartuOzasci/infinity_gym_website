/**
 * Dosya: script.js
 * Amaç: Navbar scroll efektini ve temel UI etkileşimlerini yönetmek.
 */

document.addEventListener("DOMContentLoaded", function () {
  const navbar = document.getElementById("mainNavbar");

  // Scroll olayını dinle
  window.addEventListener("scroll", function () {
    // Eğer scroll mesafesi 50px'den büyükse
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      // Yukarı geri dönüldüğünde sınıfı kaldır
      navbar.classList.remove("scrolled");
    }
  });
});

// Slider Ayarları
document.addEventListener("DOMContentLoaded", function () {
  // Carousel elementini seç
  var myCarousel = document.querySelector("#heroCarousel");

  // Bootstrap Carousel instance'ını özel ayarlarla başlat
  var carousel = new bootstrap.Carousel(myCarousel, {
    interval: 5000, // 2000ms = 2 saniye (Resim geçiş hızı)
    pause: false, // Mouse üzerine gelince durmasın (İsteğe bağlı)
    wrap: true, // Sürekli döngü
  });
});
