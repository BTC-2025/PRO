import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";

function prepRepeat(tex, rx, ry, isColor = false) {
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 4;
  return tex;
}

function createSunbeamTexture() {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 512;
  const c = cv.getContext("2d");
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "rgba(255, 226, 168, 0.22)");
  g.addColorStop(0.55, "rgba(255, 202, 130, 0.09)");
  g.addColorStop(1, "rgba(255, 190, 115, 0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 512);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorSunlightOverlay() {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = 512;
  const c = cv.getContext("2d");
  c.fillStyle = "rgba(72, 48, 34, 0.35)";
  c.fillRect(0, 0, 1024, 512);
  c.fillStyle = "rgba(255, 214, 146, 0.36)";
  for (let x = -200; x < 1200; x += 210) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + 120, 0);
    c.lineTo(x + 310, 512);
    c.lineTo(x + 190, 512);
    c.closePath();
    c.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function buildCollegeEnvironment(campusTex, isMobile) {
  const env = new THREE.Group();
  const texLoader = new THREE.TextureLoader();

  // Load real CC0 Poly Haven PBR textures for pillars & corridor floor
  const [plasterDiff, plasterNorm, plasterRough, roadDiff, roadNorm, roadRough] = await Promise.all([
    texLoader.loadAsync("../experience/assets/plaster_diff.jpg"),
    texLoader.loadAsync("../experience/assets/plaster_norm.jpg"),
    texLoader.loadAsync("../experience/assets/plaster_rough.jpg"),
    texLoader.loadAsync("../experience/assets/road_diff.jpg"),
    texLoader.loadAsync("../experience/assets/road_norm.jpg"),
    texLoader.loadAsync("../experience/assets/road_rough.jpg")
  ]);

  // 1. Photorealistic Blue Morning Sky Dome (Scene 01 - 03)
  const sky = new Sky();
  sky.scale.setScalar(400);
  const su = sky.material.uniforms;
  su.turbidity.value = 2.4;
  su.rayleigh.value = 0.85;
  su.mieCoefficient.value = 0.0025;
  su.mieDirectionalG.value = 0.82;
  const sunVec = new THREE.Vector3().setFromSphericalCoords(
    1,
    THREE.MathUtils.degToRad(90 - 11),
    THREE.MathUtils.degToRad(208)
  );
  su.sunPosition.value.copy(sunVec);
  env.add(sky);

  // 2. Layered Volumetric-Style White Clouds (Scene 01 - 03)
  const cloudMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uSeed: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime;
      uniform float uSeed;
      varying vec2 vUv;

      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){
        vec2 i=floor(p); vec2 f=fract(p);
        vec2 u=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
      }
      float fbm(vec2 p){
        float v=0.0; float a=0.52;
        for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.04; a*=0.5; }
        return v;
      }

      void main(){
        vec2 c = vUv - 0.5;
        float radial = 1.0 - smoothstep(0.14, 0.5, length(c * vec2(0.88, 1.32)));
        float n = fbm(vUv * 3.8 + vec2(uTime * 0.018 + uSeed, uSeed * 0.4));
        float alpha = radial * smoothstep(0.28, 0.78, n) * 0.88;
        vec3 shadowCol = vec3(0.76, 0.82, 0.90);
        vec3 brightCol = vec3(1.0, 0.98, 0.93);
        vec3 goldEdge = vec3(1.0, 0.90, 0.74);
        vec3 col = mix(shadowCol, brightCol, smoothstep(0.28, 0.82, vUv.y + n * 0.25));
        col = mix(col, goldEdge, smoothstep(0.55, 0.95, 1.0 - vUv.x) * 0.22);
        gl_FragColor = vec4(col, alpha);
      }
    `
  });

  const cloudGroup = new THREE.Group();
  const cloudSpecs = [
    [-4.5, 16.5, -2.5, 24, 10, 0.0],
    [5.0, 15.2, -5.5, 26, 11, 1.7],
    [-1.2, 13.8, -9.0, 32, 13, 3.1],
    [3.8, 12.2, 0.5, 22, 9.5, 4.4],
    [-5.2, 11.4, 2.0, 20, 9.0, 5.9],
    [0.0, 9.6, -3.0, 34, 14, 7.2]
  ];
  const cloudMeshes = [];
  for (const [x, y, z, w, h, seed] of cloudSpecs) {
    const m = cloudMat.clone();
    m.uniforms.uSeed.value = seed;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    plane.position.set(x, y, z);
    cloudGroup.add(plane);
    cloudMeshes.push({ plane, baseX: x, speed: 0.06 + (seed % 3) * 0.02, mat: m });
  }
  env.add(cloudGroup);

  // 3. Golden-Hour College Lighting
  env.add(new THREE.HemisphereLight(0xffe7c4, 0x4d3228, 1.28));
  const sun = new THREE.DirectionalLight(0xffcf8b, 2.15);
  sun.position.set(-7, 6, -4);
  env.add(sun);
  const fill = new THREE.DirectionalLight(0xffe8d6, 0.68);
  fill.position.set(3, 3, 6);
  env.add(fill);

  // 4. College Courtyard Backdrop (wide 56x20 centered at x=0, kept cleanly below the Scene 01-02 cloud deck)
  const bgPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(56, 20),
    new THREE.MeshBasicMaterial({ map: campusTex, color: 0xf6d8b8 })
  );
  bgPlane.position.set(0, 4.2, -14);
  env.add(bgPlane);

  // 5. Upgraded Corridor Stone Floor (CC0 Cobblestone PBR + Golden-Hour Sunlight Overlay)
  const floorMat = new THREE.MeshStandardMaterial({
    map: prepRepeat(roadDiff, 10, 4, true),
    normalMap: prepRepeat(roadNorm, 10, 4),
    roughnessMap: prepRepeat(roadRough, 10, 4),
    color: 0xd8b99a,
    roughness: 0.86
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(56, 18), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -2.5);
  env.add(floor);

  const sunOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(56, 18),
    new THREE.MeshBasicMaterial({
      map: createFloorSunlightOverlay(),
      transparent: true,
      depthWrite: false
    })
  );
  sunOverlay.rotation.x = -Math.PI / 2;
  sunOverlay.position.set(0, 0.004, -2.5);
  env.add(sunOverlay);

  // Corridor ceiling overhang
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(56, 10),
    new THREE.MeshStandardMaterial({ color: 0x6b4b3a, roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 4.9, -0.5);
  env.add(ceiling);

  // 6. Upgraded Architectural Pillars (CC0 Plaster PBR + Stepped Bases & Capitals)
  const pillarMat = new THREE.MeshStandardMaterial({
    map: prepRepeat(plasterDiff, 1, 2, true),
    normalMap: prepRepeat(plasterNorm, 1, 2),
    roughnessMap: prepRepeat(plasterRough, 1, 2),
    color: 0xe8cfb0,
    roughness: 0.82
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xb99470, roughness: 0.78 });

  const makePillar = (x, z, r = 0.32, h = 5.0) => {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(r * 2.6, 0.32, r * 2.6), trimMat);
    base.position.y = 0.16;
    g.add(base);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.93, r, h, 24), pillarMat);
    shaft.position.y = h / 2 + 0.25;
    g.add(shaft);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(r * 2.4, 0.24, r * 2.4), trimMat);
    cap.position.y = h + 0.12;
    g.add(cap);
    g.position.set(x, 0, z);
    env.add(g);
    return g;
  };

  for (const x of [-10.5, -7.0, -3.5, -0.65, 2.6, 6.2, 9.8]) {
    makePillar(x, -3.0, 0.3, 4.9);
  }
  // Foreground pillars framing the camera approach toward Ravi
  makePillar(-2.1, 1.4, 0.36, 5.2);
  makePillar(3.4, 1.4, 0.36, 5.2);

  // 7. Diagonal Golden Sunbeams
  const beamTex = createSunbeamTexture();
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
  for (const [bx, bz] of [[0.2, -1.6], [2.4, -2.0], [-2.8, -2.2]]) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 6.4), beamMat);
    beam.position.set(bx, 2.5, bz);
    beam.rotation.z = -0.34;
    env.add(beam);
  }

  // 8. Subtle Floating Golden Dust Motes
  const dustCount = isMobile ? 110 : 200;
  const dustPos = new Float32Array(dustCount * 3);
  const dustSeeds = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 14;
    dustPos[i * 3 + 1] = 0.2 + Math.random() * 4.0;
    dustPos[i * 3 + 2] = -3.5 + Math.random() * 5.5;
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
    vertexShader: `attribute float aSeed; uniform float uTime; void main(){ vec3 p=position; p.x+=sin(uTime*0.35+aSeed)*0.18; p.y+=cos(uTime*0.45+aSeed)*0.14; vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=(${isMobile ? "13.0" : "17.0"}/-mv.z)*(0.6+0.4*sin(uTime*1.6+aSeed)); }`,
    fragmentShader: `void main(){ float d=length(gl_PointCoord-0.5); if(d>0.5)discard; gl_FragColor=vec4(1.0,0.88,0.66,pow(1.0-d*2.0,2.0)*0.55); }`
  });
  env.add(new THREE.Points(dustGeo, dustMat));

  // 9. Gentle Falling Leaves in Corridor
  const leafCount = isMobile ? 20 : 34;
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.055, 0.11, 0, 0.22);
  leafShape.quadraticCurveTo(-0.055, 0.11, 0, 0);
  const leaves = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(leafShape, 5),
    new THREE.MeshStandardMaterial({ color: 0x4f743f, roughness: 0.7, side: THREE.DoubleSide }),
    leafCount
  );
  const leafData = Array.from({ length: leafCount }, () => ({
    x: (Math.random() - 0.5) * 10,
    y: 0.4 + Math.random() * 4.4,
    z: -3.2 + Math.random() * 4.0,
    speed: 0.22 + Math.random() * 0.22,
    phase: Math.random() * 6.28
  }));
  env.add(leaves);

  const dummy = new THREE.Object3D();

  return {
    group: env,
    update(t, dt) {
      dustMat.uniforms.uTime.value = t;
      for (const cm of cloudMeshes) {
        cm.mat.uniforms.uTime.value = t;
        cm.plane.position.x = cm.baseX + Math.sin(t * cm.speed) * 0.65;
      }
      for (let i = 0; i < leafCount; i++) {
        const l = leafData[i];
        l.y -= l.speed * dt;
        if (l.y < 0.05) l.y = 4.6;
        dummy.position.set(l.x + Math.sin(t * 0.8 + l.phase) * 0.22, l.y, l.z);
        dummy.rotation.set(0.4 + Math.sin(t * 1.1 + l.phase) * 0.25, l.phase + t * 0.4, Math.cos(t * 0.9 + l.phase) * 0.3);
        dummy.updateMatrix();
        leaves.setMatrixAt(i, dummy.matrix);
      }
      leaves.instanceMatrix.needsUpdate = true;
    }
  };
}
