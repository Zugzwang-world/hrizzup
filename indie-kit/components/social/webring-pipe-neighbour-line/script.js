(() => {
  'use strict';
  const KEY = 'ik:webring-pipe-neighbour-line';

  document.querySelectorAll('.ik-webring-pipe-neighbour-line').forEach((root) => {
    const members = (root.dataset.ikMembers || '').split('|').filter(Boolean);
    const list = root.querySelector('.ik-webring-pipe-neighbour-line__list');
    const here = root.querySelector('.ik-webring-pipe-neighbour-line__here');
    const noteEl = root.querySelector('.ik-webring-pipe-neighbour-line__note');
    const notes = (root.dataset.ikNotes || '').split('|');
    const show = Math.min(parseInt(root.dataset.ikShow, 10) || 7, members.length);
    const total = members.length;
    if (!total) return;
    let centre = Math.max(0, members.indexOf('you-are-here'));
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (saved >= 0 && saved < total) centre = saved;
    } catch (err) { /* ignore */ }

    function render() {
      list.textContent = '';
      const half = Math.floor(show / 2);
      for (let i = -half; i < show - half; i += 1) {
        const idx = (centre + i + total * 4) % total;
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = members[idx];
        a.dataset.ikIndex = String(idx);
        if (notes[idx]) a.title = notes[idx];
        if (i === 0) a.setAttribute('aria-current', 'true');
        li.appendChild(a);
        list.appendChild(li);
      }
      here.textContent = members[centre];
      if (noteEl) noteEl.textContent = notes[centre] ? '(' + notes[centre] + ')' : '';
      try { localStorage.setItem(KEY, String(centre)); } catch (err) { /* private mode */ }
    }

    list.addEventListener('click', (ev) => {
      const a = ev.target.closest('a');
      if (!a) return;
      ev.preventDefault();
      centre = Number(a.dataset.ikIndex);
      render();
      const again = list.querySelector('[aria-current="true"]');
      if (again) again.focus();
    });
    root.querySelectorAll('[data-ik-step]').forEach((b) => b.addEventListener('click', () => {
      centre = (centre + Number(b.dataset.ikStep) + total) % total;
      render();
    }));
    render();
  });
})();
