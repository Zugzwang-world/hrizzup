(() => {
  'use strict';

  const ROOT = 'ik-oddities-cabinet-centered-column';
  const KEY = 'ik:oddities-cabinet-centered-column:kindness';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const moods = [
    [0, '{name} is peeking out, unsure.'],
    [1, '{name} stretches one eye stalk towards you.'],
    [3, '{name} has come all the way out of the shell.'],
    [6, '{name} is humming a tiny snail song.'],
    [10, '{name} trusts you completely now. Thunder? What thunder?']
  ];

  const readCount = () => {
    try {
      const n = parseInt(window.localStorage.getItem(KEY) || '0', 10);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (err) {
      return 0;
    }
  };

  const saveCount = (n) => {
    try {
      window.localStorage.setItem(KEY, String(n));
    } catch (err) {
      /* storage unavailable: the count simply resets next visit */
    }
  };

  const moodFor = (n, name) => {
    let line = moods[0][1];
    moods.forEach(([min, text]) => {
      if (n >= min) line = text;
    });
    return line.replace('{name}', name);
  };

  document.querySelectorAll('.' + ROOT).forEach((root) => {
    const name = root.getAttribute('data-ik-pet-name') || 'Tumble';

    /* Copy-the-badge-code button */
    const code = root.querySelector('.' + ROOT + '__code');
    const copyBtn = root.querySelector('.' + ROOT + '__copy');
    const copyStatus = root.querySelector('.' + ROOT + '__copy-status');
    if (code && copyBtn) {
      copyBtn.addEventListener('click', () => {
        const done = (ok) => {
          if (copyStatus) copyStatus.textContent = ok ? 'copied! thank you' : 'select the code and copy it by hand';
        };
        code.focus();
        code.select();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code.value).then(() => done(true), () => done(false));
        } else {
          done(false);
        }
      });
    }

    /* The pettable snail */
    const countEl = root.querySelector('.' + ROOT + '__count');
    const moodEl = root.querySelector('.' + ROOT + '__mood');
    const hearts = root.querySelector('.' + ROOT + '__hearts');
    let count = readCount();
    let wiggleTimer = 0;

    const render = () => {
      if (countEl) countEl.textContent = String(count);
      if (moodEl) moodEl.textContent = moodFor(count, name);
    };

    const burst = (symbol) => {
      if (!hearts || reduceMotion.matches) return;
      if (hearts.childElementCount > 8) return;
      const h = document.createElement('span');
      h.className = ROOT + '__heart';
      h.textContent = symbol;
      h.style.left = (25 + Math.random() * 50).toFixed(0) + '%';
      h.addEventListener('animationend', () => h.remove(), { once: true });
      hearts.appendChild(h);
    };

    root.querySelectorAll('.' + ROOT + '__pat').forEach((btn) => {
      btn.addEventListener('click', () => {
        count += 1;
        saveCount(count);
        render();
        burst(btn.getAttribute('data-ik-action') === 'leaf' ? '\u2618' : '\u2665');
        if (!reduceMotion.matches) {
          root.classList.remove(ROOT + '--wiggle');
          window.clearTimeout(wiggleTimer);
          void root.offsetWidth;
          root.classList.add(ROOT + '--wiggle');
          wiggleTimer = window.setTimeout(() => root.classList.remove(ROOT + '--wiggle'), 700);
        }
      });
    });

    render();
  });
})();
