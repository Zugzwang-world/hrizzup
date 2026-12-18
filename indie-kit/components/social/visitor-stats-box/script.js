(() => {
  'use strict';
  const KEY = 'ik:visitor-stats-box';
  const P = 'ik-visitor-stats-box';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  document.querySelectorAll('.' + P).forEach((root) => {
    const q = (n) => root.querySelector('.' + P + '__' + n);
    const onlineEl = q('online');
    const totalEl = q('total');
    const todayEl = q('today');
    const bestEl = q('best');
    const sinceEl = q('since');
    if (!onlineEl || !totalEl) return;

    let total = parseInt(root.dataset.ikTotal, 10) || 0;
    let online = Math.max(1, parseInt(root.dataset.ikOnline, 10) || 1);
    let best = Math.max(online, parseInt(bestEl && bestEl.textContent, 10) || online);
    let today = 0;
    const day = new Date().toDateString();
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (err) { saved = null; }
    if (saved && typeof saved.total === 'number') {
      total = saved.total;
      best = Math.max(best, saved.best || 0);
      if (saved.day === day) today = saved.today || 0;
    }
    total += 1;
    today += 1;

    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify({ total, best, today, day })); } catch (err) { /* storage off */ }
    };
    const draw = () => {
      onlineEl.textContent = String(online);
      totalEl.textContent = total.toLocaleString('en-US');
      if (todayEl) todayEl.textContent = String(today);
      if (bestEl) bestEl.textContent = String(best);
    };

    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(root.dataset.ikSince || '');
    if (m && sinceEl) sinceEl.textContent = Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];

    draw();
    save();

    // Weekly bars: heights come from data-ik-week, tallest day gets the highlight.
    const week = (root.dataset.ikWeek || '').split(',').map((n) => parseInt(n, 10) || 0);
    const bars = [...root.querySelectorAll('.' + P + '__bar')];
    const peak = Math.max(1, ...week);
    bars.forEach((bar, i) => {
      const v = week[i] || 0;
      bar.style.setProperty('--ik-h', (v / peak).toFixed(3));
      bar.classList.toggle(P + '__bar--top', v === peak);
      bar.title = v + ' visits';
    });

    // Let the "online now" number drift by one now and then, only while the tab is visible.
    const tick = () => {
      if (document.hidden) return;
      const r = Math.random();
      if (r < 0.4) online += 1;
      else if (r < 0.8 && online > 1) online -= 1;
      if (online > best) { best = online; save(); }
      draw();
    };
    const timer = setInterval(tick, 4000);
    window.addEventListener('pagehide', () => clearInterval(timer));
  });
})();
