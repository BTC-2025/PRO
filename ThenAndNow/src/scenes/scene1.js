import * as THREE from "three";
import gsap from "gsap";
import { story, device } from "../config.js";
import { disposeObject } from "../engine.js";

function createPaperTexture() {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 512;
  const c = cv.getContext("2d");
  c.fillStyle = "#fff8ef";
  c.fillRect(0, 0, 512, 512);
  const g = c.createRadialGradient(256, 256, 60, 256, 256, 360);
  g.addColorStop(0, "rgba(255,250,242,0)");
  g.addColorStop(1, "rgba(155,105,78,0.18)");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) {
    c.fillStyle = i % 2 ? "rgba(95,48,24,0.07)" : "rgba(255,255,255,0.16)";
    c.fillRect(Math.random() * 512, Math.random() * 512, 2, 1);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildEnvelope(paperTex) {
  const env = new THREE.Group();
  const w = 1.65;
  const h = 1.0;

  const mat = (color, opts = {}) =>
    new THREE.MeshStandardMaterial({
      color,
      map: paperTex,
      roughness: 0.84,
      side: THREE.DoubleSide,
      ...opts
    });

  const body = new THREE.Mesh(new THREE.BoxGeometry(w * 2, h * 2, 0.1), mat(0xe6b597));
  env.add(body);

  const card = new THREE.Mesh(
    new THREE.BoxGeometry(w * 1.76, h * 1.65, 0.025),
    new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.9 })
  );
  card.position.set(0, -0.02, 0.058);
  env.add(card);

  const makeTri = (pts, color, z) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat(color));
    m.position.z = z;
    env.add(m);
  };
  makeTri([[-w, h], [-w, -h], [0, -0.03]], 0xf7d5b3, 0.068);
  makeTri([[w, h], [w, -h], [0, -0.03]], 0xf4cfa9, 0.068);
  makeTri([[-w, -h], [0, 0.16], [w, -h]], 0xffdfbf, 0.078);

  const flap = new THREE.Group();
  flap.position.set(0, h, 0.095);
  env.add(flap);

  const flapShape = new THREE.Shape([
    new THREE.Vector2(-w, 0),
    new THREE.Vector2(w, 0),
    new THREE.Vector2(0.1, -1.18),
    new THREE.Vector2(0, -1.21),
    new THREE.Vector2(-0.1, -1.18)
  ]);
  const flapMesh = new THREE.Mesh(new THREE.ShapeGeometry(flapShape), mat(0xffe5c8));
  flap.add(flapMesh);

  // Wax seal with gold heart emblem
  const seal = new THREE.Group();
  seal.position.set(0, -1.12, 0.07);
  flap.add(seal);

  const wax = new THREE.Shape();
  for (let i = 0; i <= 72; i++) {
    const a = (i * Math.PI) / 36;
    const r = 0.34 + 0.015 * Math.cos(7 * a) + 0.018 * Math.sin(5 * a);
    wax[i ? "lineTo" : "moveTo"](r * Math.cos(a), r * Math.sin(a));
  }
  const waxMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(wax, { depth: 0.06, bevelThickness: 0.03, bevelSize: 0.024, bevelSegments: 3 }),
    new THREE.MeshPhysicalMaterial({ color: 0x9b0824, roughness: 0.25, metalness: 0.2, clearcoat: 0.6 })
  );
  seal.add(waxMesh);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.02, 10, 48),
    new THREE.MeshStandardMaterial({ color: 0xc9253b, metalness: 0.38, roughness: 0.25 })
  );
  ring.position.z = 0.09;
  seal.add(ring);

  const heart = new THREE.Shape();
  heart.moveTo(0, -1);
  heart.bezierCurveTo(-0.24, -0.66, -1.19, -0.17, -1, 0.53);
  heart.bezierCurveTo(-0.88, 1.06, -0.31, 1.11, 0, 0.65);
  heart.bezierCurveTo(0.31, 1.11, 0.88, 1.06, 1, 0.53);
  heart.bezierCurveTo(1.19, -0.17, 0.24, -0.66, 0, -1);
  const heartMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(heart, { depth: 0.04, bevelSize: 0.03, bevelThickness: 0.02 }),
    new THREE.MeshStandardMaterial({ color: 0xffc885, metalness: 0.72, roughness: 0.2 })
  );
  heartMesh.scale.setScalar(0.16);
  heartMesh.position.z = 0.1;
  seal.add(heartMesh);

  return { group: env, flap, card, seal };
}

export async function createScene1(engine, ui, audio, goNext) {
  const root = new THREE.Group();
  const state = { phase: "spark", time: 0, pointerX: 0, pointerY: 0 };

  // Lighting
  root.add(new THREE.HemisphereLight(0xffe9d8, 0x1e2246, 0.9));
  const moonLight = new THREE.DirectionalLight(0xfff1dc, 1.8);
  moonLight.position.set(0, 8, -14);
  root.add(moonLight);
  const warmKey = new THREE.PointLight(0xffb996, 1.6, 16);
  warmKey.position.set(-2.5, 2.2, 4);
  root.add(warmKey);

  // Moonlit Water Shader Plane
  const waterUniforms = {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uRipple: { value: 0 }
  };
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uReveal;
      uniform float uRipple;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      float wave(vec2 p, float t) {
        return sin(p.x * 2.4 + t * 1.1) * 0.35 +
               sin(p.y * 4.2 - t * 1.6 + p.x * 1.3) * 0.25 +
               cos((p.x - p.y) * 5.8 + t * 2.1) * 0.15;
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float dist = length(p - vec2(0.0, 0.0));
        float shock = sin(dist * 3.5 - uRipple * 18.0) * exp(-abs(dist - uRipple * 6.5) * 0.65) * (1.0 - smoothstep(0.6, 1.0, uRipple));
        float w = wave(p * 0.55, uTime) + shock * 2.2;

        vec3 n = normalize(vec3(w * 0.06, 1.0, wave(p * 0.55 + 0.1, uTime) * 0.08));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.2);

        vec3 moonDir = normalize(vec3(0.0, 0.38, -1.0));
        vec3 refl = reflect(-moonDir, n);
        float spec = pow(max(dot(viewDir, refl), 0.0), 85.0) * 0.9 * uReveal;
        float softSpec = pow(max(dot(viewDir, refl), 0.0), 14.0) * 0.14 * uReveal;

        vec3 deep = vec3(0.02, 0.035, 0.085);
        vec3 skyTint = vec3(0.11, 0.15, 0.28) * uReveal;
        vec3 moonCol = vec3(1.0, 0.91, 0.78);
        vec3 roseGlow = vec3(0.95, 0.64, 0.68) * shock * 0.45;

        vec3 col = mix(deep, skyTint, fresnel * 0.75) + moonCol * (spec * 1.35 + softSpec) + roseGlow;
        float horizonFade = 1.0 - smoothstep(4.0, 32.0, length(p));
        gl_FragColor = vec4(col * horizonFade, 1.0);
      }
    `
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(70, 60), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = -1.65;
  root.add(water);

  // Full Moon & Halo
  const moonGroup = new THREE.Group();
  moonGroup.position.set(0, 5.8, -28);
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, 48),
    new THREE.MeshBasicMaterial({ color: 0xfff5e4, transparent: true, opacity: 0 })
  );
  moonGroup.add(moon);
  const halo = new THREE.Mesh(
    new THREE.CircleGeometry(5.6, 48),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uOp: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform float uOp; varying vec2 vUv; void main(){ float d=length(vUv-0.5)*2.0; float g=pow(max(0.0,1.0-d),2.6); gl_FragColor=vec4(1.0,0.88,0.74,g*0.42*uOp); }`
    })
  );
  halo.position.z = -0.1;
  moonGroup.add(halo);
  root.add(moonGroup);

  // Drifting Starfield
  const starCount = device.isMobile ? 450 : 900;
  const starPos = new Float32Array(starCount * 3);
  const starPhase = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 52;
    starPos[i * 3 + 1] = 0.5 + Math.random() * 20;
    starPos[i * 3 + 2] = -6 - Math.random() * 34;
    starPhase[i] = Math.random() * 6.28;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute("aPhase", new THREE.BufferAttribute(starPhase, 1));
  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uOp: { value: 0.2 } },
    vertexShader: `attribute float aPhase; varying float vP; void main(){ vP=aPhase; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_PointSize=${device.isMobile ? "2.4" : "2.8"}; }`,
    fragmentShader: `uniform float uTime; uniform float uOp; varying float vP; void main(){ float d=length(gl_PointCoord-0.5); if(d>0.5)discard; float tw=0.55+0.45*sin(uTime*1.8+vP); gl_FragColor=vec4(1.0,0.94,0.86,tw*uOp*(1.0-d*2.0)); }`
  });
  root.add(new THREE.Points(starGeo, starMat));

  // Initial Pulsing Starlight Spark
  const spark = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe6c7 })
  );
  spark.position.set(0, 0.35, 0);
  root.add(spark);

  // Falling 3D Petals (Instanced)
  const petalCount = device.isMobile ? 28 : 48;
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(0.08, 0.12, 0.08, 0.26, 0, 0.32);
  petalShape.bezierCurveTo(-0.08, 0.26, -0.08, 0.12, 0, 0);
  const petalMesh = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(petalShape, 6),
    new THREE.MeshStandardMaterial({ color: 0xffa8b8, roughness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0 }),
    petalCount
  );
  const petalData = Array.from({ length: petalCount }, () => ({
    x: (Math.random() - 0.5) * 12,
    y: Math.random() * 8,
    z: (Math.random() - 0.5) * 8,
    speed: 0.35 + Math.random() * 0.4,
    phase: Math.random() * 6.28
  }));
  root.add(petalMesh);

  // Envelope (optional GLB override or detailed procedural)
  const paperTex = createPaperTexture();
  let envObj = buildEnvelope(paperTex);
  const extModel = await engine.loadOptionalModel(story.assets.models.envelope);
  if (extModel) {
    envObj = { group: extModel, flap: null, card: null, seal: null };
  }
  envObj.group.position.set(0, 4.5, 1.2);
  envObj.group.scale.setScalar(0.01);
  envObj.group.visible = false;
  root.add(envObj.group);

  // Camera framing
  engine.camera.position.set(0, 1.2, device.isPortrait ? 9.2 : 6.8);
  engine.camera.lookAt(0, 0.2, 0);
  engine.setBloom(0.55, 0.6);

  ui.setHUD({
    label: story.herName ? `For ${story.herName}` : "A quiet moment",
    title: "Somewhere Between<br><i>Then &amp; Now</i>",
    body: "",
    hint: "Tap anywhere to begin",
    cta: ""
  });

  function awakenLake() {
    if (state.phase !== "spark") return;
    state.phase = "envelope";
    audio.ensurePlay();

    gsap.to(spark.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, onComplete: () => (spark.visible = false) });
    gsap.to(waterUniforms.uRipple, { value: 1, duration: 2.2, ease: "power2.out" });
    gsap.to(waterUniforms.uReveal, { value: 1, duration: 2.0, ease: "power2.out" });
    gsap.to(moon.material, { opacity: 0.95, duration: 2.0 });
    gsap.to(halo.material.uniforms.uOp, { value: 1, duration: 2.0 });
    gsap.to(starMat.uniforms.uOp, { value: 0.9, duration: 2.0 });
    gsap.to(petalMesh.material, { opacity: 0.85, duration: 2.0, delay: 0.4 });

    envObj.group.visible = true;
    gsap.to(envObj.group.position, { y: 0.95, duration: 1.8, ease: "power3.out", delay: 0.2 });
    gsap.to(envObj.group.scale, { x: 0.92, y: 0.92, z: 0.92, duration: 1.6, ease: "back.out(1.2)", delay: 0.2 });

    ui.setHUD({
      label: story.herName ? `For ${story.herName}` : "A letter for you",
      title: "Somewhere Between<br><i>Then &amp; Now</i>",
      body: "",
      hint: "Touch the envelope to open",
      cta: "Open the letter"
    });
  }

  function openEnvelope() {
    if (state.phase !== "envelope") return;
    state.phase = "opening";
    audio.ensurePlay();
    engine.setBloom(0.75, 0.8);

    const tl = gsap.timeline();
    if (envObj.flap) {
      tl.to(envObj.flap.rotation, { x: -2.65, duration: 1.15, ease: "power3.inOut" }, 0);
    }
    if (envObj.card) {
      tl.to(envObj.card.position, { y: 0.62, duration: 1.1, ease: "power2.out" }, 0.45);
    }
    tl.to(envObj.group.position, { y: 0.58, duration: 1.1, ease: "power2.out" }, 0.2);

    ui.setHUD({
      label: story.herName ? `For ${story.herName}` : "A quiet confession",
      title: "<i>Listen closely...</i>",
      body: "There is something I’ve been wanting to tell you for a very long time...",
      hint: "Tap to continue",
      cta: "Continue"
    });

    tl.call(() => {
      state.phase = "ready";
    });
  }

  function onTap() {
    if (state.phase === "spark") awakenLake();
    else if (state.phase === "envelope") openEnvelope();
    else if (state.phase === "ready") goNext();
  }

  const dummy = new THREE.Object3D();

  return {
    root,
    onPointerMove(nx, ny) {
      state.pointerX = nx;
      state.pointerY = ny;
    },
    onTap,
    update(dt) {
      state.time += dt;
      const t = state.time;
      waterUniforms.uTime.value = t;
      starMat.uniforms.uTime.value = t;

      if (spark.visible) {
        const s = 1 + 0.25 * Math.sin(t * 3.5);
        spark.scale.setScalar(s);
      }

      if (envObj.group.visible && !device.reducedMotion) {
        envObj.group.rotation.y += (state.pointerX * 0.28 + Math.sin(t * 0.7) * 0.08 - envObj.group.rotation.y) * Math.min(1, dt * 4);
        envObj.group.rotation.x += (-state.pointerY * 0.16 - envObj.group.rotation.x) * Math.min(1, dt * 4);
        envObj.group.rotation.z = -0.05 + Math.sin(t * 0.9) * 0.025;
      }

      if (petalMesh.material.opacity > 0.01 && !device.reducedMotion) {
        for (let i = 0; i < petalCount; i++) {
          const p = petalData[i];
          p.y -= p.speed * dt;
          if (p.y < -1.6) p.y = 6.5;
          dummy.position.set(p.x + Math.sin(t * 0.9 + p.phase) * 0.45, p.y, p.z);
          dummy.rotation.set(t + p.phase, t * 0.7, p.phase);
          dummy.updateMatrix();
          petalMesh.setMatrixAt(i, dummy.matrix);
        }
        petalMesh.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      paperTex.dispose();
      disposeObject(root);
    }
  };
}

