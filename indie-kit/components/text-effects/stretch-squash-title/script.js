(() => {
  'use strict';

  document.querySelectorAll('.ik-stretch-squash-title').forEach((root) => {
    const title = root.querySelector('[data-ik-split]');
    const range = root.querySelector('.ik-stretch-squash-title__range');
    const btn = root.querySelector('.ik-stretch-squash-title__btn');
    if (!title) return;

    // Split into words, then letters, so each letter can squash on its own beat.
    const text = title.textContent.trim();
    title.setAttribute('aria-label', text);
    title.textContent = '';
    let index = 0;
    text.split(/\s+/).forEach((word) => {
      const w = document.createElement('span');
      w.className = 'ik-stretch-squash-title__word';
      w.setAttribute('aria-hidden', 'true');
      [...word].forEach((ch) => {
        const s = document.createElement('span');
        s.className = 'ik-stretch-squash-title__ch';
        s.style.setProperty('--ik-i', String(index));
        s.textContent = ch;
        index += 1;
        const boing = () => {
          s.classList.remove('ik-stretch-squash-title__ch--boing');
          void s.offsetWidth;
          s.classList.add('ik-stretch-squash-title__ch--boing');
        };
        s.addEventListener('pointerenter', boing);
        s.addEventListener('animationend', (e) => {
          if (e.animationName.endsWith('boing')) s.classList.remove('ik-stretch-squash-title__ch--boing');
        });
        w.appendChild(s);
      });
      title.appendChild(w);
    });

    const start = parseFloat(root.dataset.ikStretch);
    if (!Number.isNaN(start)) root.style.setProperty('--ik-stretch', String(start));
    if (range) {
      range.addEventListener('input', () => root.style.setProperty('--ik-stretch', range.value));
    }
    if (btn) {
      btn.addEventListener('click', () => {
        const still = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(still));
        btn.textContent = still ? 'Wobble again' : 'Hold still';
        root.classList.toggle('ik-stretch-squash-title--still', still);
      });
    }
  });
})();
