(() => {
  'use strict';
  const KEY = 'ik:dense-thumb-grid';
  const ADJ = ['mossy', 'tiny', 'loud', 'paper', 'night', 'sleepy', 'orange', 'broken', 'soft', 'tall', 'cold', 'borrowed', 'quiet', 'sticky', 'folded', 'late'];
  const NOUN = ['clock', 'kettle', 'comet', 'ferry', 'moth', 'garden', 'radio', 'sketch', 'puzzle', 'map', 'zine', 'loop', 'robot', 'tape', 'lamp', 'stamp'];

  document.querySelectorAll('.ik-dense-thumb-grid').forEach((root) => {
    const grid = root.querySelector('[data-ik-grid]');
    const status = root.querySelector('[data-ik-status]');
    const slider = root.querySelector('[data-ik-size]');
    const total = Math.max(8, Math.min(200, parseInt(root.dataset.ikCount, 10) || 80));
    let seed = 20260;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const pick = (a) => a[Math.floor(rnd() * a.length)];
    const hsl = (h, s, l) => 'hsl(' + Math.round(h) + ',' + s + '%,' + l + '%)';

    const art = (hue) => {
      const c1 = hsl(hue, 55, 22 + rnd() * 20);
      const c2 = hsl(hue + 30 + rnd() * 40, 70, 55 + rnd() * 20);
      const c3 = hsl(hue + 180 + rnd() * 30, 65, 60 + rnd() * 15);
      const kind = Math.floor(rnd() * 8);
      let g = '';
      if (kind === 0) {
        for (let i = -2; i < 6; i += 1) g += '<rect x="' + (i * 9) + '" y="-5" width="4" height="60" fill="' + (i % 2 ? c2 : c3) + '" transform="rotate(25 20 20)"/>';
      } else if (kind === 1) {
        g = '<circle cx="20" cy="20" r="17" fill="' + c2 + '"/><circle cx="20" cy="20" r="11" fill="' + c3 + '"/><circle cx="20" cy="20" r="5" fill="' + c1 + '"/>';
      } else if (kind === 2) {
        g = '<rect y="26" width="40" height="14" fill="' + c3 + '"/><path d="M8 26a12 12 0 0124 0z" fill="' + c2 + '"/>';
      } else if (kind === 3) {
        for (let y = 0; y < 4; y += 1) for (let x = 0; x < 4; x += 1) if ((x + y) % 2) g += '<rect x="' + (x * 10) + '" y="' + (y * 10) + '" width="10" height="10" fill="' + (x % 2 ? c2 : c3) + '"/>';
      } else if (kind === 4) {
        g = '<path d="M2 38L20 4l18 34z" fill="' + c2 + '"/><path d="M12 38l8-16 8 16z" fill="' + c3 + '"/>';
      } else if (kind === 5) {
        for (let i = 0; i < 4; i += 1) g += '<path d="M0 ' + (8 + i * 9) + 'q5-6 10 0t10 0 10 0 10 0" fill="none" stroke="' + (i % 2 ? c2 : c3) + '" stroke-width="3"/>';
      } else if (kind === 6) {
        for (let y = 0; y < 4; y += 1) for (let x = 0; x < 4; x += 1) g += '<circle cx="' + (6 + x * 9.5) + '" cy="' + (6 + y * 9.5) + '" r="' + (2 + ((x * y) % 3)) + '" fill="' + (y % 2 ? c2 : c3) + '"/>';
      } else {
        g = '<rect x="7" y="9" width="26" height="24" fill="' + c2 + '"/><rect x="12" y="15" width="5" height="6" fill="' + c1 + '"/><rect x="23" y="15" width="5" height="6" fill="' + c1 + '"/><rect x="14" y="26" width="12" height="3" fill="' + c3 + '"/>';
      }
      return '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><rect width="40" height="40" fill="' + c1 + '"/>' + g + '</svg>';
    };

    const items = [];
    for (let i = 0; i < total; i += 1) {
      const hue = rnd() * 360;
      const a = document.createElement('a');
      const name = pick(ADJ) + ' ' + pick(NOUN);
      const year = 2009 + Math.floor(rnd() * 18);
      a.className = 'ik-dense-thumb-grid__thumb';
      a.href = '#';
      a.setAttribute('aria-label', name + ', ' + year);
      a.innerHTML = art(hue);
      a.dataset.name = name;
      a.dataset.year = String(year);
      a.dataset.hue = String(Math.round(hue));
      a.dataset.no = String(i + 1).padStart(3, '0');
      items.push(a);
    }

    const say = (a) => {
      status.textContent = '';
      const b = document.createElement('b');
      b.textContent = 'projects/' + a.dataset.name.replace(' ', '-') + '/';
      status.append(b, '  #' + a.dataset.no + '  made ' + a.dataset.year);
    };
    grid.addEventListener('mouseover', (e) => { const a = e.target.closest('a'); if (a) say(a); });
    grid.addEventListener('focusin', (e) => { const a = e.target.closest('a'); if (a) say(a); });
    grid.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); });

    const modes = {
      year: (a, b) => Number(a.dataset.year) - Number(b.dataset.year) || Number(a.dataset.no) - Number(b.dataset.no),
      hue: (a, b) => Number(a.dataset.hue) - Number(b.dataset.hue),
      shuffle: () => Math.random() - 0.5,
    };
    const buttons = root.querySelectorAll('[data-ik-sort]');
    const sortBy = (mode) => {
      items.sort(modes[mode]);
      const frag = document.createDocumentFragment();
      items.forEach((a) => frag.appendChild(a));
      grid.appendChild(frag);
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikSort === mode)));
    };
    buttons.forEach((b) => b.addEventListener('click', () => sortBy(b.dataset.ikSort)));

    const setSize = (v) => root.style.setProperty('--ik-size', v + 'px');
    slider.addEventListener('input', () => {
      setSize(slider.value);
      try { localStorage.setItem(KEY, slider.value); } catch (err) { /* ignore */ }
    });
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (saved >= 40 && saved <= 110) { slider.value = String(saved); setSize(saved); }
    } catch (err) { /* ignore */ }

    sortBy('year');
  });
})();
