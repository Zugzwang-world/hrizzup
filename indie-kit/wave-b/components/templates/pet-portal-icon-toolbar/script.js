(() => {
  'use strict';

  const P = 'ik-pet-portal-icon-toolbar';
  const KEY = 'ik:pet-portal-icon-toolbar:well';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pad = (n) => String(n).padStart(2, '0');
  const list = (value) => (value || '').split('|').map((s) => s.trim()).filter(Boolean);

  const today = () => {
    const d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  };

  const readWell = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || 'null');
    } catch (e) {
      return null;
    }
  };

  const writeWell = (value) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(value));
    } catch (e) {
      /* storage blocked: the catch just is not remembered */
    }
  };

  // Restart a one-shot CSS animation class (skipped with reduced motion).
  const replay = (el, cls) => {
    if (!el || reduce.matches) return;
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    // World clock and population
    const offset = parseFloat(root.dataset.ikOffset || '0') || 0;
    const clock = root.querySelector('[data-ik-clock]');
    const count = root.querySelector('[data-ik-count]');
    let population = parseInt(root.dataset.ikPopulation || '0', 10) || 0;
    let ticks = 0;
    let timer = 0;

    const showCount = () => {
      if (count) count.textContent = population.toLocaleString('en-GB');
    };

    const tick = () => {
      if (clock) {
        const t = new Date(Date.now() + offset * 3600000);
        const h = t.getUTCHours();
        clock.textContent = (h % 12 || 12) + ':' + pad(t.getUTCMinutes()) + ':' +
          pad(t.getUTCSeconds()) + (h < 12 ? ' am' : ' pm');
      }
      ticks += 1;
      if (count && ticks % 6 === 0 && Math.random() < 0.5) {
        population += 1;
        showCount();
        replay(count, P + '__pop-count--bump');
      }
    };

    const start = () => {
      if (timer) return;
      tick();
      timer = window.setInterval(tick, 1000);
    };

    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
    };

    showCount();
    start();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });

    // Featured pet: poke to change its mood and make it wobble
    const pet = root.querySelector('.' + P + '__pet');
    const poke = root.querySelector('.' + P + '__poke');
    const mood = root.querySelector('.' + P + '__mood');
    const moods = list(root.dataset.ikMoods);
    let m = moods.length - 1;

    if (poke) {
      poke.addEventListener('click', () => {
        if (mood && moods.length) {
          m = (m + 1) % moods.length;
          mood.textContent = 'Mood: ' + moods[m];
        }
        replay(pet, P + '__pet--wobble');
      });
    }

    if (pet) {
      pet.addEventListener('animationend', (e) => {
        if (e.animationName === P + '-wobble') pet.classList.remove(P + '__pet--wobble');
      });
    }

    // Daily well: one catch per day, remembered in localStorage
    const wellBtn = root.querySelector('.' + P + '__well-btn');
    const wellOut = root.querySelector('.' + P + '__well-out');
    const gifts = list(root.dataset.ikGifts);

    const already = (item) => {
      if (wellOut) wellOut.textContent = 'You already fished out ' + item + ' today. The well is napping until tomorrow.';
    };

    const saved = readWell();
    if (saved && saved.day === today() && saved.item) already(saved.item);

    if (wellBtn && wellOut && gifts.length) {
      wellBtn.addEventListener('click', () => {
        const prev = readWell();
        if (prev && prev.day === today() && prev.item) {
          already(prev.item);
          return;
        }
        const item = gifts[Math.floor(Math.random() * gifts.length)];
        writeWell({ day: today(), item });
        wellOut.textContent = 'Splosh! You fished out ' + item + '. It is yours forever.';
      });
    }
  });
})();
