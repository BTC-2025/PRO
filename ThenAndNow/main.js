import gsap from "gsap";
import { createEngine, AudioManager } from "./src/engine.js";
import { createScene1 } from "./src/scenes/scene1.js";
import { createScene2 } from "./src/scenes/scene2.js";
import { createScene3 } from "./src/scenes/scene3.js";
import { createScene4Cinematic } from "./src/scenes/scene4_cinematic.js";
import { createScene5Confession } from "./src/scenes/scene5_confession.js";
import { device } from "./src/config.js";

const $ = (s) => document.querySelector(s);
const stageEl = $("#world");
const overlayEl = $("#overlay");
const labelEl = $("#label");
const titleEl = $("#title");
const bodyEl = $("#body");
const hintEl = $("#hint");
const actionsEl = $("#actions");
const backEl = $("#back");
const numEl = $("#num");
const totalEl = $("#total");
const progressEl = $("#progress");

const SCENES = [
  createScene1,
  createScene2,
  createScene3,
  createScene4Cinematic,
  createScene5Confession
];

let currentIdx = 0;
let activeScene = null;
let transitioning = false;
let renderPaused = false;

let engine;
try {
  engine = createEngine(stageEl);
} catch {
  stageEl.innerHTML =
    '<div style="display:grid;place-items:center;height:100%;padding:24px;color:#ffd8cc;font:20px C,serif">Please enable WebGL to view this experience.</div>';
}

const audio = new AudioManager($("audio"), $("#sound"));
if (!document.fullscreenEnabled) $("#full").hidden = true;
$("#full").addEventListener("click", () => {
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
});

totalEl.textContent = String(SCENES.length).padStart(2, "0");

const ui = {
  setHUD({ label = "", title = "", body = "", hint = "", cta = "", actions = null }) {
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

        actionsEl.replaceChildren();
        if (Array.isArray(actions) && actions.length) {
          for (const item of actions) {
            const b = document.createElement("button");
            b.className = item.primary === false ? "cta secondary" : "cta";
            b.textContent = item.text;
            b.addEventListener("click", (e) => {
              e.stopPropagation();
              item.onClick?.();
            });
            actionsEl.appendChild(b);
          }
        } else if (cta) {
          const b = document.createElement("button");
          b.className = "cta";
          b.textContent = cta;
          b.addEventListener("click", (e) => {
            e.stopPropagation();
            activeScene?.onTap?.();
          });
          actionsEl.appendChild(b);
        }

        gsap.to(overlayEl, {
          opacity: 1,
          y: 0,
          duration: device.reducedMotion ? 0 : 0.45,
          ease: "power2.out"
        });
      }
    });
  }
};

function updateFooter() {
  backEl.hidden = currentIdx === 0 || currentIdx === SCENES.length - 1;
  numEl.textContent = String(currentIdx + 1).padStart(2, "0");
  progressEl.innerHTML = SCENES.map(
    (_, i) => `<span class="${i === currentIdx ? "active" : ""}"></span>`
  ).join("");
}

async function loadScene(idx) {
  if (!engine || transitioning) return;
  transitioning = true;
  renderPaused = false;
  const nextIdx = (idx + SCENES.length) % SCENES.length;

  if (activeScene) {
    await new Promise((res) =>
      gsap.to(overlayEl, {
        opacity: 0,
        duration: device.reducedMotion ? 0 : 0.35,
        onComplete: res
      })
    );
    engine.scene.remove(activeScene.root);
    activeScene.dispose();
    activeScene = null;
  }

  currentIdx = nextIdx;
  updateFooter();
  try {
    activeScene = await SCENES[currentIdx](
      engine,
      ui,
      audio,
      () => loadScene(currentIdx + 1),
      { setRenderPaused: (v) => (renderPaused = v) }
    );
    engine.scene.add(activeScene.root);
  } catch (err) {
    console.error("Scene load error:", err);
    ui.setHUD({
      label: "Somewhere Between Then & Now",
      title: "A quiet <i>story</i>",
      body: "There is something I’ve been wanting to tell you.",
      cta: "Continue"
    });
  }
  transitioning = false;
}

// Unified pointer, tap, and swipe handling
let downX = 0;
let downY = 0;
let downTime = 0;

stageEl.addEventListener("pointerdown", (e) => {
  if (renderPaused) return;
  downX = e.clientX;
  downY = e.clientY;
  downTime = performance.now();
});

stageEl.addEventListener("pointermove", (e) => {
  if (renderPaused || !activeScene?.onPointerMove) return;
  const nx = (e.clientX / Math.max(1, innerWidth) - 0.5) * 2;
  const ny = (e.clientY / Math.max(1, innerHeight) - 0.5) * 2;
  activeScene.onPointerMove(nx, ny);
});

stageEl.addEventListener("pointerup", (e) => {
  if (renderPaused || !activeScene) return;
  const dx = e.clientX - downX;
  const dy = e.clientY - downY;
  const dist = Math.hypot(dx, dy);
  const elapsed = performance.now() - downTime;

  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) && activeScene.onSwipe) {
    activeScene.onSwipe(dx);
  } else if (dist < 18 && elapsed < 500 && activeScene.onTap) {
    activeScene.onTap();
  }
});

backEl.addEventListener("click", () => {
  if (currentIdx > 0) loadScene(currentIdx - 1);
});

$("#brand").addEventListener("click", () => loadScene(0));

window.addEventListener("keydown", (e) => {
  if (renderPaused) return;
  if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") {
    activeScene?.onTap?.();
  } else if (e.key === "ArrowLeft" && currentIdx > 0) {
    loadScene(currentIdx - 1);
  }
});

let prev = performance.now();
function tick(now) {
  requestAnimationFrame(tick);
  if (document.hidden || !engine || renderPaused) return;
  const dt = Math.min((now - prev) * 0.001, 0.05);
  prev = now;
  activeScene?.update?.(dt);
  engine.renderFrame();
}

loadScene(0);
requestAnimationFrame(tick);
