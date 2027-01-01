import * as THREE from "three";

function normToWorld(nx, ny, W, H) {
  return new THREE.Vector3((nx - 0.5) * W, (0.5 - ny) * H, 0);
}

function createSkinnedArm(tex, W, H, joints, sideName) {
  const geo = new THREE.PlaneGeometry(W, H, 24, 32);
  const pos = geo.attributes.position;
  const skinIndices = [];
  const skinWeights = [];

  const s = normToWorld(joints.shoulder[0], joints.shoulder[1], W, H);
  const e = normToWorld(joints.elbow[0], joints.elbow[1], W, H);
  const wr = normToWorld(joints.wrist[0], joints.wrist[1], W, H);

  const dirSE = e.clone().sub(s);
  const lenSE = dirSE.length();
  const dirEW = wr.clone().sub(e);
  const lenEW = dirEW.length();

  for (let i = 0; i < pos.count; i++) {
    const p = new THREE.Vector3(pos.getX(i), pos.getY(i), 0);
    const tSE = p.clone().sub(s).dot(dirSE) / (lenSE * lenSE);
    const tEW = p.clone().sub(e).dot(dirEW) / (lenEW * lenEW);

    let w0 = 0;
    let w1 = 0;
    let w2 = 0;

    if (tSE < 0.84) {
      w0 = 1;
    } else if (tSE <= 1.16 && tEW < 0.22) {
      const blend = THREE.MathUtils.smoothstep(tSE, 0.84, 1.16);
      w0 = 1 - blend;
      w1 = blend;
    } else if (tEW < 0.8) {
      w1 = 1;
    } else {
      const blend = THREE.MathUtils.smoothstep(tEW, 0.8, 1.05);
      w1 = 1 - blend;
      w2 = blend;
    }

    skinIndices.push(0, 1, 2, 0);
    skinWeights.push(w0, w1, w2, 0);
  }

  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeights, 4));

  const shoulderBone = new THREE.Bone();
  shoulderBone.name = `Ravi_${sideName}_Shoulder`;
  shoulderBone.position.copy(s);

  const elbowBone = new THREE.Bone();
  elbowBone.name = `Ravi_${sideName}_Elbow`;
  elbowBone.position.copy(e.clone().sub(s));
  shoulderBone.add(elbowBone);

  const wristBone = new THREE.Bone();
  wristBone.name = `Ravi_${sideName}_Wrist`;
  wristBone.position.copy(wr.clone().sub(e));
  elbowBone.add(wristBone);

  const skeleton = new THREE.Skeleton([shoulderBone, elbowBone, wristBone]);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.02,
    roughness: 0.72
  });

  const mesh = new THREE.SkinnedMesh(geo, mat);
  mesh.add(shoulderBone);
  mesh.bind(skeleton);
  mesh.name = `Ravi_${sideName}_Arm`;

  return { mesh, shoulderBone, elbowBone, wristBone, skeleton };
}

export function buildRaviRig(seg) {
  const H = 3.25;
  const W = H * seg.aspect;
  const root = new THREE.Group();

  // 1. Suit & Trousers Mesh
  const bodyGeo = new THREE.PlaneGeometry(W, H, 28, 44);
  const bodyBasePos = bodyGeo.attributes.position.array.slice();
  const bodyMat = new THREE.MeshStandardMaterial({
    map: seg.textures.body,
    transparent: true,
    alphaTest: 0.02,
    roughness: 0.76
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.name = "Ravi_Body";
  root.add(bodyMesh);

  // 2. Head Group (pivoted at neck base)
  const neckPivot = normToWorld(0.505, 0.165, W, H);
  const headGroup = new THREE.Group();
  headGroup.position.set(neckPivot.x, neckPivot.y, 0.025);
  root.add(headGroup);

  const headGeo = new THREE.PlaneGeometry(W, H, 12, 12);
  const headMat = new THREE.MeshStandardMaterial({
    map: seg.textures.head,
    transparent: true,
    alphaTest: 0.02,
    roughness: 0.65
  });
  const headMesh = new THREE.Mesh(headGeo, headMat);
  headMesh.position.set(-neckPivot.x, -neckPivot.y, 0);
  headMesh.name = "Ravi_Head";
  headGroup.add(headMesh);

  // Eyelid blink overlays
  const eyeMat = new THREE.MeshBasicMaterial({
    color: seg.eyelidColor,
    transparent: true,
    opacity: 0.92
  });
  const makeLid = (nx, ny) => {
    const p = normToWorld(nx, ny, W, H).sub(neckPivot);
    const lid = new THREE.Mesh(new THREE.CircleGeometry(0.026, 16), eyeMat);
    lid.scale.set(1.45, 0.01, 1);
    lid.position.set(p.x, p.y, 0.015);
    headGroup.add(lid);
    return lid;
  };
  const leftLid = makeLid(0.468, 0.095);
  const rightLid = makeLid(0.515, 0.095);

  // 3. Skinned Left & Right Suit Arms
  const leftArm = createSkinnedArm(
    seg.textures.leftArm,
    W,
    H,
    {
      shoulder: [0.335, 0.215],
      elbow: [0.258, 0.34],
      wrist: [0.355, 0.435]
    },
    "Left"
  );
  leftArm.mesh.position.z = 0.032;
  root.add(leftArm.mesh);

  const rightArm = createSkinnedArm(
    seg.textures.rightArm,
    W,
    H,
    {
      shoulder: [0.665, 0.215],
      elbow: [0.752, 0.34],
      wrist: [0.642, 0.435]
    },
    "Right"
  );
  rightArm.mesh.position.z = 0.032;
  root.add(rightArm.mesh);

  const skelL = new THREE.SkeletonHelper(leftArm.mesh);
  const skelR = new THREE.SkeletonHelper(rightArm.mesh);
  skelL.visible = false;
  skelR.visible = false;
  root.add(skelL, skelR);

  return {
    root,
    W,
    H,
    bodyMesh,
    bodyBasePos,
    headGroup,
    headMesh,
    leftLid,
    rightLid,
    leftArm,
    rightArm,
    setDebugBones(v) {
      skelL.visible = v;
      skelR.visible = v;
    }
  };
}

