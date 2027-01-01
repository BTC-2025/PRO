import * as THREE from "three";

function createStoneTexture() {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 512;
  const c = cv.getContext("2d");
  const g = c.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, "#d9c2a3");
  g.addColorStop(0.5, "#ccb08e");
  g.addColorStop(1, "#bfa07c");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) {
    c.fillStyle = i % 2 ? "rgba(90,62,38,0.06)" : "rgba(255,244,226,0.07)";
    c.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createFloorTexture() {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = 512;
  const c = cv.getContext("2d");
  c.fillStyle = "#8c6b53";
  c.fillRect(0, 0, 1024, 512);

  // Subtle stone tile grid
  c.strokeStyle = "rgba(45, 28, 18, 0.22)";
  c.lineWidth = 2;
  for (let x = 0; x <= 1024; x += 64) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 512); c.stroke();
  }
  for (let y = 0; y <= 512; y += 64) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke();
  }

  // Diagonal golden-hour sunlight & long pillar shadows across corridor floor
  c.fillStyle = "rgba(255, 208, 138, 0.28)";
  for (let x = -200; x < 1100; x += 220) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + 125, 0);
    c.lineTo(x + 310, 512);
    c.lineTo(x + 185, 512);
    c.closePath();
    c.fill();
  }

  for (let i = 0; i < 16000; i++) {
    c.fillStyle = i % 2 ? "rgba(35,20,12,0.06)" : "rgba(255,232,195,0.05)";
    c.fillRect(Math.random() * 1024, Math.random() * 512, 2, 2);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSunbeamTexture() {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 512;
  const c = cv.getContext("2d");
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "rgba(255, 224, 165, 0.24)");
  g.addColorStop(0.55, "rgba(255, 202, 128, 0.1)");
  g.addColorStop(1, "rgba(255, 190, 115, 0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 512);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildCollegeEnvironment(campusTex, isMobile) {
  const env = new THREE.Group();
  const stoneTex = createStoneTexture();
  const floorTex = createFloorTexture();
  const beamTex = createSunbeamTexture();

  // Golden-hour lighting
  env.add(new THREE.HemisphereLight(0xffe7c4, 0x4d3228, 1.3));
  const sun = new THREE.DirectionalLight(0xffcf8b, 2.1);
  sun.position.set(-7, 6, -4);
  env.add(sun);
  const fill = new THREE.DirectionalLight(0xffe6d0, 0.7);
  fill.position.set(3, 3, 6);
  env.add(fill);

  // Distant campus courtyard backdrop (layered behind corridor for parallax)
  const bgPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 18),
    new THREE.MeshBasicMaterial({ map: campusTex, color: 0xf6d5b2 })
  );
  bgPlane.position.set(-2.5, 4.2, -13);
  env.add(bgPlane);

  // Corridor stone floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 14),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85, metalness: 0.04 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-2.5, 0, -1.5);
  env.add(floor);

  // Corridor ceiling overhang
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 8),
    new THREE.MeshStandardMaterial({ color: 0x6b4b3a, roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(-2.5, 4.6, 0.5);
  env.add(ceiling);

  // Architectural corridor pillars
  const pillarMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.82 });
  const makePillar = (x, z, r = 0.34, h = 5.0) => {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r, h, 24), pillarMat);
    shaft.position.y = h / 2;
    g.add(shaft);
    const base = new THREE.Mesh(new THREE.BoxGeometry(r * 2.5, 0.28, r * 2.5), pillarMat);
    base.position.y = 0.14;
    g.add(base);
    g.position.set(x, 0, z);
    env.add(g);
    return g;
  };

  // Background corridor colonnade
  for (const x of [-10.5, -7.2, -4.0, -0.8, 2.5]) {
    makePillar(x, -3.2, 0.28, 4.8);
  }

  // Hero Foreground Wipe Pillar (passes cleanly across camera lens during Scene 1 -> Scene 2 pan)
  const wipePillar = makePillar(-2.45, 2.75, 0.92, 5.6);

  // Diagonal golden sunbeams
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
  for (const [bx, bz] of [[0.2, -1.6], [-5.4, -1.8], [-7.2, -2.2]]) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 6.2), beamMat);
    beam.position.set(bx, 2.4, bz);
    beam.rotation.z = -0.34;
    env.add(beam);
  }

  // Soft golden backlight glow behind Swathine (Scene 2)
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = 256;
  glowCanvas.height = 256;
  const gc = glowCanvas.getContext("2d");
  const gg = gc.createRadialGradient(128, 128, 12, 128, 128, 128);
  gg.addColorStop(0, "rgba(255, 224, 168, 0.68)");
  gg.addColorStop(0.5, "rgba(255, 190, 120, 0.22)");
  gg.addColorStop(1, "rgba(255, 180, 110, 0)");
  gc.fillStyle = gg;
  gc.fillRect(0, 0, 256, 256);
  const backGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 4.4),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(glowCanvas),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  backGlow.position.set(-5.8, 1.85, -2.2);
  env.add(backGlow);

  // Subtle floating golden dust motes
  const dustCount = isMobile ? 120 : 220;
  const dustPos = new Float32Array(dustCount * 3);
  const dustSeeds = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = -10 + Math.random() * 14;
    dustPos[i * 3 + 1] = 0.2 + Math.random() * 3.8;
    dustPos[i * 3 + 2] = -3.5 + Math.random() * 5.0;
    dustSeeds[i] = Math.random() * 6.283;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(dustSeeds, 1));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aSeed;
      uniform float uTime;
      varying float vS;
      void main() {
        vS = aSeed;
        vec3 p = position;
        p.x += sin(uTime * 0.35 + aSeed) * 0.18;
        p.y += cos(uTime * 0.45 + aSeed) * 0.14;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (${isMobile ? "14.0" : "18.0"} / -mv.z) * (0.6 + 0.4 * sin(uTime * 1.6 + aSeed));
      }
    `,
    fragmentShader: `
      varying float vS;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = pow(1.0 - d * 2.0, 2.0) * 0.55;
        gl_FragColor = vec4(1.0, 0.87, 0.64, a);
      }
    `
  });
  env.add(new THREE.Points(dustGeo, dustMat));

  // Swaying courtyard leaves (top-left canopy near Swathine & background)
  const leafCount = isMobile ? 22 : 38;
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.06, 0.12, 0, 0.24);
  leafShape.quadraticCurveTo(-0.06, 0.12, 0, 0);
  const leaves = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(leafShape, 5),
    new THREE.MeshStandardMaterial({ color: 0x4f743f, roughness: 0.7, side: THREE.DoubleSide }),
    leafCount
  );
  const leafData = Array.from({ length: leafCount }, () => ({
    x: -9.5 + Math.random() * 11,
    y: 2.9 + Math.random() * 1.5,
    z: -4.8 + Math.random() * 3.5,
    phase: Math.random() * 6.28
  }));
  env.add(leaves);

  // Subtle falling flower petals around Scene 2 (Swathine)
  const petalCount = isMobile ? 20 : 34;
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(0.045, 0.08, 0.045, 0.18, 0, 0.22);
  petalShape.bezierCurveTo(-0.045, 0.18, -0.045, 0.08, 0, 0);
  const petals = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(petalShape, 5),
    new THREE.MeshStandardMaterial({ color: 0xf4b6b8, roughness: 0.55, side: THREE.DoubleSide, transparent: true, opacity: 0.82 }),
    petalCount
  );
  const petalData = Array.from({ length: petalCount }, () => ({
    x: -8.2 + Math.random() * 4.8,
    y: Math.random() * 4.2,
    z: -2.6 + Math.random() * 2.4,
    speed: 0.25 + Math.random() * 0.25,
    phase: Math.random() * 6.28
  }));
  env.add(petals);

  const dummy = new THREE.Object3D();

  return {
    group: env,
    wipePillar,
    update(t, dt) {
      dustMat.uniforms.uTime.value = t;
      for (let i = 0; i < leafCount; i++) {
        const l = leafData[i];
        dummy.position.set(l.x, l.y, l.z);
        dummy.rotation.set(0.4 + Math.sin(t * 1.2 + l.phase) * 0.22, l.phase, Math.cos(t * 1.0 + l.phase) * 0.28);
        dummy.updateMatrix();
        leaves.setMatrixAt(i, dummy.matrix);
      }
      leaves.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < petalCount; i++) {
        const p = petalData[i];
        p.y -= p.speed * dt;
        if (p.y < 0.05) p.y = 4.2;
        dummy.position.set(p.x + Math.sin(t * 0.9 + p.phase) * 0.25, p.y, p.z);
        dummy.rotation.set(t * 0.8 + p.phase, t * 0.6, p.phase);
        dummy.updateMatrix();
        petals.setMatrixAt(i, dummy.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    }
  };
}

