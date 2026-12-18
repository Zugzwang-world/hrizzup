(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-mossy-monitor-mascot').forEach((root) => {
    const text = root.querySelector('.ik-mossy-monitor-mascot__text');
    const count = root.querySelector('.ik-mossy-monitor-mascot__count');
    const dots = root.querySelector('.ik-mossy-monitor-mascot__dots');
    const pupils = [...root.querySelectorAll('.ik-mossy-monitor-mascot__pupil')];
    const svg = root.querySelector('.ik-mossy-monitor-mascot__mascot svg');
    // Notes live in the markup (a hidden list), so editing them needs no script change.
    const notes = [...root.querySelectorAll('.ik-mossy-monitor-mascot__notes li')]
      .map((li) => li.textContent.trim())
      .filter(Boolean);
    if (!text || !notes.length) return;

    const pace = () => {
      const raw = getComputedStyle(root).getPropertyValue('--ik-type-time').trim();
      const ms = raw.endsWith('ms') ? parseFloat(raw) : parseFloat(raw) * 1000;
      return Number.isFinite(ms) && ms > 0 ? ms : 28;
    };

    let index = 0;
    let timer = 0;

    const show = (i, instant) => {
      index = (i + notes.length) % notes.length;
      if (count) count.textContent = `note ${index + 1} of ${notes.length}`;
      if (dots) dots.textContent = notes.map((_, k) => (k === index ? '\u25A0' : '\u25A1')).join('');
      clearInterval(timer);
      const line = notes[index];
      if (instant || reduce.matches) { text.textContent = line; return; }
      let n = 0;
      text.textContent = '';
      timer = setInterval(() => {
        n += 1;
        text.textContent = line.slice(0, n);
        if (n >= line.length) clearInterval(timer);
      }, pace());
    };

    root.querySelectorAll('[data-ik-dir]').forEach((btn) => {
      btn.addEventListener('click', () => show(index + Number(btn.dataset.ikDir)));
    });

    // Pip's eyes follow the pointer (one update per frame at most).
    let queued = false;
    let px = 0;
    let py = 0;
    const look = () => {
      queued = false;
      const box = (svg || root).getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (px - (box.left + box.width / 2)) / 300));
      const dy = Math.max(-1, Math.min(1, (py - (box.top + box.height / 2.5)) / 300));
      pupils.forEach((p, k) => {
        const base = k === 0 ? 46 : 94;
        p.setAttribute('cx', String(base - 2 + dx * 4));
        p.setAttribute('cy', String(73 + dy * 4));
      });
    };
    document.addEventListener('pointermove', (ev) => {
      if (reduce.matches) return;
      px = ev.clientX;
      py = ev.clientY;
      if (!queued) { queued = true; requestAnimationFrame(look); }
    });

    // The first note is already in the markup, so show it whole on load.
    show(0, true);
  });
})();
