import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import gsap from "gsap";

function createFeatherTexture(baseHex, tipHex) {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 256;
  const c = cv.getContext("2d");
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, baseHex);
  g.addColorStop(0.75, baseHex);
  g.addColorStop(1, tipHex);
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);

  c.strokeStyle = "rgba(255,255,255,0.12)";
  c.lineWidth = 1.5;
  for (let y = 8; y < 256; y += 7) {
    c.beginPath();
    c.moveTo(0, y);
    c.quadraticCurveTo(128, y - 6, 256, y + 4);
    c.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Loads assets/parakeet.glb if present, or builds an articulated
 * Indian Rose-ringed Parakeet with realistic proportions and PBR materials.
 */
export async function createParakeet() {
  try {
    const res = await fetch("assets/parakeet.glb", { method: "HEAD" });
    if (res.ok) {
      const gltf = await new GLTFLoader().loadAsync("assets/parakeet.glb");
      const model = gltf.scene;
      model.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      const mixer = gltf.animations?.length ? new THREE.AnimationMixer(model) : null;
      return {
        group: model,
        isExternalGLB: true,
        mixer,
        setFlightMode() {},
        reactAndTakeoff(onTakeoff) {
          if (mixer && gltf.animations[0]) {
            mixer.clipAction(gltf.animations[0]).play();
          }
          setTimeout(onTakeoff, 350);
        },
        update(dt) {
          mixer?.update(dt);
        }
      };
    }
  } catch {
    // Proceed with articulated procedural Rose-ringed Parakeet
  }

  const root = new THREE.Group();
  const bodyTex = createFeatherTexture("#42943a", "#67b64a");
  const wingTex = createFeatherTexture("#327834", "#1f4e28");

  const greenMat = new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.62, metalness: 0.04 });
  const wingMat = new THREE.MeshStandardMaterial({ map: wingTex, roughness: 0.58, side: THREE.DoubleSide });
  const roseRingMat = new THREE.MeshStandardMaterial({ color: 0xd96679, roughness: 0.55 });
  const collarBlackMat = new THREE.MeshStandardMaterial({ color: 0x1b1d1b, roughness: 0.7 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xc92222, roughness: 0.28, metalness: 0.08 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.08, metalness: 0.2 });
  const footMat = new THREE.MeshStandardMaterial({ color: 0x6e665c, roughness: 0.78 });

  // Torso (streamlined parakeet profile)
  const torsoGroup = new THREE.Group();
  root.add(torsoGroup);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), greenMat);
  torso.scale.set(0.88, 1.48, 0.95);
  torso.rotation.x = 0.36;
  torso.position.set(0, 0.14, 0);
  torso.castShadow = true;
  torsoGroup.add(torso);

  // Head + Rose-ringed collar
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.255, 0.045);
  torsoGroup.add(headGroup);

  const collarPink = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.008, 8, 24), roseRingMat);
  collarPink.rotation.x = Math.PI / 2 + 0.25;
  collarPink.position.set(0, -0.025, -0.008);
  headGroup.add(collarPink);

  const collarDark = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.006, 8, 24, Math.PI * 1.15), collarBlackMat);
  collarDark.rotation.x = Math.PI / 2 + 0.22;
  collarDark.rotation.z = -0.5;
  collarDark.position.set(0, -0.018, 0.002);
  headGroup.add(collarDark);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.056, 18, 14), greenMat);
  head.scale.set(0.92, 1.02, 1.08);
  head.position.set(0, 0.022, 0.008);
  head.castShadow = true;
  headGroup.add(head);

  // Curved Red Beak
  const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.055, 12), beakMat);
  upperBeak.rotation.x = Math.PI / 2 + 0.38;
  upperBeak.position.set(0, 0.014, 0.068);
  headGroup.add(upperBeak);

  const lowerBeak = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.032, 10), collarBlackMat);
  lowerBeak.rotation.x = Math.PI / 2 + 0.15;
  lowerBeak.position.set(0, 0.001, 0.058);
  headGroup.add(lowerBeak);

  // Eyes + Eyelids for natural blinking
  const eyelids = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 10), eyeMat);
    eye.position.set(side * 0.042, 0.032, 0.032);
    headGroup.add(eye);

    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), greenMat);
    lid.position.copy(eye.position);
    lid.scale.set(1.05, 0.05, 1.05);
    headGroup.add(lid);
    eyelids.push(lid);
  }

  // Long tapered Rose-ringed Parakeet Tail
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.05, -0.055);
  tailGroup.rotation.x = -0.58;
  torsoGroup.add(tailGroup);

  for (const [ox, len, col] of [[0, 0.36, 0x2c6f6e], [-0.016, 0.27, 0x3b8a42], [0.016, 0.27, 0x3b8a42]]) {
    const feather = new THREE.Mesh(
      new THREE.ConeGeometry(0.015, len, 6),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })
    );
    feather.rotation.x = Math.PI;
    feather.position.set(ox, -len / 2, 0);
    feather.scale.set(1, 1, 0.28);
    feather.castShadow = true;
    tailGroup.add(feather);
  }

  // Articulated Feathered Wings (Left & Right)
  const makeWing = (side) => {
    const wg = new THREE.Group();
    wg.position.set(side * 0.058, 0.2, 0.012);

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.04);
    wingShape.quadraticCurveTo(side * 0.16, 0.07, side * 0.34, -0.02);
    wingShape.quadraticCurveTo(side * 0.22, -0.14, 0, -0.13);
    wingShape.closePath();

    const wingGeo = new THREE.ShapeGeometry(wingShape, 12);
    const wingMesh = new THREE.Mesh(wingGeo, wingMat);
    wingMesh.rotation.x = -Math.PI / 2 + 0.35;
    wingMesh.castShadow = true;
    wg.add(wingMesh);

    torsoGroup.add(wg);
    return wg;
  };
  const leftWing = makeWing(-1);
  const rightWing = makeWing(1);

  // Perching feet
  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.045, 6), footMat);
    foot.position.set(side * 0.032, 0.022, 0.018);
    root.add(foot);
  }

  let flightMode = "flying"; // flying | landing | idle | takeoff
  let flapSpeed = 14;
  let wingSpread = 1;
  let time = 0;

  function blink() {
    const tl = gsap.timeline();
    tl.to(
      eyelids.map((l) => l.scale),
      { y: 1.05, duration: 0.06, ease: "power2.in" }
    ).to(
      eyelids.map((l) => l.scale),
      { y: 0.05, duration: 0.09, ease: "power2.out" }
    );
  }

  setInterval(() => {
    if (flightMode === "idle" && !document.hidden) blink();
  }, 3600);

  return {
    group: root,
    isExternalGLB: false,
    setFlightMode(nextMode) {
      flightMode = nextMode;
      if (nextMode === "idle") {
        gsap.to({ s: wingSpread }, {
          s: 0,
          duration: 0.45,
          ease: "power2.out",
          onUpdate() { wingSpread = this.targets()[0].s; }
        });
      } else if (nextMode === "flying" || nextMode === "takeoff") {
        wingSpread = 1;
        flapSpeed = nextMode === "takeoff" ? 18 : 13;
      }
    },
    reactAndTakeoff(onTakeoff) {
      if (flightMode !== "idle") return;
      blink();
      const tl = gsap.timeline();
      tl.to(headGroup.rotation, { y: 0.45, z: -0.1, duration: 0.25, ease: "power2.out" })
        .to(torsoGroup.rotation, { x: -0.15, duration: 0.2 }, "<")
        .call(() => {
          this.setFlightMode("takeoff");
          onTakeoff?.();
        });
    },
    update(dt) {
      time += dt;
      const breath = Math.sin(time * 2.1);

      if (flightMode === "flying" || flightMode === "takeoff") {
        const beat = Math.sin(time * flapSpeed) * 0.72 * wingSpread;
        leftWing.rotation.z = beat;
        rightWing.rotation.z = -beat;
        leftWing.rotation.y = 0;
        rightWing.rotation.y = 0;
        torsoGroup.position.y = Math.sin(time * flapSpeed) * 0.014;
      } else {
        // Folded wings on branch + natural breathing + subtle curious head look
        leftWing.rotation.z = -0.95;
        rightWing.rotation.z = 0.95;
        leftWing.rotation.y = -0.25;
        rightWing.rotation.y = 0.25;
        torsoGroup.scale.setScalar(1 + breath * 0.012);
        headGroup.rotation.y = Math.sin(time * 0.9) * 0.22;
        headGroup.rotation.x = Math.sin(time * 1.4) * 0.06;
        tailGroup.rotation.x = -0.58 + breath * 0.04;
      }
    }
  };
}

