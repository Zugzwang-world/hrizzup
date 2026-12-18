(() => {
  'use strict';
  const KEY = 'ik:window-sill-plants';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-window-sill-plants').forEach((root) => {
    const plants = [...root.querySelectorAll('.ik-window-sill-plants__plant')];
    const status = root.querySelector('.ik-window-sill-plants__status');
    const timeBtn = root.querySelector('[data-ik-action="time"]');
    const resetBtn = root.querySelector('[data-ik-action="reset"]');
    const max = parseInt(root.dataset.ikMax, 10) || 3;
    const levels = plants.map(() => 0);

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && Array.isArray(saved.levels)) saved.levels.forEach((n, i) => { if (i < levels.length) levels[i] = Math.min(max, Math.max(0, n | 0)); });
      if (saved && (saved.time === 'night' || saved.time === 'day')) root.dataset.ikTime = saved.time;
    } catch (err) { /* ignore */ }

    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify({ levels, time: root.dataset.ikTime })); } catch (err) { /* ignore */ }
    };
    const say = (text) => { if (status) status.textContent = text; };
    const paint = (i) => plants[i].style.setProperty('--ik-lvl', String(levels[i]));
    const showTime = () => { if (timeBtn) timeBtn.textContent = root.dataset.ikTime === 'night' ? 'Night' : 'Day'; };

    const splash = (btn) => {
      const holder = btn.querySelector('.ik-window-sill-plants__drops');
      if (!holder || reduced.matches) return;
      for (let n = 0; n < 5; n += 1) {
        const drop = document.createElement('span');
        drop.className = 'ik-window-sill-plants__drop';
        drop.style.setProperty('--x', `${22 + n * 14}%`);
        drop.style.setProperty('--d', `${n * 0.07}s`);
        drop.addEventListener('animationend', () => drop.remove());
        holder.appendChild(drop);
      }
    };

    plants.forEach((btn, i) => {
      paint(i);
      btn.addEventListener('click', () => {
        const name = btn.dataset.ikName;
        if (levels[i] >= max) {
          say(`${name} is thriving and would like you to stop. Gently.`);
        } else {
          levels[i] += 1;
          paint(i);
          say(levels[i] >= max ? `${name} is fully perked up!` : `${name} had a sip (${levels[i]} of ${max}).`);
        }
        splash(btn);
        btn.classList.remove('ik-window-sill-plants__plant--perk');
        void btn.offsetWidth;
        btn.classList.add('ik-window-sill-plants__plant--perk');
        save();
      });
      btn.addEventListener('animationend', (event) => {
        if (event.animationName === 'ik-window-sill-plants-perk') btn.classList.remove('ik-window-sill-plants__plant--perk');
      });
    });

    if (timeBtn) {
      timeBtn.addEventListener('click', () => {
        root.dataset.ikTime = root.dataset.ikTime === 'night' ? 'day' : 'night';
        showTime();
        say(root.dataset.ikTime === 'night' ? 'Lights out. The plants are probably fine.' : 'Good morning, plants.');
        save();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        levels.fill(0);
        plants.forEach((_, i) => paint(i));
        say('Everyone is thirsty again. Sorry, everyone.');
        save();
      });
    }
    showTime();
  });
})();
