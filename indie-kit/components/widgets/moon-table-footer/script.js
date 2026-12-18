(() => {
  'use strict';

  const SYNODIC = 29.530588853;
  const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
  const FACTS = {
    'New moon': 'New moon: the dark one. Best night of the month for counting stars and not much else.',
    'Waxing crescent': 'Waxing crescent: a thin smile in the evening sky, low in the west right after sunset.',
    'First quarter': 'First quarter: a half moon, lit on the right. Shadows on its edge are sharpest tonight.',
    'Waxing gibbous': 'Waxing gibbous: nearly full, rising in the afternoon. Owls start to get ideas.',
    'Full moon': 'Full moon: rises at dusk, sets at dawn. The fox is awake and smug about it.',
    'Waning gibbous': 'Waning gibbous: the late riser. Comes up after supper, still bright enough to read by.',
    'Last quarter': 'Last quarter: a half moon, lit on the left, hanging around well into the morning.',
    'Waning crescent': 'Waning crescent: a pale sliver before sunrise, the moon saying goodbye for now.',
  };

  document.querySelectorAll('.ik-moon-table-footer').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-phase]')];
    const readout = root.querySelector('[data-ik-readout]');
    const nameEl = root.querySelector('[data-ik-name]');
    const ageEl = root.querySelector('[data-ik-age]');

    const age = (((Date.now() - NEW_MOON) / 86400000) % SYNODIC + SYNODIC) % SYNODIC;
    const index = Math.round((age / SYNODIC) * 8) % 8;
    const tonight = buttons[index];
    if (tonight) {
      tonight.classList.add('ik-moon-table-footer__phase--tonight');
      if (nameEl) nameEl.textContent = tonight.dataset.ikPhase.toLowerCase();
    }
    if (ageEl) ageEl.textContent = age.toFixed(1);

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        const name = btn.dataset.ikPhase;
        readout.textContent = (FACTS[name] || name) + (btn === tonight ? ' (That is tonight!)' : '');
      });
    });
  });
})();
