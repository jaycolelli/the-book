// iPhone & Mobile Touch Controls (auto-enabled on touch devices / coarse pointers)

export function createMobileControls(canvas, player, story, opts = {}) {
  const { getPhase } = opts;
  const isTouch =
    'ontouchstart' in window ||
    (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  if (isTouch) {
    document.body.classList.add('touch-device');
  }

  const controlsEl = document.getElementById('mobile-controls');
  const stickZone = document.getElementById('mobile-stick-zone');
  const stickKnob = document.getElementById('mobile-stick-knob');
  const lookZone = document.getElementById('mobile-look-zone');
  const jumpBtn = document.getElementById('btn-mobile-jump');
  const interactBtn = document.getElementById('btn-mobile-interact');
  const interactLabel = document.getElementById('mobile-interact-label');
  const interactPromptEl = document.getElementById('interact-prompt');
  const dismountBtn = document.getElementById('btn-mobile-dismount');
  const callBtn = document.getElementById('btn-mobile-call');

  let stickTouchId = null;
  let stickCenter = { x: 0, y: 0 };
  const MAX_R = 46;

  let lookTouchId = null;
  let lookLast = { x: 0, y: 0 };

  function resetStick() {
    stickTouchId = null;
    stickKnob.style.transform = 'translate(0px, 0px)';
    stickZone.classList.remove('active', 'sprinting');
    player.setVirtualMove(0, 0, false);
  }

  function updateStick(clientX, clientY) {
    const dx = clientX - stickCenter.x;
    const dy = clientY - stickCenter.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, MAX_R);
    const nx = dist > 0.001 ? (dx / dist) * (clamped / MAX_R) : 0;
    const ny = dist > 0.001 ? (dy / dist) * (clamped / MAX_R) : 0;

    stickKnob.style.transform = `translate(${(nx * MAX_R).toFixed(1)}px, ${(ny * MAX_R).toFixed(1)}px)`;

    const mag = Math.hypot(nx, ny);
    const sprinting = mag > 0.82;
    stickZone.classList.toggle('sprinting', sprinting);

    // Stick up (ny < 0) => forward > 0; stick right (nx > 0) => right > 0
    player.setVirtualMove(-ny, nx, sprinting);
  }

  stickZone.addEventListener('touchstart', (e) => {
    if (getPhase() !== 'playing' || story.isModalOpen()) return;
    e.preventDefault();
    if (stickTouchId !== null) return;
    const t = e.changedTouches[0];
    stickTouchId = t.identifier;
    const rect = stickZone.getBoundingClientRect();
    stickCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    stickZone.classList.add('active');
    updateStick(t.clientX, t.clientY);
  }, { passive: false });

  stickZone.addEventListener('touchmove', (e) => {
    if (stickTouchId === null) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === stickTouchId) {
        updateStick(t.clientX, t.clientY);
        break;
      }
    }
  }, { passive: false });

  const endStick = (e) => {
    if (stickTouchId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === stickTouchId) {
        resetStick();
        break;
      }
    }
  };
  stickZone.addEventListener('touchend', endStick, { passive: true });
  stickZone.addEventListener('touchcancel', endStick, { passive: true });
  // Stuck-stick guard: a cancelled touch anywhere, or the page losing focus,
  // always recenters the thumbstick and releases sprint.
  window.addEventListener('touchcancel', () => { if (stickTouchId !== null) resetStick(); }, { passive: true });
  window.addEventListener('blur', () => { resetStick(); lookTouchId = null; });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { resetStick(); lookTouchId = null; }
  });
  window.addEventListener('pagehide', () => { resetStick(); lookTouchId = null; });

  // Right-half touch-drag camera orbit
  lookZone.addEventListener('touchstart', (e) => {
    if (getPhase() !== 'playing' || story.isModalOpen()) return;
    e.preventDefault();
    if (lookTouchId !== null) return;
    const t = e.changedTouches[0];
    lookTouchId = t.identifier;
    lookLast = { x: t.clientX, y: t.clientY };
  }, { passive: false });

  lookZone.addEventListener('touchmove', (e) => {
    if (lookTouchId === null) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === lookTouchId) {
        const dx = t.clientX - lookLast.x;
        const dy = t.clientY - lookLast.y;
        lookLast = { x: t.clientX, y: t.clientY };
        player.orbitCamera(dx, dy);
        break;
      }
    }
  }, { passive: false });

  const endLook = (e) => {
    if (lookTouchId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === lookTouchId) {
        lookTouchId = null;
        break;
      }
    }
  };
  lookZone.addEventListener('touchend', endLook, { passive: true });
  lookZone.addEventListener('touchcancel', endLook, { passive: true });

  // Jump button
  const handleJump = (e) => {
    if (getPhase() !== 'playing' || story.isModalOpen()) return;
    e.preventDefault();
    player.triggerJump();
    jumpBtn.classList.add('pressed');
    setTimeout(() => jumpBtn.classList.remove('pressed'), 140);
  };
  jumpBtn.addEventListener('touchstart', handleJump, { passive: false });
  jumpBtn.addEventListener('click', handleJump);

  // Dismount button (shown only while riding)
  if (dismountBtn) {
    const handleDismount = (e) => {
      if (getPhase() !== 'playing' || story.isModalOpen()) return;
      e.preventDefault();
      if (story.triggerDismount) story.triggerDismount();
      dismountBtn.classList.add('pressed');
      setTimeout(() => dismountBtn.classList.remove('pressed'), 140);
    };
    dismountBtn.addEventListener('touchstart', handleDismount, { passive: false });
    dismountBtn.addEventListener('click', handleDismount);
  }

  if (callBtn) {
    const handleCall = (e) => {
      if (getPhase() !== 'playing' || story.isModalOpen()) return;
      e.preventDefault();
      if (opts && opts.onCallStallion) opts.onCallStallion();
      callBtn.classList.add('pressed');
      setTimeout(() => callBtn.classList.remove('pressed'), 140);
    };
    callBtn.addEventListener('touchstart', handleCall, { passive: false });
    callBtn.addEventListener('click', handleCall);
  }

  // Interact (E) button
  const handleInteract = (e) => {
    if (getPhase() !== 'playing' || story.isModalOpen()) return;
    e.preventDefault();
    story.triggerInteract();
    interactBtn.classList.add('pressed');
    setTimeout(() => interactBtn.classList.remove('pressed'), 140);
  };
  interactBtn.addEventListener('touchstart', handleInteract, { passive: false });
  interactBtn.addEventListener('click', handleInteract);

  // Also allow tapping the center interact prompt pill directly!
  if (interactPromptEl) {
    interactPromptEl.addEventListener('click', () => {
      if (getPhase() === 'playing' && !story.isModalOpen()) {
        story.triggerInteract();
      }
    });
  }

  return {
    isTouchDevice() { return isTouch; },
    update() {
      const show = isTouch && getPhase() === 'playing' && !story.isModalOpen();
      controlsEl.classList.toggle('hidden', !show);
      if (!show) {
        if (stickTouchId !== null) resetStick();
        lookTouchId = null;
        return;
      }
      const prompt = story.getActivePrompt();
      const near = !!prompt;
      const mounted = !!(player.isMounted && player.isMounted());
      const storyTarget = story.hasStoryTarget ? story.hasStoryTarget() : true;
      interactBtn.classList.toggle('ready', near);
      if (interactLabel) {
        if (prompt && prompt.startsWith('Pick & Eat')) interactLabel.textContent = 'Pick';
        else if (prompt && prompt.startsWith('Ride ')) interactLabel.textContent = 'Ride';
        else if (mounted && !storyTarget) interactLabel.textContent = 'Interact';
        else interactLabel.textContent = near && prompt !== 'Dismount' ? prompt : 'Interact';
      }
      if (dismountBtn) dismountBtn.classList.toggle('hidden', !mounted);
      if (callBtn) {
        const showCall = !!(opts && opts.canCallStallion && opts.canCallStallion()) && !mounted;
        callBtn.classList.toggle('hidden', !showCall);
      }
    },
  };
}
