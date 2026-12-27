// Pure Web Audio API procedural soundscape for Eden (zero external files, zero 404s)
export function createAudioEngine(opts = {}) {
  let ctx = null;
  let masterGain = null;
  let riverGain = null;
  let windGain = null;
  let padGain = null;
  let muted = false;
  let started = false;
  let mood = 'paradise'; // 'paradise' | 'storm' | 'redemption'
  let nextNoteTimer = 0;
  let nextBirdTimer = 2.5;
  let nextThunderTimer = 4.0;

  // Serene warm C-major / A-minor pentatonic harp frequencies
  const paradiseNotes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
  const stormNotes = [130.81, 155.56, 174.61, 196.0, 233.08];
  const redemptionNotes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];

  function createNoiseBuffer(audioCtx, seconds = 2.5) {
    const bufferSize = Math.floor(audioCtx.sampleRate * seconds);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    // Pink-ish noise
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 1.4;
    }
    return buffer;
  }

  function init() {
    if (started) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    started = true;

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.45;
    masterGain.connect(ctx.destination);

    const noiseBuf = createNoiseBuffer(ctx, 3.0);

    // 1. Flowing River Murmur
    const riverSrc = ctx.createBufferSource();
    riverSrc.buffer = noiseBuf;
    riverSrc.loop = true;
    const riverFilter = ctx.createBiquadFilter();
    riverFilter.type = 'bandpass';
    riverFilter.frequency.value = 520;
    riverFilter.Q.value = 0.85;
    riverGain = ctx.createGain();
    riverGain.gain.value = 0.12;
    riverSrc.connect(riverFilter);
    riverFilter.connect(riverGain);
    riverGain.connect(masterGain);
    riverSrc.start();

    // 2. Soft Meadow Breeze
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 280;
    windGain = ctx.createGain();
    windGain.gain.value = 0.09;
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);
    windSrc.start();

    // 3. Warm Ambient Pad Drone
    padGain = ctx.createGain();
    padGain.gain.value = 0.06;
    padGain.connect(masterGain);
    for (const freq of [130.81, 196.0, 261.63]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = 0.33;
      osc.connect(g);
      g.connect(padGain);
      osc.start();
    }
  }

  function playHarpNote(freq, vol = 0.14, dur = 2.6) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.value = freq;
    osc2.frequency.value = freq * 2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    const g2 = ctx.createGain();
    g2.gain.value = 0.25;

    osc.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(masterGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
  }

  function playBirdChirp() {
    if (!ctx || muted || mood === 'storm') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const base = 1800 + Math.random() * 900;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(base * 0.95, now + 0.2);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.035, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  function playSoftThunder() {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const noiseBuf = createNoiseBuffer(ctx, 2.8);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(140, now);
    lp.frequency.exponentialRampToValueAtTime(45, now + 2.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.32, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    src.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + 2.7);
  }

  function playDivineChord(baseScale = 1.0) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    // Warm reverent major-9th harmonic resonance
    const freqs = [130.81, 196.0, 293.66, 329.63, 392.0, 493.88].map((f) => f * baseScale);
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1400, now);
      const g = ctx.createGain();
      const peak = (i < 2 ? 0.085 : 0.048);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(peak, now + 0.55 + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
      osc.connect(lp);
      lp.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 4.5);
    });
  }

  function playCreationDay(dayNum) {
    if (!ctx || muted) return;
    const scales = [1.0, 1.0, 1.122, 1.26, 1.335, 1.498, 1.682, 2.0];
    const s = scales[Math.min(dayNum, scales.length - 1)] || 1.0;
    playDivineChord(s * 0.85);
    const arp = [261.63, 329.63, 392.0, 523.25].map((f) => f * s * 0.85);
    arp.forEach((f, idx) => {
      setTimeout(() => playHarpNote(f, 0.14, 2.6), idx * 120);
    });
  }

  function playChime() {
    if (!ctx || muted) return;
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((f, idx) => {
      setTimeout(() => playHarpNote(f, 0.16, 2.4), idx * 110);
    });
  }


  // ===== Cinematic Creation movie score (synchronized to the prologue timeline) =====
  let movie = null;

  function startCreationScore() {
    init();
    if (!ctx) return;
    if (movie) stopCreationScore(true);
    const now = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.exponentialRampToValueAtTime(1.0, now + 1.2);
    out.connect(masterGain);

    // Shared spacious delay for harp & strings
    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.34;
    const fb = ctx.createGain();
    fb.gain.value = 0.32;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(out);

    const mk = (type, freq, dest, gainVal) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gainVal;
      o.connect(g); g.connect(dest);
      o.start(now);
      return o;
    };

    // 1. Deep warm cosmic sub-drone (the void)
    const subFilter = ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.value = 220;
    const subG = ctx.createGain();
    subG.gain.value = 0.0001;
    subFilter.connect(subG); subG.connect(out);
    const oscs = [
      mk('sine', 32.7, subFilter, 0.9),
      mk('sine', 65.41, subFilter, 0.55),
      mk('triangle', 65.7, subFilter, 0.12),
    ];
    subG.gain.setTargetAtTime(0.34, now, 1.4);

    // 2. Radiant golden brass/pad swell (Day 1 onward)
    const brassFilter = ctx.createBiquadFilter();
    brassFilter.type = 'lowpass';
    brassFilter.frequency.value = 300;
    brassFilter.Q.value = 0.9;
    const brassG = ctx.createGain();
    brassG.gain.value = 0.0001;
    brassFilter.connect(brassG); brassG.connect(out);
    for (const f of [130.81, 164.81, 196.0, 261.63]) {
      oscs.push(mk('sawtooth', f, brassFilter, 0.16));
      oscs.push(mk('sawtooth', f * 1.004, brassFilter, 0.12));
    }

    // 3. Warm string chords (Days 3-6), slow bowed swells
    const strFilter = ctx.createBiquadFilter();
    strFilter.type = 'lowpass';
    strFilter.frequency.value = 1800;
    const strG = ctx.createGain();
    strG.gain.value = 0.0001;
    strFilter.connect(strG); strG.connect(out); strG.connect(delay);
    for (const f of [196.0, 246.94, 293.66, 392.0]) {
      oscs.push(mk('sawtooth', f, strFilter, 0.07));
      oscs.push(mk('triangle', f * 0.997, strFilter, 0.09));
    }

    movie = {
      out, delay, oscs, subG, brassG, brassFilter, strG,
      paused: false, fired: new Set(), nextArp: 9.0, arpIdx: 0, ended: false,
    };
  }

  function movieHarp(freq, vol, dur = 3.0) {
    if (!movie || muted) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = freq;
    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = freq * 2;
    const g2 = ctx.createGain(); g2.gain.value = 0.22;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(movie.out); g.connect(movie.delay);
    o.start(now); o2.start(now);
    o.stop(now + dur + 0.05); o2.stop(now + dur + 0.05);
  }

  function movieSwell(freqs, peak, attack, hold) {
    if (!movie || muted) return;
    const now = ctx.currentTime;
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i < 2 ? 'sine' : 'triangle';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(peak, now + attack);
      g.gain.setValueAtTime(peak, now + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, now + attack + hold + 3.0);
      o.connect(g); g.connect(movie.out); g.connect(movie.delay);
      o.start(now);
      o.stop(now + attack + hold + 3.1);
    });
  }

  const ARP = [523.25, 659.25, 783.99, 987.77, 1046.5, 987.77, 783.99, 659.25,
               587.33, 698.46, 880.0, 1174.66, 1046.5, 880.0, 698.46, 587.33];

  function updateCreationScore(t, paused) {
    if (!movie || movie.ended || !ctx) return;
    const m = movie;
    if (paused) return;
    const tc = ctx.currentTime;
    const subLevel = t < 3.5 ? 0.34 : Math.max(0.12, 0.34 - (t - 3.5) * 0.007);
    m.subG.gain.setTargetAtTime(subLevel, tc, 0.6);
    const brass = t < 3.4 ? 0.0001 : 0.05 + 0.07 * Math.min(1, (t - 3.4) / 3.0) + 0.05 * Math.min(1, Math.max(0, (t - 20.5) / 12));
    m.brassG.gain.setTargetAtTime(brass, tc, 0.8);
    m.brassFilter.frequency.setTargetAtTime(300 + Math.min(1, Math.max(0, (t - 3.4) / 30)) * 1900, tc, 0.8);
    const str = t < 14.5 ? 0.0001 : 0.08 + 0.16 * Math.min(1, (t - 14.5) / 18);
    m.strG.gain.setTargetAtTime(str, tc, 1.0);

    const cue = (key, at, fn) => { if (t >= at && !m.fired.has(key)) { m.fired.add(key); fn(); } };
    cue('d1', 3.5, () => movieSwell([130.81, 196.0, 261.63, 329.63, 392.0, 523.25], 0.075, 1.4, 1.6));
    cue('d2', 9.0, () => movieSwell([146.83, 220.0, 293.66, 369.99], 0.05, 1.2, 1.2));
    cue('d3', 14.5, () => movieSwell([130.81, 196.0, 246.94, 329.63, 392.0], 0.06, 1.6, 1.8));
    cue('d4', 20.5, () => movieSwell([174.61, 261.63, 349.23, 440.0, 523.25], 0.06, 1.4, 1.6));
    cue('d5', 26.0, () => movieSwell([196.0, 293.66, 392.0, 493.88, 587.33], 0.06, 1.2, 1.6));
    cue('d6', 31.5, () => movieSwell([130.81, 196.0, 261.63, 329.63, 392.0, 493.88, 587.33], 0.08, 1.6, 2.2));

    if (t >= m.nextArp && t < 36.2) {
      const lift = t > 26 ? 1.0 : 0.8;
      movieHarp(ARP[m.arpIdx % ARP.length] * lift, 0.07 + Math.min(0.06, (t - 9) * 0.0022), 3.2);
      m.arpIdx++;
      const spacing = t < 14.5 ? 0.62 : t < 26 ? 0.46 : 0.36;
      m.nextArp = t + spacing;
    }
  }

  function setCreationScorePaused(p) {
    if (!movie || !ctx) return;
    movie.paused = !!p;
    movie.out.gain.setTargetAtTime(p ? 0.0001 : 1.0, ctx.currentTime, 0.25);
  }

  function stopCreationScore(immediate = false) {
    if (!movie || !ctx) return;
    const m = movie;
    movie = null;
    m.ended = true;
    const now = ctx.currentTime;
    const fade = immediate ? 0.05 : 1.8;
    m.out.gain.cancelScheduledValues(now);
    m.out.gain.setTargetAtTime(0.0001, now, fade / 3);
    setTimeout(() => {
      try { m.oscs.forEach((o) => o.stop()); } catch (e) { /* already stopped */ }
      try { m.out.disconnect(); } catch (e) { /* noop */ }
    }, (fade + 0.6) * 1000);
  }


  // ===== Recorded prologue soundtrack (narration + dramatic score, one MP3) =====
  // A single <audio> element started synchronously inside the user's tap/click
  // so iPhone Safari allows playback. Day 7 uses its own element, unlocked the same way.
  const MOVIE_SRC = opts.movieSrc || 'audio/prologue_movie.mp3?v=23';
  const EPILOGUE_SRC = opts.epilogueSrc || 'audio/epilogue_fall.mp3?v=23';
  const DAY7_SRC = opts.day7Src || 'audio/day7_rest.mp3?v=23';
  const PRIME_VOICE_SRC = opts.primeVoiceSrc || 'audio/voices/wonder_light.mp3?v=23';
  let movieEl = null;
  let epilogueEl = null;
  let day7El = null;
  let movieTrackActive = false;
  let movieTrackFailed = false;
  let movieTrackStarted = false;
  let movieFadeTimer = null;
  let epilogueTrackActive = false;
  let epilogueTrackFailed = false;
  let epilogueTrackStarted = false;

  function makeTrack(src) {
    const el = new Audio();
    el.preload = 'auto';
    el.src = src;
    el.setAttribute('playsinline', '');
    el.muted = muted;
    try { el.load(); } catch (e) { /* noop */ }
    return el;
  }

  function ensureTracks() {
    if (typeof Audio === 'undefined') return;
    if (!opts.skipProloguePreload && !movieEl) {
      movieEl = makeTrack(MOVIE_SRC);
      movieEl.addEventListener('error', () => { movieTrackFailed = true; });
    }
    if (!epilogueEl) {
      epilogueEl = makeTrack(EPILOGUE_SRC);
      epilogueEl.addEventListener('error', () => { epilogueTrackFailed = true; });
    }
    if (!opts.skipProloguePreload && !day7El) day7El = makeTrack(DAY7_SRC);
  }

  function startEpilogueTrack() {
    ensureTracks();
    if (!epilogueEl || epilogueTrackFailed) return false;
    try {
      epilogueEl.pause();
      epilogueEl.currentTime = 0;
    } catch (e) { /* noop */ }
    epilogueEl.muted = muted;
    epilogueEl.volume = 1;
    epilogueTrackActive = true;
    epilogueTrackStarted = false;
    const p = epilogueEl.play();
    if (p && p.then) {
      p.then(() => { epilogueTrackStarted = true; }).catch(() => {
        epilogueTrackActive = false;
      });
    } else {
      epilogueTrackStarted = true;
    }
    return true;
  }

  function setEpilogueTrackPaused(p) {
    if (!epilogueEl || !epilogueTrackActive) return;
    try {
      if (p) epilogueEl.pause();
      else epilogueEl.play().catch(() => {});
    } catch (e) { /* noop */ }
  }

  function stopEpilogueTrack() {
    epilogueTrackActive = false;
    epilogueTrackStarted = false;
    if (!epilogueEl) return;
    try { epilogueEl.pause(); epilogueEl.currentTime = 0; } catch (e) { /* noop */ }
  }

  // Must be called directly from a click/tap handler (iOS gesture unlock).
  function startMovieTrack() {
    ensureTracks();
    if (!movieEl || movieTrackFailed) return false;
    try {
      movieEl.pause();
      movieEl.currentTime = 0;
    } catch (e) { /* not seekable yet */ }
    movieEl.muted = muted;
    movieEl.volume = 1;
    if (movieFadeTimer) { clearTimeout(movieFadeTimer); movieFadeTimer = null; }
    movieTrackActive = true;
    movieTrackStarted = false;
    const p = movieEl.play();
    if (p && p.then) {
      p.then(() => { movieTrackStarted = true; }).catch(() => {
        // Autoplay refused: fall back to the procedural score + real-time clock
        movieTrackActive = false;
      });
    } else {
      movieTrackStarted = true;
    }
    return true;
  }

  // Prime the Day 7 element inside a user gesture so it can play later if needed.
  function primeDay7Track() {
    ensureTracks();
    if (!day7El) return;
    try {
      day7El.muted = true;
      const p = day7El.play();
      if (p && p.then) {
        p.then(() => {
          day7El.pause();
          day7El.currentTime = 0;
          day7El.muted = muted;
        }).catch(() => { day7El.muted = muted; });
      }
    } catch (e) { /* noop */ }
  }

  function playDay7Track() {
    ensureTracks();
    if (!day7El || muted) return;
    try {
      day7El.pause();
      day7El.currentTime = 0;
    } catch (e) { /* noop */ }
    day7El.muted = muted;
    const p = day7El.play();
    if (p && p.catch) p.catch(() => { /* blocked: visual card still shows */ });
  }

  function stopDay7Track() {
    if (!day7El) return;
    try { day7El.pause(); day7El.currentTime = 0; } catch (e) { /* noop */ }
  }

  // ===== In-world encounter voices (spoken Scripture + soundscape clips) =====
  // ONE shared <audio> element, primed (played muted, then paused) inside the
  // first user gesture so later automatic playback is allowed on iPhone Safari.
  let voiceEl = null;
  let voicePrimed = false;
  let voiceToken = 0;
  let voiceEndCb = null;
  let voiceFallbackTimer = null;
  let voicePlaying = false;
  let voiceCurrent = null;
  const voiceDurations = {};

  function ensureVoiceEl() {
    if (voiceEl || typeof Audio === 'undefined') return;
    voiceEl = new Audio();
    voiceEl.preload = 'auto';
    voiceEl.setAttribute('playsinline', '');
    voiceEl.addEventListener('ended', () => finishVoice(voiceToken));
    voiceEl.addEventListener('loadedmetadata', () => {
      if (voiceCurrent && isFinite(voiceEl.duration)) voiceDurations[voiceCurrent] = voiceEl.duration;
    });
  }

  function setDucked(on) {
    if (!masterGain || !ctx) return;
    const base = muted ? 0 : 0.45;
    masterGain.gain.setTargetAtTime(on ? base * 0.32 : base, ctx.currentTime, on ? 0.25 : 0.8);
  }

  function primeVoice() {
    ensureVoiceEl();
    if (!voiceEl || voicePrimed) return;
    voicePrimed = true;
    try {
      if (!voiceEl.src) voiceEl.src = PRIME_VOICE_SRC;
      voiceEl.muted = true;
      const p = voiceEl.play();
      if (p && p.then) {
        p.then(() => {
          if (voicePlaying) return;
          voiceEl.pause();
          try { voiceEl.currentTime = 0; } catch (e) { /* noop */ }
          voiceEl.muted = muted;
        }).catch(() => { voicePrimed = false; voiceEl.muted = muted; });
      } else {
        voiceEl.pause();
        voiceEl.muted = muted;
      }
    } catch (e) { voicePrimed = false; }
  }

  function finishVoice(token) {
    if (token !== voiceToken) return;
    if (voiceFallbackTimer) { clearTimeout(voiceFallbackTimer); voiceFallbackTimer = null; }
    voicePlaying = false;
    setDucked(false);
    const cb = voiceEndCb;
    voiceEndCb = null;
    if (cb) cb(voiceCurrent, false);
  }

  // Play a clip; onEnd(name, interrupted) fires when it finishes (or fails).
  function playVoice(url, onEnd, name) {
    ensureVoiceEl();
    voiceToken += 1;
    const token = voiceToken;
    if (voiceFallbackTimer) { clearTimeout(voiceFallbackTimer); voiceFallbackTimer = null; }
    const prevCb = voiceEndCb;
    const prevName = voiceCurrent;
    voiceEndCb = null;
    if (prevCb && voicePlaying) prevCb(prevName, true);
    voiceCurrent = name || url;
    voiceEndCb = onEnd || null;
    if (!voiceEl) {
      voicePlaying = true;
      voiceFallbackTimer = setTimeout(() => finishVoice(token), 12000);
      return;
    }
    try { voiceEl.pause(); } catch (e) { /* noop */ }
    voiceEl.src = url;
    try { voiceEl.currentTime = 0; } catch (e) { /* noop */ }
    voiceEl.muted = muted;
    voiceEl.volume = 1;
    voicePlaying = true;
    setDucked(true);
    const known = voiceDurations[voiceCurrent];
    const armFallback = (secs) => {
      if (voiceFallbackTimer) clearTimeout(voiceFallbackTimer);
      voiceFallbackTimer = setTimeout(() => finishVoice(token), (secs + 2.5) * 1000);
    };
    armFallback(known || 22);
    const p = voiceEl.play();
    if (p && p.catch) {
      p.catch(() => {
        if (token !== voiceToken) return;
        const d = voiceEl.duration;
        armFallback(isFinite(d) && d > 0 ? d : 12);
      });
    }
  }

  function stopVoice() {
    voiceToken += 1;
    if (voiceFallbackTimer) { clearTimeout(voiceFallbackTimer); voiceFallbackTimer = null; }
    voiceEndCb = null;
    voicePlaying = false;
    setDucked(false);
    if (voiceEl) { try { voiceEl.pause(); } catch (e) { /* noop */ } }
  }

  return {
    start() {
      init();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },
    toggleMute() {
      muted = !muted;
      if (movieEl) movieEl.muted = muted;
      if (epilogueEl) epilogueEl.muted = muted;
      if (day7El) day7El.muted = muted;
      if (voiceEl && (voicePrimed || voicePlaying)) voiceEl.muted = muted;
      if (voicePlaying && masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.45 * 0.32, ctx.currentTime, 0.1);
      }
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.45, ctx.currentTime, 0.1);
      }
      return muted;
    },
    isMuted() { return muted; },
    setMood(m) {
      mood = m;
      if (m === 'storm') playSoftThunder();
      if (m === 'redemption') playChime();
    },
    playDiscoveryChime() { playChime(); },
    // Eden fruit harvest: crisp rising chime + a soft light bite
    playHarvest() {
      if (!ctx || muted) return;
      const now = ctx.currentTime;
      // Light bite: short filtered noise crunch
      try {
        const buf = createNoiseBuffer(ctx, 0.18);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1800, now);
        bp.frequency.exponentialRampToValueAtTime(700, now + 0.12);
        bp.Q.value = 1.1;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.22, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
        src.connect(bp); bp.connect(g); g.connect(masterGain);
        src.start(now);
        src.stop(now + 0.16);
      } catch (e) { /* noop */ }
      // Crisp harvest chime: bright bell-like arpeggio just after the bite
      [1046.5, 1318.5, 1568.0, 2093.0].forEach((f, idx) => {
        const t0 = now + 0.06 + idx * 0.075;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t0);
        const o2 = ctx.createOscillator();
        o2.type = 'triangle';
        o2.frequency.setValueAtTime(f * 2.0, t0);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.13, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
        const g2 = ctx.createGain();
        g2.gain.value = 0.25;
        osc.connect(g); o2.connect(g2); g2.connect(g); g.connect(masterGain);
        osc.start(t0); o2.start(t0);
        osc.stop(t0 + 0.95); o2.stop(t0 + 0.95);
      });
    },
    playDivineChord() { playDivineChord(1.0); },
    playCreationDay(dayNum) { playCreationDay(dayNum); },
    startMovieTrack,
    startEpilogueTrack,
    setEpilogueTrackPaused,
    stopEpilogueTrack,
    isEpilogueTrackActive() { return epilogueTrackActive && !epilogueTrackFailed; },
    getEpilogueTrackTime() {
      if (!epilogueEl || !epilogueTrackActive || epilogueTrackFailed) return null;
      if (epilogueEl.error) return null;
      if (!epilogueTrackStarted && epilogueEl.currentTime === 0) return null;
      if (epilogueEl.ended) return epilogueEl.duration || null;
      return epilogueEl.currentTime;
    },
    primeVoice,
    playVoice,
    stopVoice,
    isVoicePlaying() { return voicePlaying; },
    getVoiceElement() { return voiceEl; },
    getVoiceCurrent() { return voicePlaying ? voiceCurrent : null; },
    primeDay7Track,
    playDay7Track,
    stopDay7Track,
    isMovieTrackActive() { return movieTrackActive && !movieTrackFailed; },
    getMovieTrackTime() {
      if (!movieEl || !movieTrackActive || movieTrackFailed) return null;
      if (movieEl.error) return null;
      // Before playback actually begins, let the real-time clock run
      if (!movieTrackStarted && movieEl.currentTime === 0) return null;
      if (movieEl.ended) return movieEl.duration || null;
      return movieEl.currentTime;
    },
    setMoviePaused(p) {
      if (!movieEl || !movieTrackActive) return;
      if (p) {
        movieEl.pause();
      } else {
        const pr = movieEl.play();
        if (pr && pr.catch) pr.catch(() => { movieTrackActive = false; });
      }
    },
    stopMovieTrack() {
      movieTrackActive = false;
      if (movieFadeTimer) { clearTimeout(movieFadeTimer); movieFadeTimer = null; }
      if (!movieEl) return;
      // Pause right away so narration never bleeds into the Character Creator,
      // then rewind once the (visual) cross-fade has finished.
      const el = movieEl;
      try { el.pause(); } catch (e) { /* noop */ }
      movieFadeTimer = setTimeout(() => {
        movieFadeTimer = null;
        if (movieTrackActive) return; // restarted meanwhile
        try { el.currentTime = 0; } catch (e) { /* noop */ }
        el.volume = 1;
      }, 400);
    },
    getMovieTrackElement() { return movieEl; },
    getDay7TrackElement() { return day7El; },
    startCreationScore,
    updateCreationScore,
    setCreationScorePaused,
    stopCreationScore,
    update(dt, riverProximity) {
      if (!ctx || !started) return;
      if (riverGain) {
        const target = 0.06 + riverProximity * 0.22;
        riverGain.gain.setTargetAtTime(target, ctx.currentTime, 0.2);
      }

      nextNoteTimer -= dt;
      if (nextNoteTimer <= 0) {
        const pool = mood === 'storm' ? stormNotes : (mood === 'redemption' ? redemptionNotes : paradiseNotes);
        const note = pool[Math.floor(Math.random() * pool.length)];
        playHarpNote(note, mood === 'storm' ? 0.11 : 0.12, mood === 'storm' ? 3.2 : 2.5);
        nextNoteTimer = mood === 'storm' ? (2.2 + Math.random() * 2.0) : (1.1 + Math.random() * 1.6);
      }

      nextBirdTimer -= dt;
      if (nextBirdTimer <= 0) {
        playBirdChirp();
        nextBirdTimer = 3.5 + Math.random() * 5.5;
      }

      if (mood === 'storm') {
        nextThunderTimer -= dt;
        if (nextThunderTimer <= 0) {
          playSoftThunder();
          nextThunderTimer = 6.5 + Math.random() * 6.0;
        }
      }
    }
  };
}
