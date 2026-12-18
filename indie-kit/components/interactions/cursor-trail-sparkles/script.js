(() => {
  'use strict';
  const KEY = 'ik:cursor-trail-sparkles';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MAX_SPARKS = 70;

  document.querySelectorAll('.ik-cursor-trail-sparkles').forEach((root) => {
    const layer = root.querySelector('.ik-cursor-trail-sparkles__layer');
    const toggle = root.querySelector('.ik-cursor-trail-sparkles__toggle');
    if (!layer) return;

    const colors = (root.dataset.ikColors || '#ffd76a,#ff9ed2,#9fe8ff').split(',').map((c) => c.trim()).filter(Boolean);
    const baseGap = Math.max(6, Number(root.dataset.ikGap) || 16);
    let on = true;
    let lastX = -9999;
    let lastY = -9999;

    try {
      if (localStorage.getItem(KEY) === 'off') on = false;
    } catch (err) { /* private mode: stay on */ }

    const syncToggle = () => {
      if (!toggle) return;
      toggle.setAttribute('aria-pressed', String(on));
      toggle.textContent = on ? '\u2726 glitter: on' : '\u2726 glitter: off';
    };

    const spark = (x, y, big) => {
      while (layer.childElementCount >= MAX_SPARKS) layer.firstElementChild.remove();
      const el = document.createElement('span');
      el.className = 'ik-cursor-trail-sparkles__spark';
      const size = (big ? 14 : 7) + Math.random() * (big ? 14 : 9);
      el.style.setProperty('--x', `${x.toFixed(1)}px`);
      el.style.setProperty('--y', `${y.toFixed(1)}px`);
      el.style.setProperty('--s', `${size.toFixed(1)}px`);
      el.style.setProperty('--c', colors[Math.floor(Math.random() * colors.length)]);
      el.style.setProperty('--dx', `${((Math.random() - 0.5) * 50).toFixed(1)}px`);
      el.style.setProperty('--dy', `${(14 + Math.random() * 34).toFixed(1)}px`);
      const remove = () => el.remove();
      el.addEventListener('animationend', remove);
      setTimeout(remove, 1800);
      layer.appendChild(el);
    };

    const local = (e) => {
      const r = root.getBoundingClientRect();
      return [e.clientX - r.left - root.clientLeft, e.clientY - r.top - root.clientTop];
    };

    root.addEventListener('pointermove', (e) => {
      if (!on) return;
      const [x, y] = local(e);
      const gap = reduced.matches ? baseGap * 2.5 : baseGap;
      if (Math.hypot(x - lastX, y - lastY) < gap) return;
      lastX = x;
      lastY = y;
      spark(x, y, false);
    });

    root.addEventListener('pointerdown', (e) => {
      if (!on) return;
      const [x, y] = local(e);
      const n = reduced.matches ? 2 : 6;
      for (let i = 0; i < n; i += 1) spark(x + (Math.random() - 0.5) * 24, y + (Math.random() - 0.5) * 24, true);
    });

    // Keyboard users get a little glitter burst around whatever they focus.
    root.addEventListener('focusin', (e) => {
      if (!on || !e.target.matches('a, button')) return;
      const r = root.getBoundingClientRect();
      const t = e.target.getBoundingClientRect();
      const n = reduced.matches ? 2 : 5;
      for (let i = 0; i < n; i += 1) {
        spark(t.left - r.left + Math.random() * t.width, t.top - r.top + Math.random() * t.height, true);
      }
    });

    if (toggle) {
      toggle.addEventListener('click', () => {
        on = !on;
        if (!on) layer.textContent = '';
        try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (err) { /* ignore */ }
        syncToggle();
      });
    }
    syncToggle();
  });
})();
