(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.ik-plain-art-portfolio-updates-table').forEach((root) => {
    const box = root.querySelector('.ik-plain-art-portfolio-updates-table__weather');
    if (!box) return;
    const l1 = box.querySelector('.ik-plain-art-portfolio-updates-table__line');
    const l2 = box.querySelector('.ik-plain-art-portfolio-updates-table__line2');
    const out = (k) => box.querySelector('[data-ik-out="' + k + '"]');
    const every = parseInt(box.getAttribute('data-ik-refresh'), 10) || 6000;
    let t = 0;
    const draw = () => {
      t += 1;
      const a = [], b = [];
      for (let i = 0; i <= 20; i++) {
        const x = i * 10;
        a.push(x + ',' + (62 - 22 * Math.sin((i + t * 3) / 3.1) - 6 * Math.sin((i * 1.7 + t) / 1.3)).toFixed(1));
        b.push(x + ',' + (40 - 14 * Math.cos((i + t * 2) / 2.4)).toFixed(1));
      }
      l1.setAttribute('points', a.join(' '));
      l2.setAttribute('points', b.join(' '));
      const kp = Math.round(1 + 3 * Math.abs(Math.sin(t * 0.9)));
      out('flux').textContent = String(100 + Math.round(30 * Math.abs(Math.cos(t * 1.3))));
      out('kp').textContent = String(kp);
      out('mood').textContent = kp > 3 ? 'aurora weather' : kp > 2 ? 'a bit fizzy' : 'calm';
    };
    draw();
    box.querySelector('.ik-plain-art-portfolio-updates-table__refresh').addEventListener('click', draw);
    if (!reduce.matches) {
      let timer = setInterval(draw, every);
      document.addEventListener('visibilitychange', () => {
        clearInterval(timer);
        if (!document.hidden) timer = setInterval(draw, every);
      });
    }
  });
})();
