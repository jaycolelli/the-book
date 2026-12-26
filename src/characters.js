import * as THREE from 'three';
import { getTerrainHeight } from './terrain.js';
import { buildHumanRig, normalizeConfig } from './player.js';

const ADAM_NPC_CONFIG = {
  name: 'Adam',
  build: 'male',
  skin: '#b9824f',
  hairStyle: 'wavy',
  beard: 'short',
  hairColor: '#3b281c',
  tunic: '#efe3cb',
  cloak: 'sash',
  cloakColor: '#8a5a34',
  item: 'stick',
};

const EVE_NPC_CONFIG = {
  name: 'Eve',
  build: 'female',
  skin: '#d09a6c',
  hairStyle: 'long',
  beard: 'none',
  hairColor: '#3b281c',
  tunic: '#efe3cb',
  cloak: 'sash',
  cloakColor: '#e8dcc0',
  item: 'none',
};

// =====================================================================
// Adam & Eve — "naked and unashamed" (Genesis 2:25), told reverently:
//   BEFORE the Fall: clothed in a luminous golden-white veil of glory
//                    (the ancient "garments of light"), modestly wrapping
//                    shoulders to ankles, with a warm rim glow and rising motes.
//   AFTER  the Fall: the glory softly fades and modest, layered woven
//                    fig-leaf garments with a vine sash are revealed (Gen 3:7).
// The underlying body is always a fully covered, modest robe form; only the
// outer "clothing" layers change. Nothing anatomical is ever shown.
// =====================================================================

const GLORY_VERT = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    vUv = uv;
    vPos = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

// Soft woven-light drape: luminous body with brighter vertical folds and a
// bright silhouette rim, gently drifting upward.
const GLORY_FRAG = `
  uniform vec3 uColor;
  uniform vec3 uRim;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uFolds;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    float ndv = abs(dot(normalize(vNormal), normalize(vView)));
    float rim = pow(1.0 - ndv, 1.6);
    float ang = atan(vPos.z, vPos.x);
    float fold = 0.5 + 0.5 * sin(ang * uFolds + vUv.y * 2.5 - uTime * 0.7);
    float flow = 0.5 + 0.5 * sin(vUv.y * 9.0 - uTime * 1.3 + ang * 2.0);
    float hem = smoothstep(0.0, 0.10, vUv.y);
    float top = smoothstep(1.0, 0.86, vUv.y);
    float body = 0.16 + 0.30 * fold + 0.08 * flow;
    float a = (body + rim * 0.95) * hem * (0.55 + 0.45 * top);
    vec3 col = mix(uColor, uRim, clamp(rim * 0.8 + (1.0 - fold) * 0.45, 0.0, 1.0));
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0) * uOpacity);
  }
`;

// Warm halo shell behind the figure (rim light around the silhouette)
const AURA_FRAG = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float ndv = abs(dot(normalize(vNormal), normalize(vView)));
    float rim = pow(ndv, 2.4);
    float fade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.80, vUv.y);
    float shimmer = 0.9 + 0.1 * sin(uTime * 1.7 + vUv.y * 6.0);
    gl_FragColor = vec4(uColor, rim * fade * shimmer * uOpacity);
  }
`;

function gloryMaterial(color, rim, opacity, folds, additive = false) {
  return new THREE.ShaderMaterial({
    vertexShader: GLORY_VERT,
    fragmentShader: GLORY_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uRim: { value: new THREE.Color(rim) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
      uFolds: { value: folds },
    },
  });
}

function makeGloryDrape(female) {
  // Lathe profile: (radius, y) from the ankle hem up over the shoulders.
  const pts = female
    ? [[0.455, 0.03], [0.44, 0.25], [0.40, 0.55], [0.345, 0.82], [0.315, 1.05], [0.305, 1.30], [0.30, 1.44], [0.25, 1.53], [0.15, 1.575]]
    : [[0.43, 0.03], [0.42, 0.25], [0.395, 0.55], [0.375, 0.82], [0.36, 1.05], [0.345, 1.30], [0.335, 1.44], [0.27, 1.53], [0.16, 1.575]];
  const curve = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y)));
  return new THREE.LatheGeometry(curve.getPoints(40), 36);
}

function makeFigLeafGeometry() {
  // Stylized fig leaf: rounded blade with soft lobes, tip pointing down.
  const s = new THREE.Shape();
  s.moveTo(0, 0.5);
  s.bezierCurveTo(0.20, 0.50, 0.34, 0.40, 0.30, 0.24);
  s.bezierCurveTo(0.46, 0.18, 0.44, -0.02, 0.27, -0.06);
  s.bezierCurveTo(0.30, -0.26, 0.14, -0.40, 0.0, -0.52);
  s.bezierCurveTo(-0.14, -0.40, -0.30, -0.26, -0.27, -0.06);
  s.bezierCurveTo(-0.44, -0.02, -0.46, 0.18, -0.30, 0.24);
  s.bezierCurveTo(-0.34, 0.40, -0.20, 0.50, 0, 0.5);
  const g = new THREE.ShapeGeometry(s, 6);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, -(x * x * 0.55 + y * y * 0.18));
  }
  g.computeVertexNormals();
  return g;
}

function radiusAt(profile, y) {
  if (y >= profile[0][1]) return profile[0][0];
  for (let i = 0; i < profile.length - 1; i++) {
    const [r0, y0] = profile[i];
    const [r1, y1] = profile[i + 1];
    if (y <= y0 && y >= y1) {
      const t = (y0 - y) / Math.max(1e-5, y0 - y1);
      return r0 + (r1 - r0) * t;
    }
  }
  return profile[profile.length - 1][0];
}

function dressInGloryAndLeaves(npc, female) {
  const body = npc.bodyGroup;
  const rig = npc.rig;

  // ---- Identify the earthly linen clothing on the shared rig ----
  const linen = new THREE.Color('#efe3cb');
  const beltShade = linen.clone().lerp(new THREE.Color(0x000000), 0.45);
  const trimGold = new THREE.Color(0xd9a84e);
  const sashCol = new THREE.Color(female ? '#e8dcc0' : '#8a5a34');
  const garmentMeshes = [];
  const hideAlways = [];
  body.traverse((o) => {
    if (!o.isMesh || !o.material || !o.material.color) return;
    const c = o.material.color;
    if (c.equals(linen)) garmentMeshes.push(o);
    else if (c.equals(beltShade) || c.equals(trimGold) || c.equals(sashCol)) hideAlways.push(o);
  });
  for (const m of hideAlways) m.visible = false;
  if (rig.itemGroup) rig.itemGroup.visible = false; // Adam carries no traveler's stick here

  // Under-robe: modest full-coverage base that the glory / leaves dress over
  const underGloryMat = new THREE.MeshStandardMaterial({
    color: 0xf3cf7e, emissive: 0xd99a2e, emissiveIntensity: 0.32, roughness: 0.55,
  });
  const underLeafMat = new THREE.MeshStandardMaterial({
    color: 0x3f6428, emissive: 0x0d1f08, emissiveIntensity: 0.2, roughness: 0.92,
  });
  const underMat = underGloryMat.clone();
  for (const m of garmentMeshes) {
    m.material = underMat;
    // Male knee-length tunic -> modest ankle-length robe form (covers the legs)
    if (!female && m.geometry.type === 'CylinderGeometry' && Math.abs(m.position.y - 0.65) < 0.01) {
      m.geometry = new THREE.CylinderGeometry(0.30, 0.385, 0.80, 14);
      m.position.y = 0.43;
    }
  }

  // Shoulder covering on the upper arms (light before the Fall, leaves after)
  const sleeveGeo = new THREE.CylinderGeometry(female ? 0.082 : 0.09, female ? 0.105 : 0.10, female ? 0.36 : 0.27, 10);
  for (const pivot of [rig.armLPivot, rig.armRPivot]) {
    const sl = new THREE.Mesh(sleeveGeo, underMat);
    sl.position.y = female ? -0.16 : -0.11;
    sl.castShadow = true;
    pivot.add(sl);
  }

  // ================= GLORY (before the Fall) =================
  const gloryGroup = new THREE.Group();
  body.add(gloryGroup);

  const drapeGeo = makeGloryDrape(female);
  const innerDrapeMat = gloryMaterial('#f6c453', '#e09a22', 0.86, 11);
  gloryGroup.add(new THREE.Mesh(drapeGeo, innerDrapeMat));

  const outerDrapeMat = gloryMaterial('#ffc85a', '#ffe09a', 0.36, 7, true);
  const outerDrape = new THREE.Mesh(drapeGeo, outerDrapeMat);
  outerDrape.scale.set(1.07, 1.0, 1.07);
  outerDrape.position.y = -0.01;
  gloryGroup.add(outerDrape);

  // Shoulder mantle of light
  const mantleMat = gloryMaterial('#f6c453', '#e09a22', 0.78, 8);
  const mantle = new THREE.Mesh(
    new THREE.SphereGeometry(female ? 0.33 : 0.36, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mantleMat
  );
  mantle.scale.set(1.0, 0.62, 0.92);
  mantle.position.y = 1.40;
  gloryGroup.add(mantle);

  // Warm rim-light aura shell around the figure
  const auraMat = new THREE.ShaderMaterial({
    vertexShader: GLORY_VERT,
    fragmentShader: AURA_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#ffd98a') },
      uOpacity: { value: 0.55 },
      uTime: { value: 0 },
    },
  });
  const aura = new THREE.Mesh(drapeGeo, auraMat);
  aura.scale.set(1.22, 1.03, 1.22);
  gloryGroup.add(aura);

  // Soft halo of light above the head
  const headHaloMat = new THREE.MeshBasicMaterial({
    color: 0xffe9a8, transparent: true, opacity: 0.42,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const headHalo = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 32), headHaloMat);
  headHalo.rotation.x = Math.PI / 2;
  headHalo.position.y = 2.12;
  gloryGroup.add(headHalo);

  // Golden light motes drifting slowly upward around the figure
  const moteCount = 34;
  const mPos = new Float32Array(moteCount * 3);
  const moteSeeds = [];
  for (let i = 0; i < moteCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.42 + Math.random() * 0.38;
    moteSeeds.push({ a, r, speed: 0.12 + Math.random() * 0.16, ph: Math.random() * Math.PI * 2 });
    mPos[i * 3] = Math.cos(a) * r;
    mPos[i * 3 + 1] = Math.random() * 2.1;
    mPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xffe6a0, size: 0.075, transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  gloryGroup.add(motes);

  const glowLight = new THREE.PointLight(0xffdf9a, 1.0, 5.0, 1.8);
  glowLight.position.set(0, 1.3, 0.2);
  gloryGroup.add(glowLight);

  // ================= FIG LEAVES (after the Fall) =================
  const leafGroup = new THREE.Group();
  body.add(leafGroup);

  const leafGeo = makeFigLeafGeometry();
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x3f7a2e, roughness: 0.78, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0x557f2c, roughness: 0.8, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0x6b7d2a, roughness: 0.82, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0x2f6426, roughness: 0.78, side: THREE.DoubleSide }),
  ];
  for (const m of leafMats) { m.transparent = true; m.opacity = 0; }

  const profile = female
    ? [[0.30, 1.50], [0.27, 1.40], [0.27, 1.15], [0.30, 0.86], [0.36, 0.55], [0.44, 0.25], [0.47, 0.04]]
    : [[0.31, 1.50], [0.29, 1.40], [0.29, 1.15], [0.34, 0.86], [0.36, 0.55], [0.39, 0.25], [0.42, 0.04]];

  const rows = [1.40, 1.25, 1.10, 0.95, 0.80, 0.65, 0.50, 0.35, 0.20, 0.08];
  let leafIdx = 0;
  rows.forEach((y, ri) => {
    const r = radiusAt(profile, y) + 0.012;
    const count = Math.max(7, Math.round((2 * Math.PI * r) / 0.15));
    const offset = (ri % 2) * (Math.PI / count);
    const size = 0.25 + (ri % 3) * 0.015;
    for (let i = 0; i < count; i++) {
      const a = offset + (i / count) * Math.PI * 2;
      const leaf = new THREE.Mesh(leafGeo, leafMats[leafIdx % leafMats.length]);
      leafIdx++;
      const yy = y + ((i % 2) ? 0.012 : -0.012);
      leaf.position.set(Math.sin(a) * r, yy, Math.cos(a) * r);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = a;
      leaf.rotation.x = -0.10;
      leaf.rotation.z = ((i + ri) % 2 ? 1 : -1) * 0.10;
      leaf.scale.set(size * (female ? 0.95 : 1.0), size * 1.05, size);
      leaf.castShadow = true;
      leafGroup.add(leaf);
    }
  });

  // Shoulder caps of overlapping leaves
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const leaf = new THREE.Mesh(leafGeo, leafMats[(k + (sx > 0 ? 1 : 2)) % leafMats.length]);
      const a = sx * (0.9 + k * 0.45);
      leaf.position.set(Math.sin(a) * (female ? 0.24 : 0.26), 1.47 - k * 0.01, Math.cos(a) * 0.2);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = a;
      leaf.rotation.x = -1.05;
      leaf.scale.setScalar(0.24);
      leaf.castShadow = true;
      leafGroup.add(leaf);
    }
  }

  // Natural vine sash at the waist, with a few small leaves tucked in
  const vineMat = new THREE.MeshStandardMaterial({ color: 0x5a4a24, roughness: 0.9 });
  vineMat.transparent = true; vineMat.opacity = 0;
  const waistR = radiusAt(profile, 0.88) + 0.02;
  const vine = new THREE.Mesh(new THREE.TorusGeometry(waistR, 0.022, 7, 32), vineMat);
  vine.rotation.x = Math.PI / 2;
  vine.scale.set(1, female ? 0.92 : 1, 1);
  vine.position.y = 0.88;
  leafGroup.add(vine);
  const vine2 = new THREE.Mesh(new THREE.TorusGeometry(waistR + 0.004, 0.012, 6, 32), vineMat);
  vine2.rotation.x = Math.PI / 2 + 0.08;
  vine2.position.y = 0.865;
  leafGroup.add(vine2);
  for (let k = 0; k < 5; k++) {
    const a = -0.6 + k * 0.3;
    const leaf = new THREE.Mesh(leafGeo, leafMats[k % leafMats.length]);
    leaf.position.set(Math.sin(a) * (waistR + 0.02), 0.84, Math.cos(a) * (waistR + 0.02));
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = a;
    leaf.scale.setScalar(0.17);
    leafGroup.add(leaf);
  }

  npc.attire = {
    gloryGroup, leafGroup, innerDrapeMat, outerDrapeMat, mantleMat, auraMat, headHaloMat, headHalo,
    moteMat, motes, moteSeeds, glowLight, underMat, underGloryMat, underLeafMat, leafMats, vineMat,
    gloryAmount: 1,   // 1 = fully clothed in light, 0 = glory faded
    fallenTarget: 0,  // 0 = glory, 1 = fig leaves
  };
  applyAttire(npc, 1);
}

function applyAttire(npc, g) {
  const A = npc.attire;
  const f = 1 - g; // fig-leaf reveal
  A.gloryAmount = g;
  A.gloryGroup.visible = g > 0.01;
  A.innerDrapeMat.uniforms.uOpacity.value = 0.86 * g;
  A.outerDrapeMat.uniforms.uOpacity.value = 0.36 * g;
  A.mantleMat.uniforms.uOpacity.value = 0.78 * g;
  A.auraMat.uniforms.uOpacity.value = 0.55 * g;
  A.headHaloMat.opacity = 0.42 * g;
  A.moteMat.opacity = 0.9 * g;
  A.glowLight.intensity = 1.0 * g;

  // Under-robe shifts from luminous ivory to deep woven olive as the glory fades
  A.underMat.color.copy(A.underGloryMat.color).lerp(A.underLeafMat.color, f);
  A.underMat.emissive.copy(A.underGloryMat.emissive).lerp(A.underLeafMat.emissive, f);
  A.underMat.emissiveIntensity = THREE.MathUtils.lerp(0.28, 0.12, f);
  A.underMat.roughness = THREE.MathUtils.lerp(0.55, 0.92, f);

  // Leaves appear in the second half of the transition, as the light thins
  const leafA = THREE.MathUtils.smoothstep(f, 0.35, 1.0);
  A.leafGroup.visible = leafA > 0.01;
  for (const m of A.leafMats) m.opacity = leafA;
  A.vineMat.opacity = leafA;
  npc.halo.material.color.setHex(g > 0.5 ? 0xffe29a : 0xd8e8a0);
}

function updateAttire(npc, dt, elapsed) {
  const A = npc.attire;
  if (!A) return;
  const target = 1 - A.fallenTarget;
  let g = A.gloryAmount;
  if (g !== target) {
    const step = dt / 3.2; // ~3 seconds graceful fade
    g = g < target ? Math.min(target, g + step) : Math.max(target, g - step);
    applyAttire(npc, g);
  }
  if (!A.gloryGroup.visible) return;
  const t = elapsed + npc.phase;
  A.innerDrapeMat.uniforms.uTime.value = t;
  A.outerDrapeMat.uniforms.uTime.value = t * 0.8;
  A.mantleMat.uniforms.uTime.value = t;
  A.auraMat.uniforms.uTime.value = t;
  const breathe = 1 + Math.sin(t * 1.3) * 0.012;
  A.gloryGroup.scale.set(breathe, 1, breathe);
  A.headHalo.rotation.z = t * 0.3;
  A.headHalo.position.y = 2.12 + Math.sin(t * 1.1) * 0.025;

  const attr = A.motes.geometry.attributes.position;
  const arr = attr.array;
  const seeds = A.moteSeeds;
  for (let i = 0; i < seeds.length; i++) {
    const s = seeds[i];
    arr[i * 3 + 1] += dt * s.speed;
    if (arr[i * 3 + 1] > 2.25) arr[i * 3 + 1] = 0.05;
    const rr = s.r + Math.sin(t * 0.9 + s.ph) * 0.05;
    const aa = s.a + t * 0.25;
    arr[i * 3] = Math.cos(aa) * rr;
    arr[i * 3 + 2] = Math.sin(aa) * rr;
  }
  attr.needsUpdate = true;
  A.glowLight.intensity = (0.95 + Math.sin(t * 1.9) * 0.15) * g;
}

function createNpc(cfg, homeX, homeZ, patrolRadius, phase) {
  const root = new THREE.Group();
  const y = getTerrainHeight(homeX, homeZ);
  root.position.set(homeX, y, homeZ);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  const rig = buildHumanRig(bodyGroup, normalizeConfig(cfg));

  // Subtle warm ground halo so players recognize them as friendly living characters
  const haloGeo = new THREE.RingGeometry(0.55, 0.72, 24);
  haloGeo.rotateX(-Math.PI / 2);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffe29a,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.position.y = 0.06;
  root.add(halo);

  return {
    root,
    bodyGroup,
    rig,
    halo,
    homeX,
    homeZ,
    patrolRadius,
    phase,
    walkCycle: phase,
    visible: true,
  };
}

function buildGodPresence(sceneGroup) {
  const gx = 0;
  const gz = -11.5;
  const baseY = getTerrainHeight(gx, gz);

  const group = new THREE.Group();
  group.position.set(gx, baseY, gz);

  // Layered translucent Shekinah golden light shafts
  const shaftShader = {
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float fres = pow(abs(dot(vNormal, vView)), 1.45);
        float fadeY = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        float shimmer = 0.88 + 0.12 * sin(vUv.y * 14.0 - uTime * 2.1);
        gl_FragColor = vec4(uColor, fres * fadeY * shimmer * uOpacity);
      }
    `,
  };

  const innerMat = new THREE.ShaderMaterial({
    ...shaftShader,
    uniforms: {
      uColor: { value: new THREE.Color('#fff4cc') },
      uOpacity: { value: 0.42 },
      uTime: { value: 0 },
    },
  });
  const outerMat = new THREE.ShaderMaterial({
    ...shaftShader,
    uniforms: {
      uColor: { value: new THREE.Color('#ffd46b') },
      uOpacity: { value: 0.22 },
      uTime: { value: 0 },
    },
  });

  const innerShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.85, 36, 20, 1, true), innerMat);
  innerShaft.position.y = 18;
  group.add(innerShaft);

  const outerShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 4.2, 42, 24, 1, true), outerMat);
  outerShaft.position.y = 21;
  group.add(outerShaft);

  // Soft radiant golden core hovering gently at eye/sanctuary height
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xfff5d1,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.95, 18, 14), coreMat);
  core.position.y = 3.2;
  group.add(core);

  // Concentric soft golden sanctuary halo rings on the ground
  const haloMat1 = new THREE.MeshBasicMaterial({
    color: 0xffe494,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ring1 = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.05, 36), haloMat1);
  ring1.rotation.x = -Math.PI / 2;
  ring1.position.y = 0.08;
  group.add(ring1);

  const haloMat2 = haloMat1.clone();
  haloMat2.opacity = 0.28;
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(2.8, 3.15, 36), haloMat2);
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.y = 0.07;
  group.add(ring2);

  // Slowly rising luminous golden embers / Shekinah motes
  const moteCount = 65;
  const mPos = new Float32Array(moteCount * 3);
  const mPhase = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.4 + Math.random() * 2.8;
    mPos[i * 3] = Math.cos(a) * r;
    mPos[i * 3 + 1] = Math.random() * 18;
    mPos[i * 3 + 2] = Math.sin(a) * r;
    mPhase[i] = Math.random() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xffe9a6,
    size: 0.26,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  // Warm sanctuary golden light
  const light = new THREE.PointLight(0xffe191, 4.2, 34, 1.5);
  light.position.set(0, 4.5, 0);
  group.add(light);

  sceneGroup.add(group);

  return {
    group,
    pos: new THREE.Vector3(gx, baseY, gz),
    update(dt, elapsed) {
      innerMat.uniforms.uTime.value = elapsed;
      outerMat.uniforms.uTime.value = elapsed;
      const pulse = 1.0 + Math.sin(elapsed * 1.4) * 0.08;
      core.scale.setScalar(pulse);
      core.position.y = 3.2 + Math.sin(elapsed * 1.1) * 0.25;
      ring1.scale.setScalar(1.0 + Math.sin(elapsed * 1.6) * 0.06);
      ring2.scale.setScalar(1.0 + Math.cos(elapsed * 1.2) * 0.07);
      light.intensity = 4.0 + Math.sin(elapsed * 1.8) * 0.45;

      const arr = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        arr[i * 3 + 1] += dt * (0.9 + (i % 4) * 0.22);
        arr[i * 3] += Math.sin(elapsed * 0.8 + mPhase[i]) * dt * 0.18;
        arr[i * 3 + 2] += Math.cos(elapsed * 0.8 + mPhase[i]) * dt * 0.18;
        if (arr[i * 3 + 1] > 19) arr[i * 3 + 1] = 0.2;
      }
      moteGeo.attributes.position.needsUpdate = true;
    },
  };
}

export function buildEdenCharacters(scene) {
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // BOTH Adam & Eve are always present together near the sunlit Tree of Life meadow
  const adam = createNpc(ADAM_NPC_CONFIG, 7.2, 12.2, 2.0, 0.4);
  const eve = createNpc(EVE_NPC_CONFIG, 10.6, 7.6, 2.0, 2.5);
  rootGroup.add(adam.root, eve.root);
  dressInGloryAndLeaves(adam, false);
  dressInGloryAndLeaves(eve, true);

  // Fallen state: false = clothed in golden light (Genesis 2:25),
  // true = modest woven fig-leaf garments (Genesis 3:7).
  let fallen = false;
  function setFallen(v, immediate = false) {
    fallen = !!v;
    for (const npc of [adam, eve]) {
      if (!npc.attire) continue;
      npc.attire.fallenTarget = fallen ? 1 : 0;
      if (immediate) applyAttire(npc, fallen ? 0 : 1);
    }
  }

  // God's Presence — Reverent Pillar of Radiant Golden Light at the Sanctuary Overlook
  const godPresence = buildGodPresence(rootGroup);

  function syncWithPlayer() {
    // Both Adam & Eve are always present together as living NPCs in the Garden of Eden
    adam.visible = true;
    eve.visible = true;
    adam.root.visible = true;
    eve.root.visible = true;
  }

  function updateNpc(npc, dt, elapsed, playerPos) {
    if (!npc.visible) return;
    const dist = playerPos
      ? Math.hypot(playerPos.x - npc.root.position.x, playerPos.z - npc.root.position.z)
      : 99;

    if (dist < 9.0 && playerPos) {
      // Pause and warmly face the player, turning head gently
      const dx = playerPos.x - npc.root.position.x;
      const dz = playerPos.z - npc.root.position.z;
      const targetRot = Math.atan2(dx, dz);
      let diff = targetRot - npc.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      npc.root.rotation.y += diff * Math.min(1, dt * 3.8);
      npc.rig.headGroup.rotation.y = THREE.MathUtils.lerp(
        npc.rig.headGroup.rotation.y,
        THREE.MathUtils.clamp(diff * 0.45, -0.45, 0.45),
        Math.min(1, dt * 6)
      );

      // Smoothly return limbs to gentle breathing idle
      npc.rig.legLPivot.rotation.x = THREE.MathUtils.lerp(npc.rig.legLPivot.rotation.x, 0, dt * 7);
      npc.rig.legRPivot.rotation.x = THREE.MathUtils.lerp(npc.rig.legRPivot.rotation.x, 0, dt * 7);
      npc.rig.armLPivot.rotation.x = THREE.MathUtils.lerp(npc.rig.armLPivot.rotation.x, 0, dt * 7);
      npc.rig.armRPivot.rotation.x = THREE.MathUtils.lerp(npc.rig.armRPivot.rotation.x, -0.18 + Math.sin(elapsed * 1.8 + npc.phase) * 0.08, dt * 5);
      npc.bodyGroup.position.y = Math.sin(elapsed * 2.1 + npc.phase) * 0.022;
    } else {
      // Gentle tending / meadow stroll cycle
      const cycle = Math.sin(elapsed * 0.35 + npc.phase);
      if (cycle > 0.15) {
        // Walking softly in a small tending loop
        const a = elapsed * 0.22 + npc.phase;
        const tx = npc.homeX + Math.cos(a) * npc.patrolRadius;
        const tz = npc.homeZ + Math.sin(a) * npc.patrolRadius;
        const dx = tx - npc.root.position.x;
        const dz = tz - npc.root.position.z;
        const step = Math.hypot(dx, dz);
        if (step > 0.05) {
          const speed = Math.min(step, dt * 1.35);
          npc.root.position.x += (dx / step) * speed;
          npc.root.position.z += (dz / step) * speed;
          npc.root.position.y = getTerrainHeight(npc.root.position.x, npc.root.position.z);
          const targetRot = Math.atan2(dx, dz);
          let diff = targetRot - npc.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          npc.root.rotation.y += diff * Math.min(1, dt * 4.2);

          npc.walkCycle += dt * 5.2;
          const swing = Math.sin(npc.walkCycle) * 0.34;
          npc.rig.legLPivot.rotation.x = swing;
          npc.rig.legRPivot.rotation.x = -swing;
          npc.rig.armLPivot.rotation.x = -swing * 0.65;
          npc.rig.armRPivot.rotation.x = swing * 0.65;
          npc.bodyGroup.position.y = Math.abs(Math.sin(npc.walkCycle)) * 0.04;
        }
      } else {
        // Gentle tending / idle breathing
        npc.rig.legLPivot.rotation.x = THREE.MathUtils.lerp(npc.rig.legLPivot.rotation.x, 0, dt * 6);
        npc.rig.legRPivot.rotation.x = THREE.MathUtils.lerp(npc.rig.legRPivot.rotation.x, 0, dt * 6);
        npc.rig.armLPivot.rotation.x = THREE.MathUtils.lerp(npc.rig.armLPivot.rotation.x, -0.12 + Math.sin(elapsed * 1.4 + npc.phase) * 0.06, dt * 4);
        npc.rig.armRPivot.rotation.x = THREE.MathUtils.lerp(npc.rig.armRPivot.rotation.x, -0.12 + Math.cos(elapsed * 1.4 + npc.phase) * 0.06, dt * 4);
        npc.bodyGroup.position.y = Math.sin(elapsed * 2.0 + npc.phase) * 0.022;
      }
      npc.rig.headGroup.rotation.y = THREE.MathUtils.lerp(
        npc.rig.headGroup.rotation.y,
        Math.sin(elapsed * 0.65 + npc.phase) * 0.16,
        dt * 3
      );
    }

    npc.halo.material.opacity = 0.22 + Math.sin(elapsed * 2.2 + npc.phase) * 0.08;
  }

  function getInteractables(currentStage) {
    const list = [];

    if (adam.visible) {
      list.push({
        id: 'npc_adam',
        kind: 'character',
        prompt: 'Speak with Adam',
        pos: adam.root.position,
        radius: 5.5,
        card: currentStage >= 4
          ? {
              tag: 'ADAM · AFTER THE STORM',
              title: 'Adam',
              body: '“Even in our sorrow, the Lord did not forsake us. Did you see that golden shaft of light pierce the clouds? He promised One will come to heal what we broke.”',
              verse: '“The Lord God made garments of skin for Adam and his wife and clothed them.”',
              ref: 'Genesis 3:21',
            }
          : {
              tag: 'ADAM · KEEPER OF EDEN',
              title: 'Adam',
              body: '“Welcome, friend! Every morning I walk beside the river naming the deer, the soaring doves, and every living creature. The Lord placed us here to tend this garden in joy—and gave us just one command: we may eat freely from every tree, even the Tree of Life, but never from the Tree of Knowledge in the misty eastern glade.”',
              verse: '“So the man gave names to all the livestock, the birds in the sky and all the wild animals.”',
              ref: 'Genesis 2:20',
            },
      });
    }

    if (eve.visible) {
      list.push({
        id: 'npc_eve',
        kind: 'character',
        prompt: 'Speak with Eve',
        pos: eve.root.position,
        radius: 5.5,
        card: currentStage >= 4
          ? {
              tag: 'EVE · HOPE IN THE PROMISE',
              title: 'Eve',
              body: '“I listened to the serpent’s whisper instead of the Creator’s voice… yet when the Lord walked in the cool of the day, He spoke a promise of mercy over our offspring. I will hold to that light.”',
              verse: '“Adam named his wife Eve, because she would become the mother of all the living.”',
              ref: 'Genesis 3:20',
            }
          : {
              tag: 'EVE · MOTHER OF ALL THE LIVING',
              title: 'Eve',
              body: '“Listen to the waterfall and the breeze through the wildflowers! When the cool of the evening comes, the Lord’s golden Presence descends right behind the Tree of Life. Go stand near His light—and beware the strange voice that lingers near the eastern glade.”',
              verse: '“The Lord God said, ‘It is not good for the man to be alone. I will make a helper suitable for him.’”',
              ref: 'Genesis 2:18',
            },
      });
    }

    list.push({
      id: 'god_presence',
      kind: 'divine',
      prompt: 'Stand Before God’s Presence',
      pos: godPresence.pos,
      radius: 7.2,
      card: currentStage >= 4
        ? {
            tag: 'THE VOICE OF THE LORD · GENESIS 3:15',
            title: 'The Promise Remains',
            body: 'A warm, resonant stillness surrounds you in the golden light. Though the harmony of Eden was wounded, the Creator’s covenant of grace shines unbroken across the ages.',
            verse: '“And I will put enmity between you and the woman, and between your offspring and hers; he will crush your head, and you will strike his heel.”',
            ref: 'Genesis 3:15',
          }
        : {
            tag: 'THE PRESENCE OF THE LORD · GENESIS 2:15–17',
            title: 'Walking in the Cool of the Day',
            body: 'A gentle, awe-inspiring warmth radiates from the pillar of golden light, filling the sanctuary with peace. In the stillness, you hear the Creator’s blessing and His one loving boundary for the garden.',
            verse: '“The Lord God took the man and put him in the Garden of Eden to work it and take care of it. And the Lord God commanded the man, ‘You are free to eat from any tree in the garden; but you must not eat from the tree of the knowledge of good and evil, for when you eat from it you will certainly die.’”',
            ref: 'Genesis 2:15–17',
          },
    });

    // Serpent at the Tree of Knowledge (46, -10) — interactive even before Stage 3 as an eerie whisper!
    if (currentStage < 3) {
      list.push({
        id: 'serpent_whisper',
        kind: 'serpent',
        prompt: 'Listen to the Serpent',
        pos: new THREE.Vector3(46, getTerrainHeight(46, -10), -10),
        radius: 7.5,
        card: {
          tag: 'THE SERPENT · GENESIS 3:1',
          title: 'A Whisper in the Mist',
          body: 'High along the dark bough, an emerald-and-bronze serpent coils slowly, its glowing eyes fixed upon you. “Did God really say you must not eat from any tree in the garden?” it hisses softly. (Discover the 4 Living Wonders and stand beneath the Tree of Life first to reach the climax of Genesis 3.)',
          verse: '“Now the serpent was more crafty than any of the wild animals the Lord God had made. He said to the woman, ‘Did God really say, “You must not eat from any tree in the garden”?’”',
          ref: 'Genesis 3:1',
        },
      });
    }

    return list;
  }

  return {
    rootGroup,
    adam,
    eve,
    godPresence,
    syncWithPlayer,
    setFallen,
    setPostFall(v, immediate = false) { setFallen(v, immediate); },
    isFallen() { return fallen; },
    getGloryAmount() { return adam.attire ? adam.attire.gloryAmount : 1; },
    setVisible(v) { rootGroup.visible = v; },
    getInteractables,
    update(dt, elapsed, playerPos) {
      if (!rootGroup.visible) return;
      updateNpc(adam, dt, elapsed, playerPos);
      updateNpc(eve, dt, elapsed, playerPos);
      updateAttire(adam, dt, elapsed);
      updateAttire(eve, dt, elapsed);
      godPresence.update(dt, elapsed);
    },
  };
}
