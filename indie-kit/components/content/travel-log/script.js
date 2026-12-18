(() => {
  'use strict';
  const KEY = 'ik:travel-log';

  document.querySelectorAll('.ik-travel-log').forEach((root) => {
    const tpl = root.querySelector('.ik-travel-log__data');
    const stops = tpl ? [...tpl.content.children].map((el) => ({
      place: el.dataset.place,
      when: el.dataset.when,
      pos: (el.dataset.pos || '50,50').split(',').map(Number),
      rating: Math.max(0, Math.min(5, parseInt(el.dataset.rating, 10) || 0)),
      text: el.textContent.trim(),
    })) : [];
    if (!stops.length) return;
    const pins = [...root.querySelectorAll('.ik-travel-log__pin')];
    const list = [...root.querySelectorAll('.ik-travel-log__stop')];
    const place = root.querySelector('.ik-travel-log__place');
    const when = root.querySelector('.ik-travel-log__when');
    const text = root.querySelector('.ik-travel-log__text');
    const rating = root.querySelector('.ik-travel-log__rating');
    let current = 0;

    try {
      const s = parseInt(localStorage.getItem(KEY), 10);
      if (s >= 0 && s < stops.length) current = s;
    } catch (err) { current = 0; }

    pins.forEach((p, i) => {
      const li = p.parentElement;
      if (stops[i]) {
        li.style.left = `${stops[i].pos[0]}%`;
        li.style.top = `${stops[i].pos[1]}%`;
      }
      p.dataset.n = String(i + 1);
    });

    const show = (i, flip) => {
      current = i;
      const s = stops[i];
      place.textContent = s.place;
      when.textContent = s.when;
      text.textContent = s.text;
      rating.textContent = '\u2605'.repeat(s.rating) + '\u2606'.repeat(5 - s.rating);
      rating.setAttribute('aria-label', `${s.rating} out of 5`);
      pins.forEach((p, n) => p.setAttribute('aria-pressed', String(n === i)));
      list.forEach((b, n) => { if (n === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      if (flip) {
        root.classList.remove('is-flip');
        void root.offsetWidth;
        root.classList.add('is-flip');
      }
      try { localStorage.setItem(KEY, String(i)); } catch (err) { /* ignore */ }
    };

    pins.forEach((p, i) => p.addEventListener('click', () => show(i, true)));
    list.forEach((b, i) => b.addEventListener('click', () => show(i, true)));
    show(current, false);
  });
})();
