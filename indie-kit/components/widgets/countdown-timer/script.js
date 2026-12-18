(() => {
  'use strict';
  const pad = (n, w) => String(n).padStart(w, '0');

  const nextYearly = (spec, now) => {
    // spec looks like "06-21T18:00" or "06-21"
    const m = /^(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(spec || '');
    if (!m) return null;
    const make = (y) => new Date(y, Number(m[1]) - 1, Number(m[2]), Number(m[3] || 0), Number(m[4] || 0), 0);
    let t = make(now.getFullYear());
    if (t.getTime() <= now.getTime()) t = make(now.getFullYear() + 1);
    return t;
  };

  document.querySelectorAll('.ik-countdown-timer').forEach((root) => {
    const cells = {};
    root.querySelectorAll('[data-unit]').forEach((el) => { cells[el.dataset.unit] = el; });
    const sr = root.querySelector('.ik-countdown-timer__sr');
    const fill = root.querySelector('.ik-countdown-timer__fill');
    const title = root.querySelector('.ik-countdown-timer__title');
    if (!cells.d) return;

    const now0 = new Date();
    let target = root.dataset.ikTarget ? new Date(root.dataset.ikTarget) : nextYearly(root.dataset.ikYearly, now0);
    if (!target || Number.isNaN(target.getTime())) return;
    // The bar fills from the previous anniversary (or 365 days before) up to the target.
    const span = root.dataset.ikYearly ? 365 * 86400000 : Math.max(1, target.getTime() - (Date.parse(root.dataset.ikSince) || now0.getTime() - 86400000));
    const begin = target.getTime() - span;
    let timer = 0;

    const tick = () => {
      const now = Date.now();
      let left = Math.max(0, target.getTime() - now);
      if (left === 0 && root.dataset.ikYearly) {
        // Celebrate for the day, then aim at next year.
        if (now - target.getTime() > 86400000) { target = nextYearly(root.dataset.ikYearly, new Date(now)); }
      }
      const done = target.getTime() <= now;
      left = Math.max(0, target.getTime() - now);
      const s = Math.floor(left / 1000);
      const d = Math.floor(s / 86400);
      const h = Math.floor((s % 86400) / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      cells.d.textContent = pad(d, 3);
      cells.h.textContent = pad(h, 2);
      cells.m.textContent = pad(m, 2);
      cells.s.textContent = pad(sec, 2);
      const frac = done ? 1 : Math.min(1, Math.max(0, (now - begin) / span));
      if (fill) fill.style.width = `${(frac * 100).toFixed(2)}%`;
      root.classList.toggle('ik-countdown-timer--done', done);
      if (sr) sr.textContent = done ? (root.dataset.ikDone || 'It is time!') : `${d} days, ${h} hours, ${m} minutes to go`;
      if (done && title && root.dataset.ikDone) title.textContent = root.dataset.ikDone;
      if (done) { clearInterval(timer); }
    };
    tick();
    timer = setInterval(tick, 1000);
  });
})();
