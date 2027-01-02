import * as THREE from "three";

export function loadKeyedCharacter(url, { maxDim = 1600, hasAlpha = false } = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);

      if (!hasAlpha) {
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        let transparentCorners = 0;
        const corners = [0, (w - 1) * 4, ((h - 1) * w) * 4, (h * w - 1) * 4];
        for (const c of corners) {
          if (d[c + 3] < 20) transparentCorners++;
        }

        // Only run black-background keying if image doesn't already carry transparency
        if (transparentCorners < 2) {
          for (let i = 0; i < d.length; i += 4) {
            const maxC = Math.max(d[i], d[i + 1], d[i + 2]);
            if (maxC < 12) {
              d[i + 3] = 0;
            } else if (maxC < 34) {
              const t = (maxC - 12) / 22;
              d[i + 3] = Math.round(d[i + 3] * t * t);
            }
          }
          ctx.putImageData(imgData, 0, 0);
        }
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      resolve({ texture: tex, aspect: w / h });
    };
    img.onerror = reject;
    img.src = url;
  });
}

function createContactShadowTexture() {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext("2d");
  const g = ctx.createRadialGradient(128, 64, 8, 128, 64, 118);
  g.addColorStop(0, "rgba(18, 10, 4, 0.62)");
  g.addColorStop(0.5, "rgba(18, 10, 4, 0.28)");
  g.addColorStop(1, "rgba(18, 10, 4, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const sharedShadowTex = createContactShadowTexture();

export function createGroundedCharacter(keyedData, { height = 1.72, tint = 0xfff3e2 } = {}) {
  const group = new THREE.Group();
  const width = height * keyedData.aspect;

  const mat = new THREE.MeshBasicMaterial({
    map: keyedData.texture,
    transparent: true,
    alphaTest: 0.04,
    color: new THREE.Color(tint),
    depthWrite: true
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.position.y = height * 0.5;
  group.add(mesh);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: sharedShadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.85
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.92, width * 0.42), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.012;
  group.add(shadow);

  return { group, mesh, mat, shadow };
}

