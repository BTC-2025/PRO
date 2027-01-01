import * as THREE from "three";
import gsap from "gsap";

const $ = (s) => document.querySelector(s);
const story = window.story || {};

const stageEl = $("#stage");
const videoEl = $("#film");
const introEl = $("#intro");
const startBtn = $("#start");
const hudEl = $("#hud");
const pauseBtn = $("#pause");
const soundBtn = $("#sound");
const endingEl = $("#ending");
const endImg = $("#end-img");
const sealBtn = $("#seal");
const noteEl = $("#note");
const letterEl = $("#letter");
const topFoldEl = $("#fold-top");
const botFoldEl = $("#fold-bot");
const creaseEl = $("#crease");
const replyEl = $("#reply");
const replayBtn = $("#again");
const ambientCanvas = $("#ambient");

// Populate centralized story details
const herName = story.herName || "Swathine";
const hisName = story.hisName || "Balaji Ravi";
const college = story.collegeName || "S.A. Engineering College";
const dept = story.department || "MBA";
const dateStr = story.realizationDate || "December 20, 2026";

$("#letter-date").textContent = dateStr;
$("#letter-greeting").textContent = `${herName},`;
$("#letter-p1").textContent =
  `We walked the same ${dept} corridors at ${college}, never knowing what time was quietly waiting for. On ${dateStr}, something shifted — and for the first time, I realized how much you mean to me.`;
$("#letter-p2").textContent =
  story.proposalQuestion ||
  `I didn’t want to leave this unspoken. Would you give us a chance?`;
$("#letter-sign").textContent = hisName;

// Subtle Three.js ambient gold dust for desktop framing (graceful no-op if WebGL unavailable)
function initAmbientParticles() {
  if (!ambientCanvas) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: ambientCanvas, alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight, false);
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, innerWidth / Math.max(1, innerHeight), 0.1, 30);
  camera.position.z = 5;

  const count = 90;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 8;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 3;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xe8c488,
    size: 0.032,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);

  addEventListener("resize", () => {
    camera.aspect = innerWidth / Math.max(1, innerHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
  });

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tick(t) {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    if (!reduced) {
      pts.rotation.y = t * 0.00004;
      pts.position.y = Math.sin(t * 0.0003) * 0.08;
    }
    renderer.render(scene, camera);
  }
  requestAnimationFrame(tick);
}

initAmbientParticles();

// Preload film & final frame
videoEl.preload = "auto";
videoEl.playsInline = true;
endImg.decoding = "async";

let state = "intro"; // intro | playing | ended | letter
let isMuted = false;

function syncAudioUI() {
  soundBtn.textContent = isMuted ? "Sound off" : "Sound on";
}

function syncPauseUI() {
  pauseBtn.textContent = videoEl.paused ? "Resume" : "Pause";
}

async function startFilm() {
  if (state === "playing") return;
  state = "playing";
  videoEl.muted = isMuted;
  try {
    await videoEl.play();
  } catch {
    videoEl.muted = true;
    isMuted = true;
    syncAudioUI();
    try {
      await videoEl.play();
    } catch {
      videoEl.controls = true;
    }
  }

  hudEl.hidden = false;
  syncPauseUI();
  syncAudioUI();

  gsap.to(introEl, {
    opacity: 0,
    duration: 0.85,
    ease: "power2.inOut",
    onComplete: () => {
      introEl.hidden = true;
    }
  });
}

startBtn.addEventListener("click", startFilm);

pauseBtn.addEventListener("click", () => {
  if (videoEl.paused) {
    videoEl.play();
  } else {
    videoEl.pause();
  }
  syncPauseUI();
});

soundBtn.addEventListener("click", () => {
  isMuted = !isMuted;
  videoEl.muted = isMuted;
  syncAudioUI();
});

videoEl.addEventListener("pause", syncPauseUI);
videoEl.addEventListener("play", syncPauseUI);

// Seamless transition to end.jpg without black frame
function showEndingStill() {
  if (state === "ended" || state === "letter") return;
  state = "ended";
  hudEl.hidden = true;
  endingEl.hidden = false;
  gsap.fromTo(endingEl, { opacity: 0 }, { opacity: 1, duration: 0.55, ease: "power2.out" });
  gsap.fromTo(sealBtn, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.7, delay: 0.2, ease: "back.out(1.4)" });
  sealBtn.focus();
}

videoEl.addEventListener("ended", showEndingStill);

// Camera push-in + 3D paper unfolding GSAP timeline
function openLetter() {
  if (state !== "ended") return;
  state = "letter";
  sealBtn.hidden = true;
  noteEl.hidden = false;

  const tl = gsap.timeline();
  // Smooth camera push-in onto the envelope in end.jpg
  tl.to(endImg, { scale: 1.18, yPercent: -2, duration: 0.95, ease: "power3.inOut" }, 0)
    .fromTo(noteEl, { opacity: 0 }, { opacity: 1, duration: 0.65, ease: "power2.out" }, 0.25)
    .fromTo(
      letterEl,
      { y: 50, scale: 0.78, rotateX: 16, opacity: 0 },
      { y: 0, scale: 1, rotateX: 0, opacity: 1, duration: 0.9, ease: "power3.out" },
      0.35
    )
    .fromTo(
      topFoldEl,
      { rotateX: -95 },
      { rotateX: 0, duration: 1.05, ease: "power2.out" },
      0.48
    )
    .fromTo(
      botFoldEl,
      { rotateX: 85 },
      { rotateX: 0, duration: 1.05, ease: "power2.out" },
      0.55
    )
    .fromTo(creaseEl, { opacity: 0.65 }, { opacity: 0.18, duration: 0.9 }, 0.65)
    .fromTo(
      replyEl,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
      1.15
    );
}

sealBtn.addEventListener("click", openLetter);

function replay() {
  state = "intro";
  gsap.set(endImg, { scale: 1, yPercent: 0 });
  noteEl.hidden = true;
  endingEl.hidden = true;
  sealBtn.hidden = false;
  introEl.hidden = false;
  introEl.style.opacity = "1";
  videoEl.currentTime = 0;
  startFilm();
}

replayBtn.addEventListener("click", replay);

