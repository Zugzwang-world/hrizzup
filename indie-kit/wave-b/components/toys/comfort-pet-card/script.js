(() => {
  'use strict';

  const ROOT = 'ik-comfort-pet-card';
  const KEY = 'ik:comfort-pet-card:count';
  const MAX = 5;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const lines = {
    pat: ['{name} leans into your finger. Cool and a bit damp.', '{name} does a happy little toe-curl.'],
    hum: ['{name} sways along, slightly off the beat.', '{name} has requested the one about the puddle again.'],
    tuck: ['{name} is tucked under a moss blanket. Shh.', '{name} is dreaming about very small beetles.']
  };
  const floats = { pat: '\u2665', hum: '\u266A', tuck: 'z' };

  const readCount = () => {
    try {
      const n = parseInt(window.localStorage.getItem(KEY) || '0', 10);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (err) {
      return 0;
    }
  };

  const saveCount = (n) => {
    try {
      window.localStorage.setItem(KEY, String(n));
    } catch (err) {
      /* storage blocked: the total resets next visit */
    }
  };

  document.querySelectorAll('.' + ROOT).forEach((root) => {
    const name = root.getAttribute('data-ik-name') || 'Pip';
    const hearts = root.querySelector('.' + ROOT + '__hearts');
    const level = root.querySelector('.' + ROOT + '__level');
    const says = root.querySelector('.' + ROOT + '__says');
    const countEl = root.querySelector('.' + ROOT + '__count');
    const floatEl = root.querySelector('.' + ROOT + '__float');
    let comfort = 0;
    let total = readCount();
    let turn = 0;
    let timer = 0;
    let floatTimer = 0;

    const render = () => {
      if (hearts) {
        hearts.textContent = '';
        for (let i = 0; i < MAX; i += 1) {
          const h = document.createElement(i < comfort ? 'b' : 'span');
          h.textContent = '\u2665';
          hearts.appendChild(h);
        }
      }
      if (level) level.textContent = 'comfort: ' + comfort + ' of ' + MAX;
      if (countEl) countEl.textContent = String(total);
      root.classList.toggle(ROOT + '--happy', comfort >= 3);
    };

    const showFloat = (symbol) => {
      if (!floatEl) return;
      floatEl.classList.remove(ROOT + '__float--go');
      floatEl.textContent = symbol;
      void floatEl.offsetWidth;
      floatEl.classList.add(ROOT + '__float--go');
      window.clearTimeout(floatTimer);
      floatTimer = window.setTimeout(() => {
        floatEl.classList.remove(ROOT + '__float--go');
        floatEl.textContent = '';
      }, 1500);
    };

    root.querySelectorAll('.' + ROOT + '__btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gesture = btn.getAttribute('data-ik-gesture') || 'pat';
        comfort = Math.min(MAX, comfort + 1);
        total += 1;
        turn += 1;
        saveCount(total);
        const options = lines[gesture] || lines.pat;
        let text = options[turn % options.length].replace('{name}', name);
        if (comfort === MAX && gesture !== 'tuck') text += ' Fully comforted!';
        if (says) says.textContent = text;
        root.classList.toggle(ROOT + '--asleep', gesture === 'tuck');
        showFloat(floats[gesture] || floats.pat);
        if (!reduceMotion.matches && gesture !== 'tuck') {
          root.classList.remove(ROOT + '--wiggle');
          window.clearTimeout(timer);
          void root.offsetWidth;
          root.classList.add(ROOT + '--wiggle');
          timer = window.setTimeout(() => root.classList.remove(ROOT + '--wiggle'), 600);
        }
        render();
      });
    });

    render();
  });
})();
