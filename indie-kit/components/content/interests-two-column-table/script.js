(() => {
  'use strict';
  const KEY = 'ik:interests-two-column-table';
  const P = 'ik-interests-two-column-table';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const items = [...root.querySelectorAll(`.${P}__item`)];
    const find = root.querySelector(`.${P}__find`);
    const hits = root.querySelector(`.${P}__hits`);
    const reset = root.querySelector(`.${P}__reset`);

    let faves = [];
    try { faves = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (err) { faves = []; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(faves)); } catch (err) { /* ignore */ } };

    items.forEach((it) => it.setAttribute('aria-pressed', faves.includes(it.textContent) ? 'true' : 'false'));

    items.forEach((it) => {
      it.addEventListener('click', () => {
        const on = it.getAttribute('aria-pressed') !== 'true';
        it.setAttribute('aria-pressed', on ? 'true' : 'false');
        const name = it.textContent;
        faves = faves.filter((f) => f !== name);
        if (on) faves.push(name);
        save();
      });
    });

    const filter = () => {
      const q = find ? find.value.trim().toLowerCase() : '';
      let n = 0;
      items.forEach((it) => {
        const match = q && it.textContent.toLowerCase().includes(q);
        it.classList.toggle(`${P}__item--hit`, Boolean(match));
        it.classList.toggle(`${P}__item--dim`, Boolean(q) && !match);
        if (match) n += 1;
      });
      if (hits) hits.textContent = q ? `${n} match${n === 1 ? '' : 'es'}` : '';
    };
    if (find) find.addEventListener('input', filter);

    if (reset) {
      reset.addEventListener('click', () => {
        faves = [];
        save();
        items.forEach((it) => it.setAttribute('aria-pressed', 'false'));
      });
    }
  });
})();
