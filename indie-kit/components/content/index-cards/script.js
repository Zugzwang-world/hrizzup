(() => {
  'use strict';

  document.querySelectorAll('.ik-index-cards').forEach((root) => {
    const cards = [...root.querySelectorAll('.ik-index-cards__card')];
    const count = root.querySelector('.ik-index-cards__count');
    const flipBtn = root.querySelector('[data-act="flip"]');
    if (!cards.length) return;
    let cur = Math.min(Math.max(parseInt(root.dataset.ikStart, 10) || 0, 0), cards.length - 1);

    const render = () => {
      cards.forEach((card, i) => {
        const depth = i - cur;
        const gone = depth < 0;
        card.classList.toggle('ik-index-cards__card--gone', gone);
        card.style.setProperty('--ik-depth', String(Math.min(Math.max(depth, 0), 3)));
        card.setAttribute('aria-hidden', depth === 0 ? 'false' : 'true');
        if (depth !== 0) card.classList.remove('ik-index-cards__card--flipped');
      });
      const flipped = cards[cur].classList.contains('ik-index-cards__card--flipped');
      cards[cur].querySelector('.ik-index-cards__face--front').setAttribute('aria-hidden', String(flipped));
      cards[cur].querySelector('.ik-index-cards__face--back').setAttribute('aria-hidden', String(!flipped));
      if (flipBtn) flipBtn.setAttribute('aria-pressed', String(flipped));
      if (count) count.textContent = `card ${cur + 1} of ${cards.length}`;
    };

    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn || !root.contains(btn)) return;
      const act = btn.dataset.act;
      if (act === 'next') cur = Math.min(cur + 1, cards.length - 1);
      if (act === 'prev') cur = Math.max(cur - 1, 0);
      if (act === 'flip') cards[cur].classList.toggle('ik-index-cards__card--flipped');
      render();
    });
    root.addEventListener('keydown', (e) => {
      if (e.target.closest('button') === null && e.target !== root) return;
      if (e.key === 'ArrowRight') { cur = Math.min(cur + 1, cards.length - 1); render(); }
      if (e.key === 'ArrowLeft') { cur = Math.max(cur - 1, 0); render(); }
    });
    render();
  });
})();
