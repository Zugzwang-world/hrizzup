(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-solar-conditions-gauge-panel').forEach((root) => {
    const gauges = Array.from(root.querySelectorAll('.ik-solar-conditions-gauge-panel__gauge'));
    const status = root.querySelector('.ik-solar-conditions-gauge-panel__status');
    const lines = [
      'Aurora chance: low. Kettle chance: high.',
      'Quiet sun. Good day to fix the antenna.',
      'Storm watch: keep the cat off the roof.',
      'Bands wide open. Say hello to someone far away.'
    ];

    const draw = (g) => {
      const min = parseFloat(g.dataset.min);
      const max = parseFloat(g.dataset.max);
      const v = Math.min(max, Math.max(min, parseFloat(g.dataset.val)));
      const turn = ((v - min) / (max - min)) * 180;
      g.querySelector('.ik-solar-conditions-gauge-panel__needle').style.setProperty('--ik-turn', turn + 'deg');
      g.querySelector('.ik-solar-conditions-gauge-panel__num').textContent = Math.round(v);
    };

    const refresh = () => {
      gauges.forEach((g) => {
        const min = parseFloat(g.dataset.min);
        const max = parseFloat(g.dataset.max);
        g.dataset.val = String(min + (max - min) * (0.1 + Math.random() * 0.6));
        draw(g);
      });
      status.textContent = lines[Math.floor(Math.random() * lines.length)];
    };

    gauges.forEach(draw);
    root.querySelector('.ik-solar-conditions-gauge-panel__refresh').addEventListener('click', refresh);

    const secs = parseInt(root.dataset.ikInterval, 10) || 0;
    if (secs > 0 && !reduce.matches) {
      setInterval(() => { if (!document.hidden) refresh(); }, secs * 1000);
    }
  });
})();
