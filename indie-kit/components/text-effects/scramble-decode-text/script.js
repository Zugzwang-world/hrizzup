(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-scramble-decode-text').forEach((root) => {
    const glyphs = root.dataset.ikGlyphs || '!<>-_/[]{}=+*^?#0123456789';
    const pick = () => glyphs.charAt(Math.floor(Math.random() * glyphs.length));
    const percent = root.querySelector('.ik-scramble-decode-text__percent');
    const range = root.querySelector('.ik-scramble-decode-text__range');
    let speed = parseInt(root.dataset.ikSpeed, 10) || 1;
    let raf = 0;
    let last = 0;

    // Build one item per scramble element: a hidden plain copy plus one span per letter.
    const items = [...root.querySelectorAll('.ik-scramble-decode-text__scramble')].map((el) => {
      const text = el.textContent;
      el.textContent = '';
      const spoken = document.createElement('span');
      spoken.className = 'ik-scramble-decode-text__sr';
      spoken.textContent = text;
      const visual = document.createElement('span');
      visual.setAttribute('aria-hidden', 'true');
      el.append(spoken, visual);
      const chars = [];
      text.split(/(\s+)/).forEach((chunk) => {
        if (!chunk) return;
        if (/^\s+$/.test(chunk)) {
          visual.appendChild(document.createTextNode(' '));
          return;
        }
        const word = document.createElement('span');
        word.className = 'ik-scramble-decode-text__word';
        [...chunk].forEach((ch) => {
          const node = document.createElement('span');
          node.className = 'ik-scramble-decode-text__ch';
          node.textContent = ch;
          word.appendChild(node);
          chars.push({ node, final: ch, start: 0, end: 0 });
        });
        visual.appendChild(word);
      });
      return { chars };
    });

    const all = items.flatMap((item) => item.chars);

    const show = (c, done) => {
      c.node.textContent = done ? c.final : pick();
      c.node.classList.toggle('ik-scramble-decode-text__ch--wild', !done);
    };
    const setProgress = (fraction) => {
      const pct = Math.round(fraction * 100);
      root.style.setProperty('--ik-progress', pct + '%');
      if (percent) percent.textContent = pct + '%';
    };

    const finish = () => {
      all.forEach((c) => show(c, true));
      setProgress(1);
    };

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const garble = () => {
      stop();
      all.forEach((c) => show(c, false));
      setProgress(0);
    };

    // Frames tick at about 30 per second; a letter settles when its own end frame arrives.
    const decode = () => {
      stop();
      if (reduce.matches) {
        finish();
        return;
      }
      let frame = 0;
      let offset = 0;
      items.forEach((item) => {
        item.chars.forEach((c, i) => {
          c.start = offset + i * 1.2 + Math.random() * 6;
          c.end = c.start + 8 + Math.random() * 22;
        });
        offset += item.chars.length * 0.5;
      });
      const total = Math.max(...all.map((c) => c.end));
      last = 0;
      const tick = (now) => {
        if (now - last < 33) {
          raf = requestAnimationFrame(tick);
          return;
        }
        last = now;
        frame += speed;
        let settled = 0;
        all.forEach((c) => {
          if (frame >= c.end) {
            if (c.node.textContent !== c.final || c.node.classList.contains('ik-scramble-decode-text__ch--wild')) show(c, true);
            settled += 1;
          } else {
            show(c, false);
          }
        });
        setProgress(Math.min(1, frame / total));
        if (settled < all.length) {
          raf = requestAnimationFrame(tick);
        } else {
          raf = 0;
          setProgress(1);
        }
      };
      raf = requestAnimationFrame(tick);
    };

    root.querySelectorAll('[data-ik-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.ikAction === 'garble') garble();
        else decode();
      });
    });
    if (range) {
      range.addEventListener('input', () => {
        speed = parseInt(range.value, 10) || 1;
      });
    }

    decode();
  });
})();
