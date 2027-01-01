import * as THREE from "three";
import gsap from "gsap";
import { loadKeyedCharacter, createGroundedCharacter } from "./keying.js";
import { buildCollegeEnvironment } from "./environment.js";

const stageEl = document.getElementById("stage");
const fadeEl = document.getElementById("fade");
const gazeCueEl = document.getElementById("gaze-cue");

const isMobile = innerWidth <= 768 || matchMedia("(pointer: coarse)").matches;
const isPortrait = () => innerWidth / Math.max(1, innerHeight) < 0.85;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x3a2418, 0.032);

const camera = new THREE.PerspectiveCamera(
  isPortrait() ? 48 : 38,
  Math.max(1, stageEl.clientWidth) / Math.max(1, stageEl.clientHeight),
  0.1,
  60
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
  camera.fov = isPortrait() ? 48 : 38;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
new ResizeObserver(resize).observe(stageEl);

let envCtrl = null;
let raviChar = null;
let swathineChar = null;
let phase = "loading"; // loading | scene1 | transition | scene2
let px = 0;
let py = 0;
let tx = 0;
let ty = 0;

// Camera target & position controlled smoothly by GSAP
const camState = {
  x: 0.1,
  y: 1.48,
  z: isPortrait() ? 5.6 : 4.7,
  lookX: 0.48,
  lookY: 1.38,
  lookZ: -1.0
};

function positionGazeCue() {
  if (phase !== "scene1") {
    gazeCueEl.hidden = true;
    return;
  }
  // Subtle light indicator to the left of Ravi (in the direction he is looking)
  const worldPt = new THREE.Vector3(-0.35, 1.82, -0.5).project(camera);
  const sx = (worldPt.x * 0.5 + 0.5) * stageEl.clientWidth;
  const sy = (-worldPt.y * 0.5 + 0.5) * stageEl.clientHeight;
  gazeCueEl.style.left = `${sx}px`;
  gazeCueEl.style.top = `${sy}px`;
  gazeCueEl.hidden = false;
}

stageEl.addEventListener("pointermove", (e) => {
  tx = (e.clientX / Math.max(1, innerWidth) - 0.5) * 2;
  ty = (e.clientY / Math.max(1, innerHeight) - 0.5) * 2;
});

function triggerReveal() {
  if (phase !== "scene1") return;
  phase = "transition";
  gazeCueEl.hidden = true;

  // Smooth camera pan toward Ravi's gaze, passing cleanly behind the foreground pillar
  const targetSwathineX = isPortrait() ? -5.85 : -5.85;
  const targetZ = isPortrait() ? 4.35 : 3.45;

  const tl = gsap.timeline({
    onComplete: () => {
      phase = "scene2";
    }
  });

  tl.to(camState, {
    x: -2.45,
    y: 1.45,
    z: 4.15,
    lookX: -2.45,
    lookY: 1.42,
    duration: 1.35,
    ease: "power2.in"
  })
    .to(camState, {
      x: targetSwathineX,
      y: 1.42,
      z: targetZ,
      lookX: -5.85,
      lookY: 1.42,
      duration: 1.75,
      ease: "power2.out"
    })
    // Slowly bring Swathine into crisp focus as the camera clears the pillar
    .to(
      swathineChar.uniforms.uHaze,
      { value: 0.0, duration: 1.4, ease: "power2.out" },
      "-=1.25"
    );
}

stageEl.addEventListener("click", triggerReveal);
gazeCueEl.addEventListener("click", (e) => {
  e.stopPropagation();
  triggerReveal();
});

// Preload all assets before fading in from black
(async () => {
  const texLoader = new THREE.TextureLoader();
  const [campusTex, raviData, swathineData] = await Promise.all([
    texLoader.loadAsync("../f6.webp"),
    loadKeyedCharacter("ravi.jpg", [
      [0.35, 0.34],
      [0.66, 0.34]
    ]),
    loadKeyedCharacter("swathine.jpg")
  ]);
  campusTex.colorSpace = THREE.SRGBColorSpace;

  envCtrl = buildCollegeEnvironment(campusTex, isMobile);
  scene.add(envCtrl.group);

  // Scene 1: Ravi standing naturally on the right side of the corridor, looking left
  raviChar = createGroundedCharacter(raviData, 2.55, {
    warmth: 0.14,
    rim: 0.25,
    rimSide: -1.0,
    haze: 0.0,
    shadowOffsetX: 0.45
  });
  raviChar.group.position.set(isPortrait() ? 0.52 : 0.78, -0.06, -0.8);
  scene.add(raviChar.group);

  // Scene 2: Swathine standing in another sunlit part of the campus (behind the Wipe Pillar)
  swathineChar = createGroundedCharacter(swathineData, 2.52, {
    warmth: 0.16,
    rim: 0.32,
    rimSide: 1.0,
    haze: 0.65,
    shadowOffsetX: -0.45,
    shadowAngle: 0.55
  });
  swathineChar.group.position.set(-5.85, 0, -1.05);
  scene.add(swathineChar.group);

  // Cinematic fade from black + slow forward push-in toward Ravi
  phase = "scene1";
  gsap.to(fadeEl, {
    opacity: 0,
    duration: 1.4,
    ease: "power2.out",
    onComplete: () => (fadeEl.hidden = true)
  });

  gsap.to(camState, {
    z: isPortrait() ? 4.65 : 3.85,
    duration: 5.5,
    ease: "sine.out"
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

  const parallaxScale = phase === "transition" ? 0.02 : 0.12;
  camera.position.set(
    camState.x + px * parallaxScale,
    camState.y - py * parallaxScale * 0.5,
    camState.z
  );
  camera.lookAt(camState.lookX, camState.lookY, camState.lookZ);

  envCtrl?.update(time, dt);
  positionGazeCue();
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

