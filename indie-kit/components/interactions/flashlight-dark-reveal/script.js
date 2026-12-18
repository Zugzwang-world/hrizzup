(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  document.querySelectorAll('.ik-flashlight-dark-reveal').forEach((root) => {
    const items = [...root.querySelectorAll('[data-ik-find]')];
    const count = root.querySelector('.ik-flashlight-dark-reveal__count');
    const lightsBtn = root.querySelector('[data-ik-act="lights"]');
    let radius = clamp(Number(root.dataset.ikRadius) || 140, 70, 260);
    let x = 0;
    let y = 0;
    let attract = !reduced.matches;
    let t = 0;
    const found = new Set();

    const size = () => ({ w: root.clientWidth, h: root.clientHeight });

    const paint = () => {
      root.style.setProperty('--ik-x', `${x.toFixed(1)}px`);
      root.style.setProperty('--ik-y', `${y.toFixed(1)}px`);
      root.style.setProperty('--ik-beam', `${radius}px`);
    };

    const scan = () => {
      const r = root.getBoundingClientRect();
      items.forEach((it) => {
        if (found.has(it)) return;
        const b = it.getBoundingClientRect();
        const cx = b.left + b.width / 2 - r.left;
        const cy = b.top + b.height / 2 - r.top;
        if (Math.hypot(cx - x, cy - y) < radius * 0.62) {
          found.add(it);
          it.classList.add('ik-flashlight-dark-reveal__item--found');
        }
      });
      if (count) count.textContent = `found ${found.size} / ${items.length}`;
    };

    const moveTo = (nx, ny) => {
      const { w, h } = size();
      x = clamp(nx, 0, w);
      y = clamp(ny, 0, h);
      paint();
      scan();
    };

    const home = () => {
      const { w, h } = size();
      x = w * 0.5;
      y = h * 0.55;
      paint();
    };

    // Until the visitor takes over, the torch wanders slowly so the demo is never just black.
    const wander = () => {
      if (!attract) return;
      if (!document.hidden) {
        const { w, h } = size();
        t += 0.011;
        x = w * (0.5 + 0.3 * Math.sin(t));
        y = h * (0.55 + 0.2 * Math.sin(t * 1.7 + 1));
        paint();
        scan();
      }
      requestAnimationFrame(wander);
    };

    const takeOver = () => { attract = false; };

    root.addEventListener('pointermove', (e) => {
      takeOver();
      const r = root.getBoundingClientRect();
      moveTo(e.clientX - r.left - root.clientLeft, e.clientY - r.top - root.clientTop);
    });
    root.addEventListener('pointerdown', (e) => {
      takeOver();
      const r = root.getBoundingClientRect();
      moveTo(e.clientX - r.left - root.clientLeft, e.clientY - r.top - root.clientTop);
    });

    root.addEventListener('keydown', (e) => {
      if (e.target !== root) return;
      const step = e.shiftKey ? 110 : 36;
      const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      const m = moves[e.key];
      if (!m) return;
      e.preventDefault();
      takeOver();
      moveTo(x + m[0], y + m[1]);
    });

    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ik-act]');
      if (!btn) return;
      const act = btn.dataset.ikAct;
      if (act === 'bigger' || act === 'smaller') {
        radius = clamp(radius + (act === 'bigger' ? 30 : -30), 70, 260);
        paint();
        scan();
      } else if (act === 'lights') {
        const on = !root.classList.contains('ik-flashlight-dark-reveal--lit');
        root.classList.toggle('ik-flashlight-dark-reveal--lit', on);
        if (lightsBtn) {
          lightsBtn.setAttribute('aria-pressed', String(on));
          lightsBtn.textContent = on ? 'lights off' : 'lights on';
        }
      } else if (act === 'reset') {
        found.clear();
        items.forEach((it) => it.classList.remove('ik-flashlight-dark-reveal__item--found'));
        radius = clamp(Number(root.dataset.ikRadius) || 140, 70, 260);
        home();
        scan();
      }
    });

    home();
    scan();
    if (attract) requestAnimationFrame(wander);
  });
})();
