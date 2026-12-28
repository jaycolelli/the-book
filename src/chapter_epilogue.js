// ============================================================================
// THE BOOK — Reusable Widescreen Voiced BSB Cinematic Epilogue Movie Player
// ============================================================================

export function createChapterEpilogue(scene, camera, audio, world, cfg, { onComplete }) {
  const overlay = document.getElementById('epilogue-overlay');
  const progressBar = document.getElementById('epilogue-progress');
  const tagEl = document.getElementById('epilogue-tag');
  const titleEl = document.getElementById('epilogue-title');
  const textEl = document.getElementById('epilogue-text');
  const btnPause = document.getElementById('btn-epilogue-pause');
  const btnSound = document.getElementById('btn-epilogue-sound');
  const btnSkip = document.getElementById('btn-epilogue-skip');

  const ep = cfg.epilogue || {};
  const DURATION = ep.duration || 32;
  const BEATS = ep.beats || [
    { t: 0, tag: `CHAPTER ${cfg.roman} EPILOGUE`, title: cfg.title, text: cfg.subtitle || '' },
  ];
  const MOOD = ep.mood || 'golden_dawn';
  const CAM_RADIUS = ep.camRadius || 44;
  const CAM_Y = ep.camY || 18;
  const LOOK_Y = ep.lookY || 6;

  let running = false;
  let paused = false;
  let elapsed = 0;

  function applyBeat(t) {
    let cur = BEATS[0];
    for (const b of BEATS) {
      if (t >= b.t) cur = b;
    }
    if (tagEl && cur.tag) tagEl.textContent = cur.tag;
    if (titleEl && cur.title) titleEl.textContent = cur.title;
    if (textEl && cur.text) textEl.textContent = cur.text;
  }

  function finish() {
    if (!running) return;
    running = false;
    paused = false;
    if (overlay) overlay.classList.add('hidden');
    if (btnPause) btnPause.classList.remove('paused');
    if (audio && audio.stopEpilogueTrack) audio.stopEpilogueTrack();
    if (world && world.setEpilogueMood) world.setEpilogueMood('reset', 0);
    if (onComplete) onComplete();
  }

  function start() {
    running = true;
    paused = false;
    elapsed = 0;
    if (overlay) overlay.classList.remove('hidden');
    if (btnPause) btnPause.classList.remove('paused');
    if (progressBar) progressBar.style.width = '0%';
    applyBeat(0);
  }

  function update(dt) {
    if (!running || paused) return;
    elapsed += dt;
    const prog = Math.min(1, elapsed / DURATION);
    if (progressBar) progressBar.style.width = `${(prog * 100).toFixed(1)}%`;
    applyBeat(elapsed);

    // Sweeping widescreen 3D orbit camera
    const ang = prog * Math.PI * 1.45 - 0.5;
    const rad = CAM_RADIUS * (1.08 - prog * 0.22);
    const cy = CAM_Y + Math.sin(prog * Math.PI) * 8.0;
    camera.position.set(Math.cos(ang) * rad, cy, Math.sin(ang) * rad);
    camera.lookAt(0, LOOK_Y, 0);

    if (world && world.setEpilogueMood) world.setEpilogueMood(MOOD, prog);
    if (elapsed >= DURATION) finish();
  }

  if (btnPause) {
    btnPause.addEventListener('click', () => {
      if (!running) return;
      paused = !paused;
      btnPause.classList.toggle('paused', paused);
      if (audio && audio.setEpiloguePaused) audio.setEpiloguePaused(paused);
    });
  }
  if (btnSound) {
    btnSound.addEventListener('click', () => {
      if (audio && audio.toggleMute) audio.toggleMute();
      const muted = audio && audio.isMuted ? audio.isMuted() : false;
      btnSound.classList.toggle('muted', muted);
    });
  }
  if (btnSkip) {
    btnSkip.addEventListener('click', () => finish());
  }

  return { start, update, finish, isRunning: () => running };
}
