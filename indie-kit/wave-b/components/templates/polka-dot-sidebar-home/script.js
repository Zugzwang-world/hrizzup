(() => {
  'use strict';

  const KEY = 'ik:polka-dot-sidebar-home';
  const PART = '.ik-polka-dot-sidebar-home__';
  const DOT = 'ik-polka-dot-sidebar-home__jar-dot';
  const MAX_DOTS = 42;
  const KINDS = ['', '--b', '--c'];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const load = (name) => {
    try {
      return window.localStorage.getItem(KEY + ':' + name);
    } catch (e) {
      return null;
    }
  };
  const save = (name, value) => {
    try {
      window.localStorage.setItem(KEY + ':' + name, String(value));
    } catch (e) {
      /* storage blocked: the page still works for this visit */
    }
  };

  document.querySelectorAll('.ik-polka-dot-sidebar-home').forEach((root) => {
    /* Spot scheme picker */
    const swatches = Array.from(root.querySelectorAll(PART + 'swatch'));
    const names = swatches.map((b) => b.getAttribute('data-ik-scheme-value'));
    const setScheme = (name) => {
      root.setAttribute('data-ik-scheme', name);
      swatches.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-ik-scheme-value') === name));
      });
    };
    const savedScheme = load('scheme');
    if (names.length) {
      const fallback = root.getAttribute('data-ik-scheme') || names[0];
      setScheme(names.includes(savedScheme) ? savedScheme : fallback);
    }
    swatches.forEach((b) => {
      b.addEventListener('click', () => {
        const name = b.getAttribute('data-ik-scheme-value');
        setScheme(name);
        save('scheme', name);
      });
    });

    /* Dot jar: a click counter that fills a jar with dots */
    const box = root.querySelector(PART + 'jar-dots');
    const num = root.querySelector(PART + 'jar-num');
    const drop = root.querySelector(PART + 'jar-drop');
    if (box && num && drop) {
      const start = parseInt(root.getAttribute('data-ik-start') || '0', 10) || 0;
      let count = parseInt(load('dots') || '', 10);
      if (!Number.isFinite(count) || count < start) count = start;

      const addDot = (i, fresh) => {
        if (i >= MAX_DOTS) return;
        const dot = document.createElement('span');
        const col = i % 6;
        const row = Math.floor(i / 6);
        const jitter = ((i * 37) % 7) - 3;
        dot.className = DOT;
        if (KINDS[i % 3]) dot.classList.add(DOT + KINDS[i % 3]);
        if (fresh && !reduceMotion.matches) dot.classList.add(DOT + '--new');
        dot.style.setProperty('--ik-x', (4 + col * 15 + jitter) + '%');
        dot.style.setProperty('--ik-y', (2 + row * 13 + ((i * 13) % 3)) + '%');
        box.appendChild(dot);
      };

      for (let i = 0; i < Math.min(count, MAX_DOTS); i += 1) addDot(i, false);
      num.textContent = String(count);

      drop.addEventListener('click', () => {
        addDot(count, true);
        count += 1;
        num.textContent = String(count);
        save('dots', count);
      });
    }

    /* Older updates fold away behind a toggle */
    const items = Array.from(root.querySelectorAll(PART + 'update'));
    const more = root.querySelector(PART + 'more');
    const visible = parseInt(root.getAttribute('data-ik-visible') || '3', 10);
    if (more) {
      if (items.length > visible) {
        const apply = (open) => {
          items.forEach((li, i) => {
            li.hidden = !open && i >= visible;
          });
          more.setAttribute('aria-expanded', String(open));
          more.textContent = open ? 'hide older updates' : 'show older updates';
        };
        apply(false);
        more.addEventListener('click', () => {
          apply(more.getAttribute('aria-expanded') !== 'true');
        });
      } else {
        more.hidden = true;
      }
    }
  });
})();
