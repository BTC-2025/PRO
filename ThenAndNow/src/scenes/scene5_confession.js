import * as THREE from "three";
import gsap from "gsap";
import { story, device } from "../config.js";
import { disposeObject } from "../engine.js";

export async function createScene5Confession(engine, ui, audio, goToStart) {
  const root = new THREE.Group();
  let time = 0;

  const count = device.isMobile ? 260 : 520;
  const pos = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
    pos[i * 3 + 2] = -2 - Math.random() * 12;
    seeds[i] = Math.random() * 6.283;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

  const uniforms = {
    uTime: { value: 0 },
    uWarmth: { value: 0 }
  };

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: `
      attribute float aSeed;
      uniform float uTime;
      uniform float uWarmth;
      varying float vSeed;
      void main() {
        vSeed = aSeed;
        vec3 p = position;
        p.y += sin(uTime * 0.6 + aSeed) * 0.25 + uWarmth * sin(uTime * 1.4 + aSeed) * 0.2;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (${device.isMobile ? "22.0" : "26.0"} / -mv.z) * (0.65 + 0.45 * sin(uTime * 2.0 + aSeed));
      }
    `,
    fragmentShader: `
      uniform float uWarmth;
      varying float vSeed;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float glow = pow(1.0 - d * 2.0, 2.0);
        vec3 nightCol = mix(vec3(0.95, 0.85, 0.72), vec3(0.75, 0.82, 1.0), 0.5 + 0.5 * sin(vSeed));
        vec3 dawnCol = mix(vec3(1.0, 0.82, 0.52), vec3(1.0, 0.62, 0.72), 0.5 + 0.5 * sin(vSeed));
        gl_FragColor = vec4(mix(nightCol, dawnCol, uWarmth), glow * 0.9);
      }
    `
  });

  root.add(new THREE.Points(geo, mat));

  engine.camera.position.set(0, 0, device.isPortrait ? 8.5 : 6.5);
  engine.camera.lookAt(0, 0, 0);
  engine.setBloom(0.6, 0.8);
  audio.duck(0.22, 1.2);

  const herName = story.herName || "Swathine";
  const hisName = story.hisName || "Balaji Ravi";
  const dateStr = window.story?.realizationDate || "December 20, 2026";

  function downloadKeepsake() {
    const cv = document.createElement("canvas");
    cv.width = 1080;
    cv.height = 1400;
    const c = cv.getContext("2d");
    const im = new Image();
    im.onload = () => {
      c.drawImage(im, 0, 0, 1080, 1400);
      c.fillStyle = "rgba(18, 6, 14, 0.45)";
      c.fillRect(0, 0, 1080, 1400);
      c.textAlign = "center";
      c.fillStyle = "#fff2dc";
      c.font = "italic 82px C, serif";
      c.fillText(`${hisName} & ${herName}`, 540, 620, 940);
      c.font = "40px C, serif";
      c.fillStyle = "#ffdbbf";
      c.fillText(dateStr, 540, 710);
      const link = document.createElement("a");
      link.href = cv.toDataURL("image/png");
      link.download = "then-and-now-keepsake.png";
      link.click();
    };
    im.src = "phone.webp";
  }

  ui.setHUD({
    label: `${dateStr} · Today`,
    title: `I Love You, <i>${herName}</i>`,
    body: story.proposalQuestion || `${herName}, would you give us a chance?`,
    hint: "Choose from your heart",
    actions: [
      {
        text: "Yes, I’d love to",
        primary: true,
        onClick: () => {
          gsap.to(uniforms.uWarmth, { value: 1, duration: 1.6, ease: "power2.out" });
          audio.duck(0.45, 1.2);
          engine.setBloom(0.9, 1.2);
          ui.setHUD({
            label: `${hisName} & ${herName}`,
            title: "A Beautiful <i>Beginning</i>",
            body: story.celebrationMessage || `${dateStr} — The day my heart found its sky.`,
            hint: "",
            actions: [
              { text: "Save a keepsake", primary: true, onClick: downloadKeepsake },
              { text: "Replay story", primary: false, onClick: goToStart }
            ]
          });
        }
      },
      {
        text: "I need some time",
        primary: false,
        onClick: () => {
          ui.setHUD({
            label: "Whenever you’re ready",
            title: "Take your <i>time.</i>",
            body: window.story?.timeMessage || "Take all the time you need. I am simply glad I was honest with you.",
            hint: "",
            actions: [{ text: "Replay story", primary: false, onClick: goToStart }]
          });
        }
      },
      {
        text: "I don’t feel the same",
        primary: false,
        onClick: () => {
          ui.setHUD({
            label: "With respect",
            title: "Thank you for <i>your honesty.</i>",
            body: window.story?.declineMessage || "I respect your heart completely. Thank you for listening to mine.",
            hint: "",
            actions: [{ text: "Replay story", primary: false, onClick: goToStart }]
          });
        }
      }
    ]
  });

  return {
    root,
    update(dt) {
      time += dt;
      uniforms.uTime.value = time;
    },
    dispose() {
      disposeObject(root);
    }
  };
}

