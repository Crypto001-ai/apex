import "@fontsource-variable/space-grotesk/wght.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "lenis/dist/lenis.css";
import "./styles.css";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p, a, b) => clamp((p - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

/* ------------------------------------------------------------------ */
/* Smooth scrolling                                                    */
/* ------------------------------------------------------------------ */

let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function scrollToTarget(el) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.4 });
  else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
}

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (!id || id === "#") return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    scrollToTarget(el);
    history.replaceState(null, "", id);
  });
});

/* ------------------------------------------------------------------ */
/* Header and progress bar                                             */
/* ------------------------------------------------------------------ */

const header = document.querySelector("[data-header]");
const progress = document.querySelector(".progress span");
let lastY = window.scrollY;

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("is-scrolled", y > 24);
  const goingDown = y > lastY + 2;
  const goingUp = y < lastY - 2;
  if (goingDown && y > window.innerHeight * 0.8) header.classList.add("is-hidden");
  if (goingUp || y <= window.innerHeight * 0.8) header.classList.remove("is-hidden");
  if (goingDown || goingUp) lastY = y;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = "scaleX(" + (max > 0 ? clamp(y / max) : 0) + ")";
}
window.addEventListener("scroll", onScroll, { passive: true });
header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
onScroll();

/* ------------------------------------------------------------------ */
/* Hero intro                                                          */
/* ------------------------------------------------------------------ */

const heroCar = document.querySelector("[data-hero-car]");

if (!reduce) {
  const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
  intro
    .from("[data-hero-line]", { yPercent: 110, duration: 1.4, stagger: 0.12 }, 0.1)
    .from("[data-hero-in]", { y: 24, opacity: 0, duration: 1.2, stagger: 0.08 }, 0.35)
    .from(heroCar, { x: 120, opacity: 0, duration: 1.8 }, 0.2)
    .from(".site-header", { opacity: 0, duration: 1 }, 0.5);

  gsap.to(heroCar, {
    xPercent: -6,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".hero-copy", {
    yPercent: -14,
    opacity: 0.2,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
}

/* ------------------------------------------------------------------ */
/* Build: panel assembly, headlights, speed lines                      */
/* ------------------------------------------------------------------ */

const build = document.querySelector(".build");
const buildStage = document.querySelector(".build-stage");
const carStage = document.querySelector("[data-car-stage]");
const car = document.querySelector("[data-car]");
const layers = {};
document.querySelectorAll("[data-layer]").forEach((el) => (layers[el.dataset.layer] = el));
const panelLabels = {};
document.querySelectorAll("[data-panel-label]").forEach((el) => (panelLabels[el.dataset.panelLabel] = el));
const steps = [...document.querySelectorAll("[data-step]")];
const caption = document.querySelector("[data-caption]");
const bloom = document.querySelector("[data-bloom]");
const canvasBack = document.querySelector('[data-speed="back"]');
const canvasFront = document.querySelector('[data-speed="front"]');

// Each panel starts widely separated around the chassis and travels inward
// one at a time to seat onto the body before the finished render blends in.
const PANELS = [
  { key: "hood", startX: -145, startY: -130, startRot: 9, endX: 44, endY: 56, endRot: -5, start: 0.04, end: 0.17 },
  { key: "nose", startX: -180, startY: 52, startRot: -5, endX: 42, endY: -16, endRot: 1, start: 0.18, end: 0.31 },
  { key: "door", startX: 200, startY: 64, startRot: -6, endX: -66, endY: -24, endRot: 2, start: 0.32, end: 0.45 },
  { key: "wing", startX: 120, startY: -115, startRot: 7, endX: -14, endY: 26, endRot: -1.5, start: 0.46, end: 0.57 },
];

// Label anchors in source pixels (1280 x 610), placed near each panel.
const LABEL_POS = {
  hood: { x: 40, y: 150, align: "left" },
  nose: { x: 60, y: 500, align: "left" },
  door: { x: 1130, y: 470, align: "right" },
  wing: { x: 1250, y: -4, align: "right" },
};

let mobileLayout = false;

function layoutLabels() {
  mobileLayout = window.innerWidth <= 700;
  const s = carStage.getBoundingClientRect();
  const scale = s.width / 1280;
  for (const key of Object.keys(LABEL_POS)) {
    const a = LABEL_POS[key];
    const el = panelLabels[key];
    if (mobileLayout) {
      // On phones the labels sit in a row just under the car.
      const idx = Object.keys(LABEL_POS).indexOf(key);
      el.style.left = [0.02, 0.27, 0.55, 0.8][idx] * s.width + "px";
      el.style.top = s.height * 0.98 + "px";
      el.style.transform = "none";
      continue;
    }
    el.style.left = a.x * scale + "px";
    el.style.top = a.y * scale + "px";
    el.style.transform = a.align === "right" ? "translateX(-100%)" : "none";
  }
}

/* Speed lines: deterministic streaks driven by scroll progress. */
const streaks = (() => {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: 70 }, (_, i) => ({
    y: rnd(),
    lane: i % 3,
    len: 0.12 + rnd() * 0.35,
    speed: 0.7 + rnd() * 1.1,
    offset: rnd(),
    width: 0.6 + rnd() * 1.8,
    cyan: rnd() < 0.28,
    front: rnd() < 0.45,
  }));
})();

function sizeCanvas(cv) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = cv.clientWidth;
  const h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
  }
  const ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function drawSpeed(amount, travel) {
  for (const cv of [canvasBack, canvasFront]) {
    const { ctx, w, h } = sizeCanvas(cv);
    ctx.clearRect(0, 0, w, h);
    if (amount <= 0.001) continue;
    const front = cv === canvasFront;
    for (const s of streaks) {
      if (s.front !== front) continue;
      // Streaks travel from right to left, as if the car moves forward to the left.
      const span = w * (1 + s.len) + 200;
      const x = w + 100 - ((travel * s.speed + s.offset) % 1) * span;
      const len = w * s.len * (0.5 + amount);
      const y = s.y * h;
      const alpha = amount * (front ? 0.55 : 0.38) * (0.5 + s.lane * 0.25);
      const grad = ctx.createLinearGradient(x, 0, x + len, 0);
      const col = s.cyan ? "63, 216, 255" : "220, 232, 245";
      grad.addColorStop(0, "rgba(" + col + ", 0)");
      grad.addColorStop(0.5, "rgba(" + col + ", " + alpha + ")");
      grad.addColorStop(1, "rgba(" + col + ", 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = s.width * (front ? 1.3 : 1);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y);
      ctx.stroke();
    }
  }
}

let lastStep = -1;
let lastCaption = "";

function renderBuild(p) {
  const w = carStage.clientWidth;
  const px = w / 1280;

  // The chassis and the separated panels are already visible when the section pins.
  const chassisIn = 1;

  // Smooth wide left-to-right crossfade from the seated panels to the finished car (lights off).
  const toCar = smooth(range(p, 0.59, 0.7));
  // Headlights and nose strip switch on.
  const lights = smooth(range(p, 0.71, 0.8));
  // Speed lines.
  const speed = smooth(range(p, 0.81, 0.92));

  const soft = 26;
  const edge = -soft / 2 + toCar * (100 + soft * 1.5);
  const maskExploded =
    toCar <= 0
      ? ""
      : toCar >= 1
        ? "linear-gradient(90deg, transparent 0%, transparent 100%)"
        : "linear-gradient(90deg, transparent " + (edge - soft) + "%, #000 " + edge + "%)";
  const maskCar =
    toCar <= 0
      ? "linear-gradient(90deg, transparent 0%, transparent 100%)"
      : toCar >= 1
        ? ""
        : "linear-gradient(90deg, #000 " + (edge - soft) + "%, transparent " + edge + "%)";

  layers.chassis.style.opacity = toCar >= 1 ? "0" : "1";
  layers.chassis.style.maskImage = maskExploded;
  layers.chassis.style.webkitMaskImage = maskExploded;

  PANELS.forEach((panel) => {
    const t = easeOut(range(p, panel.start, panel.end));
    const el = layers[panel.key];
    const dx = (panel.startX + (panel.endX - panel.startX) * t) * px;
    const dy = (panel.startY + (panel.endY - panel.startY) * t) * px;
    const rot = panel.startRot + (panel.endRot - panel.startRot) * t;
    el.style.opacity = toCar >= 1 ? "0" : "1";
    el.style.transform = "translate(" + dx + "px, " + dy + "px) rotate(" + rot + "deg)";
    el.style.maskImage = maskExploded;
    el.style.webkitMaskImage = maskExploded;

    // Label shows while the panel flies in and briefly as it locks into place.
    const label = panelLabels[panel.key];
    const a =
      smooth(range(p, panel.start + 0.01, panel.start + 0.04)) *
      (1 - smooth(range(p, panel.end + 0.03, panel.end + 0.07)));
    label.style.opacity = String(a * (1 - smooth(range(p, 0.57, 0.61))));
  });

  layers.off.style.maskImage = maskCar;
  layers.off.style.webkitMaskImage = maskCar;
  layers.on.style.maskImage = maskCar;
  layers.on.style.webkitMaskImage = maskCar;

  layers.off.style.opacity = toCar <= 0 ? "0" : "1";
  layers.on.style.opacity = String(toCar * lights);

  // A short cyan bloom pulses as the lights come on.
  const pulse = Math.sin(Math.PI * range(p, 0.69, 0.82));
  bloom.style.opacity = String(Math.max(0, pulse) * 0.9);

  // Car motion: slight push forward and vibration once speed builds.
  const shake = speed * Math.sin(p * 420) * 1.2;
  const push = -speed * 0.03 * w;
  car.style.transform = "translate(" + (push + shake) + "px, " + shake * 0.4 + "px)";

  drawSpeed(speed, range(p, 0.78, 1) * 3.2);

  const step = p < 0.06 ? 0 : p < 0.6 ? 1 : p < 0.8 ? 2 : 3;
  if (step !== lastStep) {
    steps.forEach((s, i) => s.classList.toggle("is-active", i === step));
    lastStep = step;
  }
  const text =
    p < 0.06
      ? "The chassis"
      : p < 0.58
        ? "Panels move into place"
        : p < 0.7
          ? "Assembled"
          : p < 0.8
            ? "Lights on"
            : "Full speed";
  if (text !== lastCaption) {
    caption.textContent = text;
    lastCaption = text;
  }
}

if (reduce) {
  build.classList.add("is-static");
} else {
  layoutLabels();
  renderBuild(0);

  const mobile = window.matchMedia("(max-width: 700px)").matches;
  ScrollTrigger.create({
    trigger: buildStage,
    start: "top top",
    end: () => "+=" + Math.round(window.innerHeight * (mobile ? 4.2 : 5.2)),
    pin: true,
    scrub: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => renderBuild(self.progress),
    onRefresh: (self) => {
      layoutLabels();
      renderBuild(self.progress);
    },
  });
}

/* ------------------------------------------------------------------ */
/* Reveals                                                             */
/* ------------------------------------------------------------------ */

if (!reduce) {
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 40,
      opacity: 0,
      duration: 1.2,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  const statement = document.querySelector("[data-words]");
  const words = statement.textContent.trim().split(/\s+/);
  statement.innerHTML = words.map((w) => '<span class="word">' + w + "</span>").join(" ");
  gsap.from(statement.querySelectorAll(".word"), {
    yPercent: 60,
    opacity: 0.08,
    stagger: 0.08,
    ease: "none",
    scrollTrigger: { trigger: statement, start: "top 85%", end: "bottom 55%", scrub: true },
  });

  gsap.from(".design-media img", {
    yPercent: 6,
    scale: 1.05,
    ease: "none",
    scrollTrigger: { trigger: ".design", start: "top bottom", end: "bottom top", scrub: true },
  });

  gsap.from(".footer-logo", {
    y: 40,
    opacity: 0,
    duration: 1.4,
    ease: "expo.out",
    scrollTrigger: { trigger: ".footer", start: "top 80%" },
  });
}

/* ------------------------------------------------------------------ */
/* Interest form (demo only: nothing is sent or stored)                */
/* ------------------------------------------------------------------ */

const form = document.querySelector("[data-notify]");
const status = document.querySelector("#notify-status");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = form.elements.email;
  const value = input.value.trim();
  if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    status.textContent = "Please enter a valid email address.";
    input.focus();
    return;
  }
  status.textContent = "Thank you. This is a concept page, so nothing was sent or stored.";
  input.value = "";
});

window.addEventListener("load", () => ScrollTrigger.refresh());
