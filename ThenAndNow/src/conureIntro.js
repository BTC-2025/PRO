import gsap from "gsap";
import { device } from "./config.js";

function preloadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(false);
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

function makeMediaVideo(zIndex) {
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.preload = "auto";
  v.loop = false;
  v.setAttribute("muted", "");
  v.setAttribute("playsinline", "");
  v.setAttribute("webkit-playsinline", "");
  v.style.cssText = `
    position:absolute;inset:0;width:100%;height:100%;
    object-fit:cover;opacity:0;z-index:${zIndex};
    pointer-events:none;
  `;
  return v;
}

function makeMediaImg(zIndex) {
  const img = document.createElement("img");
  img.alt = "";
  img.decoding = "async";
  img.style.cssText = `
    position:absolute;inset:0;width:100%;height:100%;
    object-fit:cover;opacity:0;z-index:${zIndex};
    pointer-events:none;
  `;
  return img;
}

export function mountConureIntro(rootEl, cfg, { onFirstInteract, onComplete }) {
  const intro = cfg.intro || {};
  let phase = "entering"; // entering | landed | exiting | envelope | done
  let destroyed = false;

  rootEl.innerHTML = "";
  rootEl.hidden = false;
  rootEl.className = "studio-intro";

  const mediaWrap = document.createElement("div");
  mediaWrap.className = "studio-media";
  rootEl.appendChild(mediaWrap);

  const posterImg = makeMediaImg(1);
  const envelopeImg = makeMediaImg(2);
  const entryVideo = makeMediaVideo(3);
  const landedImg = makeMediaImg(4);
  const exitVideo = makeMediaVideo(5);

  mediaWrap.append(posterImg, envelopeImg, entryVideo, landedImg, exitVideo);

  // Right-side interactive tap zone for the Sun Conure / Envelope
  const birdHitbox = document.createElement("button");
  birdHitbox.className = "bird-hitbox";
  birdHitbox.setAttribute("aria-label", intro.birdHint || "Tap the bird");
  birdHitbox.hidden = true;
  rootEl.appendChild(birdHitbox);

  // Editorial serif typography panel (left on desktop, lower-left on mobile)
  const copy = document.createElement("div");
  copy.className = "studio-copy";
  copy.innerHTML = `
    <div class="studio-eyebrow"></div>
    <h1 class="studio-title"></h1>
    <p class="studio-sub"></p>
    <div class="studio-actions">
      <button class="studio-cta" hidden></button>
      <span class="studio-hint" hidden></span>
    </div>
  `;
  rootEl.appendChild(copy);

  const eyebrowEl = copy.querySelector(".studio-eyebrow");
  const titleEl = copy.querySelector(".studio-title");
  const subEl = copy.querySelector(".studio-sub");
  const ctaEl = copy.querySelector(".studio-cta");
  const hintEl = copy.querySelector(".studio-hint");

  function setEditorial({ eyebrow = "", title = "", sub = "", cta = "", hint = "" }) {
    gsap.to(copy, {
      opacity: 0,
      y: 8,
      duration: device.reducedMotion ? 0 : 0.25,
      onComplete: () => {
        if (destroyed) return;
        eyebrowEl.textContent = eyebrow;
        eyebrowEl.hidden = !eyebrow;
        titleEl.innerHTML = title;
        titleEl.hidden = !title;
        subEl.textContent = sub;
        subEl.hidden = !sub;
        ctaEl.textContent = cta;
        ctaEl.hidden = !cta;
        hintEl.textContent = hint;
        hintEl.hidden = !hint;
        gsap.fromTo(
          copy,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: device.reducedMotion ? 0 : 0.7, ease: "power3.out" }
        );
      }
    });
  }

  function enterLandedState(hasLandedStill) {
    if (destroyed || phase === "landed") return;
    phase = "landed";
    if (hasLandedStill) {
      landedImg.style.opacity = "1";
      requestAnimationFrame(() => {
        entryVideo.style.opacity = "0";
        entryVideo.pause();
      });
    } else {
      entryVideo.pause();
    }
    birdHitbox.hidden = false;
    setEditorial({
      eyebrow: intro.eyebrow || "A quiet beginning",
      title: intro.title || "Somewhere Between<br><i>Then &amp; Now</i>",
      sub: intro.subtitle || "There is something I’ve been wanting to tell you.",
      cta: intro.birdHint || "Tap the bird",
      hint: "Touch the bird to continue"
    });
  }

  function showEnvelopeReveal(hasEnvelopeStill) {
    if (destroyed) return;
    phase = "envelope";
    if (hasEnvelopeStill) {
      envelopeImg.style.opacity = "1";
    }
    requestAnimationFrame(() => {
      exitVideo.style.opacity = "0";
      exitVideo.pause();
      if (!hasEnvelopeStill) {
        entryVideo.style.opacity = "0";
        landedImg.style.opacity = "0";
        posterImg.style.opacity = "0";
      }
    });
    birdHitbox.setAttribute("aria-label", intro.envelopeCta || "Open the letter");
    birdHitbox.hidden = false;
    setEditorial({
      eyebrow: cfg.herName ? `For ${cfg.herName}` : "For Swathine",
      title: intro.envelopeRevealTitle || "For <i>Swathine</i>",
      sub: intro.envelopeRevealBody || "From ordinary MBA days to December 20, 2026 — here is what I never said.",
      cta: intro.envelopeCta || "Open the letter",
      hint: ""
    });
  }

  let hasLandedStill = false;
  let hasEnvelopeStill = false;
  let exitReady = false;

  async function init() {
    const [hasPoster, landedOk, envOk] = await Promise.all([
      preloadImage(intro.poster),
      preloadImage(intro.landedStill),
      preloadImage(intro.envelopeStill)
    ]);
    if (destroyed) return;

    hasLandedStill = landedOk;
    hasEnvelopeStill = envOk;

    if (hasPoster) {
      posterImg.src = intro.poster;
      posterImg.style.opacity = "1";
    }
    if (hasLandedStill) landedImg.src = intro.landedStill;
    if (hasEnvelopeStill) envelopeImg.src = intro.envelopeStill;

    // Preload exit video silently
    if (intro.exitVideo) {
      exitVideo.src = intro.exitVideo;
      exitVideo.addEventListener("canplaythrough", () => (exitReady = true), { once: true });
      exitVideo.load();
    }

    if (device.reducedMotion || !intro.entryVideo) {
      enterLandedState(hasLandedStill);
      return;
    }

    // Play entry video once and freeze seamlessly onto parrot-landed.webp
    let settled = false;
    const finishEntry = () => {
      if (settled || destroyed) return;
      settled = true;
      enterLandedState(hasLandedStill);
    };

    entryVideo.addEventListener("ended", finishEntry, { once: true });
    entryVideo.addEventListener("error", finishEntry, { once: true });
    entryVideo.addEventListener(
      "canplay",
      async () => {
        if (destroyed) return;
        entryVideo.style.opacity = "1";
        try {
          await entryVideo.play();
        } catch {
          // If autoplay is blocked, show landed frame immediately
          finishEntry();
        }
      },
      { once: true }
    );

    setTimeout(() => {
      if (phase === "entering" && entryVideo.readyState < 2) finishEntry();
    }, 3500);

    entryVideo.src = intro.entryVideo;
    entryVideo.load();
  }

  async function triggerExit() {
    if (phase !== "landed" || destroyed) return;
    phase = "exiting";
    onFirstInteract?.();
    birdHitbox.hidden = true;
    ctaEl.hidden = true;
    hintEl.hidden = true;

    if (hasEnvelopeStill) {
      envelopeImg.style.opacity = "1";
    }

    if (device.reducedMotion || !intro.exitVideo) {
      showEnvelopeReveal(hasEnvelopeStill);
      return;
    }

    let settled = false;
    const finishExit = () => {
      if (settled || destroyed) return;
      settled = true;
      showEnvelopeReveal(hasEnvelopeStill);
    };

    exitVideo.addEventListener("ended", finishExit, { once: true });
    exitVideo.addEventListener("error", finishExit, { once: true });

    try {
      if (!exitReady && exitVideo.readyState < 2) {
        await new Promise((res) => {
          const t = setTimeout(res, 1500);
          exitVideo.addEventListener("canplay", () => { clearTimeout(t); res(); }, { once: true });
          exitVideo.addEventListener("error", () => { clearTimeout(t); res(); }, { once: true });
        });
      }
      exitVideo.style.opacity = "1";
      landedImg.style.opacity = "0";
      posterImg.style.opacity = "0";
      await exitVideo.play();
    } catch {
      finishExit();
    }
  }

  function handleAction() {
    onFirstInteract?.();
    if (phase === "landed") triggerExit();
    else if (phase === "envelope") {
      phase = "done";
      gsap.to(rootEl, {
        opacity: 0,
        duration: device.reducedMotion ? 0 : 0.65,
        ease: "power2.inOut",
        onComplete: () => {
          rootEl.hidden = true;
          onComplete?.();
        }
      });
    }
  }

  birdHitbox.addEventListener("click", handleAction);
  ctaEl.addEventListener("click", handleAction);

  init();

  return {
    destroy() {
      destroyed = true;
      entryVideo.pause();
      exitVideo.pause();
      rootEl.hidden = true;
      rootEl.innerHTML = "";
    }
  };
}

