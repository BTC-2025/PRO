import gsap from "gsap";
import { device } from "./config.js";

function pickVariant(source) {
  if (!source) return "";
  if (typeof source === "string") return source;
  return (device.isPortrait ? source.mobile || source.desktop : source.desktop || source.mobile) || "";
}

function makeVideoEl(zIndex) {
  const v = document.createElement("video");
  v.playsInline = true;
  v.muted = true;
  v.preload = "auto";
  v.setAttribute("playsinline", "");
  v.setAttribute("webkit-playsinline", "");
  v.style.cssText = `
    position:absolute;inset:0;width:100%;height:100%;
    object-fit:cover;opacity:0;z-index:${zIndex};
    pointer-events:none;will-change:opacity;
  `;
  return v;
}

export class VideoEngine {
  constructor(stageEl) {
    this.stage = stageEl;
    this.posterEl = document.createElement("div");
    this.posterEl.style.cssText = `
      position:absolute;inset:0;width:100%;height:100%;
      background-size:cover;background-position:center;
      opacity:0;z-index:0;transition:opacity .9s ease,transform 12s ease-out;
      pointer-events:none;
    `;
    this.stage.appendChild(this.posterEl);

    this.buffers = [makeVideoEl(1), makeVideoEl(2)];
    this.stage.appendChild(this.buffers[0]);
    this.stage.appendChild(this.buffers[1]);
    this.activeIdx = 0;
    this.preloaded = new Map();
  }

  get activeVideo() {
    return this.buffers[this.activeIdx];
  }

  get standbyVideo() {
    return this.buffers[1 - this.activeIdx];
  }

  setPoster(posterUrl) {
    if (!posterUrl) {
      this.posterEl.style.opacity = "0";
      return;
    }
    this.posterEl.style.backgroundImage = `linear-gradient(to bottom, rgba(6,9,24,0.35), rgba(6,9,24,0.55)), url(${posterUrl})`;
    this.posterEl.style.transform = "scale(1.0)";
    this.posterEl.style.opacity = "1";
    requestAnimationFrame(() => {
      this.posterEl.style.transform = "scale(1.06)";
    });
  }

  async _loadAndPlay(videoEl, url, { loop = true } = {}) {
    if (!url) return false;
    return new Promise((resolve) => {
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(ok);
      };
      const onCanPlay = async () => {
        try {
          await videoEl.play();
          done(true);
        } catch {
          done(false);
        }
      };
      const onError = () => done(false);
      const timer = setTimeout(() => done(false), 3500);

      const cleanup = () => {
        clearTimeout(timer);
        videoEl.removeEventListener("canplay", onCanPlay);
        videoEl.removeEventListener("error", onError);
      };

      videoEl.loop = loop;
      videoEl.addEventListener("canplay", onCanPlay);
      videoEl.addEventListener("error", onError);
      videoEl.src = url;
      videoEl.load();
    });
  }

  async playIdle(sceneCfg) {
    this.setPoster(sceneCfg.poster);
    const url = pickVariant(sceneCfg.idleVideo);
    const target = this.standbyVideo;
    const prev = this.activeVideo;

    target.style.zIndex = "2";
    prev.style.zIndex = "1";

    const ok = await this._loadAndPlay(target, url, { loop: true });
    if (!ok) {
      // Graceful poster-only mode if video asset is not yet supplied
      gsap.to(prev, { opacity: 0, duration: 0.6, onComplete: () => prev.pause() });
      return false;
    }

    this.activeIdx = 1 - this.activeIdx;
    await new Promise((res) => {
      gsap.to(target, { opacity: 1, duration: 0.85, ease: "power2.out" });
      gsap.to(prev, {
        opacity: 0,
        duration: 0.85,
        ease: "power2.out",
        onComplete: () => {
          prev.pause();
          res();
        }
      });
    });
    return true;
  }

  async playTransition(sceneCfg) {
    const url = pickVariant(sceneCfg.transitionVideo);
    if (!url) return false;

    const target = this.standbyVideo;
    const prev = this.activeVideo;
    target.style.zIndex = "2";
    prev.style.zIndex = "1";

    const ok = await this._loadAndPlay(target, url, { loop: false });
    if (!ok) return false;

    this.activeIdx = 1 - this.activeIdx;
    gsap.to(target, { opacity: 1, duration: 0.35, ease: "power1.out" });
    gsap.to(prev, {
      opacity: 0,
      duration: 0.35,
      onComplete: () => prev.pause()
    });

    // Preserve last frame on completion until the next scene crossfades over it
    await new Promise((res) => {
      const onEnded = () => {
        target.removeEventListener("ended", onEnded);
        target.pause();
        res();
      };
      target.addEventListener("ended", onEnded);
    });
    return true;
  }

  preloadScene(sceneCfg) {
    if (!sceneCfg) return;
    const urls = [pickVariant(sceneCfg.idleVideo), pickVariant(sceneCfg.transitionVideo)].filter(Boolean);
    for (const url of urls) {
      if (this.preloaded.has(url)) continue;
      const v = document.createElement("video");
      v.preload = "metadata";
      v.muted = true;
      v.src = url;
      this.preloaded.set(url, v);
    }
  }
}

