(() => {
  'use strict';
  const KEY = 'ik:lace-heart-monthly-poll';
  document.querySelectorAll('.ik-lace-heart-monthly-poll').forEach((root) => {
    const base = (root.getAttribute('data-ik-votes') || '').split(',').map((n) => Number(n) || 0);
    const opts = Array.from(root.querySelectorAll('.ik-lace-heart-monthly-poll__opt'));
    const out = root.querySelector('.ik-lace-heart-monthly-poll__results');
    const reset = root.querySelector('[data-ik-reset]');
    let mine = -1;
    try { mine = Number(localStorage.getItem(KEY) ?? -1); } catch (e) { mine = -1; }

    const show = () => {
      out.textContent = '';
      if (mine < 0) return;
      const votes = base.map((v, i) => v + (i === mine ? 1 : 0));
      const total = votes.reduce((a, b) => a + b, 0) || 1;
      opts.forEach((opt, i) => {
        const pct = Math.round((votes[i] / total) * 100);
        const li = document.createElement('li');
        li.textContent = (i === mine ? '\u2665 ' : '') + opt.textContent.trim() + ' \u2014 ' + pct + '%';
        const track = document.createElement('span');
        track.className = 'ik-lace-heart-monthly-poll__track';
        const fill = document.createElement('span');
        fill.className = 'ik-lace-heart-monthly-poll__fill';
        track.appendChild(fill);
        li.appendChild(track);
        out.appendChild(li);
        requestAnimationFrame(() => fill.style.setProperty('--ik-pct', pct + '%'));
      });
    };

    root.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const picked = root.querySelector('input[type="radio"]:checked');
      if (!picked) return;
      mine = Number(picked.value);
      try { localStorage.setItem(KEY, String(mine)); } catch (e) { /* storage off */ }
      show();
    });
    if (reset) {
      reset.addEventListener('click', () => {
        mine = -1;
        root.querySelectorAll('input[type="radio"]').forEach((r) => { r.checked = false; });
        try { localStorage.removeItem(KEY); } catch (e) { /* storage off */ }
        show();
      });
    }
    show();
  });
})();
