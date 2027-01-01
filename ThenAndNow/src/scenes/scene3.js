import * as THREE from "three";
import gsap from "gsap";
import { story, device } from "../config.js";
import { disposeObject } from "../engine.js";

function createSoftVignetteTexture(label, subtitle, accentHex, bgHex) {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 680;
  const c = cv.getContext("2d");

  const g = c.createRadialGradient(256, 280, 40, 256, 340, 380);
  g.addColorStop(0, accentHex);
  g.addColorStop(0.55, bgHex);
  g.addColorStop(1, "#070a18");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 680);

  // Subtle silhouette light halo
  c.strokeStyle = "rgba(255, 240, 224, 0.35)";
  c.lineWidth = 2;
  c.strokeRect(26, 26, 460, 628);

  c.fillStyle = "rgba(255, 246, 236, 0.92)";
  c.textAlign = "center";
  c.font = "italic 500 54px C, Georgia, serif";
  c.fillText(label, 256, 320);

  c.fillStyle = "rgba(255, 222, 200, 0.72)";
  c.font = "500 22px M, sans-serif";
  c.fillText(subtitle, 256, 378);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPhotoPlane(tex, captionText) {
  const group = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uMap: { value: tex },
      uHover: { value: 0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uHover;
      varying vec2 vUv;
      void main() {
        vec4 tex = texture2D(uMap, vUv);
        vec2 centered = vUv - 0.5;
        float vig = 1.0 - smoothstep(0.36, 0.68, length(centered * vec2(1.0, 0.88)));
        float border = 1.0 - smoothstep(0.46, 0.49, max(abs(centered.x), abs(centered.y)));
        vec3 col = tex.rgb * (0.92 + 0.12 * uHover);
        gl_FragColor = vec4(col, tex.a * vig * border);
      }
    `
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 2.85), mat);
  group.add(plane);

  // Thin luminous frame border
  const edges = new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.22, 2.92));
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: 0xffe0cb, transparent: true, opacity: 0.35 })
  );
  line.position.z = 0.02;
  group.add(line);

  group.userData.caption = captionText || "";
  return group;
}

function buildDustCloud(count, colorHex, centerX) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = centerX + (Math.random() - 0.5) * 4.5;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 4.0;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const cv = document.createElement("canvas");
  cv.width = 32;
  cv.height = 32;
  const c = cv.getContext("2d");
  const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.45, "rgba(255,255,255,0.6)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 32, 32);
  const sprite = new THREE.CanvasTexture(cv);
  const mat = new THREE.PointsMaterial({
    color: colorHex,
    map: sprite,
    size: device.isMobile ? 0.14 : 0.11,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  return new THREE.Points(geo, mat);
}

export async function createScene3(engine, ui, _audio, goNext) {
  const root = new THREE.Group();
  const loader = new THREE.TextureLoader();

  root.add(new THREE.HemisphereLight(0xffe6d4, 0x161a36, 0.9));

  const hisLight = new THREE.PointLight(0xffad66, 2.4, 14);
  hisLight.position.set(-3.4, 1.5, 3);
  root.add(hisLight);

  const herLight = new THREE.PointLight(0xff9ec4, 2.4, 14);
  herLight.position.set(3.4, 1.5, 3);
  root.add(herLight);

  const worldOffset = device.isPortrait ? 1.45 : 3.45;
  const worldScale = device.isPortrait ? 0.66 : 1;
  const hisGroup = new THREE.Group();
  hisGroup.position.set(-worldOffset, device.isPortrait ? 1.15 : 0.35, 0);
  hisGroup.scale.setScalar(worldScale);
  root.add(hisGroup);

  const herGroup = new THREE.Group();
  herGroup.position.set(worldOffset, device.isPortrait ? 0.55 : 0.35, 0);
  herGroup.scale.setScalar(worldScale);
  root.add(herGroup);

  // Ambient world particles
  const hisDust = buildDustCloud(device.isMobile ? 90 : 160, 0xffbe7b, -worldOffset);
  const herDust = buildDustCloud(device.isMobile ? 90 : 160, 0xffb3d1, worldOffset);
  root.add(hisDust, herDust);

  function populateWorld(group, photos, fallbackTitle, fallbackSub, accent, bg) {
    if (photos.length > 0) {
      photos.slice(0, 3).forEach((item, idx) => {
        const tex = loader.load(item.src);
        tex.colorSpace = THREE.SRGBColorSpace;
        const card = createPhotoPlane(tex, item.caption);
        card.position.set((idx - (Math.min(photos.length, 3) - 1) / 2) * 0.65, (idx % 2 ? 0.12 : -0.1), -idx * 0.55);
        card.rotation.y = (idx - 1) * 0.12;
        group.add(card);
      });
    } else {
      const tex = createSoftVignetteTexture(fallbackTitle, fallbackSub, accent, bg);
      const card = createPhotoPlane(tex, fallbackSub);
      group.add(card);
    }
  }

  populateWorld(
    hisGroup,
    story.hisPhotos,
    story.hisName || "His World",
    "Quiet thoughts, unspoken",
    "rgba(255, 168, 92, 0.45)",
    "#2a1714"
  );

  populateWorld(
    herGroup,
    story.herPhotos,
    story.herName || "Her World",
    "Grace in every ordinary day",
    "rgba(255, 148, 192, 0.45)",
    "#21152c"
  );

  // Focus states: 0 = center (both worlds), -1 = His World, 1 = Her World
  let focus = 0;
  let px = 0;
  let py = 0;
  let time = 0;
  let travelling = false;

  // Preload Scene 4 cinematic assets quietly in the background
  const preVideo = document.createElement("video");
  preVideo.preload = "auto";
  preVideo.muted = true;
  preVideo.src = "cinematic/film.mp4";
  const preImg = new Image();
  preImg.src = "cinematic/end.jpg";

  const camZ = device.isPortrait ? 9.8 : 7.2;
  engine.camera.position.set(0, 0.25, camZ);
  engine.camera.lookAt(0, 0.2, 0);
  engine.setBloom(0.5, 0.8);

  function updateFocus(nextFocus) {
    focus = nextFocus;
    const targetX = focus * (device.isPortrait ? 1.35 : 2.9);
    const targetZ = focus === 0 ? camZ : camZ - (device.isPortrait ? 2.4 : 1.6);
    gsap.to(engine.camera.position, {
      x: targetX,
      z: targetZ,
      duration: device.reducedMotion ? 0.1 : 1.15,
      ease: "power3.inOut"
    });

    if (focus === -1) {
      ui.setHUD({
        label: story.hisName ? `${story.hisName}’s World` : "His World",
        title: "One side of the <i>sky</i>",
        body: story.hisPhotos[0]?.caption || "Carrying a quiet feeling that never found its voice.",
        hint: "Swipe right for Her World · Or continue",
        cta: "See Her World"
      });
    } else if (focus === 1) {
      ui.setHUD({
        label: story.herName ? `${story.herName}’s World` : "Her World",
        title: "Another side of the <i>sky</i>",
        body: story.herPhotos[0]?.caption || "Unaware of how much light she brought into his days.",
        hint: "Tap to see what connected both worlds",
        cta: "Connect both worlds"
      });
    } else {
      ui.setHUD({
        label: "Two different worlds",
        title: "Parallel <i>lives</i>",
        body: "Two separate paths, two different worlds — yet one quiet feeling.",
        hint: "Swipe left or right to explore both worlds",
        cta: "Explore His World"
      });
    }
  }

  updateFocus(0);

  function startCameraTravel() {
    if (travelling) return;
    travelling = true;
    engine.setBloom(0.95, 1.1);
    gsap.to(engine.camera.position, {
      x: 0,
      y: 0.25,
      z: -3.2,
      duration: device.reducedMotion ? 0.15 : 1.35,
      ease: "power3.in",
      onComplete: goNext
    });
  }

  function onTap() {
    if (travelling) return;
    if (focus === 0) updateFocus(-1);
    else if (focus === -1) updateFocus(1);
    else startCameraTravel();
  }

  function onSwipe(dx) {
    if (dx < -40) {
      if (focus === -1) updateFocus(0);
      else if (focus === 0) updateFocus(1);
    } else if (dx > 40) {
      if (focus === 1) updateFocus(0);
      else if (focus === 0) updateFocus(-1);
    }
  }

  return {
    root,
    onPointerMove(nx, ny) {
      px = nx;
      py = ny;
    },
    onTap,
    onSwipe,
    update(dt) {
      time += dt;
      if (!device.reducedMotion) {
        hisGroup.rotation.y = 0.12 + px * 0.14 + Math.sin(time * 0.6) * 0.04;
        hisGroup.rotation.x = -py * 0.08;
        herGroup.rotation.y = -0.12 + px * 0.14 - Math.sin(time * 0.6) * 0.04;
        herGroup.rotation.x = -py * 0.08;
        hisDust.position.y = Math.sin(time * 0.5) * 0.15;
        herDust.position.y = Math.cos(time * 0.5) * 0.15;
      }
      engine.camera.lookAt(engine.camera.position.x * 0.85, 0.2, 0);
    },
    dispose() {
      disposeObject(root);
    }
  };
}

