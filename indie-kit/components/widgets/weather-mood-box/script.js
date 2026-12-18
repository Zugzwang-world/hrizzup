(() => {
  'use strict';
  const KEY = 'ik:weather-mood-box:unit';
  const CLOUD = '<g class="c"><circle cx="24" cy="36" r="10" fill="CL"/><circle cx="36" cy="30" r="13" fill="CL"/><circle cx="46" cy="38" r="9" fill="CL"/><rect x="16" y="38" width="38" height="9" rx="4" fill="CL"/></g>';
  const ICONS = {
    sun: () => {
      let rays = '';
      for (let i = 0; i < 8; i += 1) rays += `<rect x="30.5" y="3" width="3" height="9" rx="1.5" transform="rotate(${i * 45} 32 32)" fill="MAIN"/>`;
      return `<g class="ik-weather-mood-box__spin">${rays}</g><circle cx="32" cy="32" r="14" fill="MAIN" stroke="#b86e00" stroke-width="2"/><circle cx="27" cy="28" r="3" fill="#fff6" />`;
    },
    moon: () => '<path d="M40 8a24 24 0 1 0 16 36A20 20 0 0 1 40 8z" fill="#f5eac0" stroke="#8c7a3d" stroke-width="2"/><circle cx="22" cy="30" r="3" fill="#d9c98a"/><circle cx="30" cy="44" r="4" fill="#d9c98a"/><circle cx="52" cy="14" r="1.6" fill="#fff"/><circle cx="58" cy="26" r="1.2" fill="#fff"/>',
    cloud: () => CLOUD.replace(/CL/g, 'CLOUD').replace('<g class="c">', '<g stroke="#6d8bb3" stroke-width="2">'),
    partly: () => `<circle cx="22" cy="22" r="11" fill="MAIN" stroke="#b86e00" stroke-width="2"/><g transform="translate(6 8)" stroke="#6d8bb3" stroke-width="2">${CLOUD.replace(/CL/g, 'CLOUD').replace('<g class="c">', '<g>')}</g>`,
    rain: () => `<g stroke="#6d8bb3" stroke-width="2" transform="translate(0 -6)">${CLOUD.replace(/CL/g, '#cfd9e6').replace('<g class="c">', '<g>')}</g>${[20, 30, 40, 50].map((x) => `<rect class="ik-weather-mood-box__drop" x="${x}" y="46" width="3" height="9" rx="1.5" fill="#2f7be0"/>`).join('')}`,
    snow: () => `<g stroke="#6d8bb3" stroke-width="2" transform="translate(0 -6)">${CLOUD.replace(/CL/g, '#e6edf6').replace('<g class="c">', '<g>')}</g>${[20, 32, 44].map((x) => `<text class="ik-weather-mood-box__drop" x="${x}" y="58" font-size="12" fill="#3a78c7" text-anchor="middle">*</text>`).join('')}`,
    storm: () => `<g stroke="#4a4f66" stroke-width="2" transform="translate(0 -8)">${CLOUD.replace(/CL/g, '#8b90a8').replace('<g class="c">', '<g>')}</g><path class="ik-weather-mood-box__drop" d="M34 40l-8 12h6l-3 10 11-15h-6z" fill="#ffd21f" stroke="#b58a00" stroke-width="1.5"/>`,
    fog: () => `<g stroke="#8a97a8" stroke-width="5" stroke-linecap="round"><path d="M10 20h38"/><path d="M18 31h38"/><path d="M8 42h40"/><path d="M20 53h34"/></g>`
  };
  const SEASONS = {
    winter: { base: -2, opts: [['snow', 4], ['cloud', 3], ['fog', 2], ['clear', 2], ['rain', 1]] },
    spring: { base: 11, opts: [['rain', 4], ['partly', 3], ['clear', 3], ['cloud', 2], ['storm', 1]] },
    summer: { base: 24, opts: [['clear', 5], ['partly', 3], ['storm', 2], ['cloud', 1], ['rain', 1]] },
    autumn: { base: 10, opts: [['cloud', 4], ['rain', 3], ['fog', 3], ['partly', 2], ['clear', 1]] }
  };
  const NAMES = { clear: ['sunny', 'clear night'], partly: ['sun peeking', 'clouds and stars'], cloud: ['very cloudy', 'overcast night'], rain: ['drizzling', 'drizzling'], snow: ['snowing', 'snowing'], storm: ['thunder-ish', 'thunder-ish'], fog: ['foggy', 'foggy'] };
  const MOODS = {
    clear: ['Hat weather. The cat has claimed the windowsill.', 'Stars out. Good night for bad ideas and good tea.'],
    partly: ['The sun keeps peeking, like it forgot something.', 'A few clouds, a few stars. Politely moody.'],
    cloud: ['Grey blanket sky. Perfect for finishing that zine.', 'Clouds ate the stars. Sleep time.'],
    rain: ['Pitter, patter. Puddle inspection at noon.', 'Rain on the roof. Best soundtrack.'],
    snow: ['Everything is quiet and slightly sparkly.', 'Snow at night: the world on mute.'],
    storm: ['Thunder is just the sky moving furniture.', 'Lightning, so write fast and unplug things.'],
    fog: ['Visibility: three hedges. Proceed with snacks.', 'Fog so thick the streetlight wears a scarf.']
  };

  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const season = (month, south) => {
    const m = south ? (month + 6) % 12 : month;
    if (m === 11 || m < 2) return 'winter';
    if (m < 5) return 'spring';
    if (m < 8) return 'summer';
    return 'autumn';
  };

  document.querySelectorAll('.ik-weather-mood-box').forEach((root) => {
    const icon = root.querySelector('.ik-weather-mood-box__icon');
    const tempEl = root.querySelector('.ik-weather-mood-box__temp');
    const skyEl = root.querySelector('.ik-weather-mood-box__sky');
    const moodEl = root.querySelector('.ik-weather-mood-box__mood');
    const placeEl = root.querySelector('.ik-weather-mood-box__place');
    if (!icon || !tempEl) return;
    if (placeEl && root.dataset.ikPlace) placeEl.textContent = root.dataset.ikPlace;
    const south = root.dataset.ikHemisphere === 'south';
    let fahrenheit = false;
    try { fahrenheit = localStorage.getItem(KEY) === 'f'; } catch (e) { /* ignore */ }
    let nudge = 0;
    let state = null;

    const style = getComputedStyle(root);
    const paint = (kind, night) => {
      const main = style.getPropertyValue('--ik-icon-main').trim() || '#ffb81c';
      const cloud = style.getPropertyValue('--ik-icon-cloud').trim() || '#fff';
      let key = kind;
      if (kind === 'clear') key = night ? 'moon' : 'sun';
      if (kind === 'partly' && night) key = 'cloud';
      icon.innerHTML = ICONS[key]().replace(/MAIN/g, main).replace(/CLOUD/g, cloud);
    };

    const roll = () => {
      const d = new Date();
      const h = d.getHours();
      const night = h < 6 || h >= 19;
      const s = season(d.getMonth(), south);
      const r = rng((d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()) * 31 + Math.floor(h / 4) + nudge * 977)();
      const total = SEASONS[s].opts.reduce((a, o) => a + o[1], 0);
      let pick = r * total;
      let kind = 'cloud';
      for (const [k, w] of SEASONS[s].opts) { pick -= w; if (pick <= 0) { kind = k; break; } }
      const swing = Math.round(rng(nudge * 13 + h)() * 4) - 2;
      const dayCurve = Math.round(Math.sin(((h - 9) / 24) * Math.PI * 2) * 4);
      let c = SEASONS[s].base + swing + dayCurve;
      if (kind === 'snow') c = Math.min(c, 0);
      state = { kind, night, c };
      render();
    };
    const render = () => {
      if (!state) return;
      const t = fahrenheit ? Math.round(state.c * 9 / 5 + 32) : state.c;
      tempEl.textContent = `${t}\u00b0${fahrenheit ? 'F' : 'C'}`;
      const i = state.night ? 1 : 0;
      skyEl.textContent = NAMES[state.kind][i];
      moodEl.textContent = MOODS[state.kind][i];
      paint(state.kind, state.night);
    };

    root.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.act === 'unit') {
          fahrenheit = !fahrenheit;
          try { localStorage.setItem(KEY, fahrenheit ? 'f' : 'c'); } catch (e) { /* ignore */ }
          render();
        } else { nudge += 1; roll(); }
      });
    });
    roll();
  });
})();
