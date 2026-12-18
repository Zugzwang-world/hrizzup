(() => {
  'use strict';

  const P = 'ik-garden-beds-two-column';
  const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reduced = () => Boolean(motionQuery && motionQuery.matches);
  const thanks = [
    'Thank you! The ferns say so too.',
    'Splash. Something just sprouted.',
    'The snails are thrilled.',
    'Lovely. Mind your shoes.'
  ];

  document.querySelectorAll('.' + P).forEach((root) => {
    // Growth-stage filter for the beds
    const filters = root.querySelectorAll('.' + P + '__filter');
    const packets = root.querySelectorAll('.' + P + '__packet');
    const count = root.querySelector('.' + P + '__count');

    const show = (stage) => {
      let shown = 0;
      packets.forEach((packet) => {
        const match = stage === 'all' || packet.getAttribute('data-ik-stage') === stage;
        packet.hidden = !match;
        if (match) shown += 1;
      });
      if (count) count.textContent = shown + (shown === 1 ? ' bed showing' : ' beds showing');
    };

    filters.forEach((button) => {
      button.addEventListener('click', () => {
        filters.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
        show(button.getAttribute('data-ik-stage') || 'all');
      });
    });

    // Water-the-garden counter, remembered on this device
    const waterButton = root.querySelector('.' + P + '__water-btn');
    const note = root.querySelector('.' + P + '__water-note');
    const storageKey = 'ik:garden-beds-two-column:watered';
    let total = parseInt(root.getAttribute('data-ik-start'), 10) || 0;
    let timer = 0;
    let turn = 0;

    try {
      const saved = parseInt(window.localStorage.getItem(storageKey), 10);
      if (saved > total) total = saved;
    } catch (err) {
      // storage unavailable; keep the starting number
    }

    const render = (extra) => {
      if (!note) return;
      note.textContent = 'Watered ' + total.toLocaleString('en') + ' times by kind visitors.' + (extra ? ' ' + extra : '');
    };
    render('');

    if (waterButton) {
      waterButton.addEventListener('click', () => {
        total += 1;
        try {
          window.localStorage.setItem(storageKey, String(total));
        } catch (err) {
          // storage unavailable; the count still goes up for this visit
        }
        render(thanks[turn % thanks.length]);
        turn += 1;
        if (reduced()) return;
        root.classList.remove(P + '--watered');
        void root.offsetWidth;
        root.classList.add(P + '--watered');
        window.clearTimeout(timer);
        timer = window.setTimeout(() => root.classList.remove(P + '--watered'), 1000);
      });
    }
  });
})();
