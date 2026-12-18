(() => {
  'use strict';
  const KEY = 'ik:plain-link-column-mood-blinkies';

  document.querySelectorAll('.ik-plain-link-column-mood-blinkies').forEach((root) => {
    const text = root.querySelector('.ik-plain-link-column-mood-blinkies__moodtext');
    const face = root.querySelector('.ik-plain-link-column-mood-blinkies__face');
    const buttons = [...root.querySelectorAll('.ik-plain-link-column-mood-blinkies__moodpick button')];

    const setMood = (name, save) => {
      const btn = buttons.find((b) => b.dataset.mood === name) || buttons[0];
      if (!btn) return;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (text) text.textContent = btn.dataset.mood;
      if (face) face.textContent = btn.dataset.face;
      if (save) {
        try { localStorage.setItem(KEY + ':mood', btn.dataset.mood); } catch (err) { /* private mode */ }
      }
    };
    buttons.forEach((b) => b.addEventListener('click', () => setMood(b.dataset.mood, true)));
    try { setMood(localStorage.getItem(KEY + ':mood') || 'cosy', false); } catch (err) { setMood('cosy', false); }

    // temperature line: tap the unit button to flip between Celsius and Fahrenheit
    const deg = root.querySelector('.ik-plain-link-column-mood-blinkies__degrees');
    const unit = root.querySelector('.ik-plain-link-column-mood-blinkies__unit');
    let celsius = true;
    if (deg && unit) {
      unit.addEventListener('click', () => {
        celsius = !celsius;
        deg.textContent = celsius ? '11\u00b0C' : '52\u00b0F';
      });
    }

    // link-me box: select the snippet so it is one copy away
    const code = root.querySelector('.ik-plain-link-column-mood-blinkies__code');
    const copy = root.querySelector('.ik-plain-link-column-mood-blinkies__copy');
    if (code && copy) {
      copy.addEventListener('click', () => {
        code.focus();
        code.select();
        copy.textContent = 'selected! now copy it';
      });
    }
  });
})();
