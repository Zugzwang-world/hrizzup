(() => {
  'use strict';
  const KEY = 'ik:tip-jar-support';

  document.querySelectorAll('.ik-tip-jar-support').forEach((root) => {
    const goal = Math.max(1, parseInt(root.dataset.ikGoal, 10) || 40);
    const start = parseInt(root.dataset.ikStart, 10) || 0;
    const have = root.querySelector('.ik-tip-jar-support__have');
    const goalEl = root.querySelector('.ik-tip-jar-support__goal');
    const fill = root.querySelector('.ik-tip-jar-support__fill');
    const coins = root.querySelector('.ik-tip-jar-support__coins');
    const cover = root.querySelector('.ik-tip-jar-support__cover');
    const drops = root.querySelector('.ik-tip-jar-support__drops');
    const msg = root.querySelector('.ik-tip-jar-support__msg');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let mine = 0;
    try { mine = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { mine = 0; }
    goalEl.textContent = String(goal);

    const paint = () => {
      const total = Math.min(goal, start + mine);
      const frac = total / goal;
      have.textContent = String(total);
      fill.style.width = `${Math.round(frac * 100)}%`;
      // The jar interior runs from y=142 (floor) up to y=30 (shoulder).
      const h = Math.round(112 * frac);
      coins.setAttribute('y', String(142 - h));
      coins.setAttribute('height', String(h));
      cover.setAttribute('height', String(142 - h));
    };

    const save = () => { try { localStorage.setItem(KEY, String(mine)); } catch (err) { /* ignore */ } };

    root.querySelector('.ik-tip-jar-support__drop').addEventListener('click', () => {
      const n = parseInt(root.querySelector('input[name="ik-tjs"]:checked').value, 10);
      const room = goal - Math.min(goal, start + mine);
      if (room <= 0) { msg.textContent = 'The jar is full! New scanner secured. Thank you!'; return; }
      const add = Math.min(n, room);
      mine += add;
      save();
      if (!reduced) {
        for (let i = 0; i < add; i += 1) {
          const c = document.createElement('span');
          c.className = 'ik-tip-jar-support__coin';
          c.style.setProperty('--ik-delay', `${i * 0.18}s`);
          c.style.setProperty('--ik-sway', `${Math.round(Math.random() * 30 - 15)}px`);
          drops.appendChild(c);
          setTimeout(() => c.remove(), 1200 + i * 180);
        }
      }
      paint();
      msg.textContent = start + mine >= goal
        ? 'That was the last coin. The scanner lives!'
        : `Clink! ${add} coin${add > 1 ? 's' : ''} in. Thank you, truly.`;
    });

    root.querySelector('.ik-tip-jar-support__empty').addEventListener('click', () => {
      mine = 0;
      save();
      paint();
      msg.textContent = 'Back to where we started.';
    });
    paint();
  });
})();
