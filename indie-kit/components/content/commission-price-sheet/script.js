(() => {
  'use strict';
  const KEY = 'ik:commission-price-sheet';

  document.querySelectorAll('.ik-commission-price-sheet').forEach((root) => {
    const total = Math.max(1, parseInt(root.dataset.ikSlots, 10) || 5);
    const taken = Math.min(total, parseInt(root.dataset.ikTaken, 10) || 0);
    const slotsEl = root.querySelector('.ik-commission-price-sheet__slots');
    const slotsText = root.querySelector('.ik-commission-price-sheet__slots-text');
    const open = root.querySelector('.ik-commission-price-sheet__open');
    const sum = root.querySelector('.ik-commission-price-sheet__sum');
    const toggle = root.querySelector('.ik-commission-price-sheet__toggle');
    const form = root.querySelector('form');
    let closed = false;

    try { closed = localStorage.getItem(KEY) === 'closed'; } catch (err) { closed = false; }

    for (let i = 0; i < total; i += 1) {
      const s = document.createElement('span');
      s.className = 'ik-commission-price-sheet__slot' + (i < taken ? ' is-taken' : '');
      s.textContent = i < taken ? 'full' : 'free';
      slotsEl.appendChild(s);
    }

    const money = () => {
      let t = 0;
      form.querySelectorAll('input:checked').forEach((i) => { t += Number(i.value) || 0; });
      sum.textContent = `$${t}`;
    };

    const paint = () => {
      root.classList.toggle('is-closed', closed);
      open.textContent = closed ? 'CLOSED' : 'OPEN';
      slotsText.textContent = closed ? 'back soon, check my journal!' : `${total - taken} of ${total} slots left this month`;
      toggle.textContent = closed ? 'Re-open the queue' : "I'm done for now: close the queue";
      form.querySelectorAll('input').forEach((i) => { i.disabled = closed; });
    };

    form.addEventListener('change', money);
    toggle.addEventListener('click', () => {
      closed = !closed;
      try { localStorage.setItem(KEY, closed ? 'closed' : 'open'); } catch (err) { /* ignore */ }
      paint();
    });
    money();
    paint();
  });
})();
