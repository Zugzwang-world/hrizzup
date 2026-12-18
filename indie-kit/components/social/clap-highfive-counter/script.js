(() => {
  'use strict';
  const KEY = 'ik:clap-highfive-counter';
  const SHOUTS = ['nice!', 'smack!', 'rad!', 'wicked!', 'mega!!', 'LEGEND!', 'unreal!', 'HYPER!'];

  document.querySelectorAll('.ik-clap-highfive-counter').forEach((root) => {
    const P = 'ik-clap-highfive-counter__';
    const hand = root.querySelector('.' + P + 'hand');
    const arena = root.querySelector('.' + P + 'arena');
    const num = root.querySelector('.' + P + 'num');
    const sr = root.querySelector('.' + P + 'sr');
    const shout = root.querySelector('.' + P + 'shout');
    const yours = root.querySelector('.' + P + 'yours');
    const reset = root.querySelector('.' + P + 'reset');
    if (!hand || !arena) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    const start = parseInt(root.dataset.ikStart, 10) || 0;
    let mine = 0;
    try { mine = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { mine = 0; }
    let combo = 0;
    let comboTimer = 0;

    const paint = () => {
      const total = start + mine;
      num.textContent = String(total).padStart(6, '0');
      sr.textContent = String(total);
      yours.textContent = String(mine);
    };
    paint();

    const pop = (text) => {
      if (reduce.matches) return;
      const el = document.createElement('span');
      el.className = P + 'pop';
      el.textContent = text;
      el.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 160)}px`);
      el.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 50)}deg`);
      arena.appendChild(el);
      setTimeout(() => el.remove(), 950);
    };

    hand.addEventListener('click', () => {
      mine += 1;
      try { localStorage.setItem(KEY, String(mine)); } catch (err) { /* ignore */ }
      paint();
      combo = Math.min(10, combo + 1);
      root.style.setProperty('--ik-combo', String(combo));
      shout.textContent = SHOUTS[Math.min(SHOUTS.length - 1, Math.floor(combo / 1.4))];
      pop(combo >= 8 ? '+1 \u2605' : '+1');
      hand.classList.add(P + 'hand--hit');
      setTimeout(() => hand.classList.remove(P + 'hand--hit'), 90);
      clearTimeout(comboTimer);
      comboTimer = setTimeout(() => {
        combo = 0;
        root.style.setProperty('--ik-combo', '0');
        shout.textContent = 'press the hand!';
      }, 1400);
    });
    if (reset) {
      reset.addEventListener('click', () => {
        mine = 0;
        try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
        paint();
      });
    }
  });
})();
