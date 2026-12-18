(() => {
  'use strict';

  document.querySelectorAll('.ik-alphabet-index-bar').forEach((root) => {
    const bar = root.querySelector('.ik-alphabet-index-bar__bar');
    const scroller = root.querySelector('.ik-alphabet-index-bar__scroll');
    const groups = [...root.querySelectorAll('.ik-alphabet-index-bar__group')];
    if (!bar || !scroller || !groups.length) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const byLetter = {};
    groups.forEach((g) => { byLetter[g.dataset.ikLetter] = g; });
    const letters = {};

    // build A to Z: real links for letters that have entries, dim boxes for the rest
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((ch) => {
      const g = byLetter[ch];
      let el;
      if (g) {
        el = document.createElement('a');
        el.href = '#' + g.id;
        el.addEventListener('click', (e) => {
          e.preventDefault();
          jump(ch);
        });
      } else {
        el = document.createElement('span');
        el.setAttribute('aria-disabled', 'true');
        el.className = 'ik-alphabet-index-bar__letter--empty';
      }
      el.classList.add('ik-alphabet-index-bar__letter');
      el.textContent = ch;
      if (!g) el.title = 'Nothing under ' + ch + ' yet';
      bar.appendChild(el);
      letters[ch] = el;
    });

    let current = '';
    const mark = (ch) => {
      if (ch === current) return;
      current = ch;
      Object.keys(letters).forEach((k) => {
        if (k === ch) letters[k].setAttribute('aria-current', 'true');
        else letters[k].removeAttribute('aria-current');
      });
    };

    function jump(ch) {
      const g = byLetter[ch];
      if (!g) return;
      const top = g.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 4;
      scroller.scrollTo({ top, behavior: reduce.matches ? 'auto' : 'smooth' });
      mark(ch);
    }

    const update = () => {
      const top = scroller.getBoundingClientRect().top;
      let found = groups[0].dataset.ikLetter;
      groups.forEach((g) => {
        if (g.getBoundingClientRect().top - top <= 12) found = g.dataset.ikLetter;
      });
      if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) {
        found = groups[groups.length - 1].dataset.ikLetter;
      }
      mark(found);
    };
    let waiting = false;
    scroller.addEventListener('scroll', () => {
      if (waiting) return;
      waiting = true;
      window.requestAnimationFrame(() => { waiting = false; update(); });
    }, { passive: true });

    // typing a letter while focus is inside jumps to it (the next free letter if that one is empty)
    root.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      const ch = e.key.toUpperCase();
      if (ch < 'A' || ch > 'Z') return;
      const order = Object.keys(byLetter).sort();
      const to = byLetter[ch] ? ch : order.find((k) => k > ch);
      if (to) {
        e.preventDefault();
        jump(to);
      }
    });

    update();
  });
})();
