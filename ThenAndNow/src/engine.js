import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import gsap from "gsap";
import { story, device } from "./config.js";

export function createEngine(container) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060918, 0.022);

  const camera = new THREE.PerspectiveCamera(
    device.isPortrait ? 54 : 42,
    Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
    0.1,
    180
  );
  camera.position.set(0, 1.4, device.isPortrait ? 9.5 : 7.5);

  const renderer = new THREE.WebGLRenderer({
    antialias: !device.isMobile,
    alpha: false,
    powerPreference: "high-performance"
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setPixelRatio(Math.min(devicePixelRatio, device.isMobile ? 1.75 : 2));
  renderer.setSize(container.clientWidth, container.clientHeight, false);
  container.appendChild(renderer.domElement);

  // Procedural twilight-rose environment reflection map
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envCv = document.createElement("canvas");
  envCv.width = 128;
  envCv.height = 64;
  const ec = envCv.getContext("2d");
  const grad = ec.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, "#fff4e8");
  grad.addColorStop(0.42, "#f3b3c4");
  grad.addColorStop(0.72, "#2f1e42");
  grad.addColorStop(1, "#070b1a");
  ec.fillStyle = grad;
  ec.fillRect(0, 0, 128, 64);
  const envTex = new THREE.CanvasTexture(envCv);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  scene.environment = pmrem.fromEquirectangular(envTex).texture;
  envTex.dispose();
  pmrem.dispose();

  // Post-processing with UnrealBloomPass (adaptive resolution for mobile)
  let composer = null;
  let bloomPass = null;
  try {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const res = new THREE.Vector2(
      Math.max(1, Math.floor(container.clientWidth * (device.isMobile ? 0.5 : 1))),
      Math.max(1, Math.floor(container.clientHeight * (device.isMobile ? 0.5 : 1)))
    );
    bloomPass = new UnrealBloomPass(res, device.reducedMotion ? 0 : 0.42, 0.55, 0.72);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  } catch {
    composer = null;
  }

  // Optional GLB / GLTF loader with Draco support
  const gltfLoader = new GLTFLoader();
  if (story.assets.dracoPath) {
    const draco = new DRACOLoader();
    draco.setDecoderPath(story.assets.dracoPath);
    gltfLoader.setDRACOLoader(draco);
  }

  async function loadOptionalModel(url) {
    if (!url) return null;
    try {
      const gltf = await gltfLoader.loadAsync(url);
      return gltf.scene;
    } catch {
      return null;
    }
  }

  function resize() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.fov = device.isPortrait ? 54 : 42;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, device.isMobile ? 1.75 : 2));
    renderer.setSize(w, h, false);
    if (composer) {
      composer.setSize(w, h);
    }
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);

  function renderFrame() {
    if (composer && bloomPass && bloomPass.strength > 0.01) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
  }

  function setBloom(strength, duration = 0.8) {
    if (!bloomPass || device.reducedMotion) return;
    gsap.to(bloomPass, { strength, duration, ease: "power2.out" });
  }

  return {
    scene,
    camera,
    renderer,
    loadOptionalModel,
    renderFrame,
    setBloom,
    resize
  };
}

export function disposeObject(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      if (m.map && !m.map.userData?.keep) m.map.dispose();
      m.dispose();
    }
  });
}

export class AudioManager {
  constructor(audioEl, btnEl) {
    this.audio = audioEl;
    this.btn = btnEl;
    this.userInteracted = false;
    this.audio.src = story.backgroundMusic;
    this.audio.volume = 0;
    this.btn.addEventListener("click", () => this.toggle());
  }

  async ensurePlay() {
    this.userInteracted = true;
    if (!this.audio.paused) return;
    try {
      await this.audio.play();
      gsap.to(this.audio, { volume: 0.4, duration: 1.8, ease: "power2.out" });
      this.syncLabel();
    } catch {
      this.syncLabel();
    }
  }

  async toggle() {
    this.userInteracted = true;
    if (this.audio.paused) {
      await this.ensurePlay();
    } else {
      gsap.to(this.audio, {
        volume: 0,
        duration: 0.4,
        onComplete: () => {
          this.audio.pause();
          this.syncLabel();
        }
      });
    }
  }

  duck(level = 0.18, duration = 1.2) {
    if (!this.audio.paused) {
      gsap.to(this.audio, { volume: level, duration, ease: "power2.inOut" });
    }
  }

  syncLabel() {
    const span = this.btn.querySelector("span");
    if (span) span.textContent = this.audio.paused ? "Sound off" : "Sound on";
  }
}

