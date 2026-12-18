(() => {
  'use strict';
  const P = 'ik-roadmap-struck-links';
  const KEY = 'ik:roadmap-struck-links';

  document.querySelectorAll('.ik-roadmap-struck-links').forEach((root) => {
    const items = [...root.querySelectorAll(`.${P}__list--future li`)];
    const msg = root.querySelector(`.${P}__msg`);
    const reset = root.querySelector(`.${P}__reset`);
    let counts = {};

    try { counts = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { counts = {}; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(counts)); } catch (err) { /* private mode: fine */ } };

    const paint = () => {
      items.forEach((li) => {
        const n = counts[li.dataset.ikId] || 0;
        li.querySelector('b').textContent = String(n);
        // every five nudges the seedling grows a notch, up to a small tree
        const grow = Math.min(3, (parseInt(li.dataset.ikStage, 10) || 1) + Math.floor(n / 5));
        li.querySelector(`.${P}__stage`).style.setProperty('--ik-grow', String(grow + 1));
      });
    };

    items.forEach((li) => {
      const btn = li.querySelector(`.${P}__nudge`);
      btn.addEventListener('click', () => {
        const id = li.dataset.ikId;
        counts[id] = (counts[id] || 0) + 1;
        save();
        paint();
        const name = li.querySelector('s').textContent;
        if (msg) msg.textContent = `thanks! ${name} has ${counts[id]} nudge${counts[id] === 1 ? '' : 's'}.`;
      });
    });

    if (reset) {
      reset.addEventListener('click', () => {
        counts = {};
        save();
        paint();
        if (msg) msg.textContent = 'board wiped. every seed starts fresh.';
      });
    }

    root.querySelectorAll(`.${P}__list a`).forEach((a) => {
      a.addEventListener('click', (ev) => {
        ev.preventDefault();
        root.querySelectorAll(`.${P}__list a`).forEach((o) => o.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'page');
      });
    });

    paint();
  });
})();
