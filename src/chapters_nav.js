// ============================================================================
// THE BOOK — Shared 40-Level Chronological Campaign Drawer / Modal
// Displays 3-Star Level Mastery & Total Campaign Stars (★ X / 120)
// ============================================================================

import { ERAS, CHAPTERS } from './chapters/registry.js?v=35';
import { getLevelMastery, getTotalStars, MAX_CAMPAIGN_STARS, formatStarsHtml } from './mastery.js?v=35';

export function initChaptersNav(currentLevelId, { onToggle } = {}) {
  const btn = document.getElementById('btn-chapters');
  const legacyMenu = document.getElementById('chapters-menu');
  if (legacyMenu) legacyMenu.classList.add('hidden');
  if (!btn) return { open: () => {}, close: () => {}, isOpen: () => false };

  let modal = document.getElementById('campaign-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'campaign-modal';
    modal.className = 'modal campaign-modal hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', '40-Level Chronological Bible Campaign');

    const playableCount = CHAPTERS.filter((c) => c.implemented).length;
    const erasHtml = ERAS.map((era) => {
      const items = CHAPTERS.filter((c) => c.era === era.id).map((ch) => {
        const isCurrent = ch.id === Number(currentLevelId);
        const pill = isCurrent ? 'Playing' : (ch.implemented ? 'Play' : 'Soon');
        const cls = 'campaign-item' + (isCurrent ? ' active' : '') + (!ch.implemented ? ' locked' : '');
        const tag = ch.implemented ? 'a' : 'div';
        const href = ch.implemented ? ` href="${ch.url}"` : '';
        const m = getLevelMastery(ch.id);
        return `<${tag}${href} class="${cls}" data-level-id="${ch.id}">
          <div class="campaign-item-top">
            <span class="campaign-num">Level ${ch.id}</span>
            <span class="campaign-stars" data-stars-for="${ch.id}" aria-label="${m.stars} of 3 stars">${formatStarsHtml(m.stars)}</span>
            <span class="campaign-pill">${pill}</span>
          </div>
          <div class="campaign-item-title">${ch.title}</div>
          <div class="campaign-item-ref">${ch.ref} &middot; ${ch.subtitle}</div>
        </${tag}>`;
      }).join('');
      return `<section class="campaign-era">
        <div class="campaign-era-head">
          <h3>${era.name}</h3>
          <span>${era.range}</span>
        </div>
        <div class="campaign-grid">${items}</div>
      </section>`;
    }).join('');

    modal.innerHTML = `
      <div class="modal-card campaign-card">
        <div class="modal-head">
          <div>
            <h2>The Book &mdash; 40-Level Chronological Campaign</h2>
            <p class="campaign-sub">
              ${playableCount} of 40 chapters live &middot;
              <span id="campaign-stars-total" class="campaign-stars-total">&#9733; ${getTotalStars()} / ${MAX_CAMPAIGN_STARS}</span>
              &middot; Character, Blessings &amp; Unlocks carry across every level
            </p>
          </div>
          <button id="btn-close-campaign" class="btn-icon-close" type="button" aria-label="Close">&times;</button>
        </div>
        <div class="campaign-body">${erasHtml}</div>
      </div>`;
    document.body.appendChild(modal);
  }

  function refreshStars() {
    const totalEl = modal.querySelector('#campaign-stars-total');
    if (totalEl) {
      totalEl.innerHTML = `&#9733; ${getTotalStars()} / ${MAX_CAMPAIGN_STARS}`;
    }
    modal.querySelectorAll('[data-stars-for]').forEach((el) => {
      const id = Number(el.getAttribute('data-stars-for'));
      const m = getLevelMastery(id);
      el.innerHTML = formatStarsHtml(m.stars);
      el.setAttribute('aria-label', `${m.stars} of 3 stars`);
    });
  }

  window.addEventListener('thebook:mastery-changed', refreshStars);

  let openState = false;
  function open() {
    if (legacyMenu) legacyMenu.classList.add('hidden');
    refreshStars();
    openState = true;
    modal.classList.remove('hidden');
    btn.setAttribute('aria-expanded', 'true');
    if (onToggle) onToggle(true);
    const activeEl = modal.querySelector('.campaign-item.active');
    if (activeEl) activeEl.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  function close() {
    if (!openState) return;
    openState = false;
    modal.classList.add('hidden');
    btn.setAttribute('aria-expanded', 'false');
    if (onToggle) onToggle(false);
  }

  const freshBtn = btn.cloneNode(true);
  btn.parentNode.replaceChild(freshBtn, btn);
  freshBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (openState) close();
    else open();
  });

  const closeBtn = modal.querySelector('#btn-close-campaign');
  if (closeBtn) closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && openState) close();
  });

  return { open, close, refreshStars, isOpen: () => openState };
}
