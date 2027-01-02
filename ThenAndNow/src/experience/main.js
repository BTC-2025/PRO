import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import gsap from "gsap";
import { MorningAudio } from "./audio.js";
import { buildExperienceEnvironment } from "./environment.js";
import { createParakeet } from "./parakeet.js";
import { CHARACTER_ASSETS } from "./characterRegistry.js";

const stageEl = document.getElementById("stage");
const fadeEl = document.getElementById("fade");
const tapCueEl = document.getElementById("tap-cue");

const isMobile = innerWidth <= 768 || matchMedia("(pointer: coarse)").matches;
const isPortrait = () => innerWidth / Math.max(1, innerHeight) < 0.85;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xd8bc96, 0.0028);

const camera = new THREE.PerspectiveCamera(
  isPortrait() ? 50 : 38,
  Math.max(1, stageEl.clientWidth) / Math.max(1, stageEl.clientHeight),
  0.1,
  500
);

const renderer = new THREE.WebGLRenderer({
  antialias: !isMobile,
  powerPreference: "high-performance"
});
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.78;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
renderer.setSize(stageEl.clientWidth, stageEl.clientHeight, false);
stageEl.appendChild(renderer.domElement);

let composer = null;
let bloom = null;
try {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const res = new THREE.Vector2(
    Math.max(1, Math.floor(stageEl.clientWidth * (isMobile ? 0.5 : 1))),
    Math.max(1, Math.floor(stageEl.clientHeight * (isMobile ? 0.5 : 1)))
  );
  bloom = new UnrealBloomPass(res, 0.08, 0.45, 0.98);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
} catch {
  composer = null;
}

function resize() {
  const w = Math.max(1, stageEl.clientWidth);
  const h = Math.max(1, stageEl.clientHeight);
  camera.fov = isPortrait() ? 50 : 38;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  composer?.setSize(w, h);
}
new ResizeObserver(resize).observe(stageEl);

// Registered for Scene 02+ without displaying characters in Scene 01
void CHARACTER_ASSETS;

const audio = new MorningAudio();
let envCtrl = null;
let parakeet = null;
let phase = "opening"; // opening | perched | flying_to_gate | arrived
let px = 0;
let py = 0;
let tx = 0;
let ty = 0;

// Camera curve through clouds -> branch -> gate
const camState = {
  x: 0,
  y: 10.6,
  z: 25.0,
  lookX: 0,
  lookY: 8.8,
  lookZ: 0
};

function updateTapCue() {
  if (phase !== "perched" || !parakeet) {
    tapCueEl.hidden = true;
    return;
  }
  const pt = parakeet.group.position.clone().add(new THREE.Vector3(0, 0.22, 0)).project(camera);
  tapCueEl.style.left = `${(pt.x * 0.5 + 0.5) * stageEl.clientWidth}px`;
  tapCueEl.style.top = `${(-pt.y * 0.5 + 0.5) * stageEl.clientHeight}px`;
  tapCueEl.hidden = false;
}

stageEl.addEventListener("pointermove", (e) => {
  tx = (e.clientX / Math.max(1, innerWidth) - 0.5) * 2;
  ty = (e.clientY / Math.max(1, innerHeight) - 0.5) * 2;
});

function handleTap() {
  audio.start();
  if (phase !== "perched" || !parakeet) return;
  phase = "flying_to_gate";
  tapCueEl.hidden = true;
  audio.playChirp(2450);

  parakeet.reactAndTakeoff(() => {
    const flightCurve = new THREE.CatmullRomCurve3([
      parakeet.group.position.clone(),
      new THREE.Vector3(-0.6, 4.8, -6),
      new THREE.Vector3(-0.2, 4.2, -18),
      new THREE.Vector3(0, 3.6, -30),
      new THREE.Vector3(0, 4.4, -40)
    ]);

    const progress = { u: 0 };
    gsap.to(progress, {
      u: 1,
      duration: 5.2,
      ease: "power2.inOut",
      onUpdate: () => {
        const p = flightCurve.getPoint(progress.u);
        const ahead = flightCurve.getPoint(Math.min(1, progress.u + 0.04));
        parakeet.group.position.copy(p);
        parakeet.group.lookAt(ahead);
      }
    });

    // Camera smoothly follows the bird towards the distant college entrance gate
    const tl = gsap.timeline({
      onComplete: () => {
        phase = "arrived";
      }
    });
    tl.to(camState, {
      x: 0,
      y: 2.6,
      z: -16,
      lookX: 0,
      lookY: 2.5,
      lookZ: -44,
      duration: 2.8,
      ease: "power1.in"
    }).to(camState, {
      x: 0,
      y: 2.25,
      z: isPortrait() ? -31.5 : -33.5,
      lookX: 0,
      lookY: 2.45,
      lookZ: -44,
      duration: 2.6,
      ease: "power2.out"
    });
  });
}

stageEl.addEventListener("click", handleTap);
tapCueEl.addEventListener("click", (e) => {
  e.stopPropagation();
  handleTap();
});

(async () => {
  envCtrl = await buildExperienceEnvironment(renderer, scene, isMobile);
  scene.add(envCtrl.root);

  parakeet = await createParakeet();
  parakeet.group.scale.setScalar(1.38);
  // Start parrot high in the distant morning sky
  parakeet.group.position.set(-4.5, 8.2, -12);
  scene.add(parakeet.group);

  // Fade in from dark opening
  gsap.to(fadeEl, {
    opacity: 0,
    duration: 1.8,
    ease: "power2.out",
    onComplete: () => (fadeEl.hidden = true)
  });

  // Camera glides through clouds down to the tree branch as parrot flies in to land
  const perch = envCtrl.perchPos;
  const arrivalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.5, 8.2, -12),
    new THREE.Vector3(-2.1, 5.8, -5.5),
    new THREE.Vector3(-0.4, 4.5, -1.6),
    perch.clone().add(new THREE.Vector3(0, 0.04, 0))
  ]);

  const birdProg = { u: 0 };
  gsap.to(birdProg, {
    u: 1,
    duration: 4.8,
    delay: 0.4,
    ease: "power2.out",
    onUpdate: () => {
      const pos = arrivalCurve.getPoint(birdProg.u);
      const next = arrivalCurve.getPoint(Math.min(1, birdProg.u + 0.03));
      parakeet.group.position.copy(pos);
      if (birdProg.u < 0.96) parakeet.group.lookAt(next);
    },
    onComplete: () => {
      parakeet.setFlightMode("idle");
      gsap.to(parakeet.group.rotation, { y: 0.25, x: 0, z: 0, duration: 0.5 });
      phase = "perched";
    }
  });

  gsap.to(camState, {
    x: 0.12,
    y: 4.24,
    z: isPortrait() ? 2.15 : 1.55,
    lookX: perch.x,
    lookY: perch.y + 0.14,
    lookZ: perch.z,
    duration: 5.0,
    ease: "power2.inOut"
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

  px += (tx - px) * Math.min(1, dt * 3);
  py += (ty - py) * Math.min(1, dt * 3);

  const pScale = phase === "perched" || phase === "arrived" ? 0.08 : 0.02;
  camera.position.set(camState.x + px * pScale, camState.y - py * pScale * 0.5, camState.z);
  camera.lookAt(camState.lookX, camState.lookY, camState.lookZ);

  envCtrl?.update(time);
  parakeet?.update(dt);
  updateTapCue();

  if (composer) composer.render();
  else renderer.render(scene, camera);
}

requestAnimationFrame(animate);

