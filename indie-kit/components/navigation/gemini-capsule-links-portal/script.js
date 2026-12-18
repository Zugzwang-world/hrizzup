(() => {
  'use strict';
  document.querySelectorAll('.ik-gemini-capsule-links-portal').forEach((root) => {
    const toggle = root.querySelector('.ik-gemini-capsule-links-portal__toggle');
    const status = root.querySelector('.ik-gemini-capsule-links-portal__status');
    const key = 'ik:gemini-capsule-links-portal';
    const apply = (portal) => {
      root.dataset.ikMode = portal ? 'portal' : 'client';
      toggle.checked = portal;
      root.querySelectorAll('.ik-gemini-capsule-links-portal__link').forEach((a) => {
        a.querySelector('.ik-gemini-capsule-links-portal__addr').textContent = portal ? a.dataset.portal : a.dataset.client;
      });
      status.textContent = portal ? 'mode: web portal (pages opened through a bridge)' : 'mode: gemini client';
      try { localStorage.setItem(key, portal ? '1' : '0'); } catch (e) { /* storage unavailable */ }
    };
    let saved = false;
    try { saved = localStorage.getItem(key) === '1'; } catch (e) { saved = false; }
    apply(saved);
    toggle.addEventListener('change', () => apply(toggle.checked));
    root.querySelectorAll('.ik-gemini-capsule-links-portal__link').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  });
})();
