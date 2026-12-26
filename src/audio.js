// Pure Web Audio API procedural soundscape for Eden (zero external files, zero 404s)
export function createAudioEngine() {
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

  return {
    start() {
      init();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },
    toggleMute() {
      muted = !muted;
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
    playDivineChord() { playDivineChord(1.0); },
    playCreationDay(dayNum) { playCreationDay(dayNum); },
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
