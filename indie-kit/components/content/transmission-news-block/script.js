(() => {
  'use strict';
  const GLYPHS = '#%&@$*+=<>/\\|01';

  document.querySelectorAll('.ik-transmission-news-block').forEach((root) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const entries = [...root.querySelectorAll('[data-ik-entry]')];
    const timers = new WeakMap();

    const decode = (entry) => {
      const text = entry.querySelector('[data-ik-text]');
      const ghost = entry.querySelector('[data-ik-ghost]');
      const copy = text.parentElement;
      const real = text.textContent;
      clearInterval(timers.get(entry));
      if (reduce.matches) { copy.dataset.ikBusy = '0'; return; }
      let step = 0;
      const total = 18;
      copy.dataset.ikBusy = '1';
      const frame = () => {
        const keep = Math.floor((step / total) * real.length);
        let out = real.slice(0, keep);
        for (let i = keep; i < real.length; i += 1) out += real[i] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        ghost.textContent = out;
        step += 1;
        if (step > total) { clearInterval(timers.get(entry)); copy.dataset.ikBusy = '0'; }
      };
      frame();
      timers.set(entry, setInterval(frame, 70));
    };

    entries.forEach((entry) => {
      entry.querySelector('[data-ik-decode]').addEventListener('click', () => decode(entry));
    });
    root.querySelectorAll('[data-ik-filter]').forEach((b) => b.addEventListener('click', () => {
      const f = b.dataset.ikFilter;
      root.querySelectorAll('[data-ik-filter]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      entries.forEach((e) => { e.hidden = f !== 'all' && e.dataset.ikPrio !== f; });
    }));
    if (entries[0]) decode(entries[0]);
  });
})();
