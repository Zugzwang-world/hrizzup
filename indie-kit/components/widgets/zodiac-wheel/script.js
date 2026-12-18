(() => {
  'use strict';
  const KEY = 'ik:zodiac-wheel';
  const NS = 'http://www.w3.org/2000/svg';
  // [name, glyph, element, start month, start day, dates text, reading]
  const SIGNS = [
    ['Aries', '\u2648', 'fire', 3, 21, '21 Mar - 19 Apr', 'Brave, loud and slightly early. You will win an argument with a doorframe today.'],
    ['Taurus', '\u2649', 'earth', 4, 20, '20 Apr - 20 May', 'Comfort is a plan. Today the plan is soup, and the soup is correct.'],
    ['Gemini', '\u264A', 'air', 5, 21, '21 May - 20 Jun', 'You will say two opposite things before lunch and mean both of them.'],
    ['Cancer', '\u264B', 'water', 6, 21, '21 Jun - 22 Jul', 'Home is wherever the good blanket is. Guard the blanket.'],
    ['Leo', '\u264C', 'fire', 7, 23, '23 Jul - 22 Aug', 'The spotlight finds you. Remember to wave back at the lamp.'],
    ['Virgo', '\u264D', 'earth', 8, 23, '23 Aug - 22 Sep', 'Something small is out of place. It is the right moment to fix it, and only that.'],
    ['Libra', '\u264E', 'air', 9, 23, '23 Sep - 22 Oct', 'Two choices, equal weight. Pick the one with the nicer font.'],
    ['Scorpio', '\u264F', 'water', 10, 23, '23 Oct - 21 Nov', 'You know a secret. It is a good one. Wear your sunglasses and keep it.'],
    ['Sagittarius', '\u2650', 'fire', 11, 22, '22 Nov - 21 Dec', 'The road is calling. Pack a snack and a spare sock.'],
    ['Capricorn', '\u2651', 'earth', 12, 22, '22 Dec - 19 Jan', 'Slow, steady, a little bit smug. The mountain has noticed your effort.'],
    ['Aquarius', '\u2652', 'air', 1, 20, '20 Jan - 18 Feb', 'An odd idea arrives at the bus stop. Write it on your hand.'],
    ['Pisces', '\u2653', 'water', 2, 19, '19 Feb - 20 Mar', 'You feel everything in stereo today. Drink some water, hum a bit.'],
  ];
  const STEP = 30;
  const polar = (r, deg) => {
    const a = (deg - 90) * Math.PI / 180;
    return [200 + r * Math.cos(a), 200 + r * Math.sin(a)];
  };
  const el = (name, attrs) => {
    const node = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach((k) => node.setAttribute(k, attrs[k]));
    return node;
  };

  const signOfToday = () => {
    const now = new Date();
    const md = (now.getMonth() + 1) * 100 + now.getDate();
    // Walk the signs in calendar order; before 20 Jan it is still Capricorn.
    const order = SIGNS.map((s, i) => [s[3] * 100 + s[4], i]).sort((x, y) => x[0] - y[0]);
    let idx = 9;
    order.forEach((o) => { if (md >= o[0]) idx = o[1]; });
    return idx;
  };

  document.querySelectorAll('.ik-zodiac-wheel').forEach((root) => {
    const svg = root.querySelector('.ik-zodiac-wheel__svg');
    const card = root.querySelector('.ik-zodiac-wheel__card');
    const $ = (c) => root.querySelector('.ik-zodiac-wheel__' + c);
    if (!svg) return;

    svg.appendChild(el('circle', { class: 'ik-zodiac-wheel__ring', cx: 200, cy: 200, r: 198 }));
    const segs = SIGNS.map((s, i) => {
      const a0 = i * STEP + 1;
      const a1 = (i + 1) * STEP - 1;
      const [x0, y0] = polar(186, a0); const [x1, y1] = polar(186, a1);
      const [x2, y2] = polar(104, a1); const [x3, y3] = polar(104, a0);
      const g = el('g', { class: 'ik-zodiac-wheel__seg ik-zodiac-wheel__seg--' + s[2], tabindex: i === 0 ? 0 : -1, role: 'button', 'aria-pressed': 'false', 'aria-label': s[0] + ', ' + s[5] });
      g.appendChild(el('path', { d: 'M' + x0 + ' ' + y0 + ' A186 186 0 0 1 ' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' A104 104 0 0 0 ' + x3 + ' ' + y3 + ' Z' }));
      const [gx, gy] = polar(158, i * STEP + 15);
      const sym = el('text', { class: 'ik-zodiac-wheel__sym', x: gx, y: gy }); sym.textContent = s[1] + '\uFE0E';
      const [lx, ly] = polar(125, i * STEP + 15);
      const lbl = el('text', { class: 'ik-zodiac-wheel__lbl', x: lx, y: ly }); lbl.textContent = s[0].toUpperCase();
      g.appendChild(sym); g.appendChild(lbl);
      svg.appendChild(g);
      return g;
    });
    svg.appendChild(el('circle', { class: 'ik-zodiac-wheel__hub', cx: 200, cy: 200, r: 86 }));
    const hub1 = el('text', { class: 'ik-zodiac-wheel__hubtext', x: 200, y: 188 }); hub1.textContent = 'the twelve';
    const hub2 = el('text', { class: 'ik-zodiac-wheel__hubtext', x: 200, y: 212 }); hub2.textContent = 'houses';
    svg.appendChild(hub1); svg.appendChild(hub2);
    const todayIdx = signOfToday();
    const [mx, my] = polar(194, todayIdx * STEP + 15);
    const mark = el('circle', { class: 'ik-zodiac-wheel__mark', cx: mx, cy: my, r: 4 });
    const title = el('title'); title.textContent = 'today';
    mark.appendChild(title);
    svg.appendChild(mark);

    const select = (i, focus) => {
      const s = SIGNS[i];
      segs.forEach((g, n) => { g.setAttribute('aria-pressed', String(n === i)); g.tabIndex = n === i ? 0 : -1; });
      $('glyph').textContent = s[1] + '\uFE0E';
      $('name').textContent = s[0];
      $('dates').textContent = s[5];
      $('element').textContent = s[2] + ' sign' + (i === todayIdx ? ' \u00B7 today\u2019s sign' : '');
      $('reading').textContent = s[6];
      card.dataset.ikEl = s[2];
      if (focus) segs[i].focus();
      try { localStorage.setItem(KEY, String(i)); } catch (err) { /* ignore */ }
    };

    segs.forEach((g, i) => {
      g.addEventListener('click', () => select(i, false));
      g.addEventListener('keydown', (event) => {
        let n = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') n = (i + 1) % 12;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') n = (i + 11) % 12;
        else if (event.key === 'Home') n = 0;
        else if (event.key === 'End') n = 11;
        else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(i, false); return; }
        if (n !== null) { event.preventDefault(); select(n, true); }
      });
    });
    $('today').addEventListener('click', () => select(todayIdx, true));

    let saved = NaN;
    try { saved = parseInt(localStorage.getItem(KEY), 10); } catch (err) { /* ignore */ }
    select(Number.isNaN(saved) || saved < 0 || saved > 11 ? todayIdx : saved, false);
  });
})();
