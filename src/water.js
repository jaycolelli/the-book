import * as THREE from 'three';
import { WATER_LEVEL, getRiverCenterX, getTerrainHeight } from './terrain.js';
import { getHeadwaterBranches } from './headwaters.js?v=32';

export function buildWater(scene) {
  const wfX = getRiverCenterX(-60);

  const uniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.52, 0.44, -0.73).normalize() },
    uSunColor: { value: new THREE.Color('#ffeaad') },
    uSkyColor: { value: new THREE.Color('#7ec8f2') },
    uDeepColor: { value: new THREE.Color('#0f6b7a') },
    uShallowColor: { value: new THREE.Color('#34c9b8') },
    uStormFactor: { value: 0.0 },
    uWaterfallX: { value: wfX },
  };

  // Sparkling animated River of Eden water plane
  // v28: extend the water plane 45m south so the lengthened four headwaters stay covered with sparkling water
  const waterGeom = new THREE.PlaneGeometry(250, 295, 140, 165);
  waterGeom.rotateX(-Math.PI / 2);
  waterGeom.translate(0, 0, 22.5); // shift south (+z): covers z -125 .. +170

  const waterMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w1 = sin(p.x * 0.45 + uTime * 1.6) * 0.04;
        float w2 = cos(p.z * 0.35 - uTime * 2.1) * 0.035;
        p.y += w1 + w2;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform float uStormFactor;
      uniform float uWaterfallX;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec2 flow1 = vWorldPos.xz * 0.26 + vec2(0.0, -uTime * 0.55);
        vec2 flow2 = vWorldPos.xz * 0.52 + vec2(uTime * 0.14, -uTime * 0.92);

        float n1 = noise(flow1);
        float n2 = noise(flow2);
        float ripple = n1 * 0.6 + n2 * 0.4;

        vec3 normal = normalize(vec3(
          (n1 - 0.5) * 0.34 + (n2 - 0.5) * 0.24,
          1.0,
          (n2 - 0.5) * 0.34 - (n1 - 0.5) * 0.24
        ));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0);

        vec3 baseCol = mix(uDeepColor, uShallowColor, clamp(ripple * 0.85 + 0.18, 0.0, 1.0));
        vec3 skyRefl = mix(uSkyColor, vec3(0.28, 0.33, 0.42), uStormFactor);
        vec3 col = mix(baseCol, skyRefl, clamp(fresnel * 0.72 + 0.16, 0.0, 0.86));

        // Sunlit specular sparkle
        vec3 halfVec = normalize(uSunDir + viewDir);
        float spec = pow(max(dot(normal, halfVec), 0.0), 96.0);
        float sparkle = pow(max(dot(normal, halfVec), 0.0), 22.0) * 0.24;
        col += uSunColor * (spec * 1.55 + sparkle) * (1.0 - uStormFactor * 0.7);

        // Soft foam highlights on crest ripples
        float foam = smoothstep(0.72, 0.88, ripple);
        col = mix(col, vec3(0.95, 0.99, 1.0), foam * 0.38);

        // Waterfall splash pool foam near z ~ -60
        float wfDist = length(vWorldPos.xz - vec2(uWaterfallX, -60.0));
        float wfFoam = exp(-wfDist * 0.16) * (0.6 + 0.4 * sin(uTime * 5.0 + wfDist * 1.3));
        col = mix(col, vec3(0.96, 0.99, 1.0), clamp(wfFoam * 0.72, 0.0, 0.82));

        gl_FragColor = vec4(col, 0.88);
      }
    `
  });

  const waterMesh = new THREE.Mesh(waterGeom, waterMat);
  waterMesh.position.y = WATER_LEVEL;
  scene.add(waterMesh);

  // Southern fork: the River of Eden branches into four sparkling headwaters (Genesis 2:10–14)
  // Flat ribbons lying on the real river surface inside the carved delta basin and valley passes,
  // flowing level (a hair lower outward, never uphill) between the southern mountains.
  const forkGroup = new THREE.Group();
  forkGroup.name = 'edenHeadwaters';
  {
    const positions = [];
    const indices = [];
    const COLS = 6;
    for (const br of getHeadwaterBranches()) {
      const pts = br.pts;
      const base = positions.length / 3;
      for (let i = 0; i < pts.length; i++) {
        const [x, z, hw] = pts[i];
        const prev = pts[Math.max(0, i - 1)], next = pts[Math.min(pts.length - 1, i + 1)];
        let tx = next[0] - prev[0], tz = next[1] - prev[1];
        const tl = Math.hypot(tx, tz) || 1;
        tx /= tl; tz /= tl;
        const nx = -tz, nz = tx;
        const tAlong = i / (pts.length - 1);
        const vy = WATER_LEVEL + 0.03 - 0.05 * tAlong; // level, gently descending outward
        for (let c = 0; c <= COLS; c++) {
          const off = -hw * 1.25 + (2 * hw * 1.25 * c) / COLS;
          const vx = x + nx * off, vz = z + nz * off;
          positions.push(vx, vy, vz);
        }
      }
      const W = COLS + 1;
      for (let i = 0; i < pts.length - 1; i++) {
        for (let c = 0; c < COLS; c++) {
          const a0 = base + i * W + c, b0 = a0 + 1, a1 = a0 + W, b1 = a1 + 1;
          indices.push(a0, b0, a1, b0, b1, a1);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const forkMat = waterMat.clone();
    forkMat.uniforms = uniforms; // share time / storm uniforms with the main river
    forkMat.side = THREE.DoubleSide;
    forkMat.polygonOffset = true;
    forkMat.polygonOffsetFactor = -2;
    forkMat.polygonOffsetUnits = -2;
    const forkMesh = new THREE.Mesh(geo, forkMat);
    forkMesh.renderOrder = 2;
    forkGroup.add(forkMesh);
  }
  scene.add(forkGroup);

  // Crystal Northern Waterfall with organic curved edges & flanking mossy cliff boulders
  const fallGeom = new THREE.PlaneGeometry(10.5, 22, 18, 24);
  const fallMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: uniforms.uTime,
      uSunColor: uniforms.uSunColor,
    },
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.z += sin(uv.y * 3.14159) * 1.8;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunColor;
      varying vec2 vUv;
      void main() {
        float streak1 = sin(vUv.x * 24.0 + sin(vUv.y * 9.0 + uTime * 4.8)) * 0.5 + 0.5;
        float streak2 = sin(vUv.x * 48.0 - uTime * 2.2 + vUv.y * 18.0 + uTime * 8.0) * 0.5 + 0.5;
        float flow = streak1 * 0.58 + streak2 * 0.42;
        float edgeFade = smoothstep(0.02, 0.24, vUv.x) * smoothstep(0.98, 0.76, vUv.x);
        float topFade = smoothstep(1.0, 0.82, vUv.y);
        float bottomMist = smoothstep(0.0, 0.26, vUv.y);
        vec3 col = mix(vec3(0.36, 0.82, 0.90), vec3(0.96, 0.99, 1.0), flow * 0.72 + (1.0 - bottomMist) * 0.45);
        col += uSunColor * 0.14;
        float alpha = edgeFade * topFade * (0.58 + flow * 0.34);
        gl_FragColor = vec4(col, alpha);
      }
    `
  });

  const waterfallGroup = new THREE.Group();
  scene.add(waterfallGroup);
  const waterfall = new THREE.Mesh(fallGeom, fallMat);
  waterfall.position.set(wfX, 10.2, -63.2);
  waterfallGroup.add(waterfall);

  // Flanking mossy cliff boulders framing the waterfall naturally
  const cliffRockGeo = new THREE.DodecahedronGeometry(1, 1);
  const cliffRockMat = new THREE.MeshStandardMaterial({ color: 0x5c6356, roughness: 0.92 });
  const frameSpecs = [
    [wfX - 5.8, 4.5, -62.5, 4.2, 5.5, 3.6],
    [wfX + 5.8, 4.8, -62.5, 4.4, 5.8, 3.8],
    [wfX - 6.4, 13.5, -63.5, 4.8, 5.2, 4.0],
    [wfX + 6.4, 13.8, -63.5, 4.6, 5.4, 4.0],
    [wfX, 20.5, -64.5, 7.5, 3.0, 4.2],
  ];
  for (const [rx, ry, rz, sx, sy, sz] of frameSpecs) {
    const r = new THREE.Mesh(cliffRockGeo, cliffRockMat);
    r.position.set(rx, ry, rz);
    r.scale.set(sx, sy, sz);
    r.rotation.set(rx * 0.2, ry * 0.3, rz * 0.1);
    r.receiveShadow = true;
    waterfallGroup.add(r);
  }

  // Soft rising mist puffs at the base of the waterfall
  const mistGroup = new THREE.Group();
  const mistGeo = new THREE.SphereGeometry(2.8, 12, 10);
  const mistMat = new THREE.MeshBasicMaterial({
    color: 0xf4fbff,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const mistPuffs = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(mistGeo, mistMat);
    m.position.set(wfX + (Math.random() - 0.5) * 10, 0.8 + Math.random() * 2.2, -61.2 + (Math.random() - 0.5) * 3.5);
    m.scale.setScalar(0.8 + Math.random() * 1.1);
    m.userData = { baseY: m.position.y, phase: Math.random() * Math.PI * 2 };
    mistGroup.add(m);
    mistPuffs.push(m);
  }
  waterfallGroup.add(mistGroup);

  return {
    waterMesh,
    forkGroup,
    waterfallGroup,
    uniforms,
    waterfallPos: new THREE.Vector3(wfX, 1.0, -56),
    update(dt, elapsed, stormFactor) {
      uniforms.uTime.value = elapsed;
      uniforms.uStormFactor.value = stormFactor;
      for (const p of mistPuffs) {
        p.position.y = p.userData.baseY + Math.sin(elapsed * 1.4 + p.userData.phase) * 0.8;
        const s = 1.0 + Math.sin(elapsed * 0.9 + p.userData.phase) * 0.18;
        p.scale.setScalar(s);
      }
    }
  };
}
