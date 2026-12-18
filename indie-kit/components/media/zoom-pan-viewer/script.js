(() => {
  'use strict';
  const P = 'ik-zoom-pan-viewer';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const view = root.querySelector(`.${P}__view`);
    const world = root.querySelector(`.${P}__world`);
    const slider = root.querySelector(`.${P}__slider`);
    const level = root.querySelector(`.${P}__level`);
    if (!view || !world) return;

    const max = Math.max(2, parseFloat(root.dataset.ikMax) || 6);
    let scale = 1;
    let x = 0;
    let y = 0;
    let baseW = 0;
    let baseH = 0;

    const measure = () => {
      const r = view.getBoundingClientRect();
      const ratio = 600 / 400;
      baseW = r.width;
      baseH = baseW / ratio;
      if (baseH < r.height) { baseH = r.height; baseW = baseH * ratio; }
      world.style.width = `${baseW}px`;
      world.style.height = `${baseH}px`;
    };
    const clamp = () => {
      const r = view.getBoundingClientRect();
      const w = baseW * scale;
      const h = baseH * scale;
      x = Math.min(0, Math.max(r.width - w, x));
      y = Math.min(0, Math.max(r.height - h, y));
    };
    const apply = (ease) => {
      clamp();
      world.classList.toggle('is-easing', !!ease);
      world.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      const pct = Math.round(scale * 100);
      if (level) level.textContent = `${pct}%`;
      if (slider) slider.value = String(pct);
    };
    const zoomAt = (next, cx, cy, ease) => {
      next = Math.min(max, Math.max(1, next));
      const k = next / scale;
      x = cx - (cx - x) * k;
      y = cy - (cy - y) * k;
      scale = next;
      apply(ease);
    };
    const center = () => {
      const r = view.getBoundingClientRect();
      return [r.width / 2, r.height / 2];
    };

    measure();
    apply(false);
    if (window.ResizeObserver) {
      new ResizeObserver(() => { measure(); apply(false); }).observe(view);
    }

    view.addEventListener('wheel', (e) => {
      e.preventDefault();
      const r = view.getBoundingClientRect();
      zoomAt(scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top, false);
    }, { passive: false });

    // pointer drag and two-finger pinch
    const pointers = new Map();
    let pinch = 0;
    view.addEventListener('pointerdown', (e) => {
      view.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      view.classList.add('is-grabbing');
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a[0] - b[0], a[1] - b[1]);
      }
    });
    view.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        const r = view.getBoundingClientRect();
        if (pinch) zoomAt(scale * (d / pinch), (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top, false);
        pinch = d;
      } else {
        x += e.clientX - prev[0];
        y += e.clientY - prev[1];
        apply(false);
      }
    });
    const up = (e) => {
      pointers.delete(e.pointerId);
      pinch = 0;
      if (!pointers.size) view.classList.remove('is-grabbing');
    };
    view.addEventListener('pointerup', up);
    view.addEventListener('pointercancel', up);

    view.addEventListener('keydown', (e) => {
      const step = 40;
      const [cx, cy] = center();
      if (e.key === 'ArrowLeft') x += step;
      else if (e.key === 'ArrowRight') x -= step;
      else if (e.key === 'ArrowUp') y += step;
      else if (e.key === 'ArrowDown') y -= step;
      else if (e.key === '+' || e.key === '=') return zoomAt(scale * 1.25, cx, cy, true);
      else if (e.key === '-') return zoomAt(scale / 1.25, cx, cy, true);
      else if (e.key === '0') { scale = 1; x = 0; y = 0; return apply(true); }
      else return undefined;
      e.preventDefault();
      return apply(true);
    });

    root.querySelectorAll('[data-ik-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [cx, cy] = center();
        const act = btn.dataset.ikAct;
        if (act === 'in') zoomAt(scale * 1.4, cx, cy, true);
        else if (act === 'out') zoomAt(scale / 1.4, cx, cy, true);
        else { scale = 1; x = 0; y = 0; apply(true); }
      });
    });
    if (slider) {
      slider.addEventListener('input', () => {
        const [cx, cy] = center();
        zoomAt(Number(slider.value) / 100, cx, cy, false);
      });
    }
  });
})();
