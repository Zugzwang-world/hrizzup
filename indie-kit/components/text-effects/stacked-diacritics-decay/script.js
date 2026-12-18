(() => {
  'use strict';
  // Combining marks: above (0300-0315), below (0316-0333), through (0334-0338).
  const UP = []; const DOWN = []; const MID = [0x334, 0x335, 0x336, 0x337, 0x338];
  for (let c = 0x300; c <= 0x315; c++) UP.push(c);
  for (let c = 0x316; c <= 0x333; c++) DOWN.push(c);

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  document.querySelectorAll('.ik-stacked-diacritics-decay').forEach((root) => {
    const seed = parseInt(root.dataset.ikSeed, 10) || 7;
    const range = root.querySelector('.ik-stacked-diacritics-decay__range');
    const cleanBtn = root.querySelector('.ik-stacked-diacritics-decay__clean');
    const blocks = Array.from(root.querySelectorAll('[data-ik-corrupt]'));
    const words = [];

    function corrupt(word, level, rand) {
      if (level === 0) return word;
      let out = '';
      for (const ch of word) {
        out += ch;
        if (!/[A-Za-z0-9]/.test(ch)) continue;
        const n = Math.round(rand() * level * 1.6);
        for (let i = 0; i < n; i++) {
          const r = rand();
          const pool = r < 0.45 ? UP : r < 0.85 ? DOWN : MID;
          out += String.fromCodePoint(pool[Math.floor(rand() * pool.length)]);
        }
      }
      return out;
    }

    // split every block into word spans once; the clean text stays in data-clean and in a hidden label
    blocks.forEach((el) => {
      const plain = el.textContent.trim();
      el.setAttribute('aria-label', plain);
      el.textContent = '';
      plain.split(/(\s+)/).forEach((part) => {
        if (/^\s+$/.test(part) || part === '') { el.appendChild(document.createTextNode(part)); return; }
        const s = document.createElement('span');
        s.className = 'ik-stacked-diacritics-decay__word';
        s.setAttribute('aria-hidden', 'true');
        s.dataset.clean = part;
        el.appendChild(s);
        words.push(s);
      });
    });

    function render() {
      const level = parseInt(range.value, 10);
      const clean = cleanBtn.getAttribute('aria-pressed') === 'true';
      const rand = rng(seed + level * 101);
      words.forEach((w) => {
        w.dataset.bad = corrupt(w.dataset.clean, level, rand);
        w.textContent = clean ? w.dataset.clean : w.dataset.bad;
      });
    }
    root.addEventListener('pointerover', (e) => {
      const w = e.target.closest('.ik-stacked-diacritics-decay__word');
      if (w) w.textContent = w.dataset.clean;
    });
    root.addEventListener('pointerout', (e) => {
      const w = e.target.closest('.ik-stacked-diacritics-decay__word');
      if (w && cleanBtn.getAttribute('aria-pressed') !== 'true') w.textContent = w.dataset.bad;
    });
    root.addEventListener('click', (e) => {
      const w = e.target.closest('.ik-stacked-diacritics-decay__word');
      if (!w) return;
      w.classList.add('is-clear');
      w.textContent = w.dataset.clean;
      setTimeout(() => { w.classList.remove('is-clear'); if (cleanBtn.getAttribute('aria-pressed') !== 'true') w.textContent = w.dataset.bad; }, 1500);
    });
    range.value = String(parseInt(root.dataset.ikLevel, 10) || 0);
    range.addEventListener('input', render);
    cleanBtn.addEventListener('click', () => {
      cleanBtn.setAttribute('aria-pressed', String(cleanBtn.getAttribute('aria-pressed') !== 'true'));
      cleanBtn.textContent = cleanBtn.getAttribute('aria-pressed') === 'true' ? 'Corrupt again' : 'Read clean';
      render();
    });
    render();
  });
})();
