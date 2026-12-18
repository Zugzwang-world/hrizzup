(() => {
  'use strict';

  const P = 'ik-pastel-splash-enter-gate';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.' + P).forEach((root) => {
    const floater = root.querySelector('.' + P + '__floater');
    const bubble = root.querySelector('.' + P + '__bubble');
    const enterBtn = root.querySelector('.' + P + '__enter-btn');
    const inside = root.querySelector('.' + P + '__inside');
    const lines = (root.getAttribute('data-ik-boops') || 'mrrp?')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
    let boops = 0;

    if (floater && bubble && lines.length) {
      floater.addEventListener('click', () => {
        bubble.textContent = lines[boops % lines.length];
        boops += 1;
        if (motion.matches) return;
        floater.classList.remove(P + '__floater--squish');
        void floater.offsetWidth;
        floater.classList.add(P + '__floater--squish');
      });
      floater.addEventListener('animationend', (e) => {
        if (e.animationName === P + '-squish') {
          floater.classList.remove(P + '__floater--squish');
        }
      });
    }

    if (enterBtn && inside) {
      const openText = enterBtn.textContent;
      enterBtn.addEventListener('click', () => {
        const opening = inside.hidden;
        inside.hidden = !opening;
        enterBtn.setAttribute('aria-expanded', String(opening));
        enterBtn.textContent = opening ? 'CLOSE' : openText;
        if (opening) {
          const title = inside.querySelector('[tabindex="-1"]');
          if (title) title.focus();
        }
      });
    }
  });
})();
