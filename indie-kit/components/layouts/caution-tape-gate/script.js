(() => {
  'use strict';
  const KEY = 'ik:caution-tape-gate';

  document.querySelectorAll('.ik-caution-tape-gate').forEach((root) => {
    const out = root.querySelector('.ik-caution-tape-gate__n');
    const enter = root.querySelector('.ik-caution-tape-gate__enter');

    // Make each tape word strip two equal halves, each wider than the screen,
    // so sliding it by half its width loops without a gap.
    const strips = [...root.querySelectorAll('.ik-caution-tape-gate__tape span')];
    const units = strips.map((s) => s.textContent.trim() + ' ');
    const fill = () => {
      strips.forEach((s, i) => {
        s.textContent = units[i];
        const one = s.scrollWidth || 1;
        const k = Math.max(1, Math.ceil(root.clientWidth / one));
        const half = units[i].repeat(k);
        s.textContent = half + half;
      });
    };
    if (strips.length) {
      fill();
      let t = 0;
      window.addEventListener('resize', () => {
        window.clearTimeout(t);
        t = window.setTimeout(fill, 150);
      });
    }

    if (!out || !enter) return;
    // A tiny, local "how many people clicked through" tally for the demo.
    let n = 211;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) n = saved;
    } catch (err) { /* storage blocked */ }
    out.textContent = String(n);

    enter.addEventListener('click', (e) => {
      e.preventDefault();
      n += 1;
      out.textContent = String(n);
      try { localStorage.setItem(KEY, String(n)); } catch (err) { /* storage blocked */ }
    });
  });
})();
