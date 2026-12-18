(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MAX_TRAIL = 360;
  const STEP = 28;

  document.querySelectorAll('.ik-cursor-trail-text').forEach((root) => {
    const layer = root.querySelector('.ik-cursor-trail-text__layer');
    const input = root.querySelector('.ik-cursor-trail-text__input');
    if (!layer) return;

    const spacing = Math.max(8, Number(root.dataset.ikSpacing) || 15);
    let message = root.dataset.ikText || 'hello! ';
    let letters = [];
    let trail = [];
    const head = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let running = false;

    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

    // Letter k sits k * spacing along the recorded path, measured back from the head.
    const place = () => {
      let idx = trail.length - 1;
      let acc = 0;
      for (let k = 0; k < letters.length; k += 1) {
        const want = k * spacing;
        while (idx > 0) {
          const a = trail[idx];
          const b = trail[idx - 1];
          const seg = Math.hypot(a.x - b.x, a.y - b.y);
          if (acc + seg >= want) break;
          acc += seg;
          idx -= 1;
        }
        let x = trail[idx].x;
        let y = trail[idx].y;
        if (idx > 0) {
          const a = trail[idx];
          const b = trail[idx - 1];
          const seg = Math.hypot(a.x - b.x, a.y - b.y) || 1;
          const t = clamp((want - acc) / seg, 0, 1);
          x = a.x + (b.x - a.x) * t;
          y = a.y + (b.y - a.y) * t;
        }
        // first letters of the message sit at the tail, the last one at the head
        const el = letters[letters.length - 1 - k];
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }
    };

    const tick = () => {
      head.x += (target.x - head.x) * 0.3;
      head.y += (target.y - head.y) * 0.3;
      const last = trail[trail.length - 1];
      if (Math.hypot(head.x - last.x, head.y - last.y) >= 3) {
        trail.push({ x: head.x, y: head.y });
        if (trail.length > MAX_TRAIL) trail.shift();
      }
      place();
      if (Math.hypot(target.x - head.x, target.y - head.y) > 0.6) {
        requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (running || reduced.matches) return;
      running = true;
      requestAnimationFrame(tick);
    };

    const build = () => {
      layer.textContent = '';
      letters = [...message].map((ch) => {
        const el = document.createElement('span');
        el.className = 'ik-cursor-trail-text__letter';
        el.textContent = ch === ' ' ? '\u00a0' : ch;
        layer.appendChild(el);
        return el;
      });
      // start as a tidy line that is already lying along the path
      const w = root.clientWidth;
      const h = root.clientHeight;
      const len = letters.length * spacing;
      // rest in the empty gap above the hint line, so no page text sits under it
      const foot = root.querySelector('.ik-cursor-trail-text__foot');
      const y = foot && foot.offsetTop > 60 ? foot.offsetTop - 30 : h * 0.84;
      head.x = clamp(w / 2 + len / 2, len, w - 12);
      head.y = y;
      target.x = head.x;
      target.y = head.y;
      trail = [];
      const points = Math.ceil((len + 40) / 3);
      for (let i = points; i >= 0; i -= 1) trail.push({ x: head.x - i * 3, y });
      place();
    };

    const applyMotionPreference = () => {
      root.classList.toggle('ik-cursor-trail-text--still', reduced.matches);
      build();
    };

    root.addEventListener('pointermove', (e) => {
      if (reduced.matches) return;
      const r = root.getBoundingClientRect();
      target.x = clamp(e.clientX - r.left - root.clientLeft + 10, 0, root.clientWidth - 8);
      target.y = clamp(e.clientY - r.top - root.clientTop - 8, 0, root.clientHeight - 24);
      wake();
    });

    root.addEventListener('keydown', (e) => {
      if (e.target !== root || reduced.matches) return;
      const moves = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] };
      const m = moves[e.key];
      if (!m) return;
      e.preventDefault();
      target.x = clamp(target.x + m[0], 0, root.clientWidth - 8);
      target.y = clamp(target.y + m[1], 0, root.clientHeight - 24);
      wake();
    });

    if (input) {
      input.addEventListener('input', () => {
        message = input.value.trim() ? `${input.value.replace(/\s+$/, '')} ` : 'hi! ';
        build();
      });
      input.addEventListener('keydown', (e) => e.stopPropagation());
    }

    if (reduced.addEventListener) reduced.addEventListener('change', applyMotionPreference);
    applyMotionPreference();
  });
})();
