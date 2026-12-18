(() => {
  'use strict';
  const ROOT = '.ik-captains-log-single-column';
  const FORECASTS = [
    'Forecast: fair, with a chance of tea.',
    'Forecast: gulls at dawn, gentle swell by noon.',
    'Forecast: fog rolling in; keep the lamp lit.',
    'Forecast: a stiff breeze and a very good day for knitting.',
    'Forecast: rain on the roof, cat on the lap.',
    'Forecast: mackerel sky. Mares\' tails. Probably biscuits.',
  ];

  document.querySelectorAll(ROOT).forEach((root) => {
    const forecast = root.querySelector(`${ROOT}__forecast`);
    const baro = root.querySelector('[data-ik-barometer]');
    const bell = root.querySelector('[data-ik-bell]');
    let last = -1;

    if (baro && forecast) {
      baro.addEventListener('click', () => {
        let n = Math.floor(Math.random() * FORECASTS.length);
        if (n === last) n = (n + 1) % FORECASTS.length;
        last = n;
        forecast.textContent = FORECASTS[n];
      });
    }

    // The ship's bell: strokes in pairs, as many as the hour on a four-hour watch.
    if (bell) {
      let ctx = null;
      const stroke = (when) => {
        [[523, 0.12], [1318, 0.04], [1760, 0.02]].forEach(([f, v]) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, when);
          g.gain.exponentialRampToValueAtTime(v, when + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, when + 1.4);
          o.connect(g).connect(ctx.destination);
          o.start(when);
          o.stop(when + 1.5);
        });
      };
      bell.addEventListener('click', () => {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { if (forecast) forecast.textContent = 'The bell is stuck in this browser.'; return; }
        ctx = ctx || new AC();
        if (ctx.state === 'suspended') ctx.resume();
        const strokes = (new Date().getHours() % 4) * 2 || 8;
        const t = ctx.currentTime + 0.05;
        for (let i = 0; i < strokes; i += 1) stroke(t + i * 0.6 + (i % 2 ? 0 : 0.25));
        bell.setAttribute('aria-pressed', 'true');
        if (forecast) forecast.textContent = `${strokes} bells. All is well.`;
        setTimeout(() => bell.setAttribute('aria-pressed', 'false'), strokes * 600 + 800);
      });
    }
  });
})();
