import * as THREE from "three";
import gsap from "gsap";
import { loadKeyedCharacter, createGroundedCharacter } from "./keying.js";
import { buildCollegeEnvironment } from "./environment.js";

const stageEl = document.getElementById("stage");
const fadeEl = document.getElementById("fade");
const cloudVeilEl = document.getElementById("cloud-veil");
const titleWrapEl = document.getElementById("title-wrap");
const beginBtnEl = document.getElementById("begin-btn");
const collegeCardEl = document.getElementById("college-card");

const isMobile = innerWidth <= 768 || matchMedia("(pointer: coarse)").matches;
const isPortrait = () => innerWidth / Math.max(1, innerHeight) < 0.85;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xc7d6e6, 0.012);

const camera = new THREE.PerspectiveCamera(
  isPortrait() ? 50 : 38,
  Math.max(1, stageEl.clientWidth) / Math.max(1, stageEl.clientHeight),
  0.1,
  450
);

const renderer = new THREE.WebGLRenderer({
  antialias: !isMobile,
  powerPreference: "high-performance"
});
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.75 : 2));
renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
stageEl.appendChild(renderer.domElement);

function resize() {
  const w = Math.max(1, stageEl.clientWidth);
  const h = Math.max(1, stageEl.clientHeight);
  camera.fov = isPortrait() ? 50 : 38;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
new ResizeObserver(resize).observe(stageEl);

let envCtrl = null;
let raviChar = null;
let phase = "loading"; // loading | sky | title | descending | college
let px = 0;
let py = 0;
let tx = 0;
let ty = 0;

// Scene 01: Start high in the photorealistic blue sky above/inside the clouds
const camState = {
  x: 0,
  y: 19.5,
  z: isPortrait() ? 7.2 : 6.2,
  lookX: 0,
  lookY: 18.8,
  lookZ: -12
};

stageEl.addEventListener("pointermove", (e) => {
  tx = (e.clientX / Math.max(1, innerWidth) - 0.5) * 2;
  ty = (e.clientY / Math.max(1, innerHeight) - 0.5) * 2;
});

function enterMemory() {
  if (phase !== "title") return;
  phase = "descending";

  const raviX = isPortrait() ? 0.36 : 0.62;
  const targetZ = isPortrait() ? 4.85 : 3.95;

  const tl = gsap.timeline({
    onComplete: () => {
      phase = "college";
    }
  });

  // 1. Fade out title gently
  tl.to(titleWrapEl, {
    opacity: 0,
    y: -14,
    duration: 0.65,
    ease: "power2.in",
    onComplete: () => (titleWrapEl.hidden = true)
  }, 0)
    // 2. Descend through the clouds + seamless white cloud veil pass
    .to(camState, {
      x: raviX * 0.25,
      y: 8.5,
      z: 6.4,
      lookX: raviX * 0.5,
      lookY: 4.5,
      lookZ: -8,
      duration: 1.5,
      ease: "power2.in"
    }, 0.15)
    .to(cloudVeilEl, {
      opacity: 0.92,
      duration: 0.85,
      ease: "power2.inOut"
    }, 0.75)
    // Shift fog color smoothly from sky mist to warm golden-hour courtyard haze
    .to(scene.fog.color, {
      r: 0.55,
      g: 0.36,
      b: 0.22,
      duration: 1.2
    }, 1.1)
    .to(scene.fog, { density: 0.018, duration: 1.2 }, 1.1)
    // 3. Clear cloud veil and glide between the pillars toward Ravi
    .to(cloudVeilEl, {
      opacity: 0,
      duration: 1.15,
      ease: "power2.out"
    }, 1.65)
    .to(camState, {
      x: raviX * 0.35,
      y: 1.48,
      z: targetZ,
      lookX: raviX * 0.85,
      lookY: 1.38,
      lookZ: -1.0,
      duration: 2.35,
      ease: "power2.out"
    }, 1.55)
    // 4. Elegantly reveal S.A. Engineering College · MBA · 2021–2023
    .call(() => {
      collegeCardEl.hidden = false;
      gsap.fromTo(
        collegeCardEl,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 1.1, ease: "power3.out" }
      );
    }, null, 3.1);
}

beginBtnEl.addEventListener("click", (e) => {
  e.stopPropagation();
  enterMemory();
});
titleWrapEl.addEventListener("click", enterMemory);
stageEl.addEventListener("click", () => {
  if (phase === "title") enterMemory();
});

(async () => {
  const texLoader = new THREE.TextureLoader();
  const [campusTex, raviData, env] = await Promise.all([
    texLoader.loadAsync("../f6.webp"),
    loadKeyedCharacter("ravi.jpg", [
      [0.35, 0.34],
      [0.66, 0.34]
    ]),
    null
  ]);
  campusTex.colorSpace = THREE.SRGBColorSpace;

  envCtrl = await buildCollegeEnvironment(campusTex, isMobile);
  scene.add(envCtrl.group);

  // Scene 04: Ravi positioned naturally on the right side of the college corridor
  raviChar = createGroundedCharacter(raviData, 2.55, {
    warmth: 0.16,
    rim: 0.28,
    rimSide: -1.0,
    haze: 0.0,
    shadowOffsetX: 0.48
  });
  raviChar.group.position.set(isPortrait() ? 0.36 : 0.62, -0.06, -0.85);
  scene.add(raviChar.group);

  // Scene 01: Fade from black into blue morning sky & slowly descend through clouds
  phase = "sky";
  gsap.to(fadeEl, {
    opacity: 0,
    duration: 1.4,
    ease: "power2.out",
    onComplete: () => (fadeEl.hidden = true)
  });

  gsap.to(camState, {
    y: 16.8,
    z: isPortrait() ? 6.2 : 5.2,
    lookY: 17.2,
    duration: 2.8,
    ease: "power1.out",
    onComplete: () => {
      phase = "title";
      titleWrapEl.hidden = false;
      gsap.fromTo(
        titleWrapEl,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 1.2, ease: "power3.out" }
      );
    }
  });
})();

let time = 0;
let prev = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  if (document.hidden) return;
  const dt = Math.min((now - prev) * 0.001, 0.05);
  prev = now;
  time += dt;

  px += (tx - px) * Math.min(1, dt * 3.5);
  py += (ty - py) * Math.min(1, dt * 3.5);

  const pScale = phase === "descending" ? 0.03 : 0.12;
  camera.position.set(
    camState.x + px * pScale,
    camState.y - py * pScale * 0.5,
    camState.z
  );
  camera.lookAt(camState.lookX, camState.lookY, camState.lookZ);

  envCtrl?.update(time, dt);
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
