(() => {
  'use strict';

  document.querySelectorAll('.ik-magnifier-lens').forEach((root) => {
    const view = root.querySelector('.ik-magnifier-lens__view');
    const scene = root.querySelector('.ik-magnifier-lens__scene');
    const glass = root.querySelector('.ik-magnifier-lens__glass');
    const box = root.querySelector('.ik-magnifier-lens__zoom');
    if (!view || !scene || !glass || !box) return;

    let zoom = parseFloat(root.dataset.ikZoom) || 2.8;
    const wanted = parseInt(root.dataset.ikSize, 10) || 170;
    let x = 0;
    let y = 0;
    let placed = false;
    let dragging = false;

    // The lens shows a second, magnified copy of the scene.
    const copy = scene.cloneNode(true);
    copy.classList.add('ik-magnifier-lens__clone');
    copy.setAttribute('aria-hidden', 'true');
    box.appendChild(copy);

    const render = () => {
      const w = view.clientWidth;
      const h = view.clientHeight;
      const size = Math.min(wanted, Math.round(Math.min(w, h) * 0.7));
      const r = size / 2;
      if (!placed) { x = w * 0.62; y = h * 0.62; placed = true; }
      x = Math.max(0, Math.min(w, x));
      y = Math.max(0, Math.min(h, y));
      glass.style.width = `${size}px`;
      glass.style.height = `${size}px`;
      glass.style.transform = `translate(${x - r}px, ${y - r}px)`;
      copy.style.width = `${scene.clientWidth}px`;
      copy.style.height = `${scene.clientHeight}px`;
      // the lens is inset by the rim padding (7px), so the shown point is the centre
      const inner = size - 14;
      const sx = scene.offsetLeft;
      const sy = scene.offsetTop;
      copy.style.transform = `translate(${inner / 2 - (x - sx) * zoom}px, ${inner / 2 - (y - sy) * zoom}px) scale(${zoom})`;
    };

    const moveTo = (ev) => {
      const rect = view.getBoundingClientRect();
      x = ev.clientX - rect.left - view.clientLeft;
      y = ev.clientY - rect.top - view.clientTop;
      render();
    };

    view.addEventListener('pointerdown', (ev) => {
      dragging = true;
      if (ev.pointerType !== 'mouse') view.setPointerCapture(ev.pointerId);
      moveTo(ev);
    });
    view.addEventListener('pointermove', (ev) => {
      if (ev.pointerType === 'mouse' || dragging) moveTo(ev);
    });
    const stop = () => { dragging = false; };
    view.addEventListener('pointerup', stop);
    view.addEventListener('pointercancel', stop);

    view.addEventListener('keydown', (ev) => {
      const step = ev.shiftKey ? 60 : 24;
      const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (moves[ev.key]) {
        x += moves[ev.key][0];
        y += moves[ev.key][1];
      } else if (ev.key === '+' || ev.key === '=') {
        zoom = Math.min(5, zoom + 0.4);
      } else if (ev.key === '-' || ev.key === '_') {
        zoom = Math.max(1.6, zoom - 0.4);
      } else {
        return;
      }
      ev.preventDefault();
      render();
    });

    if (typeof ResizeObserver === 'function') new ResizeObserver(render).observe(view);
    window.addEventListener('resize', render);
    render();
  });
})();
