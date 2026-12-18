(() => {
  'use strict';
  const KEY = 'ik:spin-wheel';
  const NS = 'http://www.w3.org/2000/svg';
  const MIN = 2, MAX = 12, R = 98;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const el = (name, attrs) => {
    const n = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach((k) => n.setAttribute(k, attrs[k]));
    return n;
  };
  const pt = (deg, r) => {
    const a = (deg - 90) * Math.PI / 180;
    return [r * Math.cos(a), r * Math.sin(a)];
  };

  document.querySelectorAll('.ik-spin-wheel').forEach((root) => {
    const q = (s) => root.querySelector('.ik-spin-wheel__' + s);
    const rotor = q('rotor'), bulbs = q('bulbs'), chips = q('chips'), result = q('result');
    const spinBtn = q('spin'), form = q('form'), input = q('input');
    const defaults = (root.dataset.ikOptions || 'Yes|No').split('|').map((s) => s.trim()).filter(Boolean);
    let options = defaults.slice();
    let rotation = 0;
    let spinning = false;
    let pending = -1;

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved) && saved.length >= MIN) options = saved.slice(0, MAX).map(String);
    } catch (err) { /* ignore */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(options)); } catch (err) { /* ignore */ } };

    for (let i = 0; i < 24; i += 1) {
      const [x, y] = pt(i * 15, 104);
      bulbs.appendChild(el('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: 2.6, class: 'ik-spin-wheel__bulb' }));
    }

    const drawWheel = (winner) => {
      rotor.replaceChildren();
      const n = options.length, step = 360 / n;
      options.forEach((label, i) => {
        const [x1, y1] = pt(i * step, R), [x2, y2] = pt((i + 1) * step, R);
        const c = (i % 6) + 1;
        const d = n === 1 ? '' : 'M0 0 L' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' A' + R + ' ' + R + ' 0 ' + (step > 180 ? 1 : 0) + ' 1 ' + x2.toFixed(2) + ' ' + y2.toFixed(2) + 'Z';
        const path = el('path', { d, class: 'ik-spin-wheel__w ik-spin-wheel__w' + c + (i === winner ? ' ik-spin-wheel__w--win' : '') });
        rotor.appendChild(path);
        const mid = (i + 0.5) * step;
        const [tx, ty] = pt(mid, R - 8);
        const t = el('text', { x: tx.toFixed(2), y: ty.toFixed(2), transform: 'rotate(' + (mid - 90) + ' ' + tx.toFixed(2) + ' ' + ty.toFixed(2) + ')', class: 'ik-spin-wheel__t ik-spin-wheel__t' + c });
        const max = n > 8 ? 10 : 15;
        t.textContent = label.length > max ? label.slice(0, max - 1) + '\u2026' : label;
        rotor.appendChild(t);
      });
    };

    const drawChips = () => {
      chips.replaceChildren();
      options.forEach((label, i) => {
        const li = document.createElement('li');
        li.className = 'ik-spin-wheel__chip';
        li.appendChild(document.createTextNode(label));
        const x = document.createElement('button');
        x.type = 'button';
        x.className = 'ik-spin-wheel__x';
        x.textContent = '\u00D7';
        x.setAttribute('aria-label', 'Remove ' + label);
        x.disabled = options.length <= MIN;
        x.addEventListener('click', () => { if (spinning) return; options.splice(i, 1); changed(); });
        li.appendChild(x);
        chips.appendChild(li);
      });
    };

    const changed = () => {
      rotation = 0;
      rotor.style.transition = 'none';
      rotor.style.transform = 'rotate(0deg)';
      drawWheel(-1);
      drawChips();
      result.textContent = 'Give it a whirl, friend.';
      save();
    };

    const finish = () => {
      if (!spinning) return;
      spinning = false;
      spinBtn.disabled = false;
      drawWheel(pending);
      result.textContent = 'The wheel says: ' + options[pending] + '!';
    };

    spinBtn.addEventListener('click', () => {
      if (spinning) return;
      spinning = true;
      spinBtn.disabled = true;
      result.textContent = 'Round and round...';
      drawWheel(-1);
      const n = options.length, step = 360 / n;
      pending = Math.floor(Math.random() * n);
      const jitter = (Math.random() * 0.7 + 0.15) * step;
      const land = (360 - ((pending * step + jitter) % 360)) % 360;
      const base = Math.ceil(rotation / 360) * 360;
      rotation = base + (reduce ? 0 : 360 * (4 + Math.floor(Math.random() * 3))) + land;
      rotor.style.transition = reduce ? 'none' : '';
      void rotor.getBoundingClientRect();
      rotor.style.transform = 'rotate(' + rotation + 'deg)';
      if (reduce) finish();
    });
    rotor.addEventListener('transitionend', finish);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v || spinning) return;
      if (options.length >= MAX) { result.textContent = 'The wheel is full (' + MAX + ' choices).'; return; }
      options.push(v);
      input.value = '';
      changed();
    });
    q('reset').addEventListener('click', () => { if (spinning) return; options = defaults.slice(); changed(); });

    changed();
  });
})();
