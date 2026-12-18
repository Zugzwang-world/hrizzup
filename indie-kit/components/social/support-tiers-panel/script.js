(() => {
  'use strict';
  const KEY = 'ik:support-tiers-panel';

  document.querySelectorAll('.ik-support-tiers-panel').forEach((root) => {
    const tiers = [...root.querySelectorAll('.ik-support-tiers-panel__tier')];
    const cycles = root.querySelectorAll('.ik-support-tiers-panel__cycle');
    const summary = root.querySelector('.ik-support-tiers-panel__summary');
    if (!tiers.length || !summary) return;
    const idle = summary.textContent;

    let cycle = 'month';
    let chosen = -1;
    try {
      cycle = localStorage.getItem(KEY + ':cycle') === 'year' ? 'year' : 'month';
      const c = parseInt(localStorage.getItem(KEY + ':tier'), 10);
      if (Number.isInteger(c) && c >= 0 && c < tiers.length) chosen = c;
    } catch (err) { /* private mode */ }

    const paint = () => {
      cycles.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikCycle === cycle)));
      tiers.forEach((t, i) => {
        const price = Number(t.dataset.ikPrice);
        const amount = t.querySelector('.ik-support-tiers-panel__amount');
        const per = t.querySelector('.ik-support-tiers-panel__per');
        amount.textContent = '$' + (cycle === 'year' ? price * 10 : price);
        per.textContent = cycle === 'year' ? '/yr' : '/mo';
        t.classList.toggle('ik-support-tiers-panel__tier--chosen', i === chosen);
        t.querySelector('.ik-support-tiers-panel__choose').setAttribute('aria-pressed', String(i === chosen));
      });
      if (chosen < 0) {
        summary.textContent = idle;
      } else {
        const t = tiers[chosen];
        const price = Number(t.dataset.ikPrice);
        const total = cycle === 'year' ? price * 10 + ' a year' : price + ' a month';
        summary.textContent = 'You picked ' + t.dataset.ikName + ': $' + total + '. Lovely. Now press "join the club" below.';
      }
    };

    cycles.forEach((b) => b.addEventListener('click', () => {
      cycle = b.dataset.ikCycle;
      try { localStorage.setItem(KEY + ':cycle', cycle); } catch (err) { /* private mode */ }
      paint();
    }));
    tiers.forEach((t, i) => t.querySelector('.ik-support-tiers-panel__choose').addEventListener('click', () => {
      chosen = chosen === i ? -1 : i;
      try { localStorage.setItem(KEY + ':tier', String(chosen)); } catch (err) { /* private mode */ }
      paint();
    }));
    root.querySelectorAll('.ik-support-tiers-panel__btn').forEach((a) => a.addEventListener('click', (ev) => ev.preventDefault()));
    paint();
  });
})();
