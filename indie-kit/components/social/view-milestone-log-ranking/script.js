(() => {
  'use strict';
  const KEY = 'ik:view-milestone-log-ranking';
  const fmt = (n) => n.toLocaleString('en-US');
  document.querySelectorAll('.ik-view-milestone-log-ranking').forEach((root) => {
    const start = parseInt(root.dataset.ikViews, 10) || 0;
    const step = parseInt(root.dataset.ikStep, 10) || 1000;
    const num = root.querySelector('.ik-view-milestone-log-ranking__num');
    const log = root.querySelector('.ik-view-milestone-log-ranking__log');
    const body = root.querySelector('tbody');
    const baseLog = log.innerHTML;
    const pages = [['Home', 0.34], ['Shrine of the Toaster', 0.22], ['Guestbook', 0.17], ['Recipes', 0.14], ['Links', 0.13]];
    let views = start;
    try { const v = parseInt(localStorage.getItem(KEY), 10); if (v >= start) views = v; } catch (e) { /* ignore */ }
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const addMilestone = (m) => {
      const li = document.createElement('li');
      li.dataset.new = '1';
      const d = new Date();
      li.innerHTML = '<b></b> <span></span>';
      li.querySelector('b').textContent = fmt(m);
      li.querySelector('span').textContent = 'reached ' + d.getDate() + ' ' + d.toLocaleString('en-US', { month: 'short' }) + ' ' + d.getFullYear() + ', a ' + days[(d.getDay() + 6) % 7];
      log.prepend(li);
    };
    const render = () => {
      num.textContent = fmt(views);
      body.textContent = '';
      pages.forEach((p, i) => {
        const tr = document.createElement('tr');
        [String(i + 1), p[0], fmt(Math.round(views * p[1]))].forEach((t) => { const td = document.createElement('td'); td.textContent = t; tr.appendChild(td); });
        body.appendChild(tr);
      });
    };
    const rebuildLog = () => {
      log.innerHTML = baseLog;
      for (let m = Math.floor(start / step) * step + step; m <= views; m += step) addMilestone(m);
    };
    root.querySelector('.ik-view-milestone-log-ranking__visit').addEventListener('click', () => {
      const before = views;
      views += 5;
      for (let m = Math.floor(before / step) * step + step; m <= views; m += step) addMilestone(m);
      try { localStorage.setItem(KEY, String(views)); } catch (e) { /* ignore */ }
      render();
    });
    root.querySelector('.ik-view-milestone-log-ranking__reset').addEventListener('click', () => {
      views = start; log.innerHTML = baseLog;
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      render();
    });
    rebuildLog(); render();
  });
})();
