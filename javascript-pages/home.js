// ========================================
// SPIKE APP - GAMIFIED WEBSITE
// ========================================

// ========================================
// PARTICLES GENERATION
// ========================================

function generateParticles() {
  const container = document.querySelector(".particle-container");
  const particleCount = 50;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.top = Math.random() * 100 + "%";
    particle.style.animationDelay = Math.random() * 20 + "s";
    particle.style.animationDuration = Math.random() * 10 + 15 + "s";
    container.appendChild(particle);
  }
}

// ========================================
// COUNTDOWN TIMER
// ========================================

function updateCountdown() {
  // Set launch date to 30 days from now
  const launchDate = new Date();
  launchDate.setDate(launchDate.getDate() + 30);

  function tick() {
    const now = new Date().getTime();
    const distance = launchDate - now;

    if (distance < 0) {
      document.getElementById("days").textContent = "00";
      document.getElementById("hours").textContent = "00";
      document.getElementById("minutes").textContent = "00";
      document.getElementById("seconds").textContent = "00";
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
      (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
    );
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById("days").textContent = String(days).padStart(2, "0");
    document.getElementById("hours").textContent = String(hours).padStart(
      2,
      "0",
    );
    document.getElementById("minutes").textContent = String(minutes).padStart(
      2,
      "0",
    );
    document.getElementById("seconds").textContent = String(seconds).padStart(
      2,
      "0",
    );
  }

  tick();
  setInterval(tick, 1000);
}

// ========================================
// SMOOTH SCROLL NAVIGATION
// ========================================

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const href = link.getAttribute("href");
    if (href.startsWith("#")) {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  });
});

// ========================================
// INTERSECTION OBSERVER FOR ANIMATIONS
// ========================================

const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -100px 0px",
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.animation = "slideInUp 0.6s ease-out forwards";
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document
  .querySelectorAll(
    ".feature-card, .step, .rank-card, .community-card, .faq-item, .missions-card",
  )
  .forEach((el) => {
    observer.observe(el);
  });

// ========================================
// FAQ ACCORDION
// ========================================

document.querySelectorAll(".faq-question").forEach((button) => {
  button.addEventListener("click", () => {
    const faqItem = button.parentElement;
    const isActive = faqItem.classList.contains("active");

    // Close all other FAQ items
    document.querySelectorAll(".faq-item").forEach((item) => {
      item.classList.remove("active");
    });

    // Toggle current item
    if (!isActive) {
      faqItem.classList.add("active");
    }
  });
});

// ========================================
// BUTTON INTERACTIONS
// ========================================

document.querySelectorAll(".btn").forEach((button) => {
  button.addEventListener("click", function (e) {
    // Create ripple effect
    const ripple = document.createElement("span");
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    ripple.style.width = ripple.style.height = size + "px";
    ripple.style.left = x + "px";
    ripple.style.top = y + "px";
    ripple.classList.add("ripple");

    this.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  });
});

// ========================================
// HEADER SCROLL EFFECT
// ========================================

let lastScrollTop = 0;
const header = document.querySelector(".header");

window.addEventListener("scroll", () => {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

  if (scrollTop > 100) {
    header.style.boxShadow = "0 0 30px rgba(0, 188, 212, 0.3)";
  } else {
    header.style.boxShadow = "0 0 30px rgba(0, 188, 212, 0.2)";
  }

  lastScrollTop = scrollTop;
});

// ========================================
// RANK CARD HOVER EFFECT
// ========================================

document.querySelectorAll(".rank-card").forEach((card) => {
  card.addEventListener("mouseenter", function () {
    this.style.borderColor = "var(--primary)";
  });

  card.addEventListener("mouseleave", function () {
    this.style.borderColor = "rgba(0, 188, 212, 0.2)";
  });
});

// ========================================
// FEATURE CARD INTERACTION
// ========================================

document.querySelectorAll(".feature-card").forEach((card) => {
  card.addEventListener("mouseenter", function () {
    this.style.borderColor = "var(--primary)";
  });

  card.addEventListener("mouseleave", function () {
    this.style.borderColor = "rgba(0, 188, 212, 0.2)";
  });
});

// ========================================
// MISSION ITEM INTERACTION
// ========================================

document.querySelectorAll(".mission-item").forEach((item) => {
  item.addEventListener("click", function () {
    this.classList.toggle("completed");
  });
});

// ========================================
// MOBILE MENU TOGGLE
// ========================================

const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");

if (navToggle) {
  navToggle.addEventListener("click", () => {
    nav.style.display = nav.style.display === "flex" ? "none" : "flex";
    navToggle.classList.toggle("active");
  });
}

// ========================================
// NOTIFICATION SYSTEM
// ========================================

function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 15px 25px;
        background: rgba(0, 188, 212, 0.9);
        color: white;
        border-radius: 8px;
        z-index: 2000;
        animation: slideInRight 0.3s ease-out;
        box-shadow: 0 0 20px rgba(0, 188, 212, 0.5);
        font-size: 14px;
        max-width: 300px;
    `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = "slideInLeft 0.3s ease-out reverse";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// ========================================
// BUTTON CLICK HANDLERS
// ========================================

document.querySelectorAll(".btn-primary, .btn-secondary").forEach((button) => {
  button.addEventListener("click", function (e) {
    if (this.textContent.includes("Começar")) {
      showNotification("🎮 Redirecionando para o app...", "success");
    } else if (this.textContent.includes("Demo")) {
      showNotification("▶️ Iniciando demonstração...", "info");
    } else if (this.textContent.includes("Notifique")) {
      showNotification("🔔 Você será notificado no lançamento!", "success");
    }
  });
});

document.querySelectorAll(".btn-community").forEach((button) => {
  button.addEventListener("click", function (e) {
    if (this.textContent.includes("Discord")) {
      showNotification("💜 Abrindo servidor Discord...", "info");
    } else if (this.textContent.includes("WhatsApp")) {
      showNotification("💚 Abrindo grupo WhatsApp...", "info");
    }
  });
});

// ========================================
// PARALLAX EFFECT
// ========================================

window.addEventListener("scroll", () => {
  const scrolled = window.pageYOffset;
  const glowOrbs = document.querySelectorAll(".glow-orb");

  glowOrbs.forEach((orb, index) => {
    orb.style.transform = `translateY(${scrolled * (0.1 + index * 0.05)}px)`;
  });
});

// ========================================
// KEYBOARD SHORTCUTS
// ========================================

document.addEventListener("keydown", (e) => {
  // Press '?' to show help
  if (e.key === "?") {
    showNotification(
      "⌨️ Pressione ESC para fechar modais, Use setas para navegar",
      "info",
    );
  }

  // Press 'G' to go to features
  if (e.key === "g" || e.key === "G") {
    document.querySelector("#features").scrollIntoView({ behavior: "smooth" });
  }

  // Press 'R' to go to ranks
  if (e.key === "r" || e.key === "R") {
    document.querySelector("#ranks").scrollIntoView({ behavior: "smooth" });
  }
});

// ========================================
// PERFORMANCE OPTIMIZATION
// ========================================

// Lazy load images
if ("IntersectionObserver" in window) {
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.classList.add("loaded");
        observer.unobserve(img);
      }
    });
  });

  document.querySelectorAll("img[data-src]").forEach((img) => {
    imageObserver.observe(img);
  });
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener("DOMContentLoaded", () => {
  console.log("🎮 SPIKE App Gamified Website Loaded");

  // Generate particles
  generateParticles();

  // Start countdown
  updateCountdown();

  // Add some initial animations
  document
    .querySelectorAll(
      ".hero-badge, .hero-title, .hero-description, .hero-buttons",
    )
    .forEach((el, index) => {
      el.style.opacity = "0";
      el.style.animation = `slideInLeft 0.8s ease-out ${index * 0.1}s forwards`;
    });

  // Log keyboard shortcuts
  console.log(
    "💡 Dicas: Pressione ? para ajuda, G para funcionalidades, R para ranks",
  );
});

// ========================================
// UTILITY FUNCTIONS
// ========================================

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function throttle(func, limit) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// ========================================
// CUSTOM STYLES FOR RIPPLE EFFECT
// ========================================

const style = document.createElement("style");
style.textContent = `
    .btn {
        position: relative;
        overflow: hidden;
    }

    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.5);
        transform: scale(0);
        animation: rippleEffect 0.6s ease-out;
        pointer-events: none;
    }

    @keyframes rippleEffect {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }

    @keyframes slideInLeft {
        from {
            opacity: 0;
            transform: translateX(-50px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(50px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    .notification {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .notification-success {
        background: linear-gradient(135deg, #4CAF50, #45a049) !important;
    }

    .notification-error {
        background: linear-gradient(135deg, #F44336, #da190b) !important;
    }

    .notification-info {
        background: linear-gradient(135deg, #00BCD4, #0097A7) !important;
    }
`;

document.head.appendChild(style);

// ========================================
// EASTER EGG
// ========================================

let easterEggSequence = [];
const easterEggCode = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

document.addEventListener("keydown", (e) => {
  easterEggSequence.push(e.key);
  easterEggSequence = easterEggSequence.slice(-easterEggCode.length);

  if (easterEggSequence.join(",") === easterEggCode.join(",")) {
    activateEasterEgg();
  }
});

function activateEasterEgg() {
  console.log("🎮 EASTER EGG ATIVADO!");
  showNotification(
    "🎮 MODO LENDÁRIO ATIVADO! Você é um verdadeiro caçador!",
    "success",
  );

  // Add special effects
  document.body.style.filter = "hue-rotate(360deg)";
  setTimeout(() => {
    document.body.style.filter = "hue-rotate(0deg)";
  }, 1000);

  // Trigger confetti-like effect
  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement("div");
    confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: linear-gradient(135deg, #00BCD4, #FFD700);
            left: ${Math.random() * 100}%;
            top: -10px;
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            animation: fall ${2 + Math.random() * 2}s linear forwards;
        `;
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 4000);
  }
}

// Add fall animation for confetti
const confettiStyle = document.createElement("style");
confettiStyle.textContent = `
    @keyframes fall {
        to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(confettiStyle);

console.log("✅ SPIKE App Gamified Website - All systems ready!");
