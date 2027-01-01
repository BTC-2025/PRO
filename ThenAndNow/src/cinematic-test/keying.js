import * as THREE from "three";

/**
 * Removes pure black (#000) studio backgrounds cleanly via edge flood-fill
 * without eroding dark hair, suit, or shoes, and returns a Three.js texture.
 */
export async function loadKeyedCharacter(url, extraSeeds = []) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = url;
  await new Promise((res, rej) => {
    img.onload = res;
    img.onerror = rej;
  });

  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d");
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBg = (idx) => {
    const p = idx * 4;
    return d[p] < 10 && d[p + 1] < 10 && d[p + 2] < 12;
  };

  const runFlood = (seeds, bounds = null) => {
    head = 0;
    tail = 0;
    for (const [sx, sy] of seeds) {
      const x = Math.min(w - 1, Math.max(0, Math.floor(sx * w)));
      const y = Math.min(h - 1, Math.max(0, Math.floor(sy * h)));
      const idx = y * w + x;
      if (!visited[idx] && isBg(idx)) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
    while (head < tail) {
      const cur = queue[head++];
      d[cur * 4 + 3] = 0;
      const x = cur % w;
      const y = (cur - x) / w;
      const tryPush = (nx, ny) => {
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) return;
        if (bounds && (nx < bounds.minX || nx > bounds.maxX || ny < bounds.minY || ny > bounds.maxY)) return;
        const n = ny * w + nx;
        if (!visited[n] && isBg(n)) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      };
      tryPush(x - 1, y);
      tryPush(x + 1, y);
      tryPush(x, y - 1);
      tryPush(x, y + 1);
    }
  };

  runFlood([[0.01, 0.01], [0.99, 0.01], [0.01, 0.99], [0.99, 0.99]]);
  for (const [sx, sy] of extraSeeds) {
    runFlood([[sx, sy]], {
      minX: Math.floor((sx - 0.06) * w),
      maxX: Math.floor((sx + 0.06) * w),
      minY: Math.floor(0.24 * h),
      maxY: Math.floor(0.405 * h)
    });
  }

  // Soft 1px boundary feather
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (d[idx * 4 + 3] > 0) {
        const bgN =
          (d[(idx - 1) * 4 + 3] === 0 ? 1 : 0) +
          (d[(idx + 1) * 4 + 3] === 0 ? 1 : 0) +
          (d[(idx - w) * 4 + 3] === 0 ? 1 : 0) +
          (d[(idx + w) * 4 + 3] === 0 ? 1 : 0);
        if (bgN > 0) d[idx * 4 + 3] = Math.max(85, 255 - bgN * 44);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;

  return { tex, aspect: w / h };
}

/**
 * Creates a static, non-deforming character mesh with golden-hour color integration,
 * subtle edge rim lighting, soft focus-pull haze, and contact + directional ground shadow.
 */
export function createGroundedCharacter({ tex, aspect }, height = 2.65, opts = {}) {
  const group = new THREE.Group();
  const width = height * aspect;

  const uniforms = {
    uMap: { value: tex },
    uWarmth: { value: opts.warmth ?? 0.14 },
    uRimStrength: { value: opts.rim ?? 0.24 },
    uRimSide: { value: opts.rimSide ?? -1.0 },
    uHaze: { value: opts.haze ?? 0.0 }
  };

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uWarmth;
      uniform float uRimStrength;
      uniform float uRimSide;
      uniform float uHaze;
      varying vec2 vUv;

      void main() {
        vec4 c = texture2D(uMap, vUv);
        if (c.a < 0.04) discard;

        // Subtle golden-hour color matching without altering facial tones
        vec3 goldenTint = vec3(1.06, 0.98, 0.88);
        vec3 col = mix(c.rgb, c.rgb * goldenTint, uWarmth);

        // Edge-only warm sunlight rim
        float edge = smoothstep(0.15, 0.85, (vUv.x - 0.5) * uRimSide + 0.5);
        col += vec3(1.0, 0.78, 0.48) * edge * uRimStrength * 0.22;

        // Depth-of-field / atmospheric haze pull
        vec3 hazeCol = vec3(0.92, 0.76, 0.58);
        col = mix(col, hazeCol, uHaze * 0.45);

        gl_FragColor = vec4(col, c.a);
      }
    `
  });

  const charMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  charMesh.position.y = height / 2;
  group.add(charMesh);

  // Soft contact shadow + long directional golden-hour shadow on corridor floor
  const shCanvas = document.createElement("canvas");
  shCanvas.width = 256;
  shCanvas.height = 256;
  const sc = shCanvas.getContext("2d");
  const g1 = sc.createRadialGradient(128, 128, 8, 128, 128, 96);
  g1.addColorStop(0, "rgba(28, 14, 10, 0.52)");
  g1.addColorStop(0.55, "rgba(38, 20, 12, 0.2)");
  g1.addColorStop(1, "rgba(38, 20, 12, 0)");
  sc.fillStyle = g1;
  sc.fillRect(0, 0, 256, 256);
  const shTex = new THREE.CanvasTexture(shCanvas);

  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.95, width * 0.55),
    new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, 0.005, 0.02);
  group.add(contactShadow);

  const longShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.7, height * 0.95),
    new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.42, depthWrite: false })
  );
  longShadow.rotation.x = -Math.PI / 2;
  longShadow.rotation.z = opts.shadowAngle ?? -0.55;
  longShadow.position.set(opts.shadowOffsetX ?? 0.55, 0.003, 0.35);
  group.add(longShadow);

  return { group, uniforms };
}

