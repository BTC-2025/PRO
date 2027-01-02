import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

function prepRepeat(tex, rx, ry, isColor = false) {
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 4;
  return tex;
}

function normalizeModel(scene, targetHeight) {
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene);
  const size = new THREE.Vector3();
  box.getSize(size);
  const scale = targetHeight / Math.max(0.01, size.y);
  scene.scale.setScalar(scale);
  scene.updateMatrixWorld(true);
  const box2 = new THREE.Box3().setFromObject(scene);
  scene.position.y -= box2.min.y;
  scene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return scene;
}

export async function buildExperienceEnvironment(renderer, scene, isMobile) {
  const root = new THREE.Group();
  const texLoader = new THREE.TextureLoader();
  const gltfLoader = new GLTFLoader();

  // 1. Physical Atmospheric Sky (Golden Early Morning)
  const sky = new Sky();
  sky.scale.setScalar(450);
  const skyUniforms = sky.material.uniforms;
  skyUniforms.turbidity.value = 3.2;
  skyUniforms.rayleigh.value = 1.15;
  skyUniforms.mieCoefficient.value = 0.003;
  skyUniforms.mieDirectionalG.value = 0.82;

  const sunVec = new THREE.Vector3();
  const phi = THREE.MathUtils.degToRad(90 - 7.5);
  const theta = THREE.MathUtils.degToRad(220);
  sunVec.setFromSphericalCoords(1, phi, theta);
  skyUniforms.sunPosition.value.copy(sunVec);
  root.add(sky);

  // 2. Local CC0 Poly Haven Sunrise HDRI
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const hdrTex = await new RGBELoader().loadAsync("assets/sunrise.hdr");
    hdrTex.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pmrem.fromEquirectangular(hdrTex).texture;
    scene.environmentIntensity = 0.72;
    hdrTex.dispose();
    pmrem.dispose();
  } catch {
    // Graceful fallback
  }

  // 3. Directional Golden Sunlight + Shadows
  scene.add(new THREE.HemisphereLight(0xffe9c9, 0x3b4a2e, 0.85));
  const sunLight = new THREE.DirectionalLight(0xffd296, 2.3);
  sunLight.position.copy(sunVec).multiplyScalar(36);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 85;
  sunLight.shadow.camera.left = -16;
  sunLight.shadow.camera.right = 16;
  sunLight.shadow.camera.top = 16;
  sunLight.shadow.camera.bottom = -16;
  sunLight.shadow.bias = -0.0004;
  root.add(sunLight);

  // 4. Layered Morning Clouds
  const cloudMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime; varying vec2 vUv;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
      float fbm(vec2 p){float v=0.0;float a=0.5;for(int i=0;i<4;i++){v+=a*noise(p);p*=2.05;a*=0.5;}return v;}
      void main(){
        vec2 c=vUv-0.5;
        float radial=1.0-smoothstep(0.18,0.5,length(c*vec2(0.95,1.35)));
        float n=fbm(vUv*4.2+vec2(uTime*0.015,0.0));
        float alpha=radial*smoothstep(0.32,0.78,n)*0.56;
        vec3 col=mix(vec3(0.74,0.68,0.72),vec3(1.0,0.89,0.72),smoothstep(0.35,0.85,vUv.y+n*0.2));
        gl_FragColor=vec4(col,alpha);
      }
    `
  });
  for (const [x, y, z, w, h] of [
    [-6.5, 11.8, 14, 14, 6.5],
    [6.5, 11.2, 10, 14, 6.5],
    [-8.0, 10.5, -8, 18, 8],
    [8.0, 11.0, -14, 18, 8]
  ]) {
    const cm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cloudMat);
    cm.position.set(x, y, z);
    root.add(cm);
  }

  // 5. Load all CC0 Poly Haven PBR Textures + GLTF Models in parallel
  const [
    grassDiff, grassNorm, grassRough,
    roadDiff, roadNorm, roadRough,
    plasterDiff, plasterNorm, plasterRough,
    barkDiff, barkNorm, barkRough,
    jacarandaGltf, smallTreeGltf, gateGltf, grassTuftGltf
  ] = await Promise.all([
    texLoader.loadAsync("assets/grass_diff.jpg"),
    texLoader.loadAsync("assets/grass_norm.jpg"),
    texLoader.loadAsync("assets/grass_rough.jpg"),
    texLoader.loadAsync("assets/road_diff.jpg"),
    texLoader.loadAsync("assets/road_norm.jpg"),
    texLoader.loadAsync("assets/road_rough.jpg"),
    texLoader.loadAsync("assets/plaster_diff.jpg"),
    texLoader.loadAsync("assets/plaster_norm.jpg"),
    texLoader.loadAsync("assets/plaster_rough.jpg"),
    texLoader.loadAsync("assets/bark_diff.jpg"),
    texLoader.loadAsync("assets/bark_norm.jpg"),
    texLoader.loadAsync("assets/bark_rough.jpg"),
    gltfLoader.loadAsync("assets/models/jacaranda_tree/jacaranda_tree_1k.gltf"),
    gltfLoader.loadAsync("assets/models/tree_small_02/tree_small_02_1k.gltf"),
    gltfLoader.loadAsync("assets/models/large_iron_gate/large_iron_gate_1k.gltf"),
    gltfLoader.loadAsync("assets/models/grass_bermuda_01/grass_bermuda_01_1k.gltf")
  ]);

  // 6. PBR Terrain & Cobblestone Pathway
  const groundGeo = new THREE.PlaneGeometry(180, 180, 48, 48);
  const gPos = groundGeo.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    const gx = gPos.getX(i);
    const gz = gPos.getY(i);
    const avenueMask = THREE.MathUtils.smoothstep(Math.abs(gx), 4.2, 16.0);
    const hill = (Math.sin(gx * 0.08) * Math.cos(gz * 0.08) * 1.6 + Math.sin(gx * 0.2) * 0.45) * avenueMask;
    gPos.setZ(i, hill);
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(
    groundGeo,
    new THREE.MeshStandardMaterial({
      map: prepRepeat(grassDiff, 24, 24, true),
      normalMap: prepRepeat(grassNorm, 24, 24),
      roughnessMap: prepRepeat(grassRough, 24, 24),
      roughness: 0.92
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  root.add(ground);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 92),
    new THREE.MeshStandardMaterial({
      map: prepRepeat(roadDiff, 2, 24, true),
      normalMap: prepRepeat(roadNorm, 2, 24),
      roughnessMap: prepRepeat(roadRough, 2, 24),
      roughness: 0.85
    })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, -32);
  road.receiveShadow = true;
  root.add(road);

  // 7. Realistic CC0 3D Trees (Jacaranda & Small Trees) + Grass Tufts
  const jacarandaProto = normalizeModel(jacarandaGltf.scene, 6.8);
  const smallTreeProto = normalizeModel(smallTreeGltf.scene, 4.9);
  const grassProto = normalizeModel(grassTuftGltf.scene, 0.48);

  const treeSpots = isMobile
    ? [
        [-5.2, -10], [5.4, -12],
        [-5.6, -24], [5.8, -26],
        [-6.2, -38], [6.4, -39]
      ]
    : [
        [-5.2, -8], [5.4, -10],
        [-5.6, -20], [5.8, -22],
        [-6.0, -32], [6.2, -34],
        [-6.6, -41], [6.6, -41]
      ];

  treeSpots.forEach(([x, z], idx) => {
    const clone = (idx % 2 === 0 ? jacarandaProto : smallTreeProto).clone();
    clone.position.set(x, 0, z);
    clone.rotation.y = (idx * 1.7) % (Math.PI * 2);
    const s = 0.9 + (idx % 3) * 0.08;
    clone.scale.multiplyScalar(s);
    clone.traverse((o) => {
      if (o.isMesh) o.castShadow = false;
    });
    root.add(clone);
  });

  // Roadside grass tufts
  const tuftCount = isMobile ? 8 : 12;
  for (let i = 0; i < tuftCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tuft = grassProto.clone();
    tuft.position.set(side * (3.35 + (i % 3) * 0.25), 0, -4 - i * 3.0);
    tuft.rotation.y = i * 1.2;
    tuft.traverse((o) => {
      if (o.isMesh) o.castShadow = false;
    });
    root.add(tuft);
  }

  // 8. Foreground Detailed Tree Branch (CC0 Bark PBR)
  const branchGroup = new THREE.Group();
  const branchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.2, 4.15, 0.25),
    new THREE.Vector3(1.05, 4.02, 0.12),
    new THREE.Vector3(0.05, 3.96, 0.0),
    new THREE.Vector3(-0.75, 4.08, -0.18)
  ]);
  const branchGeo = new THREE.TubeGeometry(branchCurve, 28, 0.085, 12, false);
  const bPos = branchGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const t = THREE.MathUtils.clamp((2.2 - x) / 2.95, 0, 1);
    const center = branchCurve.getPoint(t);
    const scale = 1.0 - t * 0.55;
    bPos.setXYZ(
      i,
      center.x + (bPos.getX(i) - center.x) * scale,
      center.y + (bPos.getY(i) - center.y) * scale,
      center.z + (bPos.getZ(i) - center.z) * scale
    );
  }
  branchGeo.computeVertexNormals();
  const branchMesh = new THREE.Mesh(
    branchGeo,
    new THREE.MeshStandardMaterial({
      map: prepRepeat(barkDiff, 3, 1, true),
      normalMap: prepRepeat(barkNorm, 3, 1),
      roughnessMap: prepRepeat(barkRough, 3, 1),
      roughness: 0.92
    })
  );
  branchMesh.castShadow = true;
  branchMesh.receiveShadow = true;
  branchGroup.add(branchMesh);

  const leafCount = 26;
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.045, 0.09, 0, 0.19);
  leafShape.quadraticCurveTo(-0.045, 0.09, 0, 0);
  const branchLeaves = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(leafShape, 5),
    new THREE.MeshStandardMaterial({ color: 0x4b7438, roughness: 0.65, side: THREE.DoubleSide }),
    leafCount
  );
  branchLeaves.castShadow = true;
  const leafAnchors = Array.from({ length: leafCount }, (_, i) => {
    const t = i < 6 ? 0.08 + i * 0.04 : 0.62 + (i - 6) * 0.018;
    const pt = branchCurve.getPoint(Math.min(0.98, t));
    return {
      x: pt.x + (Math.random() - 0.5) * 0.14,
      y: pt.y + (Math.random() - 0.5) * 0.1,
      z: pt.z + (Math.random() - 0.5) * 0.14,
      phase: Math.random() * 6.28
    };
  });
  branchGroup.add(branchLeaves);
  root.add(branchGroup);

  // 9. Distant Flying Birds & Subtle Floating Morning Dust
  const birdCount = 7;
  const distantBirds = [];
  for (let i = 0; i < birdCount; i++) {
    const bg = new THREE.Group();
    const wGeo = new THREE.PlaneGeometry(0.32, 0.09);
    const wMat = new THREE.MeshBasicMaterial({ color: 0x2c2420, side: THREE.DoubleSide });
    const lw = new THREE.Mesh(wGeo, wMat); lw.position.x = -0.16;
    const rw = new THREE.Mesh(wGeo, wMat); rw.position.x = 0.16;
    bg.add(lw, rw);
    bg.position.set(-12 + i * 4.2, 8.8 + (i % 3) * 1.3, -24 - i * 3);
    root.add(bg);
    distantBirds.push({ group: bg, lw, rw, phase: i * 1.3, baseX: bg.position.x });
  }

  const dustCount = isMobile ? 80 : 150;
  const dPos = new Float32Array(dustCount * 3);
  const dSeed = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    dPos[i * 3] = (Math.random() - 0.5) * 10;
    dPos[i * 3 + 1] = 2.0 + Math.random() * 4.5;
    dPos[i * 3 + 2] = -6 + Math.random() * 9;
    dSeed[i] = Math.random() * 6.28;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(dSeed, 1));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `attribute float aSeed; uniform float uTime; void main(){ vec3 p=position; p.x+=sin(uTime*0.35+aSeed)*0.18; p.y+=cos(uTime*0.4+aSeed)*0.12; vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=(${isMobile ? "10.0" : "13.0"}/-mv.z); }`,
    fragmentShader: `void main(){ float d=length(gl_PointCoord-0.5); if(d>0.5)discard; gl_FragColor=vec4(1.0,0.9,0.72,pow(1.0-d*2.0,2.0)*0.42); }`
  });
  root.add(new THREE.Points(dustGeo, dustMat));

  // 10. Detailed South Indian Engineering College Entrance Gate (CC0 Plaster PBR + CC0 Iron Gate GLTF)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -44);

  const plasterMat = new THREE.MeshStandardMaterial({
    map: prepRepeat(plasterDiff, 2, 2, true),
    normalMap: prepRepeat(plasterNorm, 2, 2),
    roughnessMap: prepRepeat(plasterRough, 2, 2),
    color: 0xf2e4ce,
    roughness: 0.84
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x7d3230, roughness: 0.72 });

  for (const side of [-1, 1]) {
    // Stepped stone pillar base + shaft + terracotta cornice
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 1.55), trimMat);
    base.position.set(side * 3.8, 0.275, 0);
    gateGroup.add(base);

    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 4.4, 1.18), plasterMat);
    pillar.position.set(side * 3.8, 2.7, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    gateGroup.add(pillar);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.36, 1.48), trimMat);
    cap.position.set(side * 3.8, 5.05, 0);
    gateGroup.add(cap);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 2.3, 0.5), plasterMat);
    wall.position.set(side * 11.4, 1.15, 0);
    wall.receiveShadow = true;
    gateGroup.add(wall);

    const wallCoping = new THREE.Mesh(new THREE.BoxGeometry(14.1, 0.16, 0.62), trimMat);
    wallCoping.position.set(side * 11.4, 2.35, 0);
    gateGroup.add(wallCoping);
  }

  // Stepped Archway Pediment
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.95, 0.95), plasterMat);
  archBeam.position.set(0, 5.45, 0);
  archBeam.castShadow = true;
  gateGroup.add(archBeam);

  const pediment = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.65, 1.05), trimMat);
  pediment.position.set(0, 6.22, 0);
  gateGroup.add(pediment);

  // Real CC0 Wrought-Iron Gate Model
  const ironGate = normalizeModel(gateGltf.scene, 3.25);
  ironGate.position.set(0, 0, 0.1);
  gateGroup.add(ironGate);

  // Distant South Indian College Main Building (multi-tier veranda facade)
  const bldgGroup = new THREE.Group();
  bldgGroup.position.set(0, 0, -22);
  const bldgBody = new THREE.Mesh(new THREE.BoxGeometry(26, 8.8, 7), plasterMat);
  bldgBody.position.y = 4.4;
  bldgGroup.add(bldgBody);
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.55, 7.6), trimMat);
  roofTrim.position.y = 9.05;
  bldgGroup.add(roofTrim);
  for (let i = -3; i <= 3; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 7.8, 12), plasterMat);
    col.position.set(i * 3.4, 3.9, 3.7);
    bldgGroup.add(col);
  }
  gateGroup.add(bldgGroup);

  root.add(gateGroup);

  const dummy = new THREE.Object3D();
  const perchPos = branchCurve.getPoint(0.66);

  return {
    root,
    perchPos,
    gateEntrancePos: new THREE.Vector3(0, 2.3, -34.5),
    update(t) {
      cloudMat.uniforms.uTime.value = t;
      dustMat.uniforms.uTime.value = t;

      for (let i = 0; i < leafCount; i++) {
        const l = leafAnchors[i];
        dummy.position.set(l.x, l.y, l.z);
        dummy.rotation.set(0.35 + Math.sin(t * 1.9 + l.phase) * 0.2, l.phase, Math.cos(t * 1.6 + l.phase) * 0.24);
        dummy.updateMatrix();
        branchLeaves.setMatrixAt(i, dummy.matrix);
      }
      branchLeaves.instanceMatrix.needsUpdate = true;

      for (const b of distantBirds) {
        const flap = Math.sin(t * 6.5 + b.phase) * 0.45;
        b.lw.rotation.z = flap;
        b.rw.rotation.z = -flap;
        b.group.position.x = b.baseX + Math.sin(t * 0.18 + b.phase) * 3.5;
      }
    }
  };
}
