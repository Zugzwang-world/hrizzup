(() => {
  'use strict';
  const KEY = 'ik:scrolling-tab-title';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const originalTitle = document.title;

  document.querySelectorAll('.ik-scrolling-tab-title').forEach((root) => {
    const toggle = root.querySelector('.ik-scrolling-tab-title__toggle');
    const label = root.querySelector('.ik-scrolling-tab-title__togglelabel');
    const mirror = root.querySelector('[data-ik-mirror]');
    const base = root.dataset.ikText || originalTitle;
    const speed = Math.max(120, parseInt(root.dataset.ikSpeed, 10) || 260);
    const plain = root.dataset.ikPlain || originalTitle;
    const gap = '   ';
    const loop = base + gap;
    let pos = 0;
    let timer = 0;

    const show = (text) => {
      document.title = text;
      if (mirror) mirror.textContent = text;
    };
    const step = () => {
      show(loop.slice(pos) + loop.slice(0, pos));
      pos = (pos + 1) % loop.length;
    };
    const start = () => {
      window.clearInterval(timer);
      timer = window.setInterval(step, speed);
      step();
    };
    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
      show(plain);
    };
    const set = (on) => {
      toggle.setAttribute('aria-pressed', String(on));
      label.textContent = on ? 'Scrolling title: on' : 'Scrolling title: off';
      if (on) start(); else stop();
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (err) { /* ignore */ }
    };

    // Start on unless the visitor switched it off before, or asked for less motion.
    let on = !reduce;
    try { if (localStorage.getItem(KEY) === 'off') on = false; } catch (err) { /* ignore */ }
    toggle.addEventListener('click', () => set(toggle.getAttribute('aria-pressed') !== 'true'));
    set(on);
  });
})();
