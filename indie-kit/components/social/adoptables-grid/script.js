(() => {
  'use strict';
  const KEY = 'ik:adoptables-grid';

  document.querySelectorAll('.ik-adoptables-grid').forEach((root) => {
    const P = 'ik-adoptables-grid__';
    const pets = [...root.querySelectorAll('.' + P + 'pet')];
    const family = root.querySelector('.' + P + 'family');
    const code = root.querySelector('.' + P + 'code');
    const status = root.querySelector('.' + P + 'status');
    const copy = root.querySelector('.' + P + 'copy:not([data-ik-action])');
    const reset = root.querySelector('[data-ik-action="reset"]');
    if (!pets.length || !code) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    let adopted = [];
    try { adopted = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (err) { adopted = []; }
    let lastId = adopted[adopted.length - 1] || '';

    const say = (t) => { if (status) status.textContent = t; };
    const snippet = (pet) => `<a href="#" class="adopted-pal" data-pal="${pet.dataset.ikId}" title="${pet.dataset.ikName}, adopted with love">${pet.dataset.ikName}</a>`;
    const paint = () => {
      pets.forEach((pet) => {
        const on = adopted.indexOf(pet.dataset.ikId) > -1;
        pet.classList.toggle(P + 'pet--adopted', on);
        const btn = pet.querySelector('.' + P + 'btn');
        btn.setAttribute('aria-pressed', String(on));
        btn.textContent = on ? 'show code' : 'adopt me!';
      });
      const names = pets.filter((p) => adopted.indexOf(p.dataset.ikId) > -1).map((p) => p.dataset.ikName);
      family.textContent = names.length ? names.join(', ') : 'nobody yet';
      const current = pets.find((p) => p.dataset.ikId === lastId);
      code.value = current && adopted.indexOf(lastId) > -1 ? snippet(current) : '';
    };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(adopted)); } catch (err) { /* ignore */ } };

    pets.forEach((pet) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = P + 'btn';
      btn.setAttribute('aria-label', `Adopt ${pet.dataset.ikName}`);
      pet.appendChild(btn);
      btn.addEventListener('click', () => {
        const id = pet.dataset.ikId;
        if (adopted.indexOf(id) === -1) {
          adopted.push(id);
          save();
          say(`${pet.dataset.ikName} is yours now. Look after them.`);
          if (!reduce.matches) {
            pet.classList.add(P + 'pet--hop');
            setTimeout(() => pet.classList.remove(P + 'pet--hop'), 1100);
          }
        } else {
          say(`Here is ${pet.dataset.ikName}'s code again.`);
        }
        lastId = id;
        paint();
      });
    });
    if (reset) {
      reset.addEventListener('click', () => { adopted = []; lastId = ''; save(); paint(); say('All the pals went back to the centre.'); });
    }
    if (copy) {
      copy.addEventListener('click', () => {
        if (!code.value) { say('Adopt a pal first.'); return; }
        code.focus();
        code.select();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code.value).then(() => say('Copied! Paste it on your page.'), () => say('Selected. Press Ctrl+C to copy.'));
        } else {
          say('Selected. Press Ctrl+C to copy.');
        }
      });
    }
    paint();
  });
})();
