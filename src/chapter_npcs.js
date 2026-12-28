import * as THREE from 'three';

// ============================================================================
// THE BOOK — Named 3D Biblical Characters System (Levels 5–40)
// Stylized, modest, Scripture-faithful 3D figures with crisp floating
// nameplates, gentle idle breathing/sway/wing animations, and safe grounded
// placement beside each chapter's story spots.
// ============================================================================

const SKIN = {
  fair: 0xe6be9a,
  light: 0xd9a87c,
  tan: 0xc58d5e,
  olive: 0xb07848,
  warm: 0x996338,
  deep: 0x6f4528,
};

const HAIR = {
  black: 0x1b1512,
  dark: 0x352418,
  brown: 0x5c3a22,
  chestnut: 0x734224,
  silver: 0xc8c3ba,
  white: 0xe6e1d8,
  gold: 0xd8b25a,
};

function mat(color, roughness = 0.82, metalness = 0.06, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

// ----------------------------------------------------------------------------
// Crisp Floating Nameplate Sprite
// ----------------------------------------------------------------------------
function createNameplateSprite(name, subtitle = '', style = 'normal') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 512, 128);

  const isDivine = style === 'divine' || style === 'angel' || style === 'witness';
  const isGiant = style === 'giant';

  // Measure text to size the pill nicely
  ctx.font = '700 38px Georgia, "Times New Roman", serif';
  const nameW = ctx.measureText(name).width;
  ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
  const subW = subtitle ? ctx.measureText(subtitle).width : 0;
  const pillW = Math.min(488, Math.max(210, Math.max(nameW, subW) + 64));
  const pillH = subtitle ? 92 : 66;
  const px = (512 - pillW) * 0.5;
  const py = (128 - pillH) * 0.5;
  const r = 22;

  // Rounded pill background
  ctx.beginPath();
  ctx.moveTo(px + r, py);
  ctx.lineTo(px + pillW - r, py);
  ctx.quadraticCurveTo(px + pillW, py, px + pillW, py + r);
  ctx.lineTo(px + pillW, py + pillH - r);
  ctx.quadraticCurveTo(px + pillW, py + pillH, px + pillW - r, py + pillH);
  ctx.lineTo(px + r, py + pillH);
  ctx.quadraticCurveTo(px, py + pillH, px, py + pillH - r);
  ctx.lineTo(px, py + r);
  ctx.quadraticCurveTo(px, py, px + r, py);
  ctx.closePath();

  if (isDivine) {
    ctx.fillStyle = 'rgba(34, 26, 12, 0.86)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffe58f';
    ctx.stroke();
  } else if (isGiant) {
    ctx.fillStyle = 'rgba(36, 16, 12, 0.88)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#d98a4e';
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(22, 16, 10, 0.84)';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#d4af37';
    ctx.stroke();
  }

  // Name text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 38px Georgia, "Times New Roman", serif';
  ctx.fillStyle = isDivine ? '#fff6d1' : (isGiant ? '#ffd09c' : '#f5d77f');
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 4;
  ctx.fillText(name, 256, subtitle ? py + 34 : py + pillH * 0.5 + 1);

  // Optional subtitle
  if (subtitle) {
    ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
    ctx.fillStyle = isDivine ? '#f5e2a8' : '#e6d8bd';
    ctx.shadowBlur = 2;
    ctx.fillText(subtitle, 256, py + 68);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const spMat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(spMat);
  sprite.scale.set(2.9, 0.72, 1);
  return sprite;
}

// ----------------------------------------------------------------------------
// Stylized 3D Biblical Character Builders
// ----------------------------------------------------------------------------
function buildDivinePillar(spec) {
  const root = new THREE.Group();
  const anim = { kind: 'divine_pillar', rings: [], core: null };

  const coreCol = spec.coreColor || 0xfff3c4;
  const glowCol = spec.glowColor || 0xffc845;

  // Inner luminous shaft
  const inner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.85, 7.6, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: coreCol, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false })
  );
  inner.position.y = 3.8;
  root.add(inner);
  anim.core = inner;

  // Outer golden radiance sheath
  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.55, 8.2, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: glowCol, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })
  );
  outer.position.y = 4.1;
  root.add(outer);

  // Rising golden rings
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.95 + i * 0.22, 0.055, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe484, transparent: true, opacity: 0.58 })
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 1.0 + i * 1.75;
    root.add(ring);
    anim.rings.push({ mesh: ring, baseY: ring.position.y, idx: i });
  }

  // Radiant base disc
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(1.8, 20),
    new THREE.MeshBasicMaterial({ color: glowCol, transparent: true, opacity: 0.26, depthWrite: false })
  );
  disc.rotation.x = -Math.PI * 0.5;
  disc.position.y = 0.06;
  root.add(disc);

  const label = createNameplateSprite(spec.name, spec.subtitle || 'Presence of the LORD', 'divine');
  label.position.set(0, 5.8, 0);
  label.scale.set(3.4, 0.85, 1);
  root.add(label);

  return { root, anim };
}

function buildHumanoidCharacter(spec) {
  const arch = spec.archetype || 'patriarch';
  if (arch === 'divine_pillar') return buildDivinePillar(spec);

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const isGiant = arch === 'giant';
  const isWarrior = arch === 'warrior' || isGiant;
  const isKing = arch === 'king';
  const isWoman = arch === 'woman';
  const isAngel = arch === 'angel';
  const isWitness = arch === 'witness_presence';

  const scale = isGiant ? 1.65 : (spec.scale || (isWoman ? 0.94 : 1.0));
  body.scale.setScalar(scale);

  const skinCol = spec.skin || (isAngel || isWitness ? SKIN.fair : SKIN.olive);
  const hairCol = spec.hair || (isAngel ? HAIR.gold : HAIR.dark);
  const tunicCol = spec.tunic || (
    isWitness ? 0xfaf6ec :
    isAngel ? 0xfcf6e3 :
    isKing ? 0x5c2048 :
    isGiant ? 0x4b3528 :
    isWarrior ? 0x7c3e26 :
    isWoman ? 0x3b5978 :
    0xe6d5b8
  );
  const cloakCol = spec.cloak || (
    isWitness ? 0xe6c15a :
    isAngel ? 0xf2cf66 :
    isKing ? 0x8b1e2d :
    isGiant ? 0x7b231c :
    isWarrior ? 0x8c2e24 :
    isWoman ? 0xd9c7a8 :
    0x7a4e2d
  );

  const skinMat = mat(skinCol, 0.72, 0.02);
  const hairMat = mat(hairCol, 0.85, 0.04);
  const tunicMat = isWitness || isAngel
    ? mat(tunicCol, 0.55, 0.08, { emissive: isWitness ? 0xffeeb0 : 0xffdf80, emissiveIntensity: isWitness ? 0.24 : 0.16 })
    : mat(tunicCol, 0.84, 0.04);
  const cloakMat = isWitness || isAngel
    ? mat(cloakCol, 0.5, 0.18, { emissive: 0xffd25a, emissiveIntensity: 0.22 })
    : mat(cloakCol, 0.8, 0.06);
  const goldMat = mat(0xdcb448, 0.32, 0.75, { emissive: 0x5e4100, emissiveIntensity: 0.14 });
  const bronzeMat = mat(0x9a6d3b, 0.38, 0.65);
  const woodMat = mat(0x6b4628, 0.88, 0.04);
  const sandalMat = mat(0x523620, 0.9, 0.03);

  // Feet / sandals
  for (const s of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.28), sandalMat);
    foot.position.set(s * 0.13, 0.04, 0.04);
    foot.castShadow = true;
    body.add(foot);
  }

  // Lower modest robe / skirt (ground to waist)
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(isWoman ? 0.22 : 0.21, isWoman ? 0.38 : 0.33, 0.92, 12),
    tunicMat
  );
  skirt.position.y = 0.52;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  body.add(skirt);

  // Upper body group (for gentle breathing bob)
  const upper = new THREE.Group();
  upper.position.y = 0.96;
  body.add(upper);

  // Torso
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(isGiant ? 0.30 : (isWoman ? 0.20 : 0.24), isWoman ? 0.21 : 0.22, 0.58, 12),
    tunicMat
  );
  torso.position.y = 0.27;
  torso.castShadow = true;
  upper.add(torso);

  // Waist sash / belt
  const sash = new THREE.Mesh(
    new THREE.CylinderGeometry(isWoman ? 0.225 : 0.24, isWoman ? 0.235 : 0.25, 0.12, 12),
    isKing || isAngel || isWitness ? goldMat : cloakMat
  );
  sash.position.y = 0.02;
  upper.add(sash);

  // Draped shoulder mantle or royal cape
  if (isKing || isWarrior) {
    // Back cape
    const cape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.40, 1.24, 10, 1, true, Math.PI * 0.65, Math.PI * 0.7),
      cloakMat
    );
    cape.position.set(0, -0.06, -0.04);
    cape.castShadow = true;
    upper.add(cape);
  }
  if (!isWarrior) {
    // Diagonal woven mantle / stole
    const mantle = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.068, 8, 14),
      cloakMat
    );
    mantle.position.set(0, 0.32, 0.01);
    mantle.rotation.set(0.35, 0.15, 0.58);
    mantle.scale.set(1.02, 1.38, 0.85);
    upper.add(mantle);
  }

  // Bronze breastplate for warrior / giant
  if (isWarrior) {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(isGiant ? 0.315 : 0.255, 0.235, 0.44, 10),
      bronzeMat
    );
    plate.position.y = 0.29;
    plate.castShadow = true;
    upper.add(plate);
    // Shoulder pauldrons
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(isGiant ? 0.14 : 0.11, 8, 8), bronzeMat);
      p.position.set(s * (isGiant ? 0.33 : 0.27), 0.48, 0);
      upper.add(p);
    }
  }

  // Gold royal collar trim for king
  if (isKing) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.042, 8, 16), goldMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = 0.53;
    upper.add(collar);
  }

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.29, 0.48, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.29, 0.48, 0);
  upper.add(leftArmPivot, rightArmPivot);

  for (const [pivot, side] of [[leftArmPivot, -1], [rightArmPivot, 1]]) {
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.44, 8), tunicMat);
    sleeve.position.y = -0.20;
    sleeve.castShadow = true;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), skinMat);
    hand.position.y = -0.45;
    pivot.add(hand);
    pivot.rotation.z = side * 0.10;
  }

  // Head group (for gentle turn/nod sway)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.62, 0);
  upper.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 8), skinMat);
  neck.position.y = -0.02;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), skinMat);
  head.position.y = 0.14;
  head.castShadow = true;
  headGroup.add(head);

  // Subtle eyes
  const eyeMat = mat(0x1f1712, 0.6, 0.1);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
    eye.position.set(s * 0.062, 0.16, 0.162);
    headGroup.add(eye);
  }

  // Hair / Beard / Veil / Crown / Helmet
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.192, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.set(0, 0.16, -0.015);
  headGroup.add(hairCap);

  if (isWoman) {
    // Graceful flowing biblical head-veil
    const veilMat = spec.veil ? mat(spec.veil, 0.8, 0.05) : cloakMat;
    const veilTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.205, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      veilMat
    );
    veilTop.position.set(0, 0.17, -0.02);
    headGroup.add(veilTop);

    const veilDrape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.25, 0.52, 10, 1, true, Math.PI * 0.68, Math.PI * 0.64),
      veilMat
    );
    veilDrape.position.set(0, -0.05, -0.06);
    headGroup.add(veilDrape);

    if (spec.crown) {
      const diadem = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.024, 8, 16), goldMat);
      diadem.rotation.x = Math.PI * 0.5;
      diadem.position.y = 0.27;
      headGroup.add(diadem);
    }
  } else {
    // Beard for patriarchs, prophets, kings, apostles, witness (unless beard: false)
    const hasBeard = spec.beard !== undefined ? spec.beard : (!isAngel && !spec.youth);
    if (hasBeard) {
      const beardLen = spec.longBeard ? 0.22 : 0.14;
      const beard = new THREE.Mesh(
        new THREE.ConeGeometry(0.125, beardLen, 10),
        hairMat
      );
      beard.rotation.x = Math.PI;
      beard.position.set(0, 0.03 - beardLen * 0.25, 0.115);
      headGroup.add(beard);
    }

    if (isKing) {
      if (spec.pharaoh) {
        // Striped Egyptian royal nemes headdress
        const nemes = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 6), goldMat);
        nemes.position.set(0, 0.14, -0.03);
        headGroup.add(nemes);
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.028, 8, 16), mat(0x1f4b8c, 0.4, 0.4));
        band.rotation.x = Math.PI * 0.5;
        band.position.y = 0.25;
        headGroup.add(band);
      } else {
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.17, 0.12, 8, 1, true), goldMat);
        crown.position.y = 0.30;
        headGroup.add(crown);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const pt = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.07, 4), goldMat);
          pt.position.set(Math.cos(a) * 0.18, 0.38, Math.sin(a) * 0.18);
          headGroup.add(pt);
        }
      }
    } else if (isWarrior) {
      // Bronze helmet + crest
      const helm = new THREE.Mesh(
        new THREE.SphereGeometry(0.205, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
        bronzeMat
      );
      helm.position.set(0, 0.17, 0);
      headGroup.add(helm);
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.15, 0.32), mat(isGiant ? 0xa3241c : 0xc99636, 0.7, 0.1));
      crest.position.set(0, 0.36, -0.02);
      headGroup.add(crest);
    } else if (spec.turban) {
      const turb = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.065, 8, 14), cloakMat);
      turb.rotation.x = Math.PI * 0.5;
      turb.position.y = 0.27;
      headGroup.add(turb);
    }
  }

  // Angelic wings & soft golden radiance
  let leftWingPivot = null;
  let rightWingPivot = null;
  if (isAngel) {
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xfff4cf,
      emissive: 0xffd770,
      emissiveIntensity: 0.42,
      roughness: 0.35,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
    });
    leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(-0.12, 0.42, -0.18);
    rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(0.12, 0.42, -0.18);
    upper.add(leftWingPivot, rightWingPivot);

    for (const [wp, s] of [[leftWingPivot, -1], [rightWingPivot, 1]]) {
      // Layered sculpted golden-ivory feathers
      for (let f = 0; f < 3; f++) {
        const feather = new THREE.Mesh(new THREE.BoxGeometry(0.75 - f * 0.14, 0.26 - f * 0.03, 0.035), wingMat);
        feather.position.set(s * (0.42 - f * 0.06), 0.18 - f * 0.22, -0.04 * f);
        feather.rotation.z = s * (0.34 - f * 0.24);
        wp.add(feather);
      }
      wp.rotation.y = s * -0.35;
    }

    // Soft halo ring
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.022, 8, 20),
      new THREE.MeshBasicMaterial({ color: 0xffe896, transparent: true, opacity: 0.85 })
    );
    halo.rotation.x = Math.PI * 0.44;
    halo.position.set(0, 0.40, -0.02);
    headGroup.add(halo);
  }

  // Witness-only luminous aura for Jesus in Levels 35–37 (reverent, peaceful, never player-controlled)
  let auraMesh = null;
  if (isWitness) {
    const aura = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.92, 2.35, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe999, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
    );
    aura.position.y = 1.18;
    body.add(aura);
    auraMesh = aura;

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.025, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.82 })
    );
    halo.position.set(0, 0.24, -0.10);
    headGroup.add(halo);
  }

  // Held Props (staff, scroll, scepter, spear, shield, harp, tablets, sling)
  const prop = spec.prop || (isGiant ? 'spear_shield' : isWarrior ? 'spear_shield' : isKing ? 'scepter' : (arch === 'patriarch' || arch === 'prophet' ? 'staff' : 'none'));
  if (prop === 'staff') {
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 1.85, 8), woodMat);
    staff.position.set(0.02, -0.10, 0.14);
    rightArmPivot.add(staff);
    rightArmPivot.rotation.x = -0.35;
  } else if (prop === 'scroll') {
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 10), mat(0xf2e2ba, 0.78));
    scroll.rotation.z = Math.PI * 0.42;
    scroll.position.set(0, -0.44, 0.12);
    rightArmPivot.add(scroll);
    rightArmPivot.rotation.x = -0.55;
  } else if (prop === 'scepter') {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 1.05, 8), goldMat);
    rod.position.set(0, -0.25, 0.16);
    rod.rotation.x = 0.25;
    rightArmPivot.add(rod);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), goldMat);
    orb.position.set(0, 0.26, 0.29);
    rightArmPivot.add(orb);
    rightArmPivot.rotation.x = -0.45;
  } else if (prop === 'spear_shield' || prop === 'spear') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 2.25, 8), woodMat);
    shaft.position.set(0.03, 0.05, 0.14);
    rightArmPivot.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 6), bronzeMat);
    tip.position.set(0.03, 1.28, 0.14);
    rightArmPivot.add(tip);
    rightArmPivot.rotation.x = -0.28;
    if (prop === 'spear_shield') {
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 12), bronzeMat);
      shield.rotation.z = Math.PI * 0.5;
      shield.position.set(-0.10, -0.26, 0.12);
      leftArmPivot.add(shield);
      leftArmPivot.rotation.x = -0.35;
    }
  } else if (prop === 'harp') {
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.026, 6, 12, Math.PI * 1.4), goldMat);
    frame.position.set(0, -0.35, 0.18);
    leftArmPivot.add(frame);
    leftArmPivot.rotation.x = -0.6;
    rightArmPivot.rotation.x = -0.5;
  } else if (prop === 'tablets') {
    for (const s of [-0.09, 0.09]) {
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.24, 0.045), mat(0x9e9588, 0.9));
      tab.position.set(s, -0.38, 0.18);
      rightArmPivot.add(tab);
    }
    rightArmPivot.rotation.x = -0.62;
  } else if (prop === 'sling') {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.015, 6, 12), mat(0x6e4726, 0.85));
    strap.position.set(0, -0.50, 0.12);
    rightArmPivot.add(strap);
    rightArmPivot.rotation.x = -0.45;
  }

  // Floating Nameplate positioned cleanly above head
  const plateStyle = isWitness ? 'witness' : (isAngel ? 'angel' : (isGiant ? 'giant' : 'normal'));
  const nameplate = createNameplateSprite(spec.name, spec.subtitle || '', plateStyle);
  const labelY = (isGiant ? 2.15 * 1.65 : 2.15 * scale) + (isKing ? 0.25 : 0.12);
  nameplate.position.set(0, labelY, 0);
  if (isGiant) nameplate.scale.set(3.4, 0.85, 1);
  root.add(nameplate);

  return {
    root,
    anim: {
      kind: 'humanoid',
      upper,
      headGroup,
      leftArmPivot,
      rightArmPivot,
      leftWingPivot,
      rightWingPivot,
      auraMesh,
      baseRightArmX: rightArmPivot.rotation.x,
      baseLeftArmX: leftArmPivot.rotation.x,
    },
  };
}

// ----------------------------------------------------------------------------
// Complete Authentic Cast Roster for ALL 36 Levels (Levels 5–40)
// Each figure anchors to cfg.points[step] with safe non-blocking offset (dx, dz).
// ----------------------------------------------------------------------------
export const CHAPTER_CASTS = {
  // L5: The Land of Uz — The Trial of Job
  5: [
    { name: 'Job', subtitle: 'Man of Uz', archetype: 'patriarch', step: 0, dx: 4.2, dz: 3.4, tunic: 0xe8d8bc, cloak: 0x6f4a2e, hair: HAIR.silver, prop: 'staff' },
    { name: 'Eliphaz', subtitle: 'Temanite Friend', archetype: 'patriarch', step: 2, dx: -4.2, dz: 3.6, tunic: 0xcab28e, cloak: 0x6b3a2e, prop: 'none' },
    { name: 'Bildad', subtitle: 'Shuhite Friend', archetype: 'patriarch', step: 2, dx: 4.4, dz: 3.2, tunic: 0x9aa07a, cloak: 0x5d4429, prop: 'none' },
    { name: 'Zophar', subtitle: 'Naamathite Friend', archetype: 'patriarch', step: 2, dx: 0.4, dz: 5.2, tunic: 0x7c8696, cloak: 0x4b3828, prop: 'none' },
    { name: "LORD's Whirlwind", subtitle: 'Voice of God', archetype: 'divine_pillar', step: 4, dx: 4.8, dz: 3.6, coreColor: 0xfff5d4, glowColor: 0xffc440 },
  ],
  // L6: Ur & Haran — The Call of Abraham
  6: [
    { name: 'Abraham', subtitle: 'Father of Faith', archetype: 'patriarch', step: 1, dx: 4.4, dz: 3.4, tunic: 0xefe3cb, cloak: 0x7a4c2a, hair: HAIR.silver, longBeard: true, prop: 'staff' },
    { name: 'Sarah', subtitle: 'Matriarch', archetype: 'woman', step: 1, dx: -4.2, dz: 3.8, tunic: 0x4d6b82, cloak: 0xe8d9bc, veil: 0xf2e7d0 },
    { name: 'Lot', subtitle: "Abraham's Nephew", archetype: 'patriarch', step: 3, dx: 4.5, dz: 3.2, tunic: 0xc8a978, cloak: 0x6a5534, prop: 'staff' },
    { name: 'Melchizedek', subtitle: 'King of Salem', archetype: 'king', step: 4, dx: 4.4, dz: 3.6, tunic: 0xf2e9d8, cloak: 0x6a2858, hair: HAIR.silver, prop: 'scepter' },
  ],
  // L7: Mamre & Moriah — Covenant & Isaac
  7: [
    { name: 'Abraham', subtitle: 'Covenant Patriarch', archetype: 'patriarch', step: 0, dx: 4.4, dz: 3.4, tunic: 0xefe3cb, cloak: 0x7a4c2a, hair: HAIR.white, longBeard: true, prop: 'staff' },
    { name: 'Sarah', subtitle: 'Mother of Isaac', archetype: 'woman', step: 1, dx: -4.2, dz: 3.6, tunic: 0x6e4f68, cloak: 0xeadbc0, veil: 0xf4ead8 },
    { name: 'Isaac', subtitle: 'Son of Promise', archetype: 'patriarch', step: 3, dx: 4.2, dz: 3.6, tunic: 0xd9c298, cloak: 0x805a36, youth: true, prop: 'none' },
    { name: 'Messenger Angel', subtitle: 'Angel of the LORD', archetype: 'angel', step: 4, dx: -4.6, dz: 3.8 },
    { name: 'Rebekah', subtitle: 'At the Well', archetype: 'woman', step: 5, dx: 4.4, dz: 3.4, tunic: 0x3b6a68, cloak: 0xe3d1ae, veil: 0xf2e6cf },
  ],
  // L8: Bethel & Peniel — Jacob's Ladder & Israel
  8: [
    { name: 'Jacob', subtitle: 'Called Israel', archetype: 'patriarch', step: 1, dx: 4.4, dz: 3.4, tunic: 0xe5d3b3, cloak: 0x6e4a2e, prop: 'staff' },
    { name: 'Esau', subtitle: 'Hunter of Edom', archetype: 'warrior', step: 0, dx: -4.4, dz: 3.6, tunic: 0x8c4428, cloak: 0x5c301c, hair: HAIR.chestnut, prop: 'spear' },
    { name: 'Bethel Angel', subtitle: 'Heavenly Ladder', archetype: 'angel', step: 2, dx: 4.6, dz: 3.6 },
    { name: 'Bethel Angel', subtitle: 'Messenger of God', archetype: 'angel', step: 2, dx: -4.6, dz: 3.6 },
    { name: 'Rachel', subtitle: 'Beloved Wife', archetype: 'woman', step: 3, dx: 4.4, dz: 3.4, tunic: 0x7a3e54, cloak: 0xebd9b8, veil: 0xf5ebd8 },
  ],
  // L9: Joseph's Coat & The Pit to Egypt
  9: [
    { name: 'Joseph', subtitle: 'Coat of Many Colors', archetype: 'patriarch', step: 0, dx: 4.4, dz: 3.4, tunic: 0x2c689c, cloak: 0xd98a2b, youth: true, prop: 'none' },
    { name: 'Jacob', subtitle: 'Father of Twelve', archetype: 'patriarch', step: 0, dx: -4.4, dz: 3.6, tunic: 0xeadac0, cloak: 0x6e4a2e, hair: HAIR.white, longBeard: true, prop: 'staff' },
    { name: 'Judah', subtitle: 'Brother of Joseph', archetype: 'patriarch', step: 2, dx: 4.4, dz: 3.5, tunic: 0xb88b58, cloak: 0x783824, prop: 'staff' },
    { name: 'Reuben', subtitle: 'Eldest Brother', archetype: 'patriarch', step: 2, dx: -4.4, dz: 3.5, tunic: 0x9b8e6e, cloak: 0x5b442a, prop: 'none' },
    { name: 'Cupbearer', subtitle: 'In Pharaoh’s Prison', archetype: 'patriarch', step: 5, dx: 4.4, dz: 3.4, tunic: 0xdfd0b4, cloak: 0x3b5878, beard: false, prop: 'none' },
  ],
  // L10: Pharaoh's Dreams & Reunion in Egypt
  10: [
    { name: 'Pharaoh', subtitle: 'King of Egypt', archetype: 'king', step: 0, dx: 4.5, dz: 3.5, tunic: 0xf5ebd4, cloak: 0x1d4a7a, pharaoh: true, beard: false, prop: 'scepter' },
    { name: 'Joseph', subtitle: 'Governor of Egypt', archetype: 'king', step: 1, dx: -4.4, dz: 3.6, tunic: 0xf5eedb, cloak: 0x2a668a, beard: false, prop: 'scepter' },
    { name: 'Judah', subtitle: 'Brother of Joseph', archetype: 'patriarch', step: 3, dx: 4.4, dz: 3.5, tunic: 0xc29864, cloak: 0x783a24, prop: 'staff' },
    { name: 'Benjamin', subtitle: 'Youngest Brother', archetype: 'patriarch', step: 4, dx: -4.4, dz: 3.5, tunic: 0xd9c7a4, cloak: 0x4b6e52, youth: true, prop: 'none' },
  ],
  // L11: Moses & The Burning Bush
  11: [
    { name: 'Miriam', subtitle: 'Sister of Moses', archetype: 'woman', step: 0, dx: 4.6, dz: 3.2, tunic: 0x3d6d7c, cloak: 0xe6d4b2, veil: 0xf2e6cf },
    { name: 'Moses', subtitle: 'Shepherd of Midian', archetype: 'prophet', step: 2, dx: 4.6, dz: 3.6, tunic: 0xdfd0b4, cloak: 0x804628, hair: HAIR.silver, longBeard: true, prop: 'staff' },
    { name: 'Zipporah', subtitle: 'Wife of Moses', archetype: 'woman', step: 1, dx: -4.4, dz: 3.6, tunic: 0x8a4a38, cloak: 0xe5d3b3, veil: 0xf0e2c8 },
    { name: 'Jethro', subtitle: 'Priest of Midian', archetype: 'patriarch', step: 1, dx: 4.4, dz: 3.6, tunic: 0xd4c2a0, cloak: 0x5c4630, hair: HAIR.white, longBeard: true, prop: 'staff' },
    { name: 'Aaron', subtitle: 'Brother of Moses', archetype: 'prophet', step: 5, dx: -4.4, dz: 3.5, tunic: 0xe8ddc6, cloak: 0x3a527a, hair: HAIR.silver, prop: 'staff' },
  ],
  // L12: Plagues & The Passover
  12: [
    { name: 'Moses', subtitle: 'Deliverer of Israel', archetype: 'prophet', step: 0, dx: -4.4, dz: 3.6, tunic: 0xdfd0b4, cloak: 0x824424, hair: HAIR.silver, longBeard: true, prop: 'staff' },
    { name: 'Aaron', subtitle: 'Spokesman of Israel', archetype: 'prophet', step: 0, dx: 4.4, dz: 3.6, tunic: 0xeae0cb, cloak: 0x3a557c, hair: HAIR.silver, prop: 'staff' },
    { name: 'Pharaoh', subtitle: 'Ruler of Egypt', archetype: 'king', step: 2, dx: -4.5, dz: 3.6, tunic: 0xf4e8d0, cloak: 0x7c2020, pharaoh: true, beard: false, prop: 'scepter' },
    { name: 'Miriam', subtitle: 'Passover Watch', archetype: 'woman', step: 4, dx: 4.4, dz: 3.6, tunic: 0x426c7a, cloak: 0xe6d4b2, veil: 0xf4ead6 },
  ],
  // L13: Parting of the Red Sea
  13: [
    { name: 'Pillar of Fire', subtitle: 'Presence of the LORD', archetype: 'divine_pillar', step: 0, dx: 4.8, dz: 3.2, coreColor: 0xfff3c4, glowColor: 0xff8c2b },
    { name: 'Moses', subtitle: 'Staff Over the Sea', archetype: 'prophet', step: 2, dx: 4.8, dz: 3.0, tunic: 0xdfd0b4, cloak: 0x824424, hair: HAIR.silver, longBeard: true, prop: 'staff' },
    { name: 'Aaron', subtitle: 'High Priest', archetype: 'prophet', step: 2, dx: -4.8, dz: 3.0, tunic: 0xede2cc, cloak: 0x3a557c, hair: HAIR.silver, prop: 'staff' },
    { name: 'Miriam', subtitle: 'Song of Victory', archetype: 'woman', step: 5, dx: 4.6, dz: 3.4, tunic: 0x3e7482, cloak: 0xe8d5b0, veil: 0xf5ebd6 },
    { name: 'Joshua', subtitle: 'Aide to Moses', archetype: 'warrior', step: 5, dx: -4.6, dz: 3.4, tunic: 0x8a502c, cloak: 0x6b2c20, prop: 'spear_shield' },
  ],
  // L14: Manna, Water & Mount Sinai
  14: [
    { name: 'Moses', subtitle: 'Lawgiver at Sinai', archetype: 'prophet', step: 3, dx: 4.6, dz: 3.6, tunic: 0xdfd0b4, cloak: 0x824424, hair: HAIR.silver, longBeard: true, prop: 'tablets' },
    { name: 'Aaron', subtitle: 'Brother of Moses', archetype: 'prophet', step: 0, dx: 4.4, dz: 3.5, tunic: 0xede2cc, cloak: 0x3a557c, hair: HAIR.silver, prop: 'staff' },
    { name: 'Joshua', subtitle: 'On Mount Sinai', archetype: 'warrior', step: 2, dx: -4.6, dz: 3.6, tunic: 0x8a502c, cloak: 0x6b2c20, prop: 'spear' },
    { name: 'Glory of the LORD', subtitle: 'Fire on Mount Sinai', archetype: 'divine_pillar', step: 2, dx: 4.8, dz: -3.2, coreColor: 0xfff5d4, glowColor: 0xffaa33 },
  ],
  // L15: The Tabernacle & Leviticus
  15: [
    { name: 'Moses', subtitle: 'Mediator of Israel', archetype: 'prophet', step: 0, dx: 4.6, dz: 3.6, tunic: 0xdfd0b4, cloak: 0x824424, hair: HAIR.silver, longBeard: true, prop: 'scroll' },
    { name: 'Aaron', subtitle: 'First High Priest', archetype: 'king', step: 1, dx: 4.8, dz: 3.6, tunic: 0xf4ecd8, cloak: 0x264b8a, hair: HAIR.white, longBeard: true, prop: 'staff' },
    { name: 'Bezalel', subtitle: 'Master Craftsman', archetype: 'patriarch', step: 0, dx: -4.6, dz: 3.6, tunic: 0xc9a97c, cloak: 0x6e4e2c, prop: 'none' },
    { name: 'Cloud of Glory', subtitle: 'Shekinah Presence', archetype: 'divine_pillar', step: 4, dx: -4.8, dz: 3.6, coreColor: 0xfff8dc, glowColor: 0xffcf54 },
  ],
  // L16: Wilderness & Mount Nebo
  16: [
    { name: 'Caleb', subtitle: 'Faithful Spy', archetype: 'warrior', step: 0, dx: 4.4, dz: 3.6, tunic: 0x7e4e2c, cloak: 0x486b42, prop: 'spear_shield' },
    { name: 'Joshua', subtitle: 'Next Leader of Israel', archetype: 'warrior', step: 0, dx: -4.4, dz: 3.6, tunic: 0x8a502c, cloak: 0x6b2c20, prop: 'spear_shield' },
    { name: 'Aaron', subtitle: 'Priestly Blessing', archetype: 'prophet', step: 1, dx: 4.4, dz: 3.6, tunic: 0xf4ecd8, cloak: 0x264b8a, hair: HAIR.white, longBeard: true, prop: 'staff' },
    { name: 'Moses', subtitle: 'On Mount Nebo', archetype: 'prophet', step: 5, dx: 4.6, dz: 3.6, tunic: 0xdfd0b4, cloak: 0x824424, hair: HAIR.white, longBeard: true, prop: 'staff' },
  ],
  // L17: Crossing the Jordan & Jericho
  17: [
    { name: 'Joshua', subtitle: 'Commander of Israel', archetype: 'warrior', step: 0, dx: 4.4, dz: 3.5, tunic: 0x8a502c, cloak: 0x7c261c, prop: 'spear_shield' },
    { name: 'Rahab', subtitle: 'Woman of Faith', archetype: 'woman', step: 1, dx: 4.4, dz: 3.5, tunic: 0x8f2c2c, cloak: 0xe6d4b2, veil: 0xf4e8d4 },
    { name: 'Commander Angel', subtitle: "LORD's Army", archetype: 'angel', step: 4, dx: 4.6, dz: 3.5 },
    { name: 'Priest of the Ark', subtitle: 'Crossing the Jordan', archetype: 'prophet', step: 2, dx: -4.5, dz: 3.5, tunic: 0xf2ead6, cloak: 0x335382, prop: 'staff' },
  ],
  // L18: The Sun Stands Still
  18: [
    { name: 'Joshua', subtitle: 'Servant of the LORD', archetype: 'warrior', step: 1, dx: 4.5, dz: 3.6, tunic: 0x8a502c, cloak: 0x7c261c, prop: 'spear_shield' },
    { name: 'Caleb', subtitle: 'Give Me This Mountain', archetype: 'warrior', step: 2, dx: 4.4, dz: 3.5, tunic: 0x7e4e2c, cloak: 0x456840, hair: HAIR.silver, prop: 'spear_shield' },
    { name: 'Eleazar', subtitle: 'High Priest', archetype: 'prophet', step: 0, dx: -4.4, dz: 3.5, tunic: 0xf4ecd8, cloak: 0x2a4e88, hair: HAIR.silver, prop: 'scroll' },
    { name: 'Elder of Shechem', subtitle: 'Witness of Covenant', archetype: 'patriarch', step: 5, dx: 4.4, dz: 3.5, tunic: 0xd9c6a4, cloak: 0x6b4b2e, hair: HAIR.white, prop: 'staff' },
  ],
  // L19: Deborah & Gideon
  19: [
    { name: 'Deborah', subtitle: 'Prophetess & Judge', archetype: 'woman', step: 0, dx: 4.4, dz: 3.5, tunic: 0x4d346b, cloak: 0xe6c87a, veil: 0xf5ebd4, crown: true },
    { name: 'Barak', subtitle: 'Commander of Israel', archetype: 'warrior', step: 1, dx: 4.4, dz: 3.5, tunic: 0x804b2a, cloak: 0x5c3624, prop: 'spear_shield' },
    { name: 'Gideon', subtitle: 'Mighty Man of Valor', archetype: 'warrior', step: 3, dx: 4.4, dz: 3.5, tunic: 0x8f5630, cloak: 0x782c20, prop: 'spear_shield' },
    { name: 'Angel of the LORD', subtitle: 'At Ophrah', archetype: 'angel', step: 3, dx: -4.6, dz: 3.5 },
  ],
  // L20: Samson of Israel
  20: [
    { name: 'Angel of the LORD', subtitle: 'Promise to Manoah', archetype: 'angel', step: 0, dx: -4.5, dz: 3.6 },
    { name: 'Manoah', subtitle: 'Father of Samson', archetype: 'patriarch', step: 0, dx: 4.4, dz: 3.5, tunic: 0xdfd0b4, cloak: 0x6b4b2e, prop: 'staff' },
    { name: 'Samson', subtitle: 'Judge of Israel', archetype: 'warrior', step: 3, dx: 4.5, dz: 3.6, scale: 1.14, tunic: 0x8c4f28, cloak: 0x7a2a1e, hair: HAIR.black, prop: 'none' },
    { name: 'Israelite Elder', subtitle: 'Tribe of Dan', archetype: 'patriarch', step: 5, dx: 4.4, dz: 3.5, tunic: 0xd6c2a0, cloak: 0x5c422c, hair: HAIR.silver, prop: 'staff' },
  ],
  // L21: Ruth & Boaz in Bethlehem
  21: [
    { name: 'Ruth', subtitle: 'Woman of Noble Faith', archetype: 'woman', step: 0, dx: 4.4, dz: 3.5, tunic: 0x456b5e, cloak: 0xe6d4b2, veil: 0xf4ead6 },
    { name: 'Naomi', subtitle: 'Mother-in-Law', archetype: 'woman', step: 0, dx: -4.4, dz: 3.5, tunic: 0x6b5668, cloak: 0xdfd0b8, veil: 0xebe2d0, hair: HAIR.silver },
    { name: 'Boaz', subtitle: 'Kinsman-Redeemer', archetype: 'patriarch', step: 1, dx: 4.5, dz: 3.5, tunic: 0xe5d4b4, cloak: 0x784828, prop: 'staff' },
    { name: 'Bethlehem Elder', subtitle: 'At the Town Gate', archetype: 'patriarch', step: 4, dx: 4.4, dz: 3.5, tunic: 0xd2be9c, cloak: 0x5a432a, hair: HAIR.white, prop: 'scroll' },
  ],
  // L22: The Call of Samuel
  22: [
    { name: 'Hannah', subtitle: 'Mother of Samuel', archetype: 'woman', step: 0, dx: 4.4, dz: 3.5, tunic: 0x4a5e82, cloak: 0xeadac0, veil: 0xf5ebd8 },
    { name: 'Eli', subtitle: 'Priest at Shiloh', archetype: 'prophet', step: 2, dx: -4.4, dz: 3.6, tunic: 0xf0e6d2, cloak: 0x38527a, hair: HAIR.white, longBeard: true, prop: 'staff' },
    { name: 'Samuel', subtitle: 'Prophet of the LORD', archetype: 'prophet', step: 3, dx: 4.4, dz: 3.5, tunic: 0xefe5d0, cloak: 0x7a4e2e, prop: 'scroll' },
    { name: 'Elkanah', subtitle: 'Father of Samuel', archetype: 'patriarch', step: 0, dx: -4.4, dz: 3.5, tunic: 0xd6c3a2, cloak: 0x6c4c2c, prop: 'staff' },
  ],
  // L23: King Saul & Young David
  23: [
    { name: 'Samuel', subtitle: 'Prophet & Judge', archetype: 'prophet', step: 0, dx: 4.4, dz: 3.5, tunic: 0xefe5d0, cloak: 0x7a4e2e, hair: HAIR.white, longBeard: true, prop: 'staff' },
    { name: 'King Saul', subtitle: 'First King of Israel', archetype: 'king', step: 1, dx: 4.5, dz: 3.5, scale: 1.08, tunic: 0x4a2a5c, cloak: 0x8a2028, prop: 'scepter' },
    { name: 'Jesse', subtitle: 'Father of David', archetype: 'patriarch', step: 3, dx: -4.4, dz: 3.5, tunic: 0xd8c4a2, cloak: 0x6b4b2e, hair: HAIR.silver, prop: 'staff' },
    { name: 'Young David', subtitle: 'Shepherd & Psalmist', archetype: 'patriarch', step: 4, dx: 4.4, dz: 3.5, tunic: 0xd9c298, cloak: 0x3e6688, youth: true, hair: HAIR.chestnut, prop: 'harp' },
  ],
  // L24: David & Goliath — Iconic Valley of Elah showdown!
  24: [
    { name: 'Goliath', subtitle: 'Champion of Gath', archetype: 'giant', step: 0, dx: -3.8, dz: 3.8, tunic: 0x453024, cloak: 0x8c1e18, hair: HAIR.black, prop: 'spear_shield' },
    { name: 'David', subtitle: 'Shepherd of Bethlehem', archetype: 'patriarch', step: 0, dx: 3.8, dz: 4.4, tunic: 0xe3d1ae, cloak: 0x38668c, youth: true, hair: HAIR.chestnut, prop: 'sling' },
    { name: 'King Saul', subtitle: 'King of Israel', archetype: 'king', step: 1, dx: 4.4, dz: 3.5, scale: 1.08, tunic: 0x4a2a5c, cloak: 0x8a2028, prop: 'scepter' },
    { name: 'Jonathan', subtitle: 'Faithful Prince', archetype: 'warrior', step: 4, dx: 4.4, dz: 3.5, tunic: 0x3b5882, cloak: 0x8c2a24, prop: 'spear_shield' },
    { name: 'David', subtitle: 'Five Smooth Stones', archetype: 'patriarch', step: 2, dx: 4.2, dz: 3.6, tunic: 0xe3d1ae, cloak: 0x38668c, youth: true, hair: HAIR.chestnut, prop: 'sling' },
  ],
  // L25: King David & The Psalms
  25: [
    { name: 'King David', subtitle: 'Sweet Psalmist of Israel', archetype: 'king', step: 0, dx: 4.5, dz: 3.6, tunic: 0x3c2e68, cloak: 0x8c2230, hair: HAIR.chestnut, prop: 'harp' },
    { name: 'Nathan', subtitle: 'Prophet of the LORD', archetype: 'prophet', step: 2, dx: 4.4, dz: 3.5, tunic: 0xeadbc0, cloak: 0x6b4628, hair: HAIR.silver, prop: 'scroll' },
    { name: 'Asaph', subtitle: 'Chief Musician', archetype: 'patriarch', step: 5, dx: 4.4, dz: 3.5, tunic: 0xe0cfa8, cloak: 0x3b667a, prop: 'harp' },
    { name: 'Abigail', subtitle: 'Wise Counselor', archetype: 'woman', step: 3, dx: -4.4, dz: 3.5, tunic: 0x5c3c68, cloak: 0xe8d6b4, veil: 0xf4ead6 },
  ],
  // L26: Solomon & The Great Temple
  26: [
    { name: 'King Solomon', subtitle: 'Wisest King', archetype: 'king', step: 0, dx: 4.5, dz: 3.6, tunic: 0x5a2052, cloak: 0xc29332, prop: 'scepter' },
    { name: 'Queen of Sheba', subtitle: 'Royal Visitor', archetype: 'woman', step: 5, dx: 4.5, dz: 3.6, skin: SKIN.deep, tunic: 0x7c2046, cloak: 0xd9a838, veil: 0xf2d98c, crown: true },
    { name: 'Zadok', subtitle: 'High Priest', archetype: 'prophet', step: 2, dx: -4.6, dz: 3.8, tunic: 0xf5eedb, cloak: 0x264b8a, hair: HAIR.white, prop: 'scroll' },
    { name: 'Cloud of Glory', subtitle: 'Presence in the Temple', archetype: 'divine_pillar', step: 3, dx: 4.8, dz: 3.6, coreColor: 0xfff8dc, glowColor: 0xffd252 },
  ],
  // L27: Proverbs & Ecclesiastes
  27: [
    { name: 'King Solomon', subtitle: 'The Preacher & Sage', archetype: 'king', step: 0, dx: 4.5, dz: 3.6, tunic: 0x5a2052, cloak: 0xc29332, hair: HAIR.silver, prop: 'scroll' },
    { name: 'Lady Wisdom', subtitle: 'Proverbs 8', archetype: 'woman', step: 1, dx: 4.4, dz: 3.5, tunic: 0x2e5c78, cloak: 0xe8c96b, veil: 0xfaf0d2, crown: true },
    { name: 'Royal Scribe', subtitle: 'Keeper of Proverbs', archetype: 'patriarch', step: 2, dx: -4.4, dz: 3.5, tunic: 0xe6d6b8, cloak: 0x6b4b2e, prop: 'scroll' },
    { name: 'Wise Elder', subtitle: 'Teacher of Zion', archetype: 'patriarch', step: 5, dx: 4.4, dz: 3.5, tunic: 0xd8c6a6, cloak: 0x544230, hair: HAIR.white, longBeard: true, prop: 'staff' },
  ],
  // L28: The Divided Kingdom
  28: [
    { name: 'Prophet Ahijah', subtitle: 'Of Shiloh', archetype: 'prophet', step: 0, dx: 4.4, dz: 3.5, tunic: 0xdfd0b4, cloak: 0x7c4828, hair: HAIR.white, longBeard: true, prop: 'staff' },
    { name: 'King Rehoboam', subtitle: 'King of Judah', archetype: 'king', step: 1, dx: 4.5, dz: 3.5, tunic: 0x5c2448, cloak: 0x8a2028, prop: 'scepter' },
    { name: 'King Jeroboam', subtitle: 'King of Israel', archetype: 'king', step: 2, dx: -4.5, dz: 3.5, tunic: 0x2e4a6b, cloak: 0x7a4822, prop: 'scepter' },
    { name: 'Man of God', subtitle: 'Warning at Bethel', archetype: 'prophet', step: 3, dx: 4.4, dz: 3.5, tunic: 0xe5d6bc, cloak: 0x6a4a2c, prop: 'scroll' },
  ],
  // L29: Elijah on Mount Carmel
  29: [
    { name: 'Elijah', subtitle: 'Prophet of Fire', archetype: 'prophet', step: 3, dx: 4.6, dz: 3.6, tunic: 0x7a5c42, cloak: 0x4d3420, hair: HAIR.silver, longBeard: true, prop: 'staff' },
    { name: 'Widow of Zarephath', subtitle: 'Jar of Flour & Oil', archetype: 'woman', step: 1, dx: 4.4, dz: 3.5, tunic: 0x5a6e64, cloak: 0xe5d5b5, veil: 0xf0e4cc },
    { name: 'Elisha', subtitle: 'Inheritor of the Mantle', archetype: 'prophet', step: 5, dx: -4.4, dz: 3.6, tunic: 0xe4d4b8, cloak: 0x6e4a2c, prop: 'staff' },
    { name: 'Fire of the LORD', subtitle: 'Answer on Carmel', archetype: 'divine_pillar', step: 3, dx: -4.8, dz: 3.4, coreColor: 0xfff0c4, glowColor: 0xff7b24 },
  ],
  // L30: Elisha, Jonah & Nineveh
  30: [
    { name: 'Elisha', subtitle: 'Prophet of Israel', archetype: 'prophet', step: 0, dx: 4.4, dz: 3.5, tunic: 0xe4d4b8, cloak: 0x6e4a2c, prop: 'staff' },
    { name: 'Naaman', subtitle: 'Healed Commander', archetype: 'warrior', step: 1, dx: 4.4, dz: 3.5, tunic: 0x3b5878, cloak: 0x8a2824, prop: 'spear_shield' },
    { name: 'Jonah', subtitle: 'Prophet to Nineveh', archetype: 'prophet', step: 3, dx: 4.5, dz: 3.6, tunic: 0xcab694, cloak: 0x3e5a6e, prop: 'staff' },
    { name: 'King of Nineveh', subtitle: 'Humbled in Repentance', archetype: 'king', step: 5, dx: 4.5, dz: 3.6, tunic: 0x6e5e4e, cloak: 0x523c2e, prop: 'scepter' },
  ],
  // L31: Isaiah & King Hezekiah
  31: [
    { name: 'Isaiah', subtitle: 'Prophet of Zion', archetype: 'prophet', step: 1, dx: 4.4, dz: 3.5, tunic: 0xede2cc, cloak: 0x384d78, hair: HAIR.silver, longBeard: true, prop: 'scroll' },
    { name: 'Seraph Angel', subtitle: 'Holy, Holy, Holy', archetype: 'angel', step: 0, dx: -4.6, dz: 3.6 },
    { name: 'Seraph Angel', subtitle: 'Before the Throne', archetype: 'angel', step: 0, dx: 4.6, dz: 3.6 },
    { name: 'King Hezekiah', subtitle: 'Faithful King of Judah', archetype: 'king', step: 4, dx: 4.5, dz: 3.5, tunic: 0x52224c, cloak: 0x8c2230, prop: 'scroll' },
  ],
  // L32: Jeremiah & Fall of Jerusalem
  32: [
    { name: 'Jeremiah', subtitle: 'Prophet of the New Covenant', archetype: 'prophet', step: 0, dx: 4.4, dz: 3.5, tunic: 0xdccbb0, cloak: 0x5e4634, prop: 'scroll' },
    { name: 'Baruch', subtitle: 'Faithful Scribe', archetype: 'patriarch', step: 2, dx: 4.4, dz: 3.5, tunic: 0xe6d8be, cloak: 0x6a5036, prop: 'scroll' },
    { name: 'Ebed-melech', subtitle: 'Rescuer of Jeremiah', archetype: 'patriarch', step: 3, dx: -4.4, dz: 3.5, skin: SKIN.deep, tunic: 0xd4c29e, cloak: 0x3d5c6e, prop: 'staff' },
    { name: 'Watchman of Zion', subtitle: 'Lamentations 3:23', archetype: 'patriarch', step: 5, dx: 4.4, dz: 3.5, tunic: 0xcab89a, cloak: 0x4f3e2e, hair: HAIR.silver, prop: 'staff' },
  ],
  // L33: Daniel in Babylon
  33: [
    { name: 'Daniel', subtitle: 'Prophet in Babylon', archetype: 'prophet', step: 0, dx: 4.4, dz: 3.5, tunic: 0x2a4e7c, cloak: 0xc89b3c, prop: 'scroll' },
    { name: 'Nebuchadnezzar', subtitle: 'King of Babylon', archetype: 'king', step: 1, dx: 4.5, dz: 3.6, tunic: 0x1c3a6e, cloak: 0x8e2228, prop: 'scepter' },
    { name: 'Shadrach', subtitle: 'Steadfast in Fire', archetype: 'patriarch', step: 2, dx: -4.4, dz: 3.5, tunic: 0x3c5d88, cloak: 0x9c6e32, youth: true, prop: 'none' },
    { name: 'Meshach', subtitle: 'Steadfast in Fire', archetype: 'patriarch', step: 2, dx: 4.4, dz: 3.5, tunic: 0x4d6b56, cloak: 0x9c6e32, youth: true, prop: 'none' },
    { name: 'Angel of Deliverance', subtitle: "In the Lions' Den", archetype: 'angel', step: 3, dx: 4.6, dz: 3.6 },
    { name: 'Ezekiel', subtitle: 'Valley of Dry Bones', archetype: 'prophet', step: 5, dx: 4.4, dz: 3.5, tunic: 0xe2d2b4, cloak: 0x6b482c, hair: HAIR.silver, prop: 'scroll' },
  ],
  // L34: Esther, Ezra & Nehemiah
  34: [
    { name: 'King Cyrus', subtitle: 'Decree of Return', archetype: 'king', step: 0, dx: 4.5, dz: 3.6, tunic: 0x344672, cloak: 0x8e2830, prop: 'scroll' },
    { name: 'Mordecai', subtitle: 'Guardian of Esther', archetype: 'patriarch', step: 1, dx: 4.4, dz: 3.5, tunic: 0x38507a, cloak: 0xc2983e, hair: HAIR.silver, prop: 'scroll' },
    { name: 'Queen Esther', subtitle: 'For Such a Time as This', archetype: 'woman', step: 2, dx: 4.4, dz: 3.6, tunic: 0x6b2056, cloak: 0xe2b84a, veil: 0xf6e6b8, crown: true },
    { name: 'Nehemiah', subtitle: 'Builder of Jerusalem', archetype: 'patriarch', step: 3, dx: 4.5, dz: 3.6, tunic: 0xd8c6a4, cloak: 0x7c4828, prop: 'staff' },
    { name: 'Ezra', subtitle: 'Priest & Scribe', archetype: 'prophet', step: 4, dx: 4.4, dz: 3.5, tunic: 0xf2e9d6, cloak: 0x2a4e82, hair: HAIR.white, prop: 'scroll' },
  ],
  // L35: Bethlehem & Galilee (Jesus strictly witness-only!)
  35: [
    { name: 'Mary', subtitle: 'Mother of Jesus', archetype: 'woman', step: 0, dx: -4.2, dz: 5.2, tunic: 0x2e5a88, cloak: 0xf0e6d4, veil: 0xf7f0e2 },
    { name: 'Joseph', subtitle: 'Of Bethlehem', archetype: 'patriarch', step: 0, dx: 4.2, dz: 5.2, tunic: 0xdccaa8, cloak: 0x724c2e, prop: 'staff' },
    { name: 'Angel Gabriel', subtitle: 'Good News of Great Joy', archetype: 'angel', step: 0, dx: 0.0, dz: 6.4 },
    { name: 'Wise Man', subtitle: 'Magi of the East', archetype: 'king', step: 1, dx: 4.4, dz: 3.6, tunic: 0x5c2454, cloak: 0xc99c38, prop: 'scepter' },
    { name: 'John the Baptist', subtitle: 'At the Jordan River', archetype: 'prophet', step: 2, dx: 4.6, dz: 3.6, tunic: 0x8a6c4a, cloak: 0x5c4228, prop: 'staff' },
    { name: 'Jesus', subtitle: 'Witness Only · Teacher', archetype: 'witness_presence', step: 4, dx: 4.6, dz: 3.6, hair: HAIR.brown, prop: 'none' },
  ],
  // L36: Miracles & Parables (Jesus strictly witness-only!)
  36: [
    { name: 'Peter', subtitle: 'Fisherman of Galilee', archetype: 'apostle', step: 0, dx: 4.4, dz: 3.6, tunic: 0xd8c8a8, cloak: 0x3b6282, prop: 'staff' },
    { name: 'Andrew', subtitle: 'Disciple of Galilee', archetype: 'apostle', step: 1, dx: 4.4, dz: 3.5, tunic: 0xe0d0b2, cloak: 0x5a6e4a, prop: 'none' },
    { name: 'Jesus', subtitle: 'Witness Only · Light of Life', archetype: 'witness_presence', step: 4, dx: 4.6, dz: 3.6, hair: HAIR.brown, prop: 'none' },
    { name: 'Martha', subtitle: 'Of Bethany', archetype: 'woman', step: 5, dx: -4.4, dz: 3.5, tunic: 0x6b485c, cloak: 0xe8d8bc, veil: 0xf4ead8 },
    { name: 'Mary of Bethany', subtitle: 'Faithful Sister', archetype: 'woman', step: 5, dx: 4.4, dz: 3.5, tunic: 0x3d6478, cloak: 0xeae0cc, veil: 0xf5ecd8 },
  ],
  // L37: The Cross & Empty Tomb (Reverent, zero graphic cross, Jesus witness-only at Empty Tomb/Emmaus!)
  37: [
    { name: 'John', subtitle: 'Beloved Disciple', archetype: 'apostle', step: 1, dx: 4.4, dz: 3.5, tunic: 0xe6d8bc, cloak: 0x426488, youth: true, prop: 'scroll' },
    { name: 'Peter', subtitle: 'Apostle', archetype: 'apostle', step: 2, dx: 4.4, dz: 3.5, tunic: 0xd8c8a8, cloak: 0x3b6282, prop: 'staff' },
    { name: 'Mary Magdalene', subtitle: 'Witness of the Resurrection', archetype: 'woman', step: 4, dx: -4.2, dz: 4.0, tunic: 0x6e3a52, cloak: 0xeadac0, veil: 0xf5ebd8 },
    { name: 'Tomb Angel', subtitle: 'He Is Risen!', archetype: 'angel', step: 4, dx: 4.4, dz: 3.8 },
    { name: 'Risen Jesus', subtitle: 'Witness Only · Great Commission', archetype: 'witness_presence', step: 5, dx: 4.6, dz: 3.6, hair: HAIR.brown, prop: 'none' },
  ],
  // L38: Pentecost & The Early Church
  38: [
    { name: 'Peter', subtitle: 'Preacher at Pentecost', archetype: 'apostle', step: 1, dx: 4.4, dz: 3.6, tunic: 0xd8c8a8, cloak: 0x3b6282, prop: 'staff' },
    { name: 'John', subtitle: 'At the Beautiful Gate', archetype: 'apostle', step: 3, dx: 4.4, dz: 3.5, tunic: 0xe6d8bc, cloak: 0x426488, prop: 'scroll' },
    { name: 'Stephen', subtitle: 'Full of Grace & Faith', archetype: 'apostle', step: 2, dx: 4.4, dz: 3.5, tunic: 0xede2cc, cloak: 0x6e5438, youth: true, prop: 'none' },
    { name: 'Paul of Tarsus', subtitle: 'Called on Damascus Road', archetype: 'apostle', step: 4, dx: 4.4, dz: 3.6, tunic: 0xdfd0b4, cloak: 0x7c3828, prop: 'scroll' },
    { name: 'Delivering Angel', subtitle: 'Acts 12:7', archetype: 'angel', step: 5, dx: 4.6, dz: 3.6 },
  ],
  // L39: Paul's Journeys & Epistles
  39: [
    { name: 'Paul', subtitle: 'Apostle to the Nations', archetype: 'apostle', step: 0, dx: 4.4, dz: 3.5, tunic: 0xdfd0b4, cloak: 0x7c3828, prop: 'scroll' },
    { name: 'Silas', subtitle: 'Hymns in Philippi', archetype: 'apostle', step: 0, dx: -4.4, dz: 3.5, tunic: 0xd8c8a8, cloak: 0x3f5e78, prop: 'staff' },
    { name: 'Barnabas', subtitle: 'Son of Encouragement', archetype: 'apostle', step: 2, dx: 4.4, dz: 3.5, tunic: 0xe4d4b6, cloak: 0x5c6b42, prop: 'staff' },
    { name: 'Luke', subtitle: 'Beloved Physician', archetype: 'apostle', step: 1, dx: 4.4, dz: 3.5, tunic: 0xeadec8, cloak: 0x3a5878, prop: 'scroll' },
    { name: 'Timothy', subtitle: 'Faithful Co-Worker', archetype: 'apostle', step: 5, dx: 4.4, dz: 3.5, tunic: 0xe6d8be, cloak: 0x4a6680, youth: true, prop: 'scroll' },
  ],
  // L40: New Heaven & New Earth (Revelation)
  40: [
    { name: 'Apostle John', subtitle: 'Vision on Patmos', archetype: 'apostle', step: 0, dx: 4.4, dz: 3.6, tunic: 0xf4ecd8, cloak: 0x3a5c88, hair: HAIR.white, longBeard: true, prop: 'scroll' },
    { name: 'Throne Angel', subtitle: 'Worthy Is the Lamb', archetype: 'angel', step: 1, dx: 4.6, dz: 3.6 },
    { name: 'Herald Angel', subtitle: 'New Heaven & New Earth', archetype: 'angel', step: 3, dx: 4.6, dz: 3.6 },
    { name: 'Gate Angel', subtitle: 'New Jerusalem', archetype: 'angel', step: 4, dx: -4.6, dz: 3.8 },
    { name: 'Glory of God', subtitle: 'Light of the City', archetype: 'divine_pillar', step: 5, dx: 4.8, dz: 3.6, coreColor: 0xffffff, glowColor: 0xffe484 },
  ],
};

// ----------------------------------------------------------------------------
// Build & Ground all NPCs for a Chapter
// ----------------------------------------------------------------------------
export function buildChapterNPCs(scene, cfg, getTerrainHeight, waterLevel = -0.35) {
  const cast = CHAPTER_CASTS[cfg.id] || [];
  const points = cfg.points || [];
  const npcs = [];

  cast.forEach((spec, idx) => {
    const pt = points[spec.step] || points[0] || { x: 0, z: 0 };
    let x = pt.x + (spec.dx || 4.4);
    let z = pt.z + (spec.dz || 3.4);

    // Ensure character stands on dry ground if offset landed in river/water
    let y = getTerrainHeight(x, z);
    if (y < waterLevel + 0.35) {
      const altAngles = [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5, 0.78, -0.78, 2.35, -2.35];
      for (const ang of altAngles) {
        const tx = pt.x + Math.cos(ang) * 4.8;
        const tz = pt.z + Math.sin(ang) * 4.8;
        const ty = getTerrainHeight(tx, tz);
        if (ty >= waterLevel + 0.35) {
          x = tx;
          z = tz;
          y = ty;
          break;
        }
      }
      if (y < waterLevel + 0.25) y = waterLevel + 0.25;
    }

    const built = buildHumanoidCharacter(spec);
    built.root.position.set(x, y, z);

    // Face toward the story point so characters feel welcoming and anchored to their scene
    const lookDx = pt.x - x;
    const lookDz = pt.z - z;
    built.root.rotation.y = Math.atan2(lookDx, lookDz);

    scene.add(built.root);
    npcs.push({
      name: spec.name,
      subtitle: spec.subtitle || '',
      archetype: spec.archetype,
      step: spec.step,
      x,
      y,
      z,
      phase: idx * 1.37,
      root: built.root,
      anim: built.anim,
    });
  });

  function update(dt, elapsed) {
    for (const npc of npcs) {
      const a = npc.anim;
      const ph = npc.phase;
      if (a.kind === 'divine_pillar') {
        if (a.core) a.core.rotation.y = elapsed * 0.35 + ph;
        for (const r of a.rings) {
          r.mesh.position.y = r.baseY + Math.sin(elapsed * 1.6 + r.idx * 1.2 + ph) * 0.28;
          r.mesh.rotation.z = elapsed * 0.4 * (r.idx % 2 === 0 ? 1 : -1);
        }
      } else if (a.kind === 'humanoid') {
        // Gentle breathing bob
        if (a.upper) {
          a.upper.position.y = 0.96 + Math.sin(elapsed * 1.9 + ph) * 0.018;
        }
        // Subtle head sway
        if (a.headGroup) {
          a.headGroup.rotation.y = Math.sin(elapsed * 0.85 + ph) * 0.14;
          a.headGroup.rotation.x = Math.sin(elapsed * 1.15 + ph * 0.7) * 0.04;
        }
        // Gentle arm sway
        if (a.rightArmPivot) {
          a.rightArmPivot.rotation.x = a.baseRightArmX + Math.sin(elapsed * 1.3 + ph) * 0.05;
        }
        if (a.leftArmPivot) {
          a.leftArmPivot.rotation.x = a.baseLeftArmX - Math.sin(elapsed * 1.25 + ph) * 0.045;
        }
        // Soft angelic wing flutter
        if (a.leftWingPivot && a.rightWingPivot) {
          const flap = Math.sin(elapsed * 2.3 + ph) * 0.14;
          a.leftWingPivot.rotation.y = 0.35 + flap;
          a.rightWingPivot.rotation.y = -0.35 - flap;
        }
        // Subtle witness aura shimmer
        if (a.auraMesh) {
          a.auraMesh.rotation.y = elapsed * 0.4 + ph;
        }
      }
    }
  }

  return { npcs, update };
}


// ----------------------------------------------------------------------------
// Quiet, Unnamed Background Townsfolk (Levels 5–40, strictly NEVER Levels 1–3)
// Modestly era-dressed villagers strolling near houses, wells & pathways.
// ZERO floating nameplates, ZERO invented names, ZERO made-up dialogue.
// ----------------------------------------------------------------------------
function buildVillagerMesh(opts) {
  const root = new THREE.Group();
  const scale = opts.scale || 1.0;
  const isWoman = !!opts.isWoman;
  const isHeavenly = !!opts.isHeavenly;

  const body = new THREE.Group();
  body.scale.setScalar(scale);
  root.add(body);

  const skinMat = mat(opts.skin, 0.72, 0.02);
  const hairMat = mat(opts.hair, 0.85, 0.04);
  const tunicMat = isHeavenly
    ? mat(opts.tunic, 0.45, 0.12, { emissive: 0xffe8a8, emissiveIntensity: 0.28 })
    : mat(opts.tunic, 0.86, 0.04);
  const cloakMat = isHeavenly
    ? mat(opts.cloak, 0.38, 0.35, { emissive: 0xffd260, emissiveIntensity: 0.22 })
    : mat(opts.cloak, 0.84, 0.05);
  const sandalMat = mat(0x523620, 0.9, 0.03);

  // Walking feet pivots (subtle natural step beneath modest robe)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.13, 0.38, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.13, 0.38, 0);
  body.add(leftLegPivot, rightLegPivot);

  for (const pivot of [leftLegPivot, rightLegPivot]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.26), sandalMat);
    foot.position.set(0, -0.34, 0.04);
    foot.castShadow = true;
    pivot.add(foot);
  }

  // Modest lower robe
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(isWoman ? 0.21 : 0.20, isWoman ? 0.37 : 0.32, 0.90, 10),
    tunicMat
  );
  skirt.position.y = 0.50;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  body.add(skirt);

  // Upper body
  const upper = new THREE.Group();
  upper.position.y = 0.94;
  body.add(upper);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(isWoman ? 0.19 : 0.23, isWoman ? 0.20 : 0.21, 0.56, 10),
    tunicMat
  );
  torso.position.y = 0.26;
  torso.castShadow = true;
  upper.add(torso);

  const sash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.23, 0.11, 10),
    cloakMat
  );
  sash.position.y = 0.02;
  upper.add(sash);

  const mantle = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.058, 7, 12), cloakMat);
  mantle.position.set(0, 0.30, 0.01);
  mantle.rotation.set(0.35, 0.15, 0.56);
  mantle.scale.set(1.0, 1.32, 0.85);
  upper.add(mantle);

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.27, 0.46, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.27, 0.46, 0);
  upper.add(leftArmPivot, rightArmPivot);

  for (const [pivot, side] of [[leftArmPivot, -1], [rightArmPivot, 1]]) {
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.064, 0.42, 7), tunicMat);
    sleeve.position.y = -0.19;
    sleeve.castShadow = true;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.056, 7, 7), skinMat);
    hand.position.y = -0.43;
    pivot.add(hand);
    pivot.rotation.z = side * 0.10;
  }

  // Head + modest headscarf/veil or hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.65, 0);
  upper.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 10), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  if (isWoman) {
    const veil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.25, 0.46, 10, 1, true, Math.PI * 0.15, Math.PI * 1.7),
      mat(opts.veil || opts.cloak, 0.88, 0.03)
    );
    veil.position.set(0, -0.05, -0.02);
    headGroup.add(veil);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.172, 9, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), mat(opts.veil || opts.cloak, 0.88, 0.03));
    crown.position.y = 0.02;
    headGroup.add(crown);
  } else {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.172, 9, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.position.y = 0.015;
    headGroup.add(hair);
    if (opts.hasBeard) {
      const beard = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.17, 7), hairMat);
      beard.position.set(0, -0.13, 0.075);
      beard.rotation.x = Math.PI;
      headGroup.add(beard);
    }
  }

  // STRICTLY NO NAMEPLATE — unnamed background townsfolk only!
  return { root, upper, headGroup, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot };
}

export function buildBackgroundTownsfolk(scene, cfg, getTerrainHeight, WATER_LEVEL = -1.35, buildingInfos = [], colliders = []) {
  const id = cfg?.id || 5;
  // Strictly NEVER on Level 1 (Eden), and skip Level 13 (Crossing the Red Sea seabed)
  if (id <= 1 || id === 13) return { villagers: [], update() {} };

  const isHeavenly = id === 40;
  const targetCount = typeof cfg?.townsfolkCount === 'number'
    ? cfg.townsfolkCount
    : (isHeavenly ? 5 : 8);
  const minTownsfolkRad = typeof cfg?.townsfolkMinRadius === 'number' ? cfg.townsfolkMinRadius : 14;

  function srand(n) {
    const v = Math.sin(n * 211.7 + id * 577.3) * 43758.5453;
    return v - Math.floor(v);
  }

  // Era-matched modest attire palettes
  let tunicPal, cloakPal;
  if (isHeavenly) {
    tunicPal = [0xfffbf0, 0xfaf2dc, 0xf4ecd8];
    cloakPal = [0xe8bd48, 0xdcb448, 0xf2d479];
  } else if (id >= 9 && id <= 12) {
    // Egypt
    tunicPal = [0xf2ead6, 0xe8dcc2, 0xded0b2, 0xe2d4b0];
    cloakPal = [0x2b6285, 0x9c4832, 0xb88c38, 0x4b7562];
  } else if ((id >= 31 && id <= 34) || cfg?.townsfolkStyle === 'babylon_mesopotamia') {
    // Babylon / Persia
    tunicPal = [0xe6d9c0, 0xd6c2a0, 0x4a668a, 0xcab490];
    cloakPal = [0x234c82, 0x8f3834, 0xb08434, 0x5c4268];
  } else if (id >= 35 && id <= 39) {
    // First-century Galilee / Judea / Mediterranean
    tunicPal = [0xeae0cc, 0xd8cbb2, 0xc7b99e, 0x7d8f72, 0x6c7f94];
    cloakPal = [0x6e4e34, 0x824438, 0x3f5b75, 0x5d6e4c];
  } else {
    // Patriarchal, Wilderness, Canaan, Israel & Judah
    tunicPal = [0xeae0ca, 0xd9c7a8, 0xcab390, 0xb8a382, 0x8f9478];
    cloakPal = [0x6e492e, 0x7a3d2e, 0x4a6275, 0x596643, 0x705438];
  }

  const skins = [SKIN.warm, SKIN.olive, SKIN.tan, SKIN.deep];
  const hairs = [HAIR.dark, HAIR.brown, HAIR.silver];
  const points = cfg?.points || [];
  const spawn = cfg?.spawn || { x: 0, z: 0 };

  function isClearPoint(x, z) {
    const y = getTerrainHeight(x, z);
    if (y < WATER_LEVEL + 0.45) return false;
    if (Math.hypot(x - spawn.x, z - spawn.z) < 6.5) return false;
    for (const pt of points) {
      if (Math.hypot(x - pt.x, z - pt.z) < 6.5) return false;
    }
    for (const b of buildingInfos) {
      if (b.doorWorldX != null && Math.hypot(x - b.doorWorldX, z - b.doorWorldZ) < 3.4) return false;
      if (b.stairStartX != null && Math.hypot(x - b.stairStartX, z - b.stairStartZ) < 3.0) return false;
    }
    for (const c of colliders) {
      if (x >= c.minX - 0.9 && x <= c.maxX + 0.9 && z >= c.minZ - 0.9 && z <= c.maxZ + 0.9) return false;
    }
    return true;
  }

  const villagers = [];
  for (let attempt = 0; attempt < 180 && villagers.length < targetCount; attempt++) {
    let ax, az;
    // Prefer placing villagers near buildings so the village feels alive!
    if (buildingInfos.length > 0 && attempt < buildingInfos.length * 4) {
      const b = buildingInfos[attempt % buildingInfos.length];
      const ang = srand(attempt * 5 + 1) * Math.PI * 2;
      const dist = 5.4 + srand(attempt * 5 + 2) * 3.8;
      ax = b.x + Math.cos(ang) * dist;
      az = b.z + Math.sin(ang) * dist;
    } else {
      const ang = srand(attempt * 5 + 1) * Math.PI * 2;
      const rad = minTownsfolkRad + srand(attempt * 5 + 2) * 58;
      ax = Math.cos(ang) * rad;
      az = Math.sin(ang) * rad;
    }

    if (!isClearPoint(ax, az)) continue;
    if (villagers.some((v) => Math.hypot(ax - v.ax, az - v.az) < 5.5)) continue;

    // Pick a nearby clear stroll endpoint (3.5m–5.8m away)
    let bx = ax, bz = az;
    let canWalk = false;
    for (let k = 0; k < 8; k++) {
      const wa = srand(attempt * 11 + k * 3 + 7) * Math.PI * 2;
      const wd = 3.6 + srand(attempt * 11 + k * 3 + 8) * 2.2;
      const tx = ax + Math.cos(wa) * wd;
      const tz = az + Math.sin(wa) * wd;
      const mx = (ax + tx) * 0.5;
      const mz = (az + tz) * 0.5;
      if (isClearPoint(tx, tz) && isClearPoint(mx, mz)) {
        bx = tx; bz = tz; canWalk = true;
        break;
      }
    }

    const idx = villagers.length;
    const isWoman = (idx % 2 === 1);
    const mesh = buildVillagerMesh({
      isWoman,
      isHeavenly,
      scale: 0.94 + srand(attempt * 7 + 3) * 0.11,
      skin: skins[idx % skins.length],
      hair: hairs[idx % hairs.length],
      tunic: tunicPal[idx % tunicPal.length],
      cloak: cloakPal[idx % cloakPal.length],
      veil: tunicPal[(idx + 1) % tunicPal.length],
      hasBeard: !isWoman && !isHeavenly && (idx % 3 !== 0),
    });

    const ay = getTerrainHeight(ax, az);
    mesh.root.position.set(ax, ay, az);
    mesh.root.rotation.y = Math.atan2(bx - ax, bz - az);
    scene.add(mesh.root);

    villagers.push({
      ax, az, bx, bz, canWalk,
      x: ax, z: az,
      t: srand(attempt * 13 + 2),
      dir: 1,
      pauseTimer: srand(attempt * 13 + 4) * 2.0,
      speed: 0.95 + srand(attempt * 13 + 5) * 0.35,
      walkCycle: idx * 1.1,
      phase: idx * 1.63,
      ...mesh,
    });
  }

  function update(dt, elapsed) {
    for (const v of villagers) {
      let moving = false;
      if (v.canWalk) {
        if (v.pauseTimer > 0) {
          v.pauseTimer -= dt;
        } else {
          const segLen = Math.hypot(v.bx - v.ax, v.bz - v.az) || 1;
          v.t += (v.dir * v.speed * dt) / segLen;
          if (v.t >= 1) {
            v.t = 1; v.dir = -1; v.pauseTimer = 1.6 + (v.phase % 1.4);
          } else if (v.t <= 0) {
            v.t = 0; v.dir = 1; v.pauseTimer = 1.6 + ((v.phase * 1.7) % 1.4);
          } else {
            moving = true;
          }
          v.x = v.ax + (v.bx - v.ax) * v.t;
          v.z = v.az + (v.bz - v.az) * v.t;
          const vy = getTerrainHeight(v.x, v.z);
          v.root.position.set(v.x, vy, v.z);

          const dx = (v.bx - v.ax) * v.dir;
          const dz = (v.bz - v.az) * v.dir;
          const targetYaw = Math.atan2(dx, dz);
          let diff = targetYaw - v.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          v.root.rotation.y += diff * Math.min(1, dt * 4.5);
        }
      }

      if (moving) {
        v.walkCycle += dt * 5.2;
        const sw = Math.sin(v.walkCycle) * 0.42;
        v.leftLegPivot.rotation.x = sw;
        v.rightLegPivot.rotation.x = -sw;
        v.leftArmPivot.rotation.x = -sw * 0.6;
        v.rightArmPivot.rotation.x = sw * 0.6;
        v.upper.position.y = 0.94 + Math.abs(Math.sin(v.walkCycle)) * 0.032;
      } else {
        v.leftLegPivot.rotation.x *= 0.85;
        v.rightLegPivot.rotation.x *= 0.85;
        v.leftArmPivot.rotation.x = Math.sin(elapsed * 1.2 + v.phase) * 0.04;
        v.rightArmPivot.rotation.x = -Math.sin(elapsed * 1.2 + v.phase) * 0.04;
        v.upper.position.y = 0.94 + Math.sin(elapsed * 1.8 + v.phase) * 0.015;
        v.headGroup.rotation.y = Math.sin(elapsed * 0.75 + v.phase) * 0.16;
      }
    }
  }

  return { villagers, update };
}
