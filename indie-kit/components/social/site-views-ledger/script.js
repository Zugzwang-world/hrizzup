(() => {
  'use strict';
  const KEY = 'ik:site-views-ledger';
  const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  document.querySelectorAll('.ik-site-views-ledger').forEach((root) => {
    const q = (s) => root.querySelector('.ik-site-views-ledger__' + s);
    const days = (root.dataset.ikDays || '').split(',').map((n) => parseInt(n, 10) || 0);
    while (days.length < 7) days.push(0);
    let total = parseInt(root.dataset.ikTotal, 10) || 0;

    // The demo counts your own visits; a real page would read a stats service.
    let shy = false;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && Number.isFinite(saved.total)) total = saved.total;
      total += 1;
      shy = !!(saved && saved.shy);
      localStorage.setItem(KEY, JSON.stringify({ total, shy }));
    } catch (err) {
      total += 1;
    }
    days[6] += 1;

    const week = days.reduce((a, b) => a + b, 0);
    const best = days.indexOf(Math.max(...days));
    q('sr').textContent = fmt(total) + ' site views';
    q('today').textContent = fmt(days[6]);
    q('week').textContent = fmt(week);
    q('best').textContent = DAYS[best] + ' (' + fmt(days[best]) + ')';

    const chart = q('chart');
    const readout = q('readout');
    const max = Math.max(...days, 1);
    const bars = days.map((n, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-site-views-ledger__bar';
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', DAYS[i] + ': ' + n + ' views');
      const f = document.createElement('span');
      f.className = 'ik-site-views-ledger__fill';
      b.appendChild(f);
      b.addEventListener('click', () => {
        bars.forEach((x) => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true');
        readout.textContent = DAYS[i] + ': ' + fmt(n) + ' views';
      });
      chart.appendChild(b);
      return b;
    });

    const digits = q('digits');
    const finish = () => {
      digits.textContent = fmt(total);
      bars.forEach((b, i) => { b.firstChild.style.height = Math.round((days[i] / max) * 100) + '%'; });
    };
    if (reduce) {
      finish();
    } else {
      // Tick the total up like a clerk counting, then grow the bars.
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / 1100);
        digits.textContent = fmt(Math.round(total * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step); else finish();
      };
      requestAnimationFrame(step);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        bars.forEach((b, i) => { b.firstChild.style.height = Math.round((days[i] / max) * 100) + '%'; });
      }));
    }

    const btn = q('shy');
    const setShy = (on) => {
      shy = on;
      root.classList.toggle('ik-site-views-ledger--shy', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? 'show the numbers' : 'hide the numbers';
      try { localStorage.setItem(KEY, JSON.stringify({ total, shy: on })); } catch (err) { /* ignore */ }
    };
    btn.addEventListener('click', () => setShy(!shy));
    if (shy) setShy(true);
  });
})();
