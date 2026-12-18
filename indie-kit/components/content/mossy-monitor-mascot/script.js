(() => {
  'use strict';

  const NOTES = [
    'Welcome in! Wipe your feet on the mat, the moss grows fast around here.',
    'New this week: the pond-life gallery. Pip insists the frogs are not "just reference".',
    'Reminder: best viewed at any size, in any browser, with a cup of something warm.',
    'The guestbook is open again. Please be kind, the snails read every entry.'
  ];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-mossy-monitor-mascot').forEach((root) => {
    const text = root.querySelector('.ik-mossy-monitor-mascot__text');
    const count = root.querySelector('.ik-mossy-monitor-mascot__count');
    const pupils = [...root.querySelectorAll('.ik-mossy-monitor-mascot__pupil')];
    let index = 0;
    let timer = 0;

    const show = (i) => {
      index = (i + NOTES.length) % NOTES.length;
      count.textContent = `${index + 1} / ${NOTES.length}`;
      clearInterval(timer);
      const line = NOTES[index];
      if (reduce.matches) { text.textContent = line; return; }
      let n = 0;
      text.textContent = '';
      timer = setInterval(() => {
        n += 1;
        text.textContent = line.slice(0, n);
        if (n >= line.length) clearInterval(timer);
      }, 28);
    };

    root.querySelectorAll('[data-ik-dir]').forEach((btn) => {
      btn.addEventListener('click', () => show(index + Number(btn.dataset.ikDir)));
    });

    // Pip's eyes follow the pointer.
    document.addEventListener('pointermove', (ev) => {
      if (reduce.matches) return;
      const box = root.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (ev.clientX - (box.left + box.width / 4)) / 300));
      const dy = Math.max(-1, Math.min(1, (ev.clientY - (box.top + box.height / 2)) / 300));
      pupils.forEach((p, k) => {
        const base = k === 0 ? 46 : 94;
        p.setAttribute('cx', String(base - 2 + dx * 4));
        p.setAttribute('cy', String(73 + dy * 4));
      });
    });

    show(0);
  });
})();
