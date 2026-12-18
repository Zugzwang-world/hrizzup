(() => {
  'use strict';
  document.querySelectorAll('.ik-corkboard-pinboard').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-corkboard-pinboard__item')];
    const tidy = root.querySelector('.ik-corkboard-pinboard__tidy');
    let top = 1;
    const pos = new Map(items.map((item) => [item, { x: 0, y: 0 }]));

    const apply = (item) => {
      const p = pos.get(item);
      item.style.setProperty('--ik-x', `${p.x}px`);
      item.style.setProperty('--ik-y', `${p.y}px`);
    };
    const raise = (item) => {
      top += 1;
      item.style.zIndex = String(top);
    };

    items.forEach((item) => {
      let start = null;
      item.addEventListener('pointerdown', (event) => {
        if (event.target.closest('a, button')) return;
        const p = pos.get(item);
        start = { px: event.clientX, py: event.clientY, x: p.x, y: p.y };
        item.classList.add('is-dragging');
        raise(item);
        item.setPointerCapture(event.pointerId);
      });
      item.addEventListener('pointermove', (event) => {
        if (!start) return;
        const p = pos.get(item);
        p.x = start.x + event.clientX - start.px;
        p.y = start.y + event.clientY - start.py;
        apply(item);
      });
      const stop = () => { start = null; item.classList.remove('is-dragging'); };
      item.addEventListener('pointerup', stop);
      item.addEventListener('pointercancel', stop);
      item.addEventListener('keydown', (event) => {
        const step = event.shiftKey ? 30 : 12;
        const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        const move = moves[event.key];
        if (!move) return;
        event.preventDefault();
        const p = pos.get(item);
        p.x += move[0];
        p.y += move[1];
        raise(item);
        apply(item);
      });
    });

    if (tidy) {
      tidy.addEventListener('click', () => {
        items.forEach((item) => {
          pos.set(item, { x: 0, y: 0 });
          apply(item);
          item.style.zIndex = '';
        });
        top = 1;
      });
    }
  });
})();
