(() => {
  'use strict';
  const KEY = 'ik:status-systems-ok-table';
  const ORDER = ['ok', 'warn', 'down'];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-status-systems-ok-table').forEach((root) => {
    const rows = [...root.querySelectorAll('tbody tr')];
    const verdict = root.querySelector('.ik-status-systems-ok-table__verdict-text');
    const time = root.querySelector('.ik-status-systems-ok-table__time');
    const scanBtn = root.querySelector('.ik-status-systems-ok-table__scan');
    const resetBtn = root.querySelector('.ik-status-systems-ok-table__reset');
    const names = rows.map((r) => r.querySelector('th').textContent.trim());
    const initial = rows.map((r) => r.dataset.ikState);
    let scanning = false;

    const label = { ok: 'OK', warn: 'slow', down: 'down' };

    function paint() {
      let warn = 0;
      let down = 0;
      rows.forEach((row, i) => {
        const s = row.dataset.ikState;
        if (s === 'warn') warn += 1;
        if (s === 'down') down += 1;
        const btn = row.querySelector('button');
        btn.setAttribute('aria-label', `${names[i]}: ${s === 'scan' ? 'checking' : label[s]}. Press to change.`);
      });
      let v = 'ok';
      let text = 'ALL SYSTEMS OK';
      if (down) { v = 'down'; text = `${down} SYSTEM${down > 1 ? 'S' : ''} DOWN`; }
      else if (warn) { v = 'warn'; text = `${warn} SYSTEM${warn > 1 ? 'S' : ''} SLOW`; }
      root.dataset.ikVerdict = v;
      verdict.textContent = text;
    }

    function stamp() {
      const d = new Date();
      time.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }

    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(rows.map((r) => r.dataset.ikState))); } catch (err) { /* private mode */ }
    }

    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved) && saved.length === rows.length) {
        saved.forEach((s, i) => { if (ORDER.includes(s)) rows[i].dataset.ikState = s; });
      }
    } catch (err) { /* ignore */ }

    rows.forEach((row) => {
      row.querySelector('button').addEventListener('click', () => {
        if (scanning) return;
        const next = ORDER[(ORDER.indexOf(row.dataset.ikState) + 1) % ORDER.length];
        row.dataset.ikState = next;
        paint(); stamp(); save();
      });
    });

    scanBtn.addEventListener('click', () => {
      if (scanning) return;
      scanning = true;
      scanBtn.disabled = true;
      const before = rows.map((r) => r.dataset.ikState);
      rows.forEach((r) => { r.dataset.ikState = 'scan'; });
      paint();
      let i = 0;
      const step = () => {
        if (i < rows.length) {
          rows[i].dataset.ikState = before[i];
          i += 1;
          paint();
          setTimeout(step, reduce ? 0 : 260);
        } else {
          scanning = false;
          scanBtn.disabled = false;
          stamp(); save();
        }
      };
      setTimeout(step, reduce ? 0 : 260);
    });

    resetBtn.addEventListener('click', () => {
      if (scanning) return;
      rows.forEach((r, i) => { r.dataset.ikState = initial[i]; });
      paint(); stamp(); save();
    });

    paint();
  });
})();
