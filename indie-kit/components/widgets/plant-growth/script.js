(() => {
  'use strict';
  const KEY = 'ik:plant-growth';
  const NS = 'http://www.w3.org/2000/svg';
  const DAY = 86400000;
  const MAX_AGE = 60;
  const STAGES = [
    [0, 'a seed, tucked in'],
    [3, 'a pale sprout'],
    [9, 'a seedling with ambitions'],
    [20, 'a leafy young plant'],
    [38, 'a budding teenager'],
    [50, 'in full bloom'],
  ];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const el = (name, attrs) => {
    const n = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach((k) => n.setAttribute(k, attrs[k]));
    return n;
  };

  document.querySelectorAll('.ik-plant-growth').forEach((root) => {
    const $ = (c) => root.querySelector('.ik-plant-growth__' + c);
    const svg = $('svg');
    const daysEl = $('days');
    const stageEl = $('stage');
    const moodEl = $('mood');
    const log = $('log');
    const range = $('range');
    const peekVal = $('peekval');
    const name = root.dataset.ikName || 'the plant';
    const startAge = parseInt(root.dataset.ikStartAge, 10) || 0;
    if (!svg) return;

    // Saved: when the plant began (a day count since 1970) and when it last drank.
    const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / DAY);
    let state = { planted: today() - startAge, watered: today() };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved.planted === 'number' && typeof saved.watered === 'number') state = saved;
    } catch (err) { /* ignore */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ } };
    let peek = 0;

    STAGES.forEach((s) => {
      const li = document.createElement('li');
      li.dataset.ikAt = String(s[0]);
      li.textContent = 'day ' + s[0] + ': ' + s[1];
      log.appendChild(li);
    });

    const stageFor = (age) => { let idx = 0; STAGES.forEach((s, i) => { if (age >= s[0]) idx = i; }); return idx; };

    const draw = (age, thirsty) => {
      svg.textContent = '';
      const base = 322;
      // pot and soil
      svg.appendChild(el('path', { class: 'ik-plant-growth__pot', d: 'M92 345 L208 345 L196 392 L104 392 Z' }));
      svg.appendChild(el('rect', { class: 'ik-plant-growth__rim', x: 84, y: 322, width: 132, height: 26, rx: 4 }));
      svg.appendChild(el('rect', { class: 'ik-plant-growth__soil', x: 92, y: 322, width: 116, height: 8 }));
      const g = el('g', { class: 'ik-plant-growth__sway' });
      svg.appendChild(g);
      if (age < 3) {
        g.appendChild(el('ellipse', { class: 'ik-plant-growth__seed', cx: 150, cy: 326, rx: 9, ry: 5 }));
        return;
      }
      const grow = Math.min(age, MAX_AGE);
      const h = Math.min(250, 14 + (grow - 3) * 4.3);
      const lean = thirsty ? 34 : 12;
      const topX = 150 + lean * (thirsty ? 1.3 : 0.5);
      const topY = base - h * (thirsty ? 0.9 : 1);
      const cx = 150 - lean * 0.2;
      const cy = base - h * 0.55;
      const at = (t) => {
        const u = 1 - t;
        return [u * u * 150 + 2 * u * t * cx + t * t * topX, u * u * base + 2 * u * t * cy + t * t * topY];
      };
      g.appendChild(el('path', { class: 'ik-plant-growth__stem', 'stroke-width': Math.min(9, 3 + grow / 9), d: 'M150 ' + base + ' Q' + cx + ' ' + cy + ' ' + topX + ' ' + topY }));
      const pairs = Math.min(8, Math.floor((grow - 3) / 5) + 1);
      for (let i = 0; i < pairs; i += 1) {
        const t = 0.2 + (i / Math.max(pairs, 1)) * 0.78;
        const [px, py] = at(Math.min(t, 0.96));
        const size = Math.max(0.35, Math.min(1.15, (grow - 3 - i * 5) / 14)) * (1 - i * 0.04);
        [-1, 1].forEach((side) => {
          const droop = thirsty ? 38 : 0;
          const angle = side === 1 ? -28 + droop - i * 2 : 208 - droop + i * 2;
          const leaf = el('path', {
            class: 'ik-plant-growth__leaf',
            d: 'M0 0 C 16 -16 50 -12 66 0 C 50 14 16 16 0 0 Z',
            transform: 'translate(' + px + ' ' + py + ') rotate(' + (side === 1 ? angle : angle) + ') scale(' + size.toFixed(2) + ')',
          });
          g.appendChild(leaf);
        });
      }
      if (grow >= 36 && grow < 48) {
        const s = Math.min(1, (grow - 36) / 10 + 0.4);
        g.appendChild(el('ellipse', { class: 'ik-plant-growth__bud', cx: topX, cy: topY - 8 * s, rx: 8 * s, ry: 12 * s }));
      } else if (grow >= 48) {
        const open = Math.min(1, (grow - 48) / 8 + 0.35);
        const fy = topY - 6;
        for (let i = 0; i < 9; i += 1) {
          g.appendChild(el('ellipse', { class: 'ik-plant-growth__petal', cx: topX, cy: fy - 20 * open, rx: 9 * open, ry: 20 * open, transform: 'rotate(' + (i * 40) + ' ' + topX + ' ' + fy + ')' }));
        }
        g.appendChild(el('circle', { class: 'ik-plant-growth__eye', cx: topX, cy: fy, r: 11 * open }));
      }
    };

    const render = () => {
      const real = Math.max(0, today() - state.planted);
      const age = real + peek;
      const sinceWater = today() - state.watered + peek;
      const thirsty = age >= 3 && sinceWater > 3;
      daysEl.textContent = String(age);
      stageEl.textContent = name + ' is ' + STAGES[stageFor(age)][1] + '.';
      root.classList.toggle('ik-plant-growth--thirsty', thirsty);
      moodEl.textContent = age < 3
        ? '"Dark, cosy, a little bit damp. Perfect."'
        : thirsty ? '"Excuse me. It has been ' + sinceWater + ' days. Not to be dramatic, but I am drooping."'
          : sinceWater === 0 ? '"Lovely. Lovely and wet. I feel enormous."' : '"All good here. The sun is nice."';
      peekVal.textContent = peek ? '+' + peek + ' days' : 'now';
      const cur = stageFor(age);
      [...log.children].forEach((li, i) => { li.dataset.ikDone = String(i <= cur); li.dataset.ikNow = String(i === cur); });
      draw(age, thirsty);
    };

    const rain = () => {
      if (reduce.matches) return;
      for (let i = 0; i < 7; i += 1) {
        const d = el('ellipse', { class: 'ik-plant-growth__drop', cx: 120 + i * 10, cy: 250 - (i % 3) * 18, rx: 3, ry: 5 });
        svg.appendChild(d);
        window.setTimeout(() => d.remove(), 1000);
      }
    };

    $('water').addEventListener('click', () => {
      state.watered = today();
      peek = 0; range.value = '0';
      save(); render(); rain();
    });
    $('replant').addEventListener('click', () => {
      state = { planted: today(), watered: today() };
      peek = 0; range.value = '0';
      save(); render();
    });
    range.addEventListener('input', () => { peek = Number(range.value); render(); });
    render();
  });
})();
