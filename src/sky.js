import * as THREE from 'three';

export function buildSkyAndLighting(scene) {
  const sunDir = new THREE.Vector3(0.52, 0.36, -0.77).normalize();

  // Golden-hour directional sun with soft shadows
  const sunLight = new THREE.DirectionalLight(0xffe8b8, 3.15);
  sunLight.position.copy(sunDir).multiplyScalar(115);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 15;
  sunLight.shadow.camera.far = 260;
  const sc = 88;
  sunLight.shadow.camera.left = -sc;
  sunLight.shadow.camera.right = sc;
  sunLight.shadow.camera.top = sc;
  sunLight.shadow.camera.bottom = -sc;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Warm sky / lush meadow bounce light
  const hemiLight = new THREE.HemisphereLight(0xbbe4ff, 0x4b7838, 1.25);
  scene.add(hemiLight);

  // Soft golden valley mist
  const fog = new THREE.FogExp2(0xdce8dc, 0.0024);
  scene.fog = fog;

  // Custom painted gradient Sky Dome with glowing sun disc
  const skyUniforms = {
    uSunDir: { value: sunDir.clone() },
    uTopColor: { value: new THREE.Color('#2c6fb8') },
    uMidColor: { value: new THREE.Color('#7ec0e6') },
    uHorizonColor: { value: new THREE.Color('#f7d59c') },
    uStormFactor: { value: 0.0 },
    uRedemptionFactor: { value: 0.0 },
  };

  const skyGeom = new THREE.SphereGeometry(320, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform float uStormFactor;
      uniform float uRedemptionFactor;
      varying vec3 vDir;

      void main() {
        float h = clamp(vDir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.22, 0.85, h));

        // Storm darkening
        vec3 stormTop = vec3(0.10, 0.12, 0.18);
        vec3 stormHor = vec3(0.26, 0.27, 0.32);
        vec3 stormCol = mix(stormHor, stormTop, smoothstep(0.0, 0.7, h));
        col = mix(col, stormCol, uStormFactor * (1.0 - uRedemptionFactor * 0.55));

        // Sun glow & crisp golden sun disc
        float sunAmt = max(dot(vDir, normalize(uSunDir)), 0.0);
        float halo = pow(sunAmt, 8.0) * 0.45 + pow(sunAmt, 42.0) * 0.65;
        float disc = smoothstep(0.9965, 0.9988, sunAmt) * 2.0;
        float sunVis = (1.0 - uStormFactor * 0.85) + uRedemptionFactor * 0.75;
        col += vec3(1.0, 0.88, 0.62) * (halo + disc) * clamp(sunVis, 0.1, 1.3);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const skyDome = new THREE.Mesh(skyGeom, skyMat);
  scene.add(skyDome);

  // Soft drifting volumetric-feeling clouds
  const cloudGroup = new THREE.Group();
  const cloudGeo = new THREE.SphereGeometry(1, 12, 10);
  const cloudMat = new THREE.MeshLambertMaterial({
    color: 0xfff7e6,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const clouds = [];
  for (let i = 0; i < 22; i++) {
    const c = new THREE.Group();
    const puffs = 3 + Math.floor(Math.random() * 4);
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(cloudGeo, cloudMat);
      m.position.set((p - puffs / 2) * 6.5, (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 4.5);
      m.scale.set(7 + Math.random() * 5, 3.2 + Math.random() * 2.2, 5 + Math.random() * 4);
      c.add(m);
    }
    const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.25;
    const dist = 75 + Math.random() * 145;
    c.position.set(Math.cos(angle) * dist, 58 + Math.random() * 26, Math.sin(angle) * dist);
    c.userData = { speed: 0.6 + Math.random() * 0.8 };
    cloudGroup.add(c);
    clouds.push(c);
  }
  scene.add(cloudGroup);

  // Subtle volumetric golden god-ray shafts angling down across the sanctuary
  const rayGroup = new THREE.Group();
  const rayGeom = new THREE.CylinderGeometry(2.5, 13.5, 85, 16, 1, true);
  const rayMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color('#ffe29e') },
      uOpacity: { value: 0.085 },
    },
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
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float fres = pow(abs(dot(vNormal, vView)), 1.6);
        float fadeY = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
        gl_FragColor = vec4(uColor, fres * fadeY * uOpacity);
      }
    `
  });

  const rayPositions = [
    [0, 34, -4],
    [-26, 36, -18],
    [22, 35, 12],
    [-12, 36, 24],
  ];
  for (const [rx, ry, rz] of rayPositions) {
    const ray = new THREE.Mesh(rayGeom, rayMat);
    ray.position.set(rx, ry, rz);
    ray.rotation.z = -0.34;
    ray.rotation.x = 0.28;
    rayGroup.add(ray);
  }
  scene.add(rayGroup);

  // Redemption dramatic golden sunbeam over the Eastern Glade (hidden until Genesis 3:15)
  const redemptionBeamGeom = new THREE.CylinderGeometry(3.2, 16, 110, 20, 1, true);
  const redemptionBeamMat = rayMat.clone();
  redemptionBeamMat.uniforms = {
    uColor: { value: new THREE.Color('#ffeaad') },
    uOpacity: { value: 0.0 },
  };
  const redemptionBeam = new THREE.Mesh(redemptionBeamGeom, redemptionBeamMat);
  redemptionBeam.position.set(46, 52, -10);
  scene.add(redemptionBeam);

  // Mood state (0 = Paradise, 1 = Storm, 2 = Redemption)
  let targetStorm = 0;
  let targetRedemption = 0;
  let currentStorm = 0;
  let currentRedemption = 0;
  let prologueOverride = null;

  const colFogParadise = new THREE.Color(0xdce8dc);
  const colFogStorm = new THREE.Color(0x3a404f);
  const colFogRedeem = new THREE.Color(0x9b8c74);
  const colCloudParadise = new THREE.Color(0xfff7e6);
  const colCloudStorm = new THREE.Color(0x4c5261);

  return {
    sunDir,
    sunLight,
    hemiLight,
    fog,
    skyUniforms,
    skyDome,
    cloudGroup,
    rayGroup,
    rayMat,
    cloudMat,
    setPrologueOverride(ov) {
      prologueOverride = ov;
      if (!ov) {
        skyDome.visible = true;
        cloudGroup.visible = true;
        rayGroup.visible = true;
        skyUniforms.uTopColor.value.set('#2c6fb8');
        skyUniforms.uMidColor.value.set('#7ec0e6');
        skyUniforms.uHorizonColor.value.set('#f7d59c');
        skyUniforms.uSunDir.value.copy(sunDir);
        sunLight.position.copy(sunDir).multiplyScalar(115);
      }
    },
    setMood(mood) {
      if (mood === 'paradise') { targetStorm = 0; targetRedemption = 0; }
      else if (mood === 'storm') { targetStorm = 1; targetRedemption = 0; }
      else if (mood === 'redemption') { targetStorm = 0.82; targetRedemption = 1.0; }
    },
    getStormFactor() { return currentStorm; },
    update(dt, elapsed) {
      if (prologueOverride) {
        prologueOverride(dt, elapsed);
        for (const c of clouds) {
          c.position.x += c.userData.speed * dt;
          if (c.position.x > 210) c.position.x = -210;
        }
        return;
      }
      currentStorm = THREE.MathUtils.lerp(currentStorm, targetStorm, Math.min(1, dt * 0.9));
      currentRedemption = THREE.MathUtils.lerp(currentRedemption, targetRedemption, Math.min(1, dt * 0.7));

      skyUniforms.uStormFactor.value = currentStorm;
      skyUniforms.uRedemptionFactor.value = currentRedemption;

      sunLight.intensity = THREE.MathUtils.lerp(3.15, 0.75, currentStorm) + currentRedemption * 1.1;
      hemiLight.intensity = THREE.MathUtils.lerp(1.25, 0.52, currentStorm) + currentRedemption * 0.25;

      fog.color.copy(colFogParadise).lerp(colFogStorm, currentStorm).lerp(colFogRedeem, currentRedemption * 0.7);
      fog.density = THREE.MathUtils.lerp(0.0024, 0.0078, currentStorm) - currentRedemption * 0.002;

      cloudMat.color.copy(colCloudParadise).lerp(colCloudStorm, currentStorm * (1 - currentRedemption * 0.45));
      rayMat.uniforms.uOpacity.value = 0.085 * (1 - currentStorm * 0.85) * (0.9 + 0.1 * Math.sin(elapsed * 0.6));
      redemptionBeamMat.uniforms.uOpacity.value = currentRedemption * (0.24 + 0.04 * Math.sin(elapsed * 1.5));

      for (const c of clouds) {
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 210) c.position.x = -210;
      }
    }
  };
}
