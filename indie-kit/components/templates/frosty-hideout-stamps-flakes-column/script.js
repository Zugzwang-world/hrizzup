(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-frosty-hideout-stamps-flakes-column').forEach((root) => {
    const canvas = root.querySelector('.ik-frosty-hideout-stamps-flakes-column__flakes');
    const ctx = canvas.getContext('2d');
    const pet = root.querySelector('.ik-frosty-hideout-stamps-flakes-column__pet');
    const on = { snow: true, cursor: true, pet: true };
    const n = parseInt(root.dataset.ikFlakes, 10) || 40;
    let w = 0, h = 0, raf = 0, flakes = [];

    const size = () => {
      const r = root.getBoundingClientRect();
      w = canvas.width = Math.max(1, Math.round(r.width));
      h = canvas.height = Math.max(1, Math.round(r.height));
    };
    const make = () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.4, v: 0.3 + Math.random() * 0.8, p: Math.random() * 6.28 });
    const step = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      flakes.forEach((f) => {
        f.y += f.v; f.p += 0.02; f.x += Math.sin(f.p) * 0.4;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        ctx.globalAlpha = 0.5 + f.r / 6;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      });
      raf = requestAnimationFrame(step);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (!on.snow || document.hidden) { ctx.clearRect(0, 0, w, h); return; }
      if (reduce.matches) {
        ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.7;
        flakes.forEach((f) => { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); });
        return;
      }
      raf = requestAnimationFrame(step);
    };
    size();
    flakes = Array.from({ length: n }, make);
    run();
    window.addEventListener('resize', () => { size(); run(); });
    document.addEventListener('visibilitychange', run);

    let last = 0;
    root.addEventListener('pointermove', (e) => {
      if (!on.cursor || reduce.matches || e.pointerType === 'touch') return;
      const now = performance.now();
      if (now - last < 60) return;
      last = now;
      const r = root.getBoundingClientRect();
      const s = document.createElement('span');
      s.className = 'ik-frosty-hideout-stamps-flakes-column__trail';
      s.textContent = Math.random() < 0.5 ? '✧' : '❄';
      s.style.left = (e.clientX - r.left) + 'px';
      s.style.top = (e.clientY - r.top) + 'px';
      root.appendChild(s);
      setTimeout(() => s.remove(), 850);
    });

    root.querySelectorAll('[data-ik-fx]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.dataset.ikFx;
        on[k] = !on[k];
        b.setAttribute('aria-pressed', String(on[k]));
        b.textContent = b.textContent.replace(/: (on|off)/, ': ' + (on[k] ? 'on' : 'off'));
        if (k === 'pet') pet.hidden = !on.pet;
        if (k === 'snow') run();
      });
    });
  });
})();
