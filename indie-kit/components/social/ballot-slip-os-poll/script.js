(() => {
  'use strict';
  const KEY = 'ik:ballot-slip-os-poll';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-ballot-slip-os-poll').forEach((root) => {
    const radios = [...root.querySelectorAll('input[type="radio"]')];
    const names = radios.map((r) => r.parentElement.querySelector('.ik-ballot-slip-os-poll__name').textContent);
    const tally = root.querySelector('.ik-ballot-slip-os-poll__tally');
    const msg = root.querySelector('.ik-ballot-slip-os-poll__msg');
    const resultsBtn = root.querySelector('.ik-ballot-slip-os-poll__results');
    const resetBtn = root.querySelector('.ik-ballot-slip-os-poll__reset');
    const seed = (root.dataset.ikSeed || '').split(',').map((n) => parseInt(n, 10) || 0);
    while (seed.length < radios.length) seed.push(0);

    // Neighbours' votes are made up; yours is added on top and kept in localStorage.
    let mine = -1;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved) && saved >= 0 && saved < radios.length) mine = saved;
    } catch (err) { /* private mode: the vote just won't persist */ }

    const render = () => {
      const counts = seed.map((n, i) => n + (i === mine ? 1 : 0));
      const total = counts.reduce((a, b) => a + b, 0) || 1;
      tally.textContent = '';
      counts.forEach((n, i) => {
        const pct = Math.round((n / total) * 100);
        const row = document.createElement('li');
        row.className = 'ik-ballot-slip-os-poll__row' + (i === mine ? ' is-mine' : '');
        const label = document.createElement('span');
        label.className = 'ik-ballot-slip-os-poll__label';
        label.textContent = names[i];
        const track = document.createElement('span');
        track.className = 'ik-ballot-slip-os-poll__track';
        const fill = document.createElement('span');
        fill.className = 'ik-ballot-slip-os-poll__fill';
        track.appendChild(fill);
        const num = document.createElement('span');
        num.className = 'ik-ballot-slip-os-poll__pct';
        num.textContent = `${pct}%`;
        row.append(label, track, num);
        tally.appendChild(row);
        if (reduce) fill.style.width = `${pct}%`;
        else requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = `${pct}%`; }));
      });
      tally.hidden = false;
      msg.textContent = `${total} cards counted.`;
    };

    const lock = () => {
      radios.forEach((r) => { r.checked = false; });
      if (mine >= 0) radios[mine].checked = true;
    };

    root.addEventListener('submit', (event) => {
      event.preventDefault();
      const picked = radios.findIndex((r) => r.checked);
      if (picked < 0) { msg.textContent = 'Punch a hole first, please.'; return; }
      mine = picked;
      try { localStorage.setItem(KEY, String(mine)); } catch (err) { /* ignore */ }
      render();
      msg.textContent = 'Card punched. Thanks! ' + msg.textContent;
    });
    resultsBtn.addEventListener('click', () => {
      if (!tally.hidden) { tally.hidden = true; msg.textContent = ''; return; }
      render();
    });
    resetBtn.addEventListener('click', () => {
      mine = -1;
      try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
      lock();
      tally.hidden = true;
      msg.textContent = 'Your vote was shredded.';
    });
    lock();
  });
})();
