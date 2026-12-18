(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'ik:pixel-zoom-notice:vote';

  document.querySelectorAll('.ik-pixel-zoom-notice').forEach((root) => {
    const chip = root.querySelector('.ik-pixel-zoom-notice__zoom');
    const thanks = root.querySelector('.ik-pixel-zoom-notice__thanks');
    const buttons = root.querySelectorAll('[data-ik-vote]');
    const base = parseFloat(root.getAttribute('data-ik-base-ratio') || '1') || 1;
    let last = '';

    const check = () => {
      if (!chip) return;
      const ratio = window.devicePixelRatio || 1;
      const pct = Math.round((ratio / base) * 100);
      const crisp = Math.abs(ratio - Math.round(ratio)) < 0.02;
      const text = crisp
        ? 'your zoom: ' + pct + '% - pixels look crisp!'
        : 'your zoom: ' + pct + '% - pixels may blur, try Ctrl+0';
      if (text === last) return;
      last = text;
      chip.textContent = text;
      root.classList.toggle('ik-pixel-zoom-notice--blurry', !crisp);
      if (!reduce.matches) {
        chip.classList.remove('ik-pixel-zoom-notice__zoom--bump');
        void chip.offsetWidth;
        chip.classList.add('ik-pixel-zoom-notice__zoom--bump');
      }
    };

    const show = (vote) => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-ik-vote') === vote)));
      if (thanks) {
        thanks.textContent = vote === 'broken'
          ? 'oh no! noted - i will poke at it this weekend.'
          : 'yay, thank you! the puppets are relieved.';
      }
    };

    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => {
        const vote = btn.getAttribute('data-ik-vote');
        try { localStorage.setItem(KEY, vote); } catch (e) { /* storage off */ }
        show(vote);
      });
    });

    try {
      const saved = localStorage.getItem(KEY);
      if (saved) show(saved);
    } catch (e) { /* storage off */ }

    check();
    window.addEventListener('resize', check);
  });
})();
