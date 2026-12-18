(() => {
  'use strict';
  const KEY = 'ik:dice-roller:count';
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const WORDS = ['', 'a lonely one', 'a deuce', 'a trey', 'a four', 'a five', 'a six'];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-dice-roller').forEach((root) => {
    const tray = root.querySelector('.ik-dice-roller__tray');
    const totalEl = root.querySelector('.ik-dice-roller__total');
    const countEl = root.querySelector('.ik-dice-roller__count');
    const log = root.querySelector('.ik-dice-roller__log');
    const rollBtn = root.querySelector('.ik-dice-roller__roll');
    const steps = [...root.querySelectorAll('.ik-dice-roller__step')];
    if (!tray || !rollBtn) return;

    const max = Math.max(1, Math.min(10, parseInt(root.dataset.ikMax, 10) || 6));
    let count = parseInt(root.dataset.ikDice, 10) || 2;
    try { const s = parseInt(localStorage.getItem(KEY), 10); if (s >= 1 && s <= max) count = s; } catch (e) { /* ignore */ }
    count = Math.max(1, Math.min(max, count));
    let values = [];
    let busy = false;
    const history = [];

    const paint = (die, v) => {
      die.textContent = '';
      die.dataset.value = String(v);
      const cells = PIPS[v];
      for (let i = 0; i < 9; i += 1) {
        const spot = document.createElement('i');
        if (cells.includes(i)) spot.className = 'ik-dice-roller__pip';
        die.appendChild(spot);
      }
    };
    const build = () => {
      tray.textContent = '';
      values = Array.from({ length: count }, (_, i) => values[i] || 1 + (i * 2) % 6);
      values.forEach((v) => {
        const die = document.createElement('span');
        die.className = 'ik-dice-roller__die';
        paint(die, v);
        tray.appendChild(die);
      });
      if (countEl) countEl.textContent = `${count} ${count === 1 ? 'die' : 'dice'}`;
      steps.forEach((b) => { b.disabled = (Number(b.dataset.step) < 0 && count <= 1) || (Number(b.dataset.step) > 0 && count >= max); });
    };

    const roll = () => {
      if (busy) return;
      busy = true;
      const next = values.map(() => 1 + Math.floor(Math.random() * 6));
      const dice = [...tray.children];
      const wait = reduce.matches ? 0 : 380;
      if (!reduce.matches) {
        dice.forEach((d, i) => {
          d.style.animationDelay = `${i * 60}ms`;
          d.classList.remove('ik-dice-roller__die--rolling');
          void d.offsetWidth;
          d.classList.add('ik-dice-roller__die--rolling');
        });
      }
      if (totalEl) totalEl.textContent = 'Rolling...';
      setTimeout(() => {
        values = next;
        dice.forEach((d, i) => paint(d, next[i]));
        const sum = next.reduce((a, b) => a + b, 0);
        const doubles = next.length > 1 && next.every((v) => v === next[0]);
        if (totalEl) totalEl.textContent = `Total: ${sum}${doubles ? ` \u00b7 all ${WORDS[next[0]].replace('a ', '')}s!` : next.length === 1 ? ` \u00b7 ${WORDS[sum]}` : ''}`;
        history.unshift(`${sum} (${next.join('+')})`);
        history.length = Math.min(history.length, 6);
        if (log) { log.textContent = ''; history.forEach((h) => { const li = document.createElement('li'); li.textContent = h; log.appendChild(li); }); }
        setTimeout(() => { busy = false; dice.forEach((d) => d.classList.remove('ik-dice-roller__die--rolling')); }, reduce.matches ? 0 : 450);
      }, wait + (dice.length * 60));
    };

    steps.forEach((b) => b.addEventListener('click', () => {
      if (busy) return;
      count = Math.max(1, Math.min(max, count + Number(b.dataset.step)));
      try { localStorage.setItem(KEY, String(count)); } catch (e) { /* ignore */ }
      build();
    }));
    rollBtn.addEventListener('click', roll);
    build();
  });
})();
