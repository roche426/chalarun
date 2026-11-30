"use strict";

// Menu mobile
const burger = document.querySelector(".burger");
const menu = document.getElementById("menu");
burger.addEventListener("click", () => {
  const open = menu.classList.toggle("is-open");
  burger.setAttribute("aria-expanded", open);
});
menu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    menu.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  }),
);
document.getElementById("year").textContent = new Date().getFullYear();

// Carrousel galerie
(() => {
  const root = document.querySelector(".carousel");
  if (!root) return;
  const track = root.querySelector(".carousel__track");
  const slides = [...track.children];
  const dotsBox = root.querySelector(".carousel__dots");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0,
    timer = null;

  const dots = slides.map((_, i) => {
    const d = document.createElement("button");
    d.setAttribute("role", "tab");
    d.setAttribute("aria-label", `Photo ${i + 1} sur ${slides.length}`);
    d.addEventListener("click", () => {
      goTo(i);
      restart();
    });
    dotsBox.appendChild(d);
    return d;
  });

  function goTo(i) {
    current = (i + slides.length) % slides.length;
    track.scrollTo({
      left: slides[current].offsetLeft - track.offsetLeft,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }
  function setActive(i) {
    current = i;
    dots.forEach((d, j) => d.setAttribute("aria-selected", j === i));
  }

  // Met à jour le point actif quand on swipe / scrolle
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) setActive(slides.indexOf(e.target));
      });
    },
    { root: track, threshold: 0.6 },
  );
  slides.forEach((s) => io.observe(s));

  root.querySelector(".carousel__btn--prev").addEventListener("click", () => {
    goTo(current - 1);
    restart();
  });
  root.querySelector(".carousel__btn--next").addEventListener("click", () => {
    goTo(current + 1);
    restart();
  });
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(current - 1);
      restart();
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(current + 1);
      restart();
    }
  });

  // Défilement automatique, en pause au survol / focus
  function start() {
    if (!reduceMotion) timer = setInterval(() => goTo(current + 1), 5000);
  }
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  function restart() {
    stop();
    start();
  }
  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);
  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", start);

  setActive(0);
  start();
})();
