import * as THREE from "three";
import gsap from "gsap";
import { story, device } from "../config.js";
import { disposeObject } from "../engine.js";

function sampleTextPoints(text, maxCount) {
  const cv = document.createElement("canvas");
  cv.width = 900;
  cv.height = 260;
  const c = cv.getContext("2d");
  c.fillStyle = "#000";
  c.fillRect(0, 0, cv.width, cv.height);
  c.fillStyle = "#fff";
  c.textAlign = "center";
  c.textBaseline = "middle";
  const fontSize = text.length > 10 ? 110 : 148;
  c.font = `italic 500 ${fontSize}px C, Georgia, serif`;
  c.fillText(text, cv.width / 2, cv.height / 2);

  const img = c.getImageData(0, 0, cv.width, cv.height).data;
  const hits = [];
  const step = device.isMobile ? 4 : 3;
  for (let y = 0; y < cv.height; y += step) {
    for (let x = 0; x < cv.width; x += step) {
      if (img[(y * cv.width + x) * 4] > 120) {
        hits.push([(x - cv.width / 2) * 0.0085, (cv.height / 2 - y) * 0.0085]);
      }
    }
  }

  const count = Math.min(maxCount, Math.max(hits.length, 800));
  const startPos = new Float32Array(count * 3);
  const targetPos = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.5 + Math.random() * 6.5;
    startPos[i * 3] = Math.cos(angle) * radius;
    startPos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
    startPos[i * 3 + 2] = (Math.random() - 0.5) * 6.0;

    const pt = hits[i % Math.max(1, hits.length)] || [0, 0];
    targetPos[i * 3] = pt[0] + (Math.random() - 0.5) * 0.015;
    targetPos[i * 3 + 1] = pt[1] + (Math.random() - 0.5) * 0.015;
    targetPos[i * 3 + 2] = (Math.random() - 0.5) * 0.12;
    seeds[i] = Math.random() * 6.283;
  }

  return { count, startPos, targetPos, seeds };
}

export async function createScene2(engine, ui, _audio, goNext) {
  const root = new THREE.Group();
  const displayName = story.herName.trim() || "You";
  const maxPts = device.isMobile ? 1800 : 3200;
  const { count, startPos, targetPos, seeds } = sampleTextPoints(displayName, maxPts);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(startPos, 3));
  geo.setAttribute("aTarget", new THREE.BufferAttribute(targetPos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

  const uniforms = {
    uTime: { value: 0 },
    uConverge: { value: device.reducedMotion ? 1 : 0 },
    uSplit: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uPointerActive: { value: 0 }
  };

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: `
      attribute vec3 aTarget;
      attribute float aSeed;
      uniform float uTime;
      uniform float uConverge;
      uniform float uSplit;
      uniform vec2 uPointer;
      uniform float uPointerActive;
      varying float vSeed;
      varying float vSide;

      void main() {
        vSeed = aSeed;
        vSide = step(0.0, aTarget.x + sin(aSeed) * 0.2);

        float swirlAngle = (1.0 - uConverge) * 2.2;
        mat2 rot = mat2(cos(swirlAngle), -sin(swirlAngle), sin(swirlAngle), cos(swirlAngle));
        vec3 sPos = position;
        sPos.xz = rot * sPos.xz;

        vec3 pos = mix(sPos, aTarget, uConverge);
        pos.x += sin(uTime * 1.4 + aSeed) * (0.015 + (1.0 - uConverge) * 0.35);
        pos.y += cos(uTime * 1.1 + aSeed) * (0.015 + (1.0 - uConverge) * 0.28);

        // Pointer/touch repulsion only when actively interacting
        vec2 diff = pos.xy - uPointer * 3.5;
        float dist = length(diff);
        float push = (1.0 - smoothstep(0.0, 1.1, dist)) * 0.42 * uConverge * uPointerActive;
        pos.xy += normalize(diff + 0.001) * push;

        // Split into two worlds on exit
        float dir = vSide > 0.5 ? 1.0 : -1.0;
        pos.x += dir * uSplit * 5.2;
        pos.z -= uSplit * 2.2;

        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (${device.isMobile ? "18.0" : "22.0"} / -mv.z) * (0.75 + 0.45 * sin(uTime * 2.2 + aSeed));
      }
    `,
    fragmentShader: `
      uniform float uSplit;
      varying float vSeed;
      varying float vSide;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float glow = pow(1.0 - d * 2.0, 1.8);
        vec3 gold = vec3(1.0, 0.87, 0.72);
        vec3 rose = vec3(1.0, 0.68, 0.76);
        vec3 cool = vec3(0.68, 0.80, 1.0);
        vec3 base = mix(gold, rose, 0.45 + 0.45 * sin(vSeed));
        vec3 splitCol = vSide > 0.5 ? rose : mix(gold, cool, 0.35);
        vec3 col = mix(base, splitCol, uSplit);
        gl_FragColor = vec4(col, glow * (1.0 - uSplit * 0.35));
      }
    `
  });

  const points = new THREE.Points(geo, mat);
  points.position.y = 0.25;
  root.add(points);

  engine.camera.position.set(0, 0.2, device.isPortrait ? 8.6 : 5.8);
  engine.camera.lookAt(0, 0.2, 0);
  engine.setBloom(0.8, 0.8);

  let ready = false;
  let exiting = false;

  gsap.to(uniforms.uConverge, {
    value: 1,
    duration: device.reducedMotion ? 0.1 : 2.8,
    ease: "power3.inOut",
    onComplete: () => {
      ready = true;
    }
  });

  ui.setHUD({
    label: "Written in stardust",
    title: "",
    body: story.herName
      ? `Every quiet thought has always carried your name.`
      : `Some names stay etched in the quietest part of memory.`,
    hint: "Drag to stir the stardust · Tap to continue",
    cta: "Continue"
  });

  function proceed() {
    if (!ready || exiting) return;
    exiting = true;
    gsap.to(uniforms.uSplit, {
      value: 1,
      duration: device.reducedMotion ? 0.2 : 1.15,
      ease: "power2.inOut",
      onComplete: goNext
    });
  }

  return {
    root,
    onPointerMove(nx, ny) {
      gsap.to(uniforms.uPointer.value, { x: nx, y: -ny, duration: 0.3, overwrite: true });
      gsap.to(uniforms.uPointerActive, { value: 1, duration: 0.2, overwrite: true });
      gsap.to(uniforms.uPointerActive, { value: 0, duration: 1.2, delay: 0.6, overwrite: "auto" });
    },
    onTap() {
      proceed();
    },
    update(dt) {
      uniforms.uTime.value += dt;
    },
    dispose() {
      disposeObject(root);
    }
  };
}

