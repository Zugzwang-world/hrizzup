(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const WORDS = [
    'the small hours', 'very early, hush', 'breakfast-ish', 'mid-morning', 'nearly elevenses',
    'lunch o\u2019clock', 'afternoon slump', 'about tea time', 'cat dinner time', 'evening-ish',
    'pyjama hour', 'past bedtime'
  ];
  const SLOTS = [0, 2, 5, 8, 10, 12, 14, 16, 18, 20, 22, 23];

  document.querySelectorAll('.ik-clock-analog').forEach((root) => {
    const ticks = root.querySelector('.ik-clock-analog__ticks');
    const hour = root.querySelector('.ik-clock-analog__hand--hour');
    const minute = root.querySelector('.ik-clock-analog__hand--minute');
    const second = root.querySelector('.ik-clock-analog__hand--second');
    const words = root.querySelector('.ik-clock-analog__words');
    const svg = root.querySelector('svg');
    if (!ticks || !hour || !minute || !second) return;

    for (let i = 0; i < 60; i += 1) {
      const major = i % 5 === 0;
      const a = (i * 6 * Math.PI) / 180;
      const r1 = major ? 70 : 77;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', (100 + Math.sin(a) * r1).toFixed(2));
      line.setAttribute('y1', (100 - Math.cos(a) * r1).toFixed(2));
      line.setAttribute('x2', (100 + Math.sin(a) * 81).toFixed(2));
      line.setAttribute('y2', (100 - Math.cos(a) * 81).toFixed(2));
      line.setAttribute('stroke-width', major ? '2.6' : '1');
      ticks.appendChild(line);
    }
    [12, 3, 6, 9].forEach((n) => {
      const a = (n * 30 * Math.PI) / 180;
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', (100 + Math.sin(a) * 58).toFixed(2));
      t.setAttribute('y', (100 - Math.cos(a) * 58).toFixed(2));
      t.textContent = String(n);
      ticks.appendChild(t);
    });

    const tick = () => {
      const d = new Date();
      const s = d.getSeconds();
      const m = d.getMinutes() + s / 60;
      const h = (d.getHours() % 12) + m / 60;
      hour.setAttribute('transform', `rotate(${(h * 30).toFixed(2)} 100 100)`);
      minute.setAttribute('transform', `rotate(${(m * 6).toFixed(2)} 100 100)`);
      second.setAttribute('transform', `rotate(${s * 6} 100 100)`);
      const hr = d.getHours();
      let idx = 0;
      SLOTS.forEach((start, i) => { if (hr >= start) idx = i; });
      if (words) words.textContent = WORDS[idx];
      if (svg) svg.setAttribute('aria-label', `${root.dataset.ikLabel || 'Analog clock'}: ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`);
    };

    tick();
    let timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', () => {
      clearInterval(timer);
      if (!document.hidden) { tick(); timer = setInterval(tick, 1000); }
    });
  });
})();
