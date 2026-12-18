(() => {
  'use strict';
  const KEY = 'ik:cheat-code-typing';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const LABEL = {
    rain: 'It is raining stars.',
    disco: 'The moth is dancing. Colours are rotating.',
    ghost: 'Some polite ghosts drift through.',
    tilt: 'The whole cabinet tilts. Do not nudge it again.'
  };

  document.querySelectorAll('.ik-cheat-code-typing').forEach((root) => {
    const codes = (root.dataset.ikCodes || 'rain').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    const fx = root.querySelector('.ik-cheat-code-typing__fx');
    const typed = root.querySelector('.ik-cheat-code-typing__typed');
    const status = root.querySelector('.ik-cheat-code-typing__status');
    const form = root.querySelector('.ik-cheat-code-typing__form');
    const input = root.querySelector('.ik-cheat-code-typing__input');
    if (!fx || !typed || !status || !form || !input) return;

    const found = new Set();
    try {
      JSON.parse(localStorage.getItem(KEY) || '[]').forEach((c) => { if (codes.includes(c)) found.add(c); });
    } catch (err) { /* private mode: start fresh */ }

    let buffer = '';
    let bufferTimer = 0;
    let fxTimer = 0;

    const mark = (code) => {
      const row = root.querySelector(`.ik-cheat-code-typing__code[data-code="${code}"]`);
      if (!row) return;
      row.classList.add('is-found');
      row.querySelector('.ik-cheat-code-typing__word').textContent = code;
    };
    const count = () => {
      status.textContent = `${found.size} of ${codes.length} codes found.`;
    };
    found.forEach(mark);
    count();

    const spawn = (glyphs, n, cls) => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      for (let i = 0; i < n; i += 1) {
        const bit = document.createElement('span');
        bit.className = `ik-cheat-code-typing__bit${cls ? ` ${cls}` : ''}`;
        bit.textContent = glyphs[i % glyphs.length];
        bit.style.left = `${Math.round(Math.random() * (w - 30))}px`;
        if (cls) bit.style.top = `${Math.round(30 + Math.random() * (h - 100))}px`;
        bit.style.setProperty('--ik-drop', `${cls ? w + 80 : h + 60}px`);
        bit.style.setProperty('--ik-fall', `${(cls ? 5 : 2) + Math.random() * 2.5}s`);
        bit.style.animationDelay = `${(Math.random() * 1.2).toFixed(2)}s`;
        fx.appendChild(bit);
        setTimeout(() => bit.remove(), 8500);
      }
    };

    const run = (code) => {
      root.classList.remove('is-disco', 'is-tilt');
      clearTimeout(fxTimer);
      if (code === 'rain') spawn(['\u2605', '\u2726', '\u2606', '\u2727'], reduce.matches ? 6 : 28);
      if (code === 'ghost') spawn(['\u{1F47B}', '\u{1F47B}', '\u{1F47B}'], 3, 'ik-cheat-code-typing__bit--ghost');
      if (code === 'disco') root.classList.add('is-disco');
      if (code === 'tilt') root.classList.add('is-tilt');
      fxTimer = setTimeout(() => root.classList.remove('is-disco', 'is-tilt'), 4000);
      const fresh = !found.has(code);
      found.add(code);
      mark(code);
      try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch (err) { /* ignore */ }
      status.textContent = `${LABEL[code] || 'Code accepted.'} ${found.size} of ${codes.length} codes found${fresh ? '.' : '. (again!)'}`;
    };

    const check = (text) => {
      const hit = codes.find((c) => text.endsWith(c));
      if (hit) {
        buffer = '';
        typed.textContent = '';
        run(hit);
        return true;
      }
      return false;
    };

    document.addEventListener('keydown', (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.key.length !== 1) return;
      const t = ev.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      buffer = (buffer + ev.key.toLowerCase()).slice(-12);
      typed.textContent = buffer;
      clearTimeout(bufferTimer);
      bufferTimer = setTimeout(() => { buffer = ''; typed.textContent = ''; }, 2500);
      check(buffer);
    });

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const word = input.value.trim().toLowerCase();
      input.value = '';
      if (!word) return;
      if (!check(word)) status.textContent = `"${word}" did nothing. The moth shrugs.`;
    });
  });
})();
