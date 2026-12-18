(() => {
  'use strict';
  const KEY = 'ik:consent-gate-yes-button';
  const ASKS = [
    ['This site contains long sentences, soft sadness and several cats. Do you agree to read it?', 'There is no other button. This is the whole menu.'],
    ['Do you consent to being shown poems that do not rhyme?', 'Your answer is kept nowhere except this one browser.'],
    ['Do you consent to a small amount of lowercase?', 'It is mostly for atmosphere.'],
    ['Last one. Do you consent to feeling slightly better afterwards?', 'No pressure. Well, a little pressure.'],
  ];

  document.querySelectorAll('.ik-consent-gate-yes-button').forEach((root) => {
    const q = root.querySelector('[data-ik-question]');
    const fine = root.querySelector('[data-ik-fine]');
    const yes = root.querySelector('[data-ik-yes]');
    const inside = root.querySelector('[data-ik-inside]');
    const card = root.querySelector('.ik-consent-gate-yes-button__card');
    const steps = root.querySelector('.ik-consent-gate-yes-button__steps');
    const withdraw = root.querySelector('[data-ik-withdraw]');
    let step = 0;

    ASKS.forEach(() => steps.appendChild(document.createElement('li')));

    const ask = () => {
      q.textContent = ASKS[step][0];
      fine.textContent = ASKS[step][1];
      [...steps.children].forEach((li, i) => { if (i < step) li.setAttribute('data-done', ''); else li.removeAttribute('data-done'); });
    };
    const open = (focus) => {
      card.hidden = true;
      yes.hidden = true;
      steps.hidden = true;
      inside.hidden = false;
      if (focus) inside.querySelector('a').focus();
    };
    const close = () => {
      step = 0;
      card.hidden = false;
      yes.hidden = false;
      steps.hidden = false;
      inside.hidden = true;
      ask();
      yes.focus();
    };

    yes.addEventListener('click', () => {
      step += 1;
      if (step >= ASKS.length) {
        try { localStorage.setItem(KEY, 'yes'); } catch (err) { /* works without storing */ }
        open(true);
      } else {
        ask();
      }
    });
    withdraw.addEventListener('click', () => {
      try { localStorage.removeItem(KEY); } catch (err) { /* nothing stored */ }
      close();
    });
    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

    ask();
    try {
      if (localStorage.getItem(KEY) === 'yes') open(false);
    } catch (err) { /* ask every time */ }
  });
})();
