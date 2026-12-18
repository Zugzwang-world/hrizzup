(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const P = 'ik-boot-code-loading-text';

  document.querySelectorAll('.' + P).forEach((root) => {
    const log = root.querySelector('.' + P + '__log');
    const fill = root.querySelector('.' + P + '__fill');
    const meter = root.querySelector('.' + P + '__meter');
    const status = root.querySelector('.' + P + '__status');
    const skip = root.querySelector('.' + P + '__skip');
    const enter = root.querySelector('.' + P + '__enter');
    const again = root.querySelector('.' + P + '__again');
    if (!log) return;

    const lines = (log.dataset.ikLines || '').split('\n').filter(Boolean);
    const speed = Math.max(4, parseInt(root.dataset.ikSpeed, 10) || 28);
    let timer = 0;
    let li = 0;
    let ci = 0;
    let done = false;

    const progress = () => {
      const total = lines.length;
      const pct = done ? 100 : Math.min(99, Math.round(((li + ci / Math.max(1, (lines[li] || '').length)) / total) * 100));
      if (fill) fill.style.width = pct + '%';
      if (meter) meter.setAttribute('aria-valuenow', String(pct));
    };

    const paintLine = (text) => {
      const row = document.createElement('span');
      const m = text.match(/^(.*?)(\.{3,}\s*)?(\S+)?$/);
      if (text.includes('.....')) {
        const parts = text.split(/(\.{3,})/);
        row.append(parts[0]);
        const dots = document.createElement('span');
        dots.className = P + '__tag';
        dots.textContent = parts[1];
        const val = document.createElement('span');
        val.className = P + '__ok';
        val.textContent = parts.slice(2).join('');
        row.append(dots, val);
      } else {
        row.textContent = m ? text : text;
      }
      row.append('\n');
      return row;
    };

    const finish = () => {
      done = true;
      clearTimeout(timer);
      log.textContent = '';
      lines.forEach((l) => log.appendChild(paintLine(l)));
      progress();
      if (status) status.textContent = 'ready. welcome in.';
      if (skip) skip.hidden = true;
      if (enter) { enter.hidden = false; }
      if (again) { again.hidden = false; }
    };

    const step = () => {
      if (done) return;
      if (li >= lines.length) { finish(); return; }
      const line = lines[li];
      ci += 1;
      log.textContent = '';
      for (let i = 0; i < li; i += 1) log.appendChild(paintLine(lines[i]));
      log.append(line.slice(0, ci) + (ci < line.length ? '_' : ''));
      progress();
      if (ci >= line.length) { li += 1; ci = 0; timer = setTimeout(step, speed * 6); }
      else timer = setTimeout(step, speed);
    };

    const start = () => {
      clearTimeout(timer);
      done = false; li = 0; ci = 0;
      log.textContent = '';
      if (skip) skip.hidden = false;
      if (enter) enter.hidden = true;
      if (again) again.hidden = true;
      if (status) status.textContent = 'booting...';
      if (reduce.matches) { finish(); return; }
      timer = setTimeout(step, 350);
    };

    if (skip) skip.addEventListener('click', finish);
    if (again) again.addEventListener('click', () => { start(); if (skip) skip.focus(); });
    root.ownerDocument.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !done) finish(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else if (!done) step(); });
    start();
  });
})();
