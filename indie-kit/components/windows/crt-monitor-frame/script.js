(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'ik:crt-monitor-frame';

  document.querySelectorAll('.ik-crt-monitor-frame').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const screen = q('[data-ik-screen]');
    const toggle = q('[data-ik-toggle]');
    const bright = q('[data-ik-bright]');
    const glow = q('[data-ik-glow]');
    const boot = q('[data-ik-boot]');
    if (!screen || !toggle) return;
    const bootText = boot ? boot.textContent : '';
    let bootTimer = 0;

    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (bright && s.bright) bright.value = s.bright;
      if (glow && s.glow !== undefined) glow.value = s.glow;
    } catch (err) { /* defaults are fine */ }

    const apply = () => {
      root.style.setProperty('--ik-bright', String(bright.value / 100));
      root.style.setProperty('--ik-glow', `${glow.value}px`);
      try { localStorage.setItem(KEY, JSON.stringify({ bright: bright.value, glow: glow.value })); } catch (err) { /* ignore */ }
    };
    [bright, glow].forEach((el) => el && el.addEventListener('input', apply));
    apply();

    const typeBoot = () => {
      clearInterval(bootTimer);
      if (!boot || reduce) { if (boot) boot.textContent = bootText; return; }
      let n = 0;
      boot.textContent = '';
      bootTimer = setInterval(() => {
        n += 1;
        boot.textContent = bootText.slice(0, n);
        if (n >= bootText.length) clearInterval(bootTimer);
      }, 35);
    };

    toggle.addEventListener('click', () => {
      const on = root.dataset.ikPower !== 'on';
      root.dataset.ikPower = on ? 'on' : 'off';
      toggle.setAttribute('aria-pressed', String(on));
      screen.inert = !on;
      if (on) typeBoot(); else clearInterval(bootTimer);
    });

    // The menu is a tiny tab set: one pane visible at a time. Keys 1-3 work too.
    const items = [...root.querySelectorAll('[data-ik-pane]')];
    const panes = [...root.querySelectorAll('[data-ik-panebody]')];
    const pick = (name) => {
      items.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPane === name)));
      panes.forEach((p) => { p.hidden = p.dataset.ikPanebody !== name; });
    };
    items.forEach((b) => b.addEventListener('click', () => pick(b.dataset.ikPane)));
    root.addEventListener('keydown', (e) => {
      if (e.target.closest('input')) return;
      const i = parseInt(e.key, 10);
      if (i >= 1 && i <= items.length) pick(items[i - 1].dataset.ikPane);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearInterval(bootTimer); });
    typeBoot();
  });
})();
