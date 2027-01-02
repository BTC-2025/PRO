import * as THREE from "three";
import gsap from "gsap";
import { STORY_SCENES } from "./storyData.js";
import { DialogueSystem } from "./dialogueSystem.js";
import { AmbientAudio } from "./audio.js";
import { buildStoryWorld } from "./sceneBuilder.js";

const stageEl = document.getElementById("stage");
const fadeEl = document.getElementById("fade");
const cloudVeilEl = document.getElementById("cloud-veil");
const titleWrapEl = document.getElementById("title-wrap");
const beginBtnEl = document.getElementById("begin-btn");
const saecSignageEl = document.getElementById("saec-signage");
const subtitleBarEl = document.getElementById("subtitle-bar");
const sceneChipEl = document.getElementById("scene-chip");
const soundBtnEl = document.getElementById("sound-btn");
const previewEndEl = document.getElementById("preview-end");
const replayBtnEl = document.getElementById("replay-btn");

const isMobile = innerWidth <= 768 || matchMedia("(pointer: coarse)").matches;
const isPortrait = () => innerWidth / Math.max(1, innerHeight) < 0.85;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xc7d7e8, 0.011);

const camera = new THREE.PerspectiveCamera(
  isPortrait() ? 52 : 40,
  Math.max(1, stageEl.clientWidth) / Math.max(1, stageEl.clientHeight),
  0.1,
  450
);

const renderer = new THREE.WebGLRenderer({
  antialias: !isMobile,
  powerPreference: "high-performance"
});
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.75 : 2));
renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
stageEl.appendChild(renderer.domElement);

function resize() {
  const w = Math.max(1, stageEl.clientWidth);
  const h = Math.max(1, stageEl.clientHeight);
  camera.fov = isPortrait() ? 52 : 40;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
new ResizeObserver(resize).observe(stageEl);

const audio = new AmbientAudio();
const dialogue = new DialogueSystem(subtitleBarEl);

let world = null;
let phase = "loading"; // loading | title | animating | dialogue | complete
let px = 0;
let py = 0;
let tx = 0;
let ty = 0;

const camState = {
  x: 0,
  y: 19.5,
  z: isPortrait() ? 6.5 : 5.5,
  lookX: 0,
  lookY: 18.8,
  lookZ: -14
};

stageEl.addEventListener("pointermove", (e) => {
  tx = (e.clientX / Math.max(1, innerWidth) - 0.5) * 2;
  ty = (e.clientY / Math.max(1, innerHeight) - 0.5) * 2;
});

soundBtnEl.addEventListener("click", (e) => {
  e.stopPropagation();
  const muted = audio.toggleMute();
  soundBtnEl.textContent = muted ? "Sound Off" : "Sound On";
});

function setSceneChip(num, label) {
  sceneChipEl.hidden = false;
  sceneChipEl.textContent = `SCENE ${String(num).padStart(2, "0")} · ${label}`;
}

function goScene02() {
  if (phase !== "title") return;
  phase = "animating";
  audio.start();
  audio.setMood("campus");

  const tl = gsap.timeline({
    onComplete: () => {
      phase = "dialogue";
      dialogue.start(STORY_SCENES[1].dialogues, {
        onComplete: goScene03
      });
    }
  });

  tl.to(titleWrapEl, {
    opacity: 0,
    y: -16,
    duration: 0.65,
    ease: "power2.in",
    onComplete: () => (titleWrapEl.hidden = true)
  }, 0)
    .to(camState, {
      y: 7.5,
      z: -6,
      lookY: 4.5,
      lookZ: -20,
      duration: 1.5,
      ease: "power2.in"
    }, 0.15)
    .to(cloudVeilEl, { opacity: 0.94, duration: 0.7, ease: "power2.inOut" }, 0.85)
    .to(scene.fog.color, { r: 0.92, g: 0.78, b: 0.62, duration: 0.8 }, 1.2)
    .to(scene.fog, { density: 0.015, duration: 0.8 }, 1.2)
    .set(camState, { x: 0, y: 2.35, z: -12.5, lookX: 0, lookY: 2.6, lookZ: -28 }, 1.6)
    .to(cloudVeilEl, { opacity: 0, duration: 1.0, ease: "power2.out" }, 1.65)
    .to(camState, {
      y: 1.72,
      z: isPortrait() ? -16.8 : -17.8,
      lookY: 2.2,
      lookZ: -28,
      duration: 2.4,
      ease: "power2.out"
    }, 1.7)
    .add(() => {
      setSceneChip(2, "S.A. Engineering College");
      saecSignageEl.hidden = false;
      gsap.fromTo(saecSignageEl, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" });
    }, 2.1);
}

function goScene03() {
  phase = "animating";
  setSceneChip(3, "Classrooms & Food Street");

  const tl = gsap.timeline({
    onComplete: () => {
      phase = "dialogue";
      dialogue.start(STORY_SCENES[2].dialogues, {
        onBeat: (beat) => {
          if (beat === "corridor-swathine") {
            gsap.to(camState, {
              x: -0.26,
              lookX: -0.45,
              z: isPortrait() ? -42.4 : -43.0,
              duration: 1.2,
              ease: "power2.out"
            });
          } else if (beat === "food-street") {
            audio.setMood("food");
            gsap.timeline()
              .to(camState, { x: -1.1, z: -61.5, lookX: -1.0, lookZ: -64, duration: 0.85, ease: "power2.in" })
              .to(scene.fog.color, { r: 0.24, g: 0.18, b: 0.22, duration: 1.0 }, 0.4)
              .to(world.hemi, { intensity: 0.72, duration: 1.0 }, 0.4)
              .to(camState, {
                x: 0,
                y: 1.58,
                z: isPortrait() ? -71.2 : -72.0,
                lookX: 0,
                lookY: 1.38,
                lookZ: -90,
                duration: 1.7,
                ease: "power2.out"
              }, 0.85);
          }
        },
        onComplete: goScene04
      });
    }
  });

  tl.to(saecSignageEl, {
    opacity: 0,
    y: -10,
    duration: 0.5,
    onComplete: () => (saecSignageEl.hidden = true)
  }, 0)
    // Push past foreground wipe pillar 1 into the sunlit corridor
    .to(camState, { x: 1.15, z: -32.2, lookX: 1.05, lookZ: -36, duration: 1.0, ease: "power2.in" }, 0.1)
    .to(camState, {
      x: 0.22,
      y: 1.56,
      z: isPortrait() ? -41.6 : -42.3,
      lookX: 0.18,
      lookY: 1.28,
      lookZ: -56,
      duration: 1.75,
      ease: "power2.out"
    }, 1.05);
}

function goScene04() {
  phase = "animating";
  audio.setMood("theatre");
  setSceneChip(4, "Ambattur Rakki Theatre");

  const tl = gsap.timeline({
    onComplete: () => {
      phase = "dialogue";
      dialogue.start(STORY_SCENES[3].dialogues, {
        onBeat: (beat) => {
          if (beat === "theatre-hold") {
            gsap.to(camState, {
              z: isPortrait() ? -109.5 : -110.5,
              lookY: 2.2,
              duration: 1.5,
              ease: "power2.out"
            });
          }
        },
        onComplete: () => {
          phase = "complete";
          previewEndEl.hidden = false;
          gsap.fromTo(previewEndEl, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" });
        }
      });
    }
  });

  tl.to(camState, { x: 1.05, z: -93.6, lookX: 1.0, lookZ: -97, duration: 0.9, ease: "power2.in" }, 0)
    .to(scene.fog.color, { r: 0.13, g: 0.11, b: 0.18, duration: 1.1 }, 0.3)
    .to(camState, {
      x: 0,
      y: 1.72,
      z: isPortrait() ? -106.5 : -107.5,
      lookX: 0,
      lookY: 2.0,
      lookZ: -122,
      duration: 1.85,
      ease: "power2.out"
    }, 0.85);
}

// Tap-based progression
titleWrapEl.addEventListener("click", goScene02);
beginBtnEl.addEventListener("click", (e) => {
  e.stopPropagation();
  goScene02();
});

window.addEventListener("click", () => {
  if (phase === "dialogue") {
    dialogue.next();
  }
});

replayBtnEl.addEventListener("click", (e) => {
  e.stopPropagation();
  location.reload();
});

const clock = new THREE.Clock();
function tick() {
  requestAnimationFrame(tick);
  const elapsed = clock.getElapsedTime();
  if (world) world.update(elapsed);

  px += (tx - px) * 0.05;
  py += (ty - py) * 0.05;
  const amp = phase === "title" ? 0.32 : 0.12;
  camera.position.set(camState.x + px * amp, camState.y - py * amp * 0.45, camState.z);
  camera.lookAt(camState.lookX + px * amp * 0.35, camState.lookY, camState.lookZ);
  renderer.render(scene, camera);
}
tick();

(async function init() {
  try {
    world = await buildStoryWorld(scene, isMobile);
    phase = "title";
    titleWrapEl.hidden = false;
    gsap.to(fadeEl, { opacity: 0, duration: 1.1, ease: "power2.out", onComplete: () => (fadeEl.hidden = true) });
    gsap.fromTo(titleWrapEl, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.15, delay: 0.25, ease: "power2.out" });
  } catch (err) {
    console.error("Failed to initialize /balaji-story/:", err);
  }
})();

