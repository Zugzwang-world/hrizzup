(() => {
  'use strict';

  document.querySelectorAll('.ik-awards-shelf').forEach((root) => {
    const awards = [...root.querySelectorAll('.ik-awards-shelf__award')];
    const title = root.querySelector('.ik-awards-shelf__plaque-title');
    const text = root.querySelector('.ik-awards-shelf__plaque-text');

    const clear = () => {
      title.textContent = 'Nothing picked up yet';
      text.textContent = 'Click a prize on the shelf.';
    };

    awards.forEach((btn) => {
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => {
        const wasOn = btn.getAttribute('aria-pressed') === 'true';
        awards.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        if (wasOn) { clear(); return; }
        btn.setAttribute('aria-pressed', 'true');
        title.textContent = btn.dataset.title;
        text.textContent = `Given by ${btn.dataset.by}, ${btn.dataset.year}. ${btn.dataset.note}`;
      });
    });
    clear();
  });
})();
