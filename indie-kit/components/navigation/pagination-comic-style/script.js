(() => {
  'use strict';
  const KEY = 'ik:pagination-comic-style';
  const NS = 'http://www.w3.org/2000/svg';

  // [title, [ [background, [who is in the panel], speaker, [lines]] x3 ]]
  const PAGES = [
    ['The Lamp', [
      ['#ffe9a8', ['gus', 'moth'], 'moth', ['Is that a sun?']],
      ['#ffe9a8', ['gus', 'moth'], 'gus', ['It is a lamp.', 'I pay the bill.']],
      ['#ffd27a', ['gus', 'moth'], 'moth', ['I will orbit', 'it anyway.']]]],
    ['Soup', [
      ['#cfe8f2', ['gus'], 'gus', ['I made soup.']],
      ['#cfe8f2', ['gus', 'moth'], 'moth', ['It is mostly', 'water.']],
      ['#b6dcec', ['gus', 'moth'], 'gus', ['That is the', 'secret.']]]],
    ['Rain', [
      ['#9fb3c8', ['moth'], 'moth', ['It is raining.']],
      ['#9fb3c8', ['gus', 'moth'], 'gus', ['I like rain.', 'I am a potato.']],
      ['#8aa0b8', ['gus', 'moth'], 'moth', ['Fair point.']]]],
    ['The Big Question', [
      ['#f2d3e4', ['gus', 'moth'], 'gus', ['Do you ever', 'feel small?']],
      ['#f2d3e4', ['gus', 'moth'], 'moth', ['I am a moth.', 'Always.']],
      ['#e8bcd6', ['gus', 'moth'], 'gus', ['Thank you.', 'That helped.']]]],
    ['Birthday', [
      ['#d6efc4', ['gus'], 'gus', ['Today I am', 'one year old.']],
      ['#d6efc4', ['gus', 'moth'], 'moth', ['I brought you', 'a crumb.']],
      ['#c2e5a8', ['gus', 'moth'], 'gus', ['Best party', 'ever.']]]],
    ['Night Shift', [
      ['#3b3f6e', ['moth'], 'moth', ['The lamp is off.']],
      ['#3b3f6e', ['gus', 'moth'], 'gus', ['I am the lamp', 'now.']],
      ['#4d5290', ['gus', 'moth'], 'moth', ['You glow a', 'little.']]]]
  ];

  const el = (name, attrs, parent) => {
    const n = document.createElementNS(NS, name);
    Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
    if (parent) parent.appendChild(n);
    return n;
  };

  const drawGus = (g, x, y) => {
    el('ellipse', { cx: x, cy: y, rx: 27, ry: 22, fill: '#c9985a', stroke: '#1d1409', 'stroke-width': 2.5 }, g);
    el('circle', { cx: x + 12, cy: y + 8, r: 2.5, fill: '#a07038' }, g);
    el('circle', { cx: x - 15, cy: y + 10, r: 2, fill: '#a07038' }, g);
    [-9, 9].forEach((dx) => {
      el('circle', { cx: x + dx, cy: y - 5, r: 5, fill: '#fff', stroke: '#1d1409', 'stroke-width': 1.5 }, g);
      el('circle', { cx: x + dx + 1, cy: y - 4, r: 2, fill: '#1d1409' }, g);
    });
    el('path', { d: 'M' + (x - 7) + ' ' + (y + 7) + ' q7 6 14 0', fill: 'none', stroke: '#1d1409', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
  };

  const drawMoth = (g, x, y) => {
    el('ellipse', { cx: x - 15, cy: y - 4, rx: 15, ry: 11, fill: '#c9b8e4', stroke: '#1d1409', 'stroke-width': 2, transform: 'rotate(-20 ' + (x - 15) + ' ' + (y - 4) + ')' }, g);
    el('ellipse', { cx: x + 15, cy: y - 4, rx: 15, ry: 11, fill: '#c9b8e4', stroke: '#1d1409', 'stroke-width': 2, transform: 'rotate(20 ' + (x + 15) + ' ' + (y - 4) + ')' }, g);
    el('ellipse', { cx: x, cy: y, rx: 7, ry: 14, fill: '#6b5a52', stroke: '#1d1409', 'stroke-width': 2 }, g);
    el('path', { d: 'M' + (x - 3) + ' ' + (y - 13) + ' q-6 -10 -10 -9 M' + (x + 3) + ' ' + (y - 13) + ' q6 -10 10 -9', fill: 'none', stroke: '#1d1409', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, g);
    [-3, 3].forEach((dx) => el('circle', { cx: x + dx, cy: y - 5, r: 1.8, fill: '#fff' }, g));
  };

  const drawPanel = (data) => {
    const [bg, who, speaker, lines] = data;
    const svg = el('svg', { viewBox: '0 0 200 150', class: 'ik-pagination-comic-style__panel', role: 'img', 'aria-label': speaker + ' says: ' + lines.join(' ') });
    el('rect', { width: 200, height: 150, fill: bg }, svg);
    el('rect', { y: 118, width: 200, height: 32, fill: 'rgba(29,20,9,0.22)' }, svg);
    const spots = { gus: [58, 98], moth: [146, 84] };
    who.forEach((c) => (c === 'gus' ? drawGus : drawMoth)(svg, spots[c][0], spots[c][1]));
    const h = lines.length * 14 + 10;
    const tx = spots[speaker][0] + (speaker === 'moth' ? -4 : 6);
    el('rect', { x: 8, y: 8, width: 184, height: h, rx: 10, fill: '#fff', stroke: '#1d1409', 'stroke-width': 2.5 }, svg);
    el('path', { d: 'M' + (tx - 8) + ' ' + (8 + h) + ' L' + tx + ' ' + (8 + h + 14) + ' L' + (tx + 8) + ' ' + (8 + h) + ' Z', fill: '#fff', stroke: '#1d1409', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, svg);
    el('rect', { x: tx - 6, y: 5 + h, width: 12, height: 6, fill: '#fff' }, svg);
    lines.forEach((ln, i) => {
      const t = el('text', { x: 100, y: 8 + 19 + i * 14, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 'bold', 'font-family': '"Comic Sans MS", "Comic Neue", cursive', fill: '#1d1409' }, svg);
      t.textContent = ln;
    });
    return svg;
  };

  document.querySelectorAll('.ik-pagination-comic-style').forEach((root) => {
    const strip = root.querySelector('.ik-pagination-comic-style__strip');
    const caption = root.querySelector('.ik-pagination-comic-style__caption');
    const archive = root.querySelector('.ik-pagination-comic-style__archive');
    const btn = (name) => root.querySelector('[data-go="' + name + '"]');
    const last = PAGES.length - 1;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let index = Math.min(last, Math.max(0, (parseInt(root.dataset.ikStart, 10) || last + 1) - 1));
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (saved >= 0 && saved <= last) index = saved;
    } catch (err) { /* private mode */ }

    const entries = PAGES.map((p, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-pagination-comic-style__entry';
      b.textContent = '#' + String(i + 1).padStart(2, '0') + '  ' + p[0];
      b.addEventListener('click', () => show(i));
      li.appendChild(b);
      archive.appendChild(li);
      return b;
    });

    function show(i) {
      index = i;
      strip.textContent = '';
      PAGES[i][1].forEach((p) => strip.appendChild(drawPanel(p)));
      caption.textContent = 'Page ' + (i + 1) + ' of ' + PAGES.length + ' - ' + PAGES[i][0];
      btn('first').disabled = i === 0;
      btn('prev').disabled = i === 0;
      btn('next').disabled = i === last;
      btn('last').disabled = i === last;
      entries.forEach((b, n) => { if (n === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      if (!reduce) {
        strip.classList.remove('is-turning');
        void strip.offsetWidth;
        strip.classList.add('is-turning');
      }
      try { localStorage.setItem(KEY, String(i)); } catch (err) { /* ignore */ }
    }

    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-go]');
      if (!b || b.disabled) return;
      const go = b.dataset.go;
      if (go === 'first') show(0);
      else if (go === 'prev') show(index - 1);
      else if (go === 'next') show(index + 1);
      else if (go === 'last') show(last);
      else if (go === 'archive') {
        archive.hidden = !archive.hidden;
        b.setAttribute('aria-expanded', archive.hidden ? 'false' : 'true');
      }
    });
    root.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft' && index > 0) show(index - 1);
      else if (e.key === 'ArrowRight' && index < last) show(index + 1);
    });
    show(index);
  });
})();
