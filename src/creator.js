import {
  PRESETS, SKIN_TONES, HAIR_COLORS, TUNIC_COLORS, CLOAK_COLORS,
  HAIR_STYLES, BEARDS, CLOAKS, ITEMS,
  normalizeConfig, randomConfig, sanitizeName,
} from './player.js';

// Builds and wires the Character Creator panel. Calls onChange(config) on every edit.
export function createCharacterCreator(initialConfig, { onChange, onEnter, onBack }) {
  const panel = document.getElementById('creator-panel');
  let cfg = normalizeConfig(initialConfig);

  const presetRow = document.getElementById('creator-presets');
  const nameInput = document.getElementById('creator-name');

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // ---- Presets ----
  const presetButtons = {};
  for (const [id, p] of Object.entries(PRESETS)) {
    const b = el('button', 'preset-card');
    b.type = 'button';
    b.dataset.preset = id;
    const dot = el('span', 'preset-dot');
    dot.style.background = `linear-gradient(135deg, ${p.config.tunic} 0 50%, ${p.config.cloakColor} 50% 100%)`;
    b.append(dot, el('span', 'preset-name', p.label), el('span', 'preset-blurb', p.blurb));
    b.addEventListener('click', () => {
      cfg = normalizeConfig({ ...p.config, preset: id });
      commit();
    });
    presetRow.appendChild(b);
    presetButtons[id] = b;
  }
  const randBtn = el('button', 'preset-card preset-random');
  randBtn.type = 'button';
  randBtn.id = 'btn-randomize';
  randBtn.append(el('span', 'preset-dot preset-dice', '\u2684'), el('span', 'preset-name', 'Randomize'), el('span', 'preset-blurb', 'Surprise me'));
  randBtn.addEventListener('click', () => {
    cfg = randomConfig(null);
    commit();
  });
  presetRow.appendChild(randBtn);

  // ---- Option groups ----
  const groups = {};
  function segmented(containerId, key, options) {
    const c = document.getElementById(containerId);
    groups[key] = [];
    for (const o of options) {
      const b = el('button', 'seg-btn', o.label);
      b.type = 'button';
      b.dataset.value = o.id;
      b.addEventListener('click', () => {
        cfg[key] = o.id;
        cfg.preset = 'custom';
        commit();
      });
      c.appendChild(b);
      groups[key].push(b);
    }
  }
  function swatches(containerId, key, options) {
    const c = document.getElementById(containerId);
    groups[key] = [];
    for (const o of options) {
      const b = el('button', 'swatch');
      b.type = 'button';
      b.title = o.label;
      b.setAttribute('aria-label', o.label);
      b.dataset.value = o.color.toLowerCase();
      b.style.background = o.color;
      b.addEventListener('click', () => {
        cfg[key] = o.color;
        cfg.preset = 'custom';
        commit();
      });
      c.appendChild(b);
      groups[key].push(b);
    }
  }

  segmented('opt-build', 'build', [{ id: 'male', label: 'Male' }, { id: 'female', label: 'Female' }]);
  swatches('opt-skin', 'skin', SKIN_TONES);
  segmented('opt-hairstyle', 'hairStyle', HAIR_STYLES);
  segmented('opt-beard', 'beard', BEARDS);
  swatches('opt-haircolor', 'hairColor', HAIR_COLORS);
  swatches('opt-tunic', 'tunic', TUNIC_COLORS);
  segmented('opt-cloak', 'cloak', CLOAKS);
  swatches('opt-cloakcolor', 'cloakColor', CLOAK_COLORS);
  segmented('opt-item', 'item', ITEMS);

  nameInput.addEventListener('input', () => {
    cfg.name = nameInput.value;
    cfg.preset = 'custom';
    // Don't rewrite the input while typing; just update the live character + highlights
    cfg = { ...cfg };
    refresh(false);
    onChange({ ...cfg, name: sanitizeName(cfg.name) });
  });
  nameInput.addEventListener('blur', () => {
    cfg.name = sanitizeName(cfg.name);
    nameInput.value = cfg.name;
  });
  nameInput.addEventListener('keydown', (e) => e.stopPropagation());

  function refresh(syncName = true) {
    for (const [id, b] of Object.entries(presetButtons)) b.classList.toggle('active', cfg.preset === id);
    for (const [key, btns] of Object.entries(groups)) {
      for (const b of btns) {
        const v = b.dataset.value;
        const cur = typeof cfg[key] === 'string' ? cfg[key].toLowerCase() : cfg[key];
        b.classList.toggle('active', v === cur);
      }
    }
    document.getElementById('opt-cloakcolor-row').classList.toggle('dimmed', cfg.cloak === 'none');
    if (syncName && document.activeElement !== nameInput) nameInput.value = cfg.name;
  }

  function commit() {
    cfg = normalizeConfig(cfg);
    refresh(true);
    onChange({ ...cfg });
  }

  document.getElementById('btn-enter-garden').addEventListener('click', () => {
    cfg.name = sanitizeName(nameInput.value);
    cfg = normalizeConfig(cfg);
    onEnter({ ...cfg });
  });
  document.getElementById('btn-creator-back').addEventListener('click', () => onBack());

  refresh(true);

  return {
    getConfig() { return normalizeConfig({ ...cfg, name: sanitizeName(nameInput.value || cfg.name) }); },
    setConfig(next) {
      cfg = normalizeConfig(next);
      refresh(true);
    },
    show() { panel.classList.remove('hidden'); panel.classList.remove('slide-in'); void panel.offsetWidth; panel.classList.add('slide-in'); },
    hide() { panel.classList.add('hidden'); },
  };
}
