(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-terminal-output-block').forEach((root) => {
    const lines = [...root.querySelectorAll('.ik-terminal-output-block__line')];
    const typed = [...root.querySelectorAll('.ik-terminal-output-block__typed')];
    const full = typed.map((el) => el.textContent);
    const speed = Math.max(8, parseInt(root.dataset.ikSpeed, 10) || 28);
    let timer = 0;

    const showAll = () => {
      window.clearTimeout(timer);
      lines.forEach((l) => { l.hidden = false; });
      typed.forEach((el, i) => { el.textContent = full[i]; });
    };

    const play = () => {
      window.clearTimeout(timer);
      if (reduce.matches) { showAll(); return; }
      lines.forEach((l) => { l.hidden = true; });
      typed.forEach((el) => { el.textContent = ''; });
      let i = 0;
      const next = () => {
        if (i >= lines.length) return;
        const line = lines[i];
        line.hidden = false;
        const t = line.querySelector('.ik-terminal-output-block__typed');
        i += 1;
        if (!t) { timer = window.setTimeout(next, i === lines.length ? 0 : 40); return; }
        const text = full[typed.indexOf(t)];
        let n = 0;
        const type = () => {
          n += 1;
          t.textContent = text.slice(0, n);
          if (n < text.length) timer = window.setTimeout(type, speed);
          else timer = window.setTimeout(next, 160);
        };
        timer = window.setTimeout(type, 100);
      };
      next();
    };

    root.querySelector('[data-action="replay"]').addEventListener('click', play);
    root.querySelector('[data-action="skip"]').addEventListener('click', showAll);
    document.addEventListener('visibilitychange', () => { if (document.hidden) showAll(); });
    play();
  });
})();
