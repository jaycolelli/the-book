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
    setVisible(v) { rootGroup.visible = v; },
    getInteractables,
    update(dt, elapsed, playerPos) {
      if (!rootGroup.visible) return;
      updateNpc(adam, dt, elapsed, playerPos);
      updateNpc(eve, dt, elapsed, playerPos);
      godPresence.update(dt, elapsed);
    },
  };
}
