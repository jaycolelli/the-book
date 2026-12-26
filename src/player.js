import * as THREE from 'three';
import { getTerrainHeight, WATER_LEVEL, WORLD_RADIUS } from './terrain.js';

export function buildPlayer(scene, camera, domElement) {
  const root = new THREE.Group();
  const startX = 14;
  const startZ = 24;
  root.position.set(startX, getTerrainHeight(startX, startZ), startZ);
  root.rotation.y = Math.PI; // Facing northward toward the Tree of Life!

  // Warm stylized human explorer in modest ancient linen tunic
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd8a37c, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.85 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: 0xefe3cb, roughness: 0.85 });
  const sashMat = new THREE.MeshStandardMaterial({ color: 0xb55d38, roughness: 0.78 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, roughness: 0.5, metalness: 0.25 });
  const sandalMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.88 });

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Tunic torso & lower robe
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.72, 10), tunicMat);
  torso.position.y = 1.15;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const tunicSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.36, 0.45, 10), tunicMat);
  tunicSkirt.position.y = 0.65;
  tunicSkirt.castShadow = true;
  bodyGroup.add(tunicSkirt);

  // Woven waist sash & shoulder cloak accent
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.305, 0.12, 10), sashMat);
  belt.position.y = 0.86;
  bodyGroup.add(belt);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 14), goldTrimMat);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = 1.48;
  bodyGroup.add(trim);

  // Head & hair
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.68;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.225, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hair.position.set(0, 0.03, -0.02);
  hair.rotation.x = -0.18;
  headGroup.add(hair);
  bodyGroup.add(headGroup);

  // Articulated Arms
  const armGeo = new THREE.CapsuleGeometry(0.065, 0.46, 5, 8);
  const sleeveGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.24, 8);

  const armLPivot = new THREE.Group();
  armLPivot.position.set(-0.31, 1.44, 0);
  const sleeveL = new THREE.Mesh(sleeveGeo, tunicMat);
  sleeveL.position.y = -0.1;
  const armL = new THREE.Mesh(armGeo, skinMat);
  armL.position.y = -0.34;
  armL.castShadow = true;
  armLPivot.add(sleeveL, armL);
  bodyGroup.add(armLPivot);

  const armRPivot = new THREE.Group();
  armRPivot.position.set(0.31, 1.44, 0);
  const sleeveR = new THREE.Mesh(sleeveGeo, tunicMat);
  sleeveR.position.y = -0.1;
  const armR = new THREE.Mesh(armGeo, skinMat);
  armR.position.y = -0.34;
  armR.castShadow = true;
  armRPivot.add(sleeveR, armR);
  bodyGroup.add(armRPivot);

  // Articulated Legs & Sandals
  const legGeo = new THREE.CapsuleGeometry(0.08, 0.46, 5, 8);
  const footGeo = new THREE.BoxGeometry(0.14, 0.08, 0.24);

  const legLPivot = new THREE.Group();
  legLPivot.position.set(-0.13, 0.56, 0);
  const legL = new THREE.Mesh(legGeo, skinMat);
  legL.position.y = -0.26;
  legL.castShadow = true;
  const footL = new THREE.Mesh(footGeo, sandalMat);
  footL.position.set(0, -0.52, 0.04);
  legLPivot.add(legL, footL);
  bodyGroup.add(legLPivot);

  const legRPivot = new THREE.Group();
  legRPivot.position.set(0.13, 0.56, 0);
  const legR = new THREE.Mesh(legGeo, skinMat);
  legR.position.y = -0.26;
  legR.castShadow = true;
  const footR = new THREE.Mesh(footGeo, sandalMat);
  footR.position.set(0, -0.52, 0.04);
  legRPivot.add(legR, footR);
  bodyGroup.add(legRPivot);

  scene.add(root);

  // Input state
  const keys = {};
  let camYaw = 0.52; // Looking northwest across the meadow toward Tree of Life, River & Waterfall
  let camPitch = 0.26;
  const camDist = 7.4;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;

  let velY = 0;
  let onGround = true;
  let walkCycle = 0;
  let controlsEnabled = false;

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  domElement.addEventListener('mousedown', (e) => {
    if (!controlsEnabled) return;
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener('mouseup', () => { isDragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (!controlsEnabled || !isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    camYaw -= dx * 0.0055;
    camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.0045, 0.06, 0.85);
  });

  // Smooth camera tracking vectors
  const desiredCamPos = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  const moveVec = new THREE.Vector3();

  return {
    root,
    setControlsEnabled(v) { controlsEnabled = v; },
    getCamYaw() { return camYaw; },
    snapCamera() {
      const targetY = root.position.y + 1.9;
      camera.position.set(
        root.position.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
        targetY + Math.sin(camPitch) * camDist,
        root.position.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
      );
      camera.lookAt(root.position.x, targetY, root.position.z);
    },
    update(dt, elapsed) {
      if (!controlsEnabled) {
        // Gentle idle breathing even before journey starts
        bodyGroup.position.y = Math.sin(elapsed * 2.2) * 0.025;
        return;
      }

      // Keyboard camera orbit (Q / E)
      if (keys['KeyQ']) camYaw += dt * 1.8;
      if (keys['KeyE'] && !keys['__interactConsumed']) {
        // E is interact; allow Left/Right or Q/R or mouse drag. Keep Q/R or mouse drag smooth.
      }
      if (keys['KeyR']) camYaw -= dt * 1.8;

      let forward = 0;
      let right = 0;
      if (keys['KeyW'] || keys['ArrowUp']) forward += 1;
      if (keys['KeyS'] || keys['ArrowDown']) forward -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) right += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) right -= 1;

      const sprinting = !!(keys['ShiftLeft'] || keys['ShiftRight']);
      const inWater = root.position.y < WATER_LEVEL + 0.25;
      const speed = (sprinting ? 11.2 : 6.4) * (inWater ? 0.68 : 1.0);

      moveVec.set(0, 0, 0);
      if (forward !== 0 || right !== 0) {
        const sinY = Math.sin(camYaw);
        const cosY = Math.cos(camYaw);
        // Forward is (-sinY, -cosY)
        moveVec.x = (-sinY * forward + cosY * right);
        moveVec.z = (-cosY * forward - sinY * right);
        moveVec.normalize();

        root.position.x += moveVec.x * speed * dt;
        root.position.z += moveVec.z * speed * dt;

        // Keep explorer inside the Eden valley ring
        const dist = Math.hypot(root.position.x, root.position.z);
        if (dist > WORLD_RADIUS - 38) {
          const clampR = WORLD_RADIUS - 38;
          root.position.x = (root.position.x / dist) * clampR;
          root.position.z = (root.position.z / dist) * clampR;
        }

        // Smoothly face movement direction
        const targetRot = Math.atan2(moveVec.x, moveVec.z);
        let diff = targetRot - root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        root.rotation.y += diff * Math.min(1, dt * 11);
      }

      // Jump & gravity
      if (keys['Space'] && onGround) {
        velY = 7.4;
        onGround = false;
      }
      velY -= 19.5 * dt;
      root.position.y += velY * dt;

      const groundY = Math.max(getTerrainHeight(root.position.x, root.position.z), WATER_LEVEL - 0.55);
      if (root.position.y <= groundY) {
        root.position.y = groundY;
        velY = 0;
        onGround = true;
      }

      // Procedural walk / sprint / idle animation
      const moving = moveVec.lengthSq() > 0.01;
      if (moving && onGround) {
        walkCycle += dt * (sprinting ? 12.5 : 8.2);
        const swing = Math.sin(walkCycle) * (sprinting ? 0.8 : 0.55);
        legLPivot.rotation.x = swing;
        legRPivot.rotation.x = -swing;
        armLPivot.rotation.x = -swing * 0.8;
        armRPivot.rotation.x = swing * 0.8;
        bodyGroup.position.y = Math.abs(Math.sin(walkCycle)) * 0.08;
      } else if (!onGround) {
        legLPivot.rotation.x = THREE.MathUtils.lerp(legLPivot.rotation.x, 0.35, dt * 8);
        legRPivot.rotation.x = THREE.MathUtils.lerp(legRPivot.rotation.x, -0.25, dt * 8);
        armLPivot.rotation.x = THREE.MathUtils.lerp(armLPivot.rotation.x, -0.45, dt * 8);
        armRPivot.rotation.x = THREE.MathUtils.lerp(armRPivot.rotation.x, -0.45, dt * 8);
      } else {
        legLPivot.rotation.x = THREE.MathUtils.lerp(legLPivot.rotation.x, 0, dt * 10);
        legRPivot.rotation.x = THREE.MathUtils.lerp(legRPivot.rotation.x, 0, dt * 10);
        armLPivot.rotation.x = THREE.MathUtils.lerp(armLPivot.rotation.x, 0, dt * 10);
        armRPivot.rotation.x = THREE.MathUtils.lerp(armRPivot.rotation.x, 0, dt * 10);
        bodyGroup.position.y = Math.sin(elapsed * 2.2) * 0.025;
      }

      // Spring-damped third-person camera with terrain clearance
      const targetY = root.position.y + 1.95;
      desiredCamPos.set(
        root.position.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
        targetY + Math.sin(camPitch) * camDist,
        root.position.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
      );
      const camFloor = getTerrainHeight(desiredCamPos.x, desiredCamPos.z) + 1.1;
      if (desiredCamPos.y < camFloor) desiredCamPos.y = camFloor;

      camera.position.lerp(desiredCamPos, Math.min(1, dt * 7.5));
      lookTarget.set(root.position.x, targetY, root.position.z);
      camera.lookAt(lookTarget);
    }
  };
}
