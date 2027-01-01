// Interactive Level Map & Accomplished Checklist (Chapter I: Garden of Eden)
import {
  getTerrainHeight, getRiverCenterX, getRiverHalfWidth, getStreamCenterZ,
  noise2D, WATER_LEVEL, WORLD_RADIUS,
} from './terrain.js';
import { getHeadwaterBranches, branchDistance, MAIN_RIVER_END_Z } from './headwaters.js?v=38';

const MAP_EXTENT = 140; // v25: show the wider walkable area incl. the southern four-river delta (was 112) // world units from center to each map edge

export function createLevelMap({ story, player, wildlife, characters, minigames, canOpen, onOpenChange }) {
  const modal = document.getElementById('map-modal');
  const canvas = document.getElementById('map-canvas');
  const listEl = document.getElementById('map-checklist');
  const badgeEl = document.getElementById('map-progress-badge');
  const barFill = document.getElementById('map-progress-fill');
  const barLabel = document.getElementById('map-progress-label');
  const tipEl = document.getElementById('map-tip');
  const btnMap = document.getElementById('btn-map');
  const btnClose = document.getElementById('btn-close-map');

  let open = false;
  let raf = 0;
  let terrainBmp = null;
  let highlightId = null;
  let pins = []; // last drawn pin screen positions for hit-testing
  const t0 = performance.now();

  // ---- Offscreen terrain bitmap (built once) ----
  function buildTerrainBitmap() {
    const N = 512;
    const c = document.createElement('canvas');
    c.width = N; c.height = N;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(N, N);
    const d = img.data;
    const step = (MAP_EXTENT * 2) / N;
    for (let py = 0; py < N; py++) {
      const z = -MAP_EXTENT + (py + 0.5) * step;
      for (let px = 0; px < N; px++) {
        const x = -MAP_EXTENT + (px + 0.5) * step;
        const h = getTerrainHeight(x, z);
        const hx = getTerrainHeight(x + step, z);
        const hz = getTerrainHeight(x, z + step);
        // Hillshade from the north-west
        const shade = Math.max(-1, Math.min(1, ((h - hx) + (h - hz)) * 0.55));

        let r, g, b;
        const n = noise2D(x * 0.05 + 2.1, z * 0.05 - 1.7);
        // Warm emerald meadow, parchment-tinted
        r = 78 + n * 34; g = 122 + n * 40; b = 52 + n * 22;
        const dCenter = Math.hypot(x, z);
        if (dCenter < 18) { const t = (1 - dCenter / 18) * 0.35; r += 40 * t; g += 30 * t; b -= 4 * t; }
        const dGlade = Math.hypot(x - 46, z + 10);
        if (dGlade < 22) { const t = (1 - dGlade / 22) * 0.5; r -= 22 * t; g -= 18 * t; b += 4 * t; }
        if (h > 11) { const t = Math.min(1, (h - 11) / 16); r = r * (1 - t) + 46 * t; g = g * (1 - t) + 74 * t; b = b * (1 - t) + 42 * t; }
        const slope = Math.hypot(hx - h, hz - h) / step;
        if (slope > 0.6) { const t = Math.min(1, (slope - 0.6) / 0.6); r = r * (1 - t) + 118 * t; g = g * (1 - t) + 108 * t; b = b * (1 - t) + 90 * t; }
        // Sandy banks
        if (h < 1.35 && h >= WATER_LEVEL - 0.35) { const t = Math.min(1, (1.35 - h) / 1.35) * 0.8; r = r * (1 - t) + 214 * t; g = g * (1 - t) + 190 * t; b = b * (1 - t) + 138 * t; }

        // Sparkling blue River of Eden (+ northern pool) and the eastern stream
        let water = 0;
        if (z > -66 && z < 125) {
          const rDist = Math.abs(x - getRiverCenterX(z));
          const hw = getRiverHalfWidth(z);
          water = Math.max(0, Math.min(1, (hw + 0.6 - rDist) / 1.4));
          // Southern end: the River of Eden branches into four headwaters (Gen 2:10)
          if (z > MAIN_RIVER_END_Z - 3) {
            const fade = Math.max(0, Math.min(1, (MAIN_RIVER_END_Z + 1.5 - z) / 4.5));
            water *= fade;
          }
        }
        let branchBank = 0;
        if (z > 66) {
          for (const br of getHeadwaterBranches()) {
            const bd = branchDistance(br, x, z);
            const bw = Math.max(0, Math.min(1, (bd.hw + 0.6 - bd.dist) / 1.4));
            water = Math.max(water, bw);
            branchBank = Math.max(branchBank, Math.max(0, Math.min(1, (bd.hw + 3.2 - bd.dist) / 2.6)));
          }
        }
        if (branchBank > 0 && water < 0.5) {
          const t = branchBank * (1 - water) * 0.7;
          r = r * (1 - t) + 214 * t; g = g * (1 - t) + 190 * t; b = b * (1 - t) + 138 * t;
        }
        if (x > 4 && x < 70) {
          const sDist = Math.abs(z - getStreamCenterZ(x));
          water = Math.max(water, Math.max(0, Math.min(1, (2.6 - sDist) / 1.2)) * 0.9);
        }
        if (water > 0 || h < WATER_LEVEL - 0.35) {
          const w = Math.max(water, h < WATER_LEVEL - 0.35 ? 1 : 0);
          const depth = Math.min(1, Math.max(0, (WATER_LEVEL - h) / 2.2));
          const wr = 38 + (1 - depth) * 40, wg = 128 + (1 - depth) * 62, wb = 196 + (1 - depth) * 40;
          r = r * (1 - w) + wr * w; g = g * (1 - w) + wg * w; b = b * (1 - w) + wb * w;
          // sparkle flecks
          if (w > 0.8 && noise2D(x * 0.9, z * 0.9) > 0.78) { r += 40; g += 40; b += 30; }
        }

        const k = 1 + shade * 0.28;
        // Parchment warmth
        r = r * k * 1.04 + 8; g = g * k * 1.0 + 4; b = b * k * 0.9;

        // Fade the outer mountain ring toward the parchment edge
        const rr = Math.hypot(x, z);
        if (rr > WORLD_RADIUS - 40) {
          const t = Math.min(1, (rr - (WORLD_RADIUS - 40)) / 40) * 0.55;
          r = r * (1 - t) + 196 * t; g = g * (1 - t) + 170 * t; b = b * (1 - t) + 118 * t;
        }
        const i = (py * N + px) * 4;
        d[i] = Math.max(0, Math.min(255, r));
        d[i + 1] = Math.max(0, Math.min(255, g));
        d[i + 2] = Math.max(0, Math.min(255, b));
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // ---- Checklist ----
  function renderChecklist(points, prog) {
    if (badgeEl) badgeEl.textContent = prog.done + ' / ' + prog.total + ' Accomplished';
    if (barLabel) barLabel.textContent = prog.done + ' / ' + prog.total + ' Accomplished';
    if (barFill) barFill.style.width = (prog.total ? (prog.done / prog.total) * 100 : 0) + '%';
    if (!listEl) return;
    listEl.innerHTML = '';
    points.forEach((p, idx) => {
      const stepNum = p.stepNum || (idx + 1);
      const stateCls = p.done ? ' done' : (p.active ? ' active' : ' locked');
      const li = document.createElement('li');
      li.className = 'map-item' + stateCls + (highlightId === p.id ? ' highlight' : '');
      li.dataset.id = p.id;
      const mark = document.createElement('span');
      mark.className = 'map-item-mark';
      mark.textContent = p.done ? '\u2713' : String(stepNum);
      const txt = document.createElement('span');
      txt.className = 'map-item-text';
      const nm = document.createElement('span');
      nm.className = 'map-item-name';
      nm.textContent = stepNum + '. ' + p.name;
      const rf = document.createElement('span');
      rf.className = 'map-item-ref';
      rf.textContent = p.ref;
      txt.appendChild(nm); txt.appendChild(rf);
      if (p.done && p.verse) {
        const vs = document.createElement('span');
        vs.className = 'map-item-verse';
        vs.textContent = p.verse;
        txt.appendChild(vs);
      }
      const st = document.createElement('span');
      st.className = 'map-item-state';
      st.textContent = p.done ? 'Done' : (p.active ? 'NEXT' : 'Locked');
      li.appendChild(mark); li.appendChild(txt); li.appendChild(st);
      li.addEventListener('pointerenter', () => { highlightId = p.id; syncHighlight(); });
      li.addEventListener('pointerleave', () => { if (highlightId === p.id) { highlightId = null; syncHighlight(); } });
      li.addEventListener('click', () => { highlightId = highlightId === p.id ? null : p.id; syncHighlight(); });
      if (item.done && minigames) {
        const rb = document.createElement('button');
        rb.type = 'button';
        rb.className = 'map-replay-btn';
        rb.textContent = '▶ Replay Challenge';
        rb.addEventListener('click', (ev) => {
          ev.stopPropagation();
          close();
          minigames.startForStep({ stepId: item.id, stepIndex: (item.stepNum || 1) - 1, ref: item.ref || '', replay: true });
        });
        li.appendChild(rb);
      }
      listEl.appendChild(li);
    });
    if (story && story.hasEpiloguePromise && story.hasEpiloguePromise()) {
      const ep = document.createElement('li');
      ep.className = 'map-item done epilogue-highlight';
      ep.innerHTML = '<span class="map-item-mark">&#10022;</span><span class="map-item-text"><span class="map-item-name">Chapter Epilogue: The Promise of the Seed</span><span class="map-item-ref">Genesis 3:15 (BSB)</span><span class="map-item-verse">“And I will put enmity between you and the woman, and between your seed and her seed. He will crush your head, and you will strike his heel.”</span></span><span class="map-item-state">Unlocked</span>';
      listEl.appendChild(ep);
    }
  }

  function syncHighlight() {
    if (!listEl) return;
    for (const li of listEl.children) li.classList.toggle('highlight', li.dataset.id === highlightId);
  }

  // ---- Drawing ----
  function draw() {
    if (!open || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(120, Math.round(rect.width));
    const cssH = Math.max(120, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    if (!terrainBmp) terrainBmp = buildTerrainBitmap();
    const size = Math.min(cssW, cssH);
    const ox = (cssW - size) / 2;
    const oy = (cssH - size) / 2;
    const scale = size / (MAP_EXTENT * 2);
    const toX = (x) => ox + (x + MAP_EXTENT) * scale;
    const toY = (z) => oy + (z + MAP_EXTENT) * scale;

    // Parchment backdrop
    ctx.fillStyle = '#c9b27a';
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, size, size);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(terrainBmp, ox, oy, size, size);

    // Soft vignette
    const vg = ctx.createRadialGradient(cssW / 2, cssH / 2, size * 0.35, cssW / 2, cssH / 2, size * 0.72);
    vg.addColorStop(0, 'rgba(40, 26, 8, 0)');
    vg.addColorStop(1, 'rgba(40, 26, 8, 0.38)');
    ctx.fillStyle = vg;
    ctx.fillRect(ox, oy, size, size);

    // River label
    ctx.save();
    ctx.font = 'italic 600 ' + Math.max(10, size * 0.028) + 'px "Cormorant Garamond", serif';
    ctx.fillStyle = 'rgba(232, 246, 255, 0.85)';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 30, 60, 0.8)';
    ctx.shadowBlur = 4;
    const lz = 62;
    ctx.translate(toX(getRiverCenterX(lz)), toY(lz));
    ctx.rotate(-0.25);
    ctx.fillText('River of Eden', 0, 0);
    ctx.restore();

    // Four headwater labels (Genesis 2:10–14), parchment-gold italic serif beside each branch
    ctx.save();
    const labelPx = Math.max(10, Math.min(15, size * 0.03));
    ctx.font = 'italic 700 ' + labelPx + 'px "Cormorant Garamond", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    // Fixed anchors in open ground beside each branch (world x, z), kept clear of the bottom frame
    const labelAnchors = [
      ['Pishon', -47, 104],
      ['Gihon', -27, 119],
      ['Tigris', 21, 119],
      ['Euphrates', 42, 104],
    ];
    for (const [name, wx, wz] of labelAnchors) {
      const w = ctx.measureText(name).width;
      const lx = Math.max(ox + 8 + w / 2, Math.min(ox + size - 8 - w / 2, toX(wx)));
      const ly = Math.max(oy + 8 + labelPx / 2, Math.min(oy + size - 10 - labelPx / 2, toY(wz)));
      ctx.shadowColor = 'rgba(20, 10, 2, 0.85)';
      ctx.shadowBlur = 3;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(34, 20, 6, 0.8)';
      ctx.strokeText(name, lx, ly);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#f8dc96';
      ctx.fillText(name, lx, ly);
    }
    ctx.restore();

    const t = (performance.now() - t0) / 1000;
    const points = story.getMapPoints();

    // Nearby ridable horses & deer (tiny icons)
    if (wildlife && wildlife.mounts) {
      for (const m of wildlife.mounts) {
        if (!m || m.userData.ridden) continue;
        const mx = toX(m.position.x), my = toY(m.position.z);
        ctx.beginPath();
        ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = m.userData.kind === 'horse' ? 'rgba(120, 70, 36, 0.9)' : 'rgba(196, 150, 92, 0.9)';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(255, 240, 205, 0.8)';
        ctx.stroke();
      }
    }

    // Pins
    pins = [];
    const pinR = Math.max(8, Math.min(13, size * 0.024));
    for (const p of points) {
      let px = toX(p.x), py = toY(p.z);
      // The Serpent lives in the Tree of Knowledge: nudge its pin so both stay readable
      if (p.id === 'serpent_whisper') { px += pinR * 1.7; py -= pinR * 1.7; }
      if (p.id === 'tree_of_knowledge') { px -= pinR * 0.6; py += pinR * 0.6; }
      pins.push({ id: p.id, x: px, y: py, r: pinR + 6, name: p.name, done: p.done });
      const hl = highlightId === p.id;
      if (p.done) {
        ctx.beginPath();
        ctx.arc(px, py, pinR + (hl ? 3 : 0), 0, Math.PI * 2);
        const grd = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, pinR + 2);
        grd.addColorStop(0, '#b9e08a');
        grd.addColorStop(1, '#3f8a3a');
        ctx.fillStyle = grd;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#f3d27a';
        ctx.stroke();
        ctx.strokeStyle = '#fffbe8';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(px - pinR * 0.48, py + pinR * 0.02);
        ctx.lineTo(px - pinR * 0.12, py + pinR * 0.4);
        ctx.lineTo(px + pinR * 0.52, py - pinR * 0.38);
        ctx.stroke();
      } else if (p.active) {
        const stepNum = p.stepNum || 1;
        const pulse = 0.5 + 0.5 * Math.sin(t * 3.8);
        const ring = pinR + 4 + pulse * 6 + (hl ? 3 : 0);
        ctx.beginPath();
        ctx.arc(px, py, ring, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 218, 118, ' + (0.88 - pulse * 0.48).toFixed(3) + ')';
        ctx.lineWidth = 2.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(px, py, pinR + 1.5, 0, Math.PI * 2);
        const grd = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, pinR + 2);
        grd.addColorStop(0, '#fff3c4');
        grd.addColorStop(0.55, '#f6c85f');
        grd.addColorStop(1, '#c27e1c');
        ctx.fillStyle = grd;
        ctx.shadowColor = 'rgba(255, 200, 80, 0.95)';
        ctx.shadowBlur = 10 + pulse * 6;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#fff9e6';
        ctx.stroke();

        ctx.fillStyle = '#1c1104';
        ctx.font = '800 ' + Math.max(9, Math.round(pinR * 1.05)) + 'px "Cinzel", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(stepNum), px, py + 0.8);
      } else {
        const stepNum = p.stepNum || 1;
        ctx.beginPath();
        ctx.arc(px, py, pinR * 0.88, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(24, 17, 10, 0.66)';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = 'rgba(204, 178, 128, 0.55)';
        ctx.stroke();
        ctx.fillStyle = 'rgba(224, 206, 168, 0.78)';
        ctx.font = '700 ' + Math.max(8, Math.round(pinR * 0.92)) + 'px "Cinzel", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(stepNum), px, py + 0.8);
      }
      if (hl) {
        ctx.beginPath();
        ctx.arc(px, py, pinR + 9, 0, Math.PI * 2);
        ctx.strokeStyle = '#fff4c8';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Player position + facing arrow
    const pp = player.root.position;
    const ux = toX(pp.x), uy = toY(pp.z);
    const yaw = player.root.rotation.y;
    const fx = Math.sin(yaw), fz = Math.cos(yaw); // forward = (sin, cos); map y grows with +z
    ctx.save();
    ctx.translate(ux, uy);
    ctx.rotate(Math.atan2(fz, fx));
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(4, -6.5);
    ctx.lineTo(4, 6.5);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 5;
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(ux, uy, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#3aa0ff';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // Highlighted name label
    if (highlightId) {
      const pin = pins.find((q) => q.id === highlightId);
      if (pin) {
        ctx.font = '600 ' + Math.max(11, size * 0.03) + 'px "Cinzel", serif';
        const label = pin.name;
        const w = ctx.measureText(label).width + 14;
        let lx = pin.x - w / 2;
        let ly = pin.y - pin.r - 22;
        if (ly < oy + 4) ly = pin.y + pin.r + 6;
        lx = Math.max(ox + 4, Math.min(ox + size - w - 4, lx));
        ctx.fillStyle = 'rgba(18, 13, 7, 0.88)';
        ctx.strokeStyle = 'rgba(230, 195, 122, 0.8)';
        ctx.lineWidth = 1;
        roundRect(ctx, lx, ly, w, 20, 6);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f6e2b0';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, lx + w / 2, ly + 10.5);
      }
    }
    ctx.restore();

    // Compass rose (top-right corner)
    drawCompass(ctx, ox + size - Math.max(26, size * 0.075) - 8, oy + Math.max(26, size * 0.075) + 8, Math.max(18, size * 0.06));

    // Frame
    ctx.strokeStyle = 'rgba(120, 86, 36, 0.9)';
    ctx.lineWidth = 3;
    ctx.strokeRect(ox + 1.5, oy + 1.5, size - 3, size - 3);
    ctx.strokeStyle = 'rgba(243, 210, 122, 0.7)';
    ctx.lineWidth = 1;
    ctx.strokeRect(ox + 5, oy + 5, size - 10, size - 10);

    raf = requestAnimationFrame(draw);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCompass(ctx, cx, cy, R) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(24, 17, 9, 0.62)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(243, 210, 122, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(0, -R * 0.82);
      ctx.lineTo(R * 0.16, 0);
      ctx.lineTo(-R * 0.16, 0);
      ctx.closePath();
      ctx.fillStyle = i === 0 ? '#e8553e' : '#f1d28a';
      ctx.fill();
      ctx.restore();
    }
    ctx.font = '700 ' + Math.max(8, R * 0.36) + 'px "Cinzel", serif';
    ctx.fillStyle = '#fff3d0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', 0, -R - Math.max(6, R * 0.25));
    ctx.fillText('S', 0, R + Math.max(6, R * 0.25));
    ctx.fillText('E', R + Math.max(6, R * 0.25), 0);
    ctx.fillText('W', -R - Math.max(6, R * 0.25), 0);
    ctx.restore();
  }

  function refreshChecklist() {
    renderChecklist(story.getMapPoints(), story.getMapProgress());
  }

  function openMap() {
    if (open || !modal) return false;
    if (canOpen && !canOpen()) return false;
    open = true;
    highlightId = null;
    document.body.classList.add('map-open');
    modal.classList.remove('hidden');
    if (onOpenChange) onOpenChange(true);
    refreshChecklist();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(draw);
    return true;
  }

  function closeMap() {
    if (!open || !modal) return false;
    open = false;
    cancelAnimationFrame(raf);
    modal.classList.add('hidden');
    document.body.classList.remove('map-open');
    if (tipEl) tipEl.classList.add('hidden');
    if (onOpenChange) onOpenChange(false);
    return true;
  }

  function toggleMap() {
    if (open) closeMap();
    else openMap();
  }

  // Button: click works for mouse and iPhone taps; guard against double toggles
  let lastToggle = 0;
  function guardedToggle() {
    const now = performance.now();
    if (now - lastToggle < 350) return;
    lastToggle = now;
    toggleMap();
  }
  const btnOpenEnd = document.getElementById('btn-open-journal-end');
  const completeModalEl = document.getElementById('complete-modal');
  if (btnOpenEnd) {
    btnOpenEnd.addEventListener('click', (e) => {
      e.preventDefault();
      if (completeModalEl) completeModalEl.classList.add('hidden');
      openMap();
    });
  }
  if (btnMap) {
    btnMap.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); guardedToggle(); });
  }
  if (btnClose) {
    btnClose.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); closeMap(); });
  }
  if (modal) {
    modal.addEventListener('click', (e) => { if (e.target === modal) closeMap(); });
  }

  // Pin hover / tap -> highlight checklist row + show name
  function pinAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left, y = clientY - rect.top;
    let best = null, bestD = Infinity;
    for (const p of pins) {
      const dd = Math.hypot(p.x - x, p.y - y);
      if (dd < p.r && dd < bestD) { best = p; bestD = dd; }
    }
    return best;
  }
  if (canvas) {
    canvas.addEventListener('pointermove', (e) => {
      if (!open || e.pointerType === 'touch') return;
      const p = pinAt(e.clientX, e.clientY);
      const id = p ? p.id : null;
      if (id !== highlightId) { highlightId = id; syncHighlight(); }
      canvas.style.cursor = p ? 'pointer' : 'default';
    });
    canvas.addEventListener('pointerleave', () => { if (highlightId) { highlightId = null; syncHighlight(); } });
    canvas.addEventListener('pointerdown', (e) => {
      if (!open) return;
      const p = pinAt(e.clientX, e.clientY);
      highlightId = p ? p.id : null;
      syncHighlight();
      if (p && listEl) {
        const row = listEl.querySelector('[data-id="' + p.id + '"]');
        if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  // Keyboard: M / Tab toggle, Escape closes
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && open) {
      e.preventDefault();
      closeMap();
      return;
    }
    const phase = document.body.dataset.phase;
    if (phase !== 'playing') return;
    if (e.code === 'Tab') {
      e.preventDefault();
      if (!e.repeat) toggleMap();
    } else if ((e.code === 'KeyM' || e.code === 'KeyJ') && !e.repeat) {
      toggleMap();
    }
  });

  return {
    isOpen() { return open; },
    open: openMap,
    close: closeMap,
    toggle: toggleMap,
    getPinCount() { return pins.length; },
  };
}
