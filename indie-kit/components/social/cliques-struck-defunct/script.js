(() => {
  'use strict';
  const KEY = 'ik:cliques-struck-defunct';

  document.querySelectorAll('.ik-cliques-struck-defunct').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-cliques-struck-defunct__item')];
    const box = root.querySelector('.ik-cliques-struck-defunct__toggle input');
    const alive = root.querySelector('.ik-cliques-struck-defunct__alive');
    const gone = root.querySelector('.ik-cliques-struck-defunct__gone');
    const note = root.querySelector('.ik-cliques-struck-defunct__note');
    const original = note.textContent;

    items.forEach((li) => { li.style.setProperty('--ik-icon', li.dataset.ikIcon || '#888'); });
    const closed = items.filter((li) => li.dataset.ikGone === 'true');
    alive.textContent = String(items.length - closed.length);
    gone.textContent = String(closed.length);

    try { if (localStorage.getItem(KEY) === 'hide') box.checked = false; } catch (err) { /* ignore */ }

    function apply() {
      closed.forEach((li) => { li.hidden = !box.checked; });
      try { localStorage.setItem(KEY, box.checked ? 'show' : 'hide'); } catch (err) { /* private mode */ }
    }
    box.addEventListener('change', apply);
    apply();

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    items.forEach((li) => {
      li.querySelector('a').addEventListener('click', (ev) => {
        ev.preventDefault();
        const name = li.querySelector('a').textContent;
        if (li.dataset.ikGone === 'true') {
          note.textContent = `${name} has closed. Its link is crossed out because there is nowhere to go.`;
          if (!reduce) {
            li.classList.remove('ik-cliques-struck-defunct__item--poke');
            void li.offsetWidth;
            li.classList.add('ik-cliques-struck-defunct__item--poke');
          }
        } else {
          note.textContent = `${name}: would open in a new tab. ${original}`;
        }
      });
    });
  });
})();
