(() => {
  'use strict';
  const KEY = 'ik:four-pillars-star-cards';
  const WORDS = ['', 'Hmm.', 'Fair enough.', 'Pretty good.', 'Lovely!', 'Five stars, thank you!'];

  document.querySelectorAll('.ik-four-pillars-star-cards').forEach((root) => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (err) { saved = {}; }

    root.querySelectorAll('.ik-four-pillars-star-cards__card').forEach((card) => {
      const id = card.dataset.ikId;
      const group = card.querySelector('.ik-four-pillars-star-cards__stars');
      const verdict = card.querySelector('.ik-four-pillars-star-cards__verdict');
      const name = card.querySelector('h3').textContent;
      const base = parseInt(card.dataset.ikBase, 10) || 0;
      let value = parseInt(saved[id], 10) || base;
      let mine = Boolean(saved[id]);

      const stars = [1, 2, 3, 4, 5].map((n) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ik-four-pillars-star-cards__star';
        b.textContent = '\u2605';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-label', `${n} star${n > 1 ? 's' : ''}`);
        b.addEventListener('click', () => {
          value = n;
          mine = true;
          saved[id] = n;
          try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* ignore */ }
          paint();
        });
        group.appendChild(b);
        return b;
      });

      function paint() {
        stars.forEach((b, i) => {
          b.classList.toggle('ik-four-pillars-star-cards__star--on', i < value);
          b.setAttribute('aria-checked', String(i + 1 === value));
          b.tabIndex = i + 1 === value || (value === 0 && i === 0) ? 0 : -1;
        });
        verdict.textContent = mine ? `You rated ${name}: ${WORDS[value]}` : `Members say ${value} out of 5`;
      }

      group.addEventListener('keydown', (e) => {
        const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        const next = Math.min(5, Math.max(1, (value || 1) + dir));
        stars[next - 1].focus();
        stars[next - 1].click();
      });

      paint();
    });
  });
})();
