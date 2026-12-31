import gsap from "gsap";
import { story, device } from "./src/config.js";
import { AudioManager } from "./src/engine.js";
import { VideoEngine } from "./src/videoEngine.js";
import { createParticleOverlay } from "./src/particleOverlay.js";
import { mountConureIntro } from "./src/conureIntro.js";

const $ = (s) => document.querySelector(s);
const stageEl = $("#world");
const introEl = $("#studio-intro");
const overlayEl = $("#overlay");
const labelEl = $("#label");
const titleEl = $("#title");
const bodyEl = $("#body");
const hintEl = $("#hint");
const actionsEl = $("#actions");
const hotspotEl = $("#hotspot");
const photoEl = $("#photo");
const backEl = $("#back");
const numEl = $("#num");
const totalEl = $("#total");
const progressEl = $("#progress");

const rawScenes = Array.isArray(window.story?.scenes) ? window.story.scenes : [];
const videoEngine = new VideoEngine(stageEl);
const particles = createParticleOverlay(stageEl);
const audio = new AudioManager($("audio"), $("#sound"));

if (!document.fullscreenEnabled) $("#full").hidden = true;
$("#full").addEventListener("click", () => {
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
});

let currentIdx = 0;
let transitioning = false;
let outcome = "accepted";
let introCtrl = null;

totalEl.textContent = String(rawScenes.length).padStart(2, "0");

function updateFooter() {
  backEl.hidden = currentIdx === 0 || currentIdx >= 7;
  numEl.textContent = String(currentIdx + 1).padStart(2, "0");
  progressEl.innerHTML = rawScenes
    .map((_, i) => `<span class="${i === currentIdx ? "active" : ""}"></span>`)
    .join("");
}

function renderActions(sceneCfg) {
  actionsEl.replaceChildren();
  const addBtn = (text, onClick, primary = true) => {
    const b = document.createElement("button");
    b.className = primary ? "cta" : "cta secondary";
    b.textContent = text;
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      onClick();
    });
    actionsEl.appendChild(b);
  };

  if (sceneCfg.id === "confession-proposal") {
    addBtn("Yes, I’d love to", () => {
      outcome = "accepted";
      advanceTo(7);
    });
    addBtn("I need some time", () => {
      outcome = "time";
      advanceTo(7);
    }, false);
    addBtn("I don’t feel the same", () => {
      outcome = "declined";
      advanceTo(7);
    }, false);
  } else if (sceneCfg.id === "acceptance-celebration") {
    if (outcome === "accepted") {
      addBtn(sceneCfg.cta || "Save a keepsake", downloadKeepsake);
      addBtn("Replay story", startOpeningIntro, false);
    } else {
      addBtn("Return to letter", () => goToScene(5), false);
    }
  } else if (sceneCfg.cta) {
    addBtn(sceneCfg.cta, () => advanceTo(currentIdx + 1));
  }
}

function downloadKeepsake() {
  const cv = document.createElement("canvas");
  cv.width = 1080;
  cv.height = 1400;
  const c = cv.getContext("2d");
  const im = new Image();
  im.onload = () => {
    c.drawImage(im, 0, 0, 1080, 1400);
    c.fillStyle = "rgba(6, 9, 24, 0.45)";
    c.fillRect(0, 0, 1080, 1400);
    c.textAlign = "center";
    c.fillStyle = "#fff2dc";
    c.font = "italic 84px C, serif";
    c.fillText(`${story.hisName} & ${story.herName}`, 540, 620, 940);
    c.font = "40px C, serif";
    c.fillStyle = "#ffdbbf";
    c.fillText(window.story?.realizationDate || "December 20, 2026", 540, 710);
    const link = document.createElement("a");
    link.href = cv.toDataURL("image/png");
    link.download = "somewhere-between-then-and-now.png";
    link.click();
  };
  im.src = "phone.webp";
}

function updateOverlay(sceneCfg) {
  let label = sceneCfg.label || "";
  let title = sceneCfg.title || "";
  let body = sceneCfg.body || "";
  let hint = sceneCfg.hint || "";

  if (sceneCfg.id === "handwritten-letter") {
    body = story.loveLetter;
  }

  if (sceneCfg.id === "acceptance-celebration" && outcome !== "accepted") {
    label = outcome === "time" ? "Whenever you’re ready" : "Thank you";
    title = outcome === "time" ? "Take your <i>time.</i>" : "With <i>respect.</i>";
    body =
      outcome === "time"
        ? window.story?.timeMessage || "Take all the time you need."
        : window.story?.declineMessage || "Thank you for being honest with me.";
    hint = "";
  }

  const samplePhoto = story.herPhotos[0] || story.collegePhotos[0] || null;
  if (sceneCfg.id === "memory-reveal" && samplePhoto) {
    photoEl.src = samplePhoto.src;
    photoEl.hidden = false;
    if (samplePhoto.caption) body = samplePhoto.caption;
  } else {
    photoEl.hidden = true;
  }

  if (sceneCfg.hotspot && !(sceneCfg.id === "acceptance-celebration" && outcome !== "accepted")) {
    hotspotEl.style.left = `${sceneCfg.hotspot.x}%`;
    hotspotEl.style.top = `${sceneCfg.hotspot.y}%`;
    hotspotEl.setAttribute("aria-label", sceneCfg.hotspot.label || "Interact");
    hotspotEl.hidden = false;
  } else {
    hotspotEl.hidden = true;
  }

  gsap.to(overlayEl, {
    opacity: 0,
    y: 8,
    duration: device.reducedMotion ? 0 : 0.22,
    onComplete: () => {
      labelEl.textContent = label;
      labelEl.hidden = !label;
      titleEl.innerHTML = title;
      titleEl.hidden = !title;
      bodyEl.textContent = body;
      bodyEl.hidden = !body;
      hintEl.textContent = hint;
      hintEl.hidden = !hint;
      renderActions(sceneCfg);
      gsap.to(overlayEl, {
        opacity: 1,
        y: 0,
        duration: device.reducedMotion ? 0 : 0.5,
        ease: "power2.out"
      });
    }
  });
}

async function goToScene(idx) {
  if (transitioning || !rawScenes.length) return;
  document.body.classList.remove("studio-mode");
  transitioning = true;
  currentIdx = Math.max(0, Math.min(rawScenes.length - 1, idx));
  const sceneCfg = rawScenes[currentIdx];

  updateFooter();
  particles.setMode(
    sceneCfg.id === "acceptance-celebration" && outcome !== "accepted"
      ? "stardust"
      : sceneCfg.particles
  );
  updateOverlay(sceneCfg);

  if (sceneCfg.id === "confession-proposal") {
    audio.duck(0.18, 1.4);
  } else if (sceneCfg.id === "acceptance-celebration" && outcome === "accepted") {
    audio.duck(0.45, 1.2);
  }

  await videoEngine.playIdle(sceneCfg);

  if (currentIdx + 1 < rawScenes.length) {
    videoEngine.preloadScene(rawScenes[currentIdx + 1]);
  }
  transitioning = false;
}

async function advanceTo(nextIdx) {
  if (transitioning || nextIdx >= rawScenes.length) return;
  transitioning = true;
  audio.ensurePlay();

  const currentCfg = rawScenes[currentIdx];
  hotspotEl.hidden = true;

  gsap.to(overlayEl, {
    opacity: 0,
    duration: device.reducedMotion ? 0 : 0.35
  });

  await videoEngine.playTransition(currentCfg);
  transitioning = false;
  await goToScene(nextIdx);
}

function startOpeningIntro() {
  if (introCtrl) introCtrl.destroy();
  document.body.classList.add("studio-mode");
  introEl.style.opacity = "1";
  if (rawScenes[1]) videoEngine.preloadScene(rawScenes[1]);

  introCtrl = mountConureIntro(introEl, window.story || {}, {
    onFirstInteract: () => audio.ensurePlay(),
    onComplete: () => {
      introCtrl = null;
      goToScene(1);
    }
  });
}

hotspotEl.addEventListener("click", (e) => {
  e.stopPropagation();
  advanceTo(currentIdx + 1);
});

backEl.addEventListener("click", () => {
  if (currentIdx === 1) startOpeningIntro();
  else if (currentIdx > 1) goToScene(currentIdx - 1);
});

$("#brand").addEventListener("click", startOpeningIntro);

stageEl.addEventListener("pointermove", (e) => {
  const nx = (e.clientX / Math.max(1, innerWidth) - 0.5) * 2;
  const ny = (e.clientY / Math.max(1, innerHeight) - 0.5) * 2;
  particles.onPointerMove(nx, ny);
});

let touchStartY = 0;
stageEl.addEventListener("pointerdown", (e) => {
  touchStartY = e.clientY;
});
stageEl.addEventListener("pointerup", (e) => {
  if (document.body.classList.contains("studio-mode")) return;
  const dy = e.clientY - touchStartY;
  if (dy < -55 && currentIdx < 6) advanceTo(currentIdx + 1);
  else if (dy > 55 && currentIdx > 1 && currentIdx < 7) goToScene(currentIdx - 1);
});

window.addEventListener("keydown", (e) => {
  if (document.body.classList.contains("studio-mode")) return;
  if (e.key === "ArrowRight" && currentIdx < 6) advanceTo(currentIdx + 1);
  else if (e.key === "ArrowLeft" && currentIdx > 1 && currentIdx < 7) goToScene(currentIdx - 1);
});

let prev = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden || document.body.classList.contains("studio-mode")) return;
  const dt = Math.min((now - prev) * 0.001, 0.05);
  prev = now;
  particles.update(dt);
}

startOpeningIntro();
requestAnimationFrame(loop);
