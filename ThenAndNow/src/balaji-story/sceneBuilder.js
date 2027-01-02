import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { loadKeyedCharacter, createGroundedCharacter } from "./keying.js";

function createSoftCloudTexture() {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext("2d");
  const puffs = [
    [128, 128, 108, 0.55],
    [82, 138, 72, 0.42],
    [176, 134, 76, 0.42],
    [122, 92, 68, 0.36]
  ];
  for (const [x, y, r, a] of puffs) {
    const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    g.addColorStop(0, `rgba(255, 252, 245, ${a})`);
    g.addColorStop(0.55, `rgba(246, 242, 234, ${a * 0.45})`);
    g.addColorStop(1, "rgba(246, 242, 234, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createParticleTexture(tint = "255, 230, 175") {
  const cv = document.createElement("canvas");
  cv.width = 64;
  cv.height = 64;
  const ctx = cv.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, `rgba(${tint}, 0.95)`);
  g.addColorStop(0.45, `rgba(${tint}, 0.35)`);
  g.addColorStop(1, `rgba(${tint}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBackdropPlane(tex, width, height, z, yCenter = height * 0.5 - 0.8) {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, fog: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.position.set(0, yCenter, z);
  return mesh;
}

export async function buildStoryWorld(scene, isMobile) {
  const loader = new THREE.TextureLoader();

  const [
    gateTex,
    corridorTex,
    foodTex,
    theatreTex,
    raviData,
    swathineData
  ] = await Promise.all([
    loader.loadAsync("../assets/story/bg_saec_gate.jpg"),
    loader.loadAsync("../assets/story/bg_classroom_corridor.jpg"),
    loader.loadAsync("../assets/story/bg_food_street.jpg"),
    loader.loadAsync("../assets/story/bg_rakki_theatre.jpg"),
    loadKeyedCharacter("../assets/Ravi-Website/ravi-college.png", { maxDim: isMobile ? 1200 : 1600 }),
    loadKeyedCharacter("../assets/Swathine-Website/swathine-formal.webp", { maxDim: isMobile ? 1200 : 1600 })
  ]);

  // Lighting
  const hemi = new THREE.HemisphereLight(0xfff1d8, 0x3b2a20, 1.15);
  scene.add(hemi);
  const sunLight = new THREE.DirectionalLight(0xffdfb0, 1.45);
  sunLight.position.set(8, 16, 10);
  scene.add(sunLight);

  // 1. Photorealistic Sky Dome (Scene 01)
  const sky = new Sky();
  sky.scale.setScalar(500);
  const su = sky.material.uniforms;
  su.turbidity.value = 2.6;
  su.rayleigh.value = 0.9;
  su.mieCoefficient.value = 0.003;
  su.mieDirectionalG.value = 0.84;
  const sunVec = new THREE.Vector3().setFromSphericalCoords(
    1,
    THREE.MathUtils.degToRad(90 - 12),
    THREE.MathUtils.degToRad(202)
  );
  su.sunPosition.value.copy(sunVec);
  scene.add(sky);

  // 2. Layered Volumetric-Style Cloud Bank (Scene 01)
  const cloudTex = createSoftCloudTexture();
  const cloudGroup = new THREE.Group();
  const clouds = [];
  const cloudCount = isMobile ? 28 : 44;
  for (let i = 0; i < cloudCount; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: cloudTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72 + Math.random() * 0.24,
      color: i % 3 === 0 ? 0xfff5e4 : 0xf4f7fb
    });
    const w = 10 + Math.random() * 14;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.62), mat);
    mesh.position.set(
      (Math.random() - 0.5) * 34,
      6.8 + Math.random() * 14.5,
      -2 - Math.random() * 34
    );
    mesh.userData = {
      baseX: mesh.position.x,
      speed: 0.14 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2
    };
    cloudGroup.add(mesh);
    clouds.push(mesh);
  }
  scene.add(cloudGroup);

  // 3. Scene 02 — S.A. Engineering College Entrance (z: -12 to -28)
  const gateGroup = new THREE.Group();
  gateGroup.add(createBackdropPlane(gateTex, 26, 14.6, -28, 3.6));

  // Foreground sandstone gate pillars for depth occlusion as camera pushes in
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0xd9b38c,
    roughness: 0.85,
    metalness: 0.05
  });
  const leftGatePillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 6.2, 0.95), pillarMat);
  leftGatePillar.position.set(-2.35, 3.1, -17.5);
  const rightGatePillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 6.2, 0.95), pillarMat);
  rightGatePillar.position.set(2.35, 3.1, -17.5);
  gateGroup.add(leftGatePillar, rightGatePillar);

  const gateFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({ color: 0x6e5947, roughness: 0.92 })
  );
  gateFloor.rotation.x = -Math.PI / 2;
  gateFloor.position.set(0, 0, -20);
  gateGroup.add(gateFloor);
  scene.add(gateGroup);

  // 4. Transition Pillar Occluder between Gate & Corridor (z: -33.5)
  const wipePillar1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 8, 1.4), pillarMat);
  wipePillar1.position.set(1.15, 3.5, -33.5);
  scene.add(wipePillar1);

  // 5. Scene 03A — Sunlit College Corridor & Characters (z: -40 to -58)
  const corridorGroup = new THREE.Group();
  corridorGroup.add(createBackdropPlane(corridorTex, 24, 13.5, -58, 3.2));

  const corrFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 22),
    new THREE.MeshStandardMaterial({ color: 0x8f775d, roughness: 0.65, metalness: 0.08 })
  );
  corrFloor.rotation.x = -Math.PI / 2;
  corrFloor.position.set(0, 0, -48);
  corridorGroup.add(corrFloor);

  // Flanking 3D corridor pillars for genuine camera parallax
  for (let i = 0; i < 3; i++) {
    const pz = -42.5 - i * 3.8;
    const pLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.4, 14), pillarMat);
    pLeft.position.set(-2.25, 2.7, pz);
    const pRight = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.4, 14), pillarMat);
    pRight.position.set(2.25, 2.7, pz);
    corridorGroup.add(pLeft, pRight);
  }

  const raviCorridor = createGroundedCharacter(raviData, { height: 1.72, tint: 0xfff4e4 });
  raviCorridor.group.position.set(0.55, 0, -46.2);
  corridorGroup.add(raviCorridor.group);

  const swathineCorridor = createGroundedCharacter(swathineData, { height: 1.63, tint: 0xfff4e4 });
  swathineCorridor.group.position.set(-0.62, 0, -47.0);
  corridorGroup.add(swathineCorridor.group);
  scene.add(corridorGroup);

  // 6. Transition Pillar Occluder between Corridor & Food Street (z: -62.5)
  const darkPillarMat = new THREE.MeshStandardMaterial({ color: 0x2c221c, roughness: 0.9 });
  const wipePillar2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 8, 1.4), darkPillarMat);
  wipePillar2.position.set(-1.1, 3.5, -62.5);
  scene.add(wipePillar2);

  // 7. Scene 03B — Chennai College Food Street (z: -70 to -90)
  const foodGroup = new THREE.Group();
  foodGroup.add(createBackdropPlane(foodTex, 26, 14.6, -90, 3.4));
  const foodFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({ color: 0x3b312a, roughness: 0.88 })
  );
  foodFloor.rotation.x = -Math.PI / 2;
  foodFloor.position.set(0, 0, -79);
  foodGroup.add(foodFloor);

  const raviFood = createGroundedCharacter(raviData, { height: 1.72, tint: 0xffd7ad });
  raviFood.group.position.set(0.46, 0, -76.5);
  const swathineFood = createGroundedCharacter(swathineData, { height: 1.63, tint: 0xffd7ad });
  swathineFood.group.position.set(-0.48, 0, -76.8);
  foodGroup.add(raviFood.group, swathineFood.group);
  scene.add(foodGroup);

  // 8. Transition Occluder between Food Street & Rakki Theatre (z: -95)
  const wipePillar3 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 8, 1.4), darkPillarMat);
  wipePillar3.position.set(1.05, 3.5, -95);
  scene.add(wipePillar3);

  // 9. Scene 04 — Ambattur Rakki Theatre (z: -102 to -122)
  const theatreGroup = new THREE.Group();
  theatreGroup.add(createBackdropPlane(theatreTex, 26, 14.6, -122, 3.5));
  const theatreFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({ color: 0x322926, roughness: 0.82 })
  );
  theatreFloor.rotation.x = -Math.PI / 2;
  theatreFloor.position.set(0, 0, -112);
  theatreGroup.add(theatreFloor);
  scene.add(theatreGroup);

  // 10. Atmospheric Golden Dust Motes across all Scenes
  const dustCount = isMobile ? 160 : 280;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 14;
    dustPos[i * 3 + 1] = 0.4 + Math.random() * 5.5;
    dustPos[i * 3 + 2] = -12 - Math.random() * 105;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    map: createParticleTexture("255, 224, 160"),
    size: 0.14,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  function update(elapsed) {
    for (const c of clouds) {
      c.position.x = c.userData.baseX + Math.sin(elapsed * c.userData.speed + c.userData.phase) * 1.1;
    }
    dustPoints.position.y = Math.sin(elapsed * 0.45) * 0.15;

    // Subtle natural breathing on characters
    const breath = 1 + Math.sin(elapsed * 1.7) * 0.006;
    raviCorridor.mesh.scale.y = breath;
    swathineCorridor.mesh.scale.y = 1 + Math.sin(elapsed * 1.7 + 1.1) * 0.006;
    raviFood.mesh.scale.y = breath;
    swathineFood.mesh.scale.y = 1 + Math.sin(elapsed * 1.7 + 1.1) * 0.006;
  }

  return {
    hemi,
    sunLight,
    raviCorridor,
    swathineCorridor,
    raviFood,
    swathineFood,
    update
  };
}

