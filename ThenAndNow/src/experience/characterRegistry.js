import * as THREE from "three";

/**
 * Centralized character asset registry for Scene 02+ in /experience/.
 * Uses WebP wherever available, preserves original proportions and transparency,
 * and keeps characters out of Scene 01.
 */
export const CHARACTER_ASSETS = {
  ravi: {
    college: "../assets/Ravi-Website/ravi-college.png",
    openArms: "../assets/Ravi-Website/ravi-open-arms.png",
    rooftop: "../assets/Ravi-Website/ravi-rooftop.png",
    swingIvory: "../assets/Ravi-Website/Ravi on an Ivory Heart Swing-1.png",
    swingRope: "../assets/Ravi-Website/Ravi on a Rope Heart Swing-2.png"
  },
  swathine: {
    floral: "../assets/Swathine-Website/swathine-floral.webp",
    formal: "../assets/Swathine-Website/swathine-formal.webp",
    purple: "../assets/Swathine-Website/swathine-purple.webp",
    seated: "../assets/Swathine-Website/swathine-seated.webp"
  }
};

/**
 * Loads a character cutout texture without stretching or deforming proportions.
 */
export async function loadCharacterCutout(url, height = 1.75) {
  const tex = await new THREE.TextureLoader().loadAsync(encodeURI(url));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;

  const img = tex.image;
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const width = height * aspect;

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.04,
    roughness: 0.78,
    metalness: 0.02
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.position.y = height / 2;
  mesh.castShadow = true;
  return mesh;
}

