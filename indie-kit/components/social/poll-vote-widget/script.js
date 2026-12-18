(() => {
  'use strict';
  const KEY = 'ik:poll-vote-widget';

  document.querySelectorAll('.ik-poll-vote-widget').forEach((root) => {
    const form = root.querySelector('.ik-poll-vote-widget__form');
    const radios = [...root.querySelectorAll('input[type="radio"]')];
    const results = root.querySelector('.ik-poll-vote-widget__results');
    const rows = [...root.querySelectorAll('.ik-poll-vote-widget__row')];
    const hint = root.querySelector('.ik-poll-vote-widget__hint');
    const total = root.querySelector('.ik-poll-vote-widget__total');
    const reset = root.querySelector('.ik-poll-vote-widget__btn--reset');
    const vote = root.querySelector('button[type="submit"]');
    const base = (root.dataset.ikBase || '').split(',').map((n) => parseInt(n, 10) || 0);
    while (base.length < radios.length) base.push(0);
    let mine = null;

    try {
      const saved = localStorage.getItem(KEY);
      if (saved !== null && radios[Number(saved)]) mine = Number(saved);
    } catch (err) { /* ignore */ }

    const show = (animate) => {
      const counts = base.map((n, i) => n + (i === mine ? 1 : 0));
      const sum = counts.reduce((a, b) => a + b, 0);
      results.hidden = false;
      form.querySelectorAll('input, .ik-poll-vote-widget__btn:not(.ik-poll-vote-widget__btn--reset)').forEach((el) => { el.disabled = true; });
      rows.forEach((row, i) => {
        const pct = Math.round((counts[i] / sum) * 100);
        row.classList.toggle('is-mine', i === mine);
        row.querySelector('.ik-poll-vote-widget__pct').textContent = `${pct}%`;
        const fill = row.querySelector('.ik-poll-vote-widget__fill');
        if (animate) requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = `${pct}%`; }));
        else fill.style.width = `${pct}%`;
      });
      total.textContent = `${sum} votes so far. you voted for "${rows[mine].querySelector('.ik-poll-vote-widget__name').textContent}".`;
      hint.textContent = 'thanks for voting!';
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const choice = radios.findIndex((r) => r.checked);
      if (choice < 0) { hint.textContent = 'pick one first!'; return; }
      mine = choice;
      try { localStorage.setItem(KEY, String(mine)); } catch (err) { /* ignore */ }
      show(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    });

    reset.addEventListener('click', () => {
      mine = null;
      try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
      results.hidden = true;
      rows.forEach((row) => { row.querySelector('.ik-poll-vote-widget__fill').style.width = '0'; });
      radios.forEach((r) => { r.checked = false; r.disabled = false; });
      vote.disabled = false;
      total.textContent = '';
      hint.textContent = 'poll cleared. pick one, then vote';
    });

    if (mine !== null) { radios[mine].checked = true; show(false); }
  });
})();
