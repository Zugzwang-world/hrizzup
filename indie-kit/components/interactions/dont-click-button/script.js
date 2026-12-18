(() => {
  'use strict';

  const LINES = [
    'Nothing is happening. Please keep it that way.',
    'Hey. The sign says do not. You read it. I watched you read it.',
    'That was a click. I counted. The panel counted too.',
    'Oh no, it is getting bigger. This is what you wanted?',
    'The button is nervous and has started to leave. Try and catch it.',
    'ALARM. (The alarms are two small lamps. It is fine. It is all fine.)',
    'You have the patience of a saint and the manners of a cat.',
    'FINE. You win. Here is a gold star. It is yours. Please go outside.'
  ];
  const CAPS = ['Do not click', 'Please stop', 'I mean it', 'Oh no', 'Catch me', 'ALARM', 'tiny now', 'ok :)'];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-dont-click-button').forEach((root) => {
    const btn = root.querySelector('.ik-dont-click-button__btn');
    const cap = root.querySelector('.ik-dont-click-button__cap');
    const say = root.querySelector('.ik-dont-click-button__say');
    const count = root.querySelector('.ik-dont-click-button__count b');
    const reset = root.querySelector('.ik-dont-click-button__reset');
    const well = root.querySelector('.ik-dont-click-button__well');
    if (!btn || !cap || !say || !count || !reset || !well) return;

    const last = LINES.length - 1;
    let presses = 0;
    let dodges = 0;

    const setStage = (stage) => {
      root.dataset.stage = String(stage);
      cap.textContent = CAPS[stage];
      say.textContent = LINES[stage];
      btn.style.removeProperty('--ik-dx');
      btn.style.removeProperty('--ik-dy');
      dodges = 0;
    };

    btn.addEventListener('click', () => {
      if (presses >= 7) return;
      presses += 1;
      count.textContent = String(presses);
      setStage(Math.min(presses, last));
      if (presses >= 7) {
        btn.setAttribute('aria-disabled', 'true');
        reset.hidden = false;
        reset.focus();
      }
    });

    // Mouse users get chased for a moment; keyboard users never do.
    btn.addEventListener('pointerenter', (ev) => {
      const stage = Number(root.dataset.stage);
      if (ev.pointerType !== 'mouse' || reduce.matches) return;
      if ((stage !== 4 && stage !== 5) || dodges >= 3) return;
      dodges += 1;
      const rx = (well.clientWidth - btn.offsetWidth) / 2 - 8;
      const ry = (well.clientHeight - btn.offsetHeight) / 2;
      const sign = dodges % 2 ? 1 : -1;
      btn.style.setProperty('--ik-dx', `${Math.round(sign * Math.max(0, rx) * 0.8)}px`);
      btn.style.setProperty('--ik-dy', `${Math.round((Math.random() - 0.5) * Math.max(0, ry))}px`);
    });

    reset.addEventListener('click', () => {
      presses = 0;
      count.textContent = '0';
      setStage(0);
      btn.removeAttribute('aria-disabled');
      reset.hidden = true;
      btn.focus();
    });
  });
})();
