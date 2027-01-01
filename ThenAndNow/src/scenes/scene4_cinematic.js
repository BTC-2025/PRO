import * as THREE from "three";
import gsap from "gsap";
import { story, device } from "../config.js";

export async function createScene4Cinematic(engine, ui, audio, goNext, { setRenderPaused }) {
  const root = new THREE.Group();
  const container = document.getElementById("world");

  // Hide main HUD overlay during full-bleed film & letter sequence
  ui.setHUD({ label: "", title: "", body: "", hint: "", cta: "" });

  const layer = document.createElement("div");
  layer.id = "cinematic-layer";
  layer.innerHTML = `
    <div class="cin-frame">
      <video id="cin-film" muted playsinline webkit-playsinline preload="auto" src="cinematic/film.mp4"></video>
      <button id="cin-pause" class="cin-pill" type="button">Pause</button>
      <button id="cin-play-fallback" class="cta" type="button" hidden style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:8">Tap to Play</button>
      <div id="cin-ending" hidden>
        <img id="cin-end-img" src="cinematic/end.jpg" alt="Swathine holding an envelope">
        <button id="cin-seal" type="button" aria-label="Tap to open the envelope">
          <span class="cin-wax">B</span>
          <span class="cin-chip">Tap to Open</span>
        </button>
      </div>
      <div id="cin-note" hidden>
        <article id="cin-letter">
          <div class="cin-paper" id="cin-fold-top">
            <span class="cin-date"></span>
            <span class="cin-greet"></span>
            <p class="cin-p1"></p>
          </div>
          <div class="cin-crease"></div>
          <div class="cin-paper" id="cin-fold-bot">
            <p class="cin-p2"></p>
            <span class="cin-sign"></span>
          </div>
        </article>
        <button id="cin-next" class="cta" type="button">Continue</button>
      </div>
    </div>
  `;
  container.appendChild(layer);

  const videoEl = layer.querySelector("#cin-film");
  const pauseBtn = layer.querySelector("#cin-pause");
  const playFallbackBtn = layer.querySelector("#cin-play-fallback");
  const endingEl = layer.querySelector("#cin-ending");
  const endImg = layer.querySelector("#cin-end-img");
  const sealBtn = layer.querySelector("#cin-seal");
  const noteEl = layer.querySelector("#cin-note");
  const letterEl = layer.querySelector("#cin-letter");
  const topFoldEl = layer.querySelector("#cin-fold-top");
  const botFoldEl = layer.querySelector("#cin-fold-bot");
  const creaseEl = layer.querySelector("#cin-crease");
  const nextBtn = layer.querySelector("#cin-next");

  const herName = story.herName || "Swathine";
  const hisName = story.hisName || "Balaji Ravi";
  const college = story.collegeName || "S.A. Engineering College";
  const dept = story.department || "MBA";
  const dateStr = window.story?.realizationDate || "December 20, 2026";

  layer.querySelector(".cin-date").textContent = dateStr;
  layer.querySelector(".cin-greet").textContent = `${herName},`;
  layer.querySelector(".cin-p1").textContent =
    `We walked the same ${dept} corridors at ${college}, never knowing what time was quietly waiting for. On ${dateStr}, something shifted — and for the first time, I realized how much you mean to me.`;
  layer.querySelector(".cin-p2").textContent =
    story.loveLetter ||
    `I didn’t want to leave these feelings unspoken any longer.`;
  layer.querySelector(".cin-sign").textContent = hisName;

  // Pause unnecessary WebGL rendering while full-screen video plays
  setRenderPaused(true);

  // Respect existing sound toggle & duck background music during film
  const syncSound = () => {
    videoEl.muted = audio.audio.paused;
  };
  const onSoundClick = () => setTimeout(syncSound, 60);
  audio.btn.addEventListener("click", onSoundClick);

  audio.duck(0.12, 1.0);
  syncSound();

  // Smooth fade-in from Scene 3 camera travel
  gsap.fromTo(layer, { opacity: 0 }, { opacity: 1, duration: device.reducedMotion ? 0.1 : 0.9, ease: "power2.out" });

  let phase = "playing"; // playing | ended | letter

  async function startVideo() {
    videoEl.muted = true;
    try {
      await videoEl.play();
      playFallbackBtn.hidden = true;
      if (!audio.audio.paused) {
        try {
          videoEl.muted = false;
        } catch {
          videoEl.muted = true;
        }
      }
    } catch {
      playFallbackBtn.hidden = false;
    }
    pauseBtn.textContent = videoEl.paused ? "Resume" : "Pause";
  }

  playFallbackBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    playFallbackBtn.hidden = true;
    videoEl.muted = audio.audio.paused;
    videoEl.play().catch(() => {
      videoEl.muted = true;
      videoEl.play().catch(() => {});
    });
  });

  startVideo();

  pauseBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (videoEl.paused) videoEl.play();
    else videoEl.pause();
    pauseBtn.textContent = videoEl.paused ? "Resume" : "Pause";
  });

  videoEl.addEventListener("pause", () => (pauseBtn.textContent = "Resume"));
  videoEl.addEventListener("play", () => (pauseBtn.textContent = "Pause"));

  function showEnding() {
    if (phase !== "playing") return;
    phase = "ended";
    pauseBtn.hidden = true;
    endingEl.hidden = false;
    gsap.fromTo(endingEl, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" });
    gsap.fromTo(
      sealBtn,
      { opacity: 0, scale: 0.88 },
      { opacity: 1, scale: 1, duration: 0.65, delay: 0.15, ease: "back.out(1.4)" }
    );
  }

  videoEl.addEventListener("ended", showEnding);

  sealBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (phase !== "ended") return;
    phase = "letter";
    sealBtn.hidden = true;
    noteEl.hidden = false;

    const tl = gsap.timeline();
    tl.to(endImg, { scale: 1.18, yPercent: -2, duration: 0.95, ease: "power3.inOut" }, 0)
      .fromTo(noteEl, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, 0.25)
      .fromTo(
        letterEl,
        { y: 48, scale: 0.78, rotateX: 16, opacity: 0 },
        { y: 0, scale: 1, rotateX: 0, opacity: 1, duration: 0.9, ease: "power3.out" },
        0.35
      )
      .fromTo(topFoldEl, { rotateX: -95 }, { rotateX: 0, duration: 1.0, ease: "power2.out" }, 0.48)
      .fromTo(botFoldEl, { rotateX: 85 }, { rotateX: 0, duration: 1.0, ease: "power2.out" }, 0.55)
      .fromTo(creaseEl, { opacity: 0.65 }, { opacity: 0.18, duration: 0.9 }, 0.65)
      .fromTo(nextBtn, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, 1.1);
  });

  nextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setRenderPaused(false);
    audio.duck(0.35, 1.0);
    gsap.to(layer, {
      opacity: 0,
      duration: device.reducedMotion ? 0.1 : 0.65,
      ease: "power2.inOut",
      onComplete: goNext
    });
  });

  return {
    root,
    update() {},
    dispose() {
      setRenderPaused(false);
      audio.btn.removeEventListener("click", onSoundClick);
      videoEl.pause();
      videoEl.removeAttribute("src");
      videoEl.load();
      layer.remove();
    }
  };
}

