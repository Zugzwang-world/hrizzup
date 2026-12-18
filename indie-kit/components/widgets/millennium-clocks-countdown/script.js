(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const pad = (n) => String(n).padStart(2, '0');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-millennium-clocks-countdown').forEach((root) => {
    const clocks = [...root.querySelectorAll('[data-ik-zone]')];
    const outCount = root.querySelector('[data-ik-out="countdown"]');
    const outToday = root.querySelector('[data-ik-out="today"]');
    const outGone = root.querySelector('[data-ik-out="gone"]');
    const fill = root.querySelector('.ik-millennium-clocks-countdown__meter-fill');
    const nameEl = root.querySelector('.ik-millennium-clocks-countdown__target-name');

    // Tick marks.
    clocks.forEach((c) => {
      const g = c.querySelector('.ik-millennium-clocks-countdown__ticks');
      for (let i = 0; i < 60; i += 1) {
        const big = i % 5 === 0;
        const line = document.createElementNS(NS, 'line');
        line.setAttribute('x1', '50');
        line.setAttribute('x2', '50');
        line.setAttribute('y1', big ? '6' : '7.5');
        line.setAttribute('y2', big ? '12' : '9.5');
        line.setAttribute('transform', 'rotate(' + i * 6 + ' 50 50)');
        if (big) line.setAttribute('class', 'ik-millennium-clocks-countdown__tick--big');
        g.appendChild(line);
      }
    });

    const label = root.dataset.ikTargetLabel || 'the new year';
    if (nameEl) nameEl.textContent = label;

    const targetFor = (now) => {
      const given = Date.parse(root.dataset.ikTarget || '');
      if (!Number.isNaN(given) && given > now.getTime()) return given;
      return new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0).getTime();
    };

    const setHands = (clock, h, m, s) => {
      const rot = (cls, deg) => {
        const el = clock.querySelector(cls);
        if (el) el.setAttribute('transform', 'rotate(' + deg + ' 50 50)');
      };
      rot('.ik-millennium-clocks-countdown__hand--h', ((h % 12) + m / 60) * 30);
      rot('.ik-millennium-clocks-countdown__hand--m', (m + s / 60) * 6);
      rot('.ik-millennium-clocks-countdown__hand--s', s * 6);
    };

    const tick = () => {
      const now = new Date();
      clocks.forEach((c) => {
        const utc = c.dataset.ikZone === 'utc';
        const h = utc ? now.getUTCHours() : now.getHours();
        const m = utc ? now.getUTCMinutes() : now.getMinutes();
        const s = utc ? now.getUTCSeconds() : now.getSeconds();
        setHands(c, h, m, s);
        const d = c.querySelector('.ik-millennium-clocks-countdown__digits');
        if (d) d.textContent = pad(h) + ':' + pad(m) + ':' + pad(s);
      });

      const left = Math.max(0, targetFor(now) - now.getTime());
      const secs = Math.floor(left / 1000);
      if (outCount) {
        outCount.textContent = Math.floor(secs / 86400) + ' days ' + pad(Math.floor((secs % 86400) / 3600)) +
          ' hrs ' + pad(Math.floor((secs % 3600) / 60)) + ' min ' + pad(secs % 60) + ' sec';
      }

      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0).getTime();
      const dayLeft = Math.max(0, Math.floor((midnight - now.getTime()) / 1000));
      if (outToday) {
        outToday.textContent = pad(Math.floor(dayLeft / 3600)) + ':' + pad(Math.floor((dayLeft % 3600) / 60)) + ':' + pad(dayLeft % 60);
      }
      const gone = Math.min(100, Math.max(0, 100 - (dayLeft / 86400) * 100));
      if (fill) fill.style.width = gone.toFixed(1) + '%';
      if (outGone) outGone.textContent = Math.floor(gone) + '% of today is gone';
    };

    tick();
    // One cheap tick a second; reduced motion changes nothing visual here, the hands just jump.
    let timer = setInterval(tick, reduced ? 1000 : 1000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { clearInterval(timer); timer = null; } else if (!timer) { tick(); timer = setInterval(tick, 1000); }
    });
  });
})();
