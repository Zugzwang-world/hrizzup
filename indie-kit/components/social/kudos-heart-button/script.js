(() => {
  'use strict';
  const KEY = 'ik:kudos-heart-button';

  document.querySelectorAll('.ik-kudos-heart-button').forEach((root) => {
    const btn = root.querySelector('.ik-kudos-heart-button__btn');
    const num = root.querySelector('.ik-kudos-heart-button__num');
    const mine = root.querySelector('.ik-kudos-heart-button__mine');
    const undo = root.querySelector('.ik-kudos-heart-button__undo');
    const float = root.querySelector('.ik-kudos-heart-button__float');
    const start = parseInt(root.dataset.ikStart, 10) || 0;
    const max = parseInt(root.dataset.ikMax, 10) || 10;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let given = 0;
    try { given = Math.min(max, parseInt(localStorage.getItem(KEY), 10) || 0); } catch (err) { given = 0; }

    const paint = () => {
      num.textContent = String(start + given);
      root.classList.toggle('is-given', given > 0);
      undo.hidden = given === 0;
      if (given === 0) mine.textContent = `tap the heart. you can tap it up to ${max} times!`;
      else if (given >= max) mine.textContent = `${given} of ${max}: that's your lot. you're a legend.`;
      else mine.textContent = `you gave ${given} of ${max}. keep going?`;
    };
    const save = () => { try { localStorage.setItem(KEY, String(given)); } catch (err) { /* ignore */ } };

    btn.addEventListener('click', () => {
      if (given >= max) return;
      given += 1;
      save();
      paint();
      if (reduced) return;
      root.classList.remove('is-pop');
      void root.offsetWidth;
      root.classList.add('is-pop');
      const bit = document.createElement('span');
      bit.className = 'ik-kudos-heart-button__bit';
      bit.textContent = '\u2665';
      bit.style.setProperty('--ik-dx', `${Math.round(Math.random() * 60 - 30)}px`);
      float.appendChild(bit);
      setTimeout(() => bit.remove(), 1000);
    });
    undo.addEventListener('click', () => {
      given = 0;
      save();
      paint();
      btn.focus();
    });
    paint();
  });
})();
