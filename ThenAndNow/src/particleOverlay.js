import * as THREE from "three";
import { device } from "./config.js";

export function createParticleOverlay(container) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, device.isMobile ? 1.5 : 2));
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;";
    container.appendChild(renderer.domElement);
  } catch {
    return {
      setMode() {},
      burst() {},
      onPointerMove() {},
      update() {}
    };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    50,
    Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
    0.1,
    50
  );
  camera.position.z = 6;

  const count = device.isMobile ? 140 : 260;
  const pos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 10;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 7;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
    vel[i * 3] = (Math.random() - 0.5) * 0.08;
    vel[i * 3 + 1] = 0.06 + Math.random() * 0.14;
    vel[i * 3 + 2] = 0;
    seeds[i] = Math.random() * 6.283;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

  const uniforms = {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color(0xffdfa8) },
    uColorB: { value: new THREE.Color(0xff9eb8) },
    uOpacity: { value: 0.85 },
    uFreeze: { value: 0 }
  };

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: `
      attribute float aSeed;
      uniform float uTime;
      varying float vSeed;
      void main() {
        vSeed = aSeed;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (${device.isMobile ? "22.0" : "26.0"} / -mv.z) * (0.65 + 0.45 * sin(uTime * 2.2 + aSeed));
      }
    `,
    fragmentShader: `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uOpacity;
      varying float vSeed;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float glow = pow(1.0 - d * 2.0, 2.0);
        vec3 col = mix(uColorA, uColorB, 0.5 + 0.5 * sin(vSeed));
        gl_FragColor = vec4(col, glow * uOpacity);
      }
    `
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let mode = "stardust";
  let px = 0;
  let py = 0;

  const ro = new ResizeObserver(() => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });
  ro.observe(container);

  function setMode(nextMode) {
    mode = nextMode || "stardust";
    uniforms.uFreeze.value = mode === "freeze" ? 1 : 0;
    if (mode === "gold") {
      uniforms.uColorA.value.setHex(0xffd27d);
      uniforms.uColorB.value.setHex(0xfff0cc);
    } else if (mode === "petals") {
      uniforms.uColorA.value.setHex(0xff8da8);
      uniforms.uColorB.value.setHex(0xffd6de);
    } else if (mode === "celebration") {
      uniforms.uColorA.value.setHex(0xffe08a);
      uniforms.uColorB.value.setHex(0xff8eb4);
    } else {
      uniforms.uColorA.value.setHex(0xffdfa8);
      uniforms.uColorB.value.setHex(0xc8d8ff);
    }
  }

  function onPointerMove(nx, ny) {
    px = nx;
    py = ny;
  }

  function update(dt) {
    if (device.reducedMotion) {
      renderer.render(scene, camera);
      return;
    }
    uniforms.uTime.value += dt;
    const speedScale = mode === "freeze" ? 0.08 : mode === "celebration" ? 1.8 : 1.0;
    const attr = geo.attributes.position;

    for (let i = 0; i < count; i++) {
      let x = attr.array[i * 3];
      let y = attr.array[i * 3 + 1];
      const dirY = mode === "petals" ? -1 : 1;
      x += (vel[i * 3] + px * 0.12 + Math.sin(uniforms.uTime.value + seeds[i]) * 0.06) * dt * speedScale;
      y += dirY * vel[i * 3 + 1] * dt * speedScale;

      if (y > 3.6) y = -3.6;
      if (y < -3.6) y = 3.6;
      if (x > 5.2) x = -5.2;
      if (x < -5.2) x = 5.2;

      attr.array[i * 3] = x;
      attr.array[i * 3 + 1] = y;
    }
    attr.needsUpdate = true;
    camera.position.x += (px * 0.25 - camera.position.x) * Math.min(1, dt * 3);
    camera.position.y += (-py * 0.15 - camera.position.y) * Math.min(1, dt * 3);
    renderer.render(scene, camera);
  }

  return { setMode, onPointerMove, update };
}

