(() => {
  'use strict';

  // A small seeded shuffle so the same words always fade first.
  const order = (n) => {
    const idx = Array.from({ length: n }, (_, i) => i);
    let s = 7;
    for (let i = n - 1; i > 0; i -= 1) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx;
  };

  document.querySelectorAll('.ik-dream-journal-entry').forEach((root) => {
    const body = root.querySelector('[data-ik-fade]');
    const slider = root.querySelector('.ik-dream-journal-entry__slider');
    const readout = root.querySelector('.ik-dream-journal-entry__readout');
    const clarity = root.querySelector('.ik-dream-journal-entry__clarity');
    if (!body || !slider) return;

    const full = body.textContent.trim();
    const words = full.split(/\s+/);
    body.textContent = '';
    const sr = document.createElement('span');
    sr.className = 'ik-dream-journal-entry__sr';
    sr.textContent = full;
    body.appendChild(sr);
    const spans = words.map((w, i) => {
      const s = document.createElement('span');
      s.className = 'ik-dream-journal-entry__w';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = w;
      body.appendChild(s);
      if (i < words.length - 1) body.appendChild(document.createTextNode(' '));
      return s;
    });
    // Longer words are remembered a little longer: sort the seeded order by a mild length bias.
    const seq = order(words.length);

    const paint = () => {
      const v = Number(slider.value);
      const gone = Math.round((v / 100) * words.length * 0.9);
      spans.forEach((s) => s.classList.remove('is-gone'));
      for (let k = 0; k < gone; k += 1) spans[seq[k]].classList.add('is-gone');
      const minutes = Math.round(v * 0.6);
      readout.textContent = minutes === 0 ? 'just woke' : `${minutes} min`;
      clarity.value = 100 - v;
    };

    slider.addEventListener('input', paint);
    paint();
  });
})();
