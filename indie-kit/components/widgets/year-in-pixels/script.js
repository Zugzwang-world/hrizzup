(() => {
  'use strict';
  const KEY = 'ik:year-in-pixels';
  const MOODS = ['great', 'good', 'meh', 'low', 'rough'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  document.querySelectorAll('.ik-year-in-pixels').forEach((root) => {
    const grid = root.querySelector('.ik-year-in-pixels__grid');
    const read = root.querySelector('.ik-year-in-pixels__read');
    const resetBtn = root.querySelector('.ik-year-in-pixels__reset');
    const radios = [...root.querySelectorAll('input[name]')];
    if (!grid) return;
    const year = parseInt(root.dataset.ikYear, 10) || new Date().getFullYear();
    const until = (root.dataset.ikSampleUntil || '').split('-').map(Number);

    const dim = (m) => new Date(year, m + 1, 0).getDate();
    // A tiny seeded generator so the sample year looks the same every time.
    const sample = () => {
      let seed = 7;
      const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
      const data = {};
      let mood = 1;
      for (let m = 0; m < 12; m += 1) {
        for (let d = 1; d <= dim(m); d += 1) {
          if (until.length === 2 && (m + 1 > until[0] || (m + 1 === until[0] && d > until[1]))) continue;
          if (rand() < 0.4) mood = Math.max(0, Math.min(4, mood + (rand() < 0.5 ? -1 : 1)));
          data[m + '-' + d] = MOODS[mood];
        }
      }
      return data;
    };

    let data = sample();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY + ':' + year) || 'null');
      if (saved && typeof saved === 'object') data = saved;
    } catch (err) { /* ignore */ }

    const cells = {};
    const corner = document.createElement('span');
    grid.appendChild(corner);
    MONTHS.forEach((name) => {
      const h = document.createElement('span');
      h.className = 'ik-year-in-pixels__hdr';
      h.textContent = name.charAt(0);
      h.setAttribute('aria-hidden', 'true');
      grid.appendChild(h);
    });
    for (let d = 1; d <= 31; d += 1) {
      const label = document.createElement('span');
      label.className = 'ik-year-in-pixels__day';
      label.textContent = String(d);
      label.setAttribute('aria-hidden', 'true');
      grid.appendChild(label);
      for (let m = 0; m < 12; m += 1) {
        if (d > dim(m)) {
          const gap = document.createElement('span');
          gap.className = 'ik-year-in-pixels__gap';
          grid.appendChild(gap);
          continue;
        }
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'ik-year-in-pixels__cell';
        cell.dataset.m = String(m);
        cell.dataset.d = String(d);
        cell.tabIndex = -1;
        grid.appendChild(cell);
        cells[m + '-' + d] = cell;
      }
    }

    const brush = () => (radios.find((r) => r.checked) || { value: 'good' }).value;
    const describe = (m, d) => MONTHS[m] + ' ' + d + ': ' + (data[m + '-' + d] || 'not logged');

    const paintCell = (key) => {
      const cell = cells[key];
      const mood = data[key];
      if (mood) cell.dataset.ikM = mood; else delete cell.dataset.ikM;
      cell.setAttribute('aria-label', describe(Number(cell.dataset.m), Number(cell.dataset.d)));
    };

    const tally = () => {
      const counts = {};
      Object.values(data).forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
      root.querySelectorAll('.ik-year-in-pixels__mood').forEach((label) => {
        const n = label.querySelector('.ik-year-in-pixels__n');
        const mood = label.dataset.ikMood;
        n.textContent = mood === 'none' ? '' : String(counts[mood] || 0);
      });
    };

    const save = () => { try { localStorage.setItem(KEY + ':' + year, JSON.stringify(data)); } catch (err) { /* ignore */ } };
    Object.keys(cells).forEach(paintCell);
    tally();

    let focused = cells['0-1'];
    focused.tabIndex = 0;
    const focusCell = (cell) => { focused.tabIndex = -1; focused = cell; cell.tabIndex = 0; cell.focus(); };

    const paint = (cell) => {
      const key = cell.dataset.m + '-' + cell.dataset.d;
      const b = brush();
      if (b === 'none') delete data[key]; else data[key] = b;
      paintCell(key);
      tally();
      save();
      read.textContent = describe(Number(cell.dataset.m), Number(cell.dataset.d));
    };

    let painting = false;
    grid.addEventListener('pointerdown', (event) => {
      const cell = event.target.closest('.ik-year-in-pixels__cell');
      if (!cell) return;
      painting = true;
      paint(cell);
    });
    grid.addEventListener('pointerover', (event) => {
      const cell = event.target.closest('.ik-year-in-pixels__cell');
      if (!cell) return;
      if (painting && event.buttons === 1) paint(cell);
      else read.textContent = describe(Number(cell.dataset.m), Number(cell.dataset.d));
    });
    window.addEventListener('pointerup', () => { painting = false; });
    grid.addEventListener('focusin', (event) => {
      const cell = event.target.closest('.ik-year-in-pixels__cell');
      if (!cell) return;
      if (cell !== focused) { focused.tabIndex = -1; focused = cell; cell.tabIndex = 0; }
      read.textContent = describe(Number(cell.dataset.m), Number(cell.dataset.d));
    });
    grid.addEventListener('keydown', (event) => {
      const cell = event.target.closest('.ik-year-in-pixels__cell');
      if (!cell) return;
      let m = Number(cell.dataset.m);
      let d = Number(cell.dataset.d);
      if (event.key === 'ArrowRight') m = Math.min(11, m + 1);
      else if (event.key === 'ArrowLeft') m = Math.max(0, m - 1);
      else if (event.key === 'ArrowDown') d += 1;
      else if (event.key === 'ArrowUp') d = Math.max(1, d - 1);
      else if (event.key === 'Home') d = 1;
      else if (event.key === 'End') d = 31;
      else return;
      event.preventDefault();
      while (!cells[m + '-' + d] && d > 1) d -= 1;
      if (cells[m + '-' + d]) focusCell(cells[m + '-' + d]);
    });

    if (resetBtn) resetBtn.addEventListener('click', () => {
      data = sample();
      Object.keys(cells).forEach(paintCell);
      tally();
      save();
      read.textContent = 'Back to the sample year.';
    });
  });
})();
