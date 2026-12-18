(() => {
  'use strict';
  const STOCKS = [
    ['cream', 'Cream cotton stock, double-struck.'],
    ['kraft', 'Recycled kraft stock, one colour, honest and a bit rough.'],
    ['noir', 'Black board with gold foil. Very fancy. Do not sneeze on it.'],
  ];

  document.querySelectorAll('.ik-business-card').forEach((root) => {
    const card = root.querySelector('.ik-business-card__card');
    const front = root.querySelector('.ik-business-card__face--front');
    const back = root.querySelector('.ik-business-card__face--back');
    const status = root.querySelector('.ik-business-card__status');
    const flipBtn = root.querySelector('[data-act="flip"]');
    if (!card || !front || !back) return;
    let flipped = false;
    let stock = Math.max(0, STOCKS.findIndex((s) => s[0] === root.dataset.stock));

    const say = (t) => { if (status) status.textContent = t; };
    const renderFlip = () => {
      root.classList.toggle('ik-business-card--flipped', flipped);
      front.setAttribute('aria-hidden', String(flipped));
      back.setAttribute('aria-hidden', String(!flipped));
      if (flipBtn) flipBtn.setAttribute('aria-pressed', String(flipped));
    };

    root.addEventListener('click', async (e) => {
      const target = e.target;
      if (card.contains(target)) { flipped = !flipped; renderFlip(); return; }
      const btn = target.closest('[data-act]');
      if (!btn) return;
      if (btn.dataset.act === 'flip') { flipped = !flipped; renderFlip(); }
      if (btn.dataset.act === 'stock') {
        stock = (stock + 1) % STOCKS.length;
        root.dataset.stock = STOCKS[stock][0];
        say(STOCKS[stock][1]);
      }
      if (btn.dataset.act === 'copy') {
        const mail = 'hello@fenwickmoth.example';
        try {
          await navigator.clipboard.writeText(mail);
          say(`Copied ${mail}. Mind the ink.`);
        } catch (err) {
          say(`Could not reach the clipboard. The address is ${mail}.`);
        }
      }
    });
    renderFlip();
  });
})();
