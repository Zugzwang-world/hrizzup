(() => {
  'use strict';
  const KEY = 'ik:artist-daytime-stickers';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LINES = [
    ['Biscuit', 'Welcome! Please do not feed Gourd after midnight.'],
    ['Pim', 'I made a new hat. It is also a bag. It is also a hat again.'],
    ['Gourd', 'Ribbit is just how I say "nice to meet you" very fast.'],
    ['Juno', 'Today I have counted 12 clouds and one suspicious cloud.'],
    ['Nib', 'boo. (that was friendly boo. the nice kind.)'],
    ['Clove', 'Juniper says there will be snacks. Juniper says that every week.'],
    ['Wisp', 'Press refresh and someone else gets to talk. Fair is fair.'],
  ];

  const themeFor = (d) => {
    const h = d.getHours();
    if (h >= 6 && h < 12) return 'morning';
    if (h >= 12 && h < 17) return 'afternoon';
    if (h >= 17 && h < 20) return 'sunset';
    return 'night';
  };

  document.querySelectorAll('.ik-artist-daytime-stickers').forEach((root) => {
    const $ = (s) => root.querySelector(s);
    const get = (k, d) => { try { const v = localStorage.getItem(KEY + ':' + k); return v === null ? d : v; } catch (e) { return d; } };
    const put = (k, v) => { try { localStorage.setItem(KEY + ':' + k, String(v)); } catch (e) { /* ignore */ } };

    // Theme
    const pick = $('[data-theme-pick]');
    const applyTheme = () => {
      const v = pick.value;
      root.dataset.pick = v;
      root.dataset.theme = v === 'auto' ? themeFor(new Date()) : v;
      put('theme', v);
    };
    pick.value = get('theme', 'auto');
    if (!pick.value) pick.value = 'auto';
    applyTheme();
    pick.addEventListener('change', applyTheme);
    window.setInterval(() => { if (!document.hidden && root.dataset.pick === 'auto') root.dataset.theme = themeFor(new Date()); }, 60000);

    // Freeze animations
    const freeze = $('[data-freeze]');
    const setFrozen = (on) => {
      root.toggleAttribute('data-frozen', on);
      freeze.setAttribute('aria-pressed', String(on));
      freeze.textContent = on ? 'play animations' : 'stop animations';
    };
    freeze.addEventListener('click', () => setFrozen(!root.hasAttribute('data-frozen')));
    if (reduce) setFrozen(true);

    // Snow
    const snow = $('.ik-artist-daytime-stickers__snow');
    const snowBtn = $('[data-snow]');
    for (let n = 0; n < 26; n += 1) {
      const f = document.createElement('i');
      f.style.setProperty('--ik-x', (Math.random() * 100).toFixed(1) + '%');
      f.style.setProperty('--ik-s', (3 + Math.random() * 5).toFixed(1) + 'px');
      f.style.setProperty('--ik-d', (9 + Math.random() * 9).toFixed(1) + 's');
      f.style.setProperty('--ik-w', (-Math.random() * 14).toFixed(1) + 's');
      snow.append(f);
    }
    const setSnow = (on) => { snow.hidden = !on; snowBtn.setAttribute('aria-pressed', String(on)); snowBtn.textContent = 'snow: ' + (on ? 'on' : 'off'); put('snow', on ? '1' : '0'); };
    snowBtn.addEventListener('click', () => setSnow(snow.hidden));
    setSnow(get('snow', '1') === '1' && !reduce);

    // Draggable stickers (pointer drag, arrow keys for keyboard)
    const strip = $('[data-strip]');
    const stickers = Array.from(root.querySelectorAll('.ik-artist-daytime-stickers__sticker'));
    let saved = {};
    try { saved = JSON.parse(get('pos', '{}')); } catch (e) { saved = {}; }
    const place = (el, x, y) => {
      el.style.setProperty('--ik-px', x.toFixed(1) + '%');
      el.style.setProperty('--ik-py', y.toFixed(1) + '%');
      el.dataset.x = x; el.dataset.y = y;
    };
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    stickers.forEach((el, idx) => {
      const p = saved[el.dataset.name];
      place(el, p ? p[0] : 1 + idx * 14, p ? p[1] : 8 + (idx % 2) * 24);
      const save = () => { saved[el.dataset.name] = [parseFloat(el.dataset.x), parseFloat(el.dataset.y)]; put('pos', JSON.stringify(saved)); };
      let start = null;
      el.addEventListener('pointerdown', (e) => {
        el.setPointerCapture(e.pointerId);
        const r = strip.getBoundingClientRect();
        start = { px: e.clientX, py: e.clientY, x: parseFloat(el.dataset.x), y: parseFloat(el.dataset.y), w: r.width, h: r.height };
        el.setAttribute('data-drag', '');
      });
      el.addEventListener('pointermove', (e) => {
        if (!start) return;
        const maxX = 100 - (el.offsetWidth / start.w) * 100; const maxY = 100 - (el.offsetHeight / start.h) * 100;
        place(el, clamp(start.x + ((e.clientX - start.px) / start.w) * 100, 0, maxX), clamp(start.y + ((e.clientY - start.py) / start.h) * 100, 0, maxY));
      });
      const end = () => { if (start) { start = null; el.removeAttribute('data-drag'); save(); } };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      el.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
        if (!d) return;
        e.preventDefault();
        place(el, clamp(parseFloat(el.dataset.x) + d[0], 0, 88), clamp(parseFloat(el.dataset.y) + d[1], 0, 70));
        save();
      });
    });

    // Poll
    const form = $('[data-poll]'); const results = $('[data-results]');
    let votes = { Biscuit: 41, Pim: 33, Gourd: 52, Nib: 27 };
    try { votes = Object.assign(votes, JSON.parse(get('votes', '{}'))); } catch (e) { /* ignore */ }
    const showResults = () => {
      const total = Object.values(votes).reduce((a, b) => a + b, 0);
      results.textContent = '';
      Object.keys(votes).forEach((name) => {
        const li = document.createElement('li');
        const label = document.createElement('span'); label.textContent = name;
        const bar = document.createElement('i'); const pct = Math.round((votes[name] / total) * 100);
        bar.style.setProperty('--ik-pct', pct + '%');
        const num = document.createElement('span'); num.textContent = pct + '%';
        li.append(label, bar, num); results.append(li);
      });
      results.hidden = false;
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = form.elements.fav.value;
      votes[v] += 1; put('votes', JSON.stringify(votes)); showResults();
    });
    if (get('votes', '') !== '') showResults();

    // Dialogue
    const who = $('[data-who]'); const line = $('[data-line]');
    let last = 0;
    $('[data-refresh]').addEventListener('click', () => {
      let n = last; while (n === last) n = Math.floor(Math.random() * LINES.length);
      last = n; who.textContent = LINES[n][0]; line.textContent = LINES[n][1];
    });
  });
})();
