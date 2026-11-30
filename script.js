"use strict";

// Transparent header while at the top of the page
const topbar = document.querySelector(".topbar");
const updateTopbar = () => topbar.classList.toggle("is-top", scrollY < 40);
addEventListener("scroll", updateTopbar, { passive: true });
updateTopbar();

// Mobile menu
const burger = document.querySelector(".burger");
const menu = document.getElementById("menu");
burger.addEventListener("click", () => {
  setMenu(!menu.classList.contains("is-open"));
});
function setMenu(open) {
  menu.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
}
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.getElementById("year").textContent = new Date().getFullYear();

// Meeting point map (Leaflet + IGN map tiles)
(() => {
  const box = document.getElementById("map");
  if (!box || !window.L) return;
  const meeting = [Number(box.dataset.lat), Number(box.dataset.lng)];
  const touch = matchMedia("(pointer: coarse)").matches;
  // No wheel zoom or touch dragging: the map must not block page scrolling
  const map = L.map(box, { scrollWheelZoom: false, dragging: !touch }).setView(meeting, 16);
  map.attributionControl.setPrefix(false);
  L.tileLayer(
    "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&STYLE=normal" +
      "&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&TILEMATRIXSET=PM&FORMAT=image/png" +
      "&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}",
    { maxZoom: 19, attribution: "© IGN – Géoplateforme" },
  ).addTo(map);
  L.marker(meeting, {
    title: "Place de l'Église",
    alt: "Place de l'Église",
    icon: L.divIcon({
      className: "meeting__pin",
      iconSize: [40, 52],
      iconAnchor: [20, 51],
      html: '<svg viewBox="0 0 40 52"><path d="M20 50S37 31 37 19a17 17 0 1 0-34 0c0 12 17 31 17 31z"/><circle cx="20" cy="19" r="6" fill="#fff"/></svg>',
    }),
  }).addTo(map);
  // Recenter the map whenever its container is resized
  new ResizeObserver(() => {
    map.invalidateSize({ animate: false });
    map.setView(meeting, map.getZoom(), { animate: false });
  }).observe(box);
})();

// Gallery carousel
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
    const slide = slides[current];
    track.scrollTo({
      left: slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }
  function setActive(i) {
    current = i;
    dots.forEach((d, j) => d.setAttribute("aria-selected", j === i));
  }

  // Update the active dot on swipe / scroll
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

  // Autoplay, paused on hover / focus
  function start() {
    stop();
    if (!reduceMotion) timer = setInterval(() => goTo(current + 1), 5000);
  }
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  function restart() {
    start();
  }
  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);
  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", start);

  setActive(0);
  start();
})();
