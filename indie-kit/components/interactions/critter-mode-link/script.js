(() => {
  'use strict';
  const KEY = 'ik:critter-mode-link';

  document.querySelectorAll('.ik-critter-mode-link').forEach((root) => {
    const critter = root.querySelector('.ik-critter-mode-link__critter');
    const caption = root.querySelector('.ik-critter-mode-link__caption');
    if (!critter) return;
    const texts = root.querySelectorAll('[data-ik-normal]');

    const apply = (on) => {
      root.dataset.ikMode = on ? 'on' : 'off';
      critter.setAttribute('aria-pressed', on ? 'true' : 'false');
      texts.forEach((el) => { el.textContent = on ? el.dataset.ikCritter : el.dataset.ikNormal; });
      if (caption) caption.textContent = on ? 'CRITTER MODE. mrrp. press the critter again to go back.' : 'psst. the critter in the corner is a link of sorts.';
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (err) { /* ignore */ }
    };

    critter.addEventListener('click', () => apply(root.dataset.ikMode !== 'on'));
    try { if (localStorage.getItem(KEY) === 'on') apply(true); } catch (err) { /* ignore */ }
  });
})();
