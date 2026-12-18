(() => {
  'use strict';
  const KEY = 'ik:neighbours-affiliates-list';

  document.querySelectorAll('.ik-neighbours-affiliates-list').forEach((root) => {
    const list = root.querySelector('.ik-neighbours-affiliates-list__list');
    const tally = root.querySelector('.ik-neighbours-affiliates-list__tally');
    const sorts = root.querySelectorAll('.ik-neighbours-affiliates-list__sort');
    const items = [...root.querySelectorAll('.ik-neighbours-affiliates-list__item')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visited = [];
    try { visited = JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) { visited = []; }

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(visited)); } catch (err) { /* private mode */ } };
    const count = () => { tally.textContent = `${visited.length} of ${items.length} visited`; };

    items.forEach((li) => {
      if (visited.includes(li.dataset.id)) li.classList.add('is-visited');
      li.querySelector('.ik-neighbours-affiliates-list__link').addEventListener('click', (e) => {
        e.preventDefault();
        if (!visited.includes(li.dataset.id)) {
          visited.push(li.dataset.id);
          li.classList.add('is-visited');
          save();
          count();
        }
      });
    });

    const order = (mode) => {
      const sorted = items.slice();
      if (mode === 'az') sorted.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name));
      else if (mode === 'newest') sorted.sort((a, b) => b.dataset.added - a.dataset.added);
      else {
        for (let i = sorted.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
        }
      }
      sorted.forEach((li) => {
        list.appendChild(li);
        if (!reduced) {
          li.classList.remove('is-new');
          void li.offsetWidth;
          li.classList.add('is-new');
        }
      });
    };

    sorts.forEach((btn) => btn.addEventListener('click', () => {
      sorts.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      order(btn.dataset.sort);
    }));
    count();
  });
})();
