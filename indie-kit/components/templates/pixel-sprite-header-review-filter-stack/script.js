(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.ik-pixel-sprite-header-review-filter-stack').forEach((root) => {
    const P = '.ik-pixel-sprite-header-review-filter-stack__';
    const key = 'ik:pixel-sprite-header-review-filter-stack';
    let state = { hits: 4821, claps: 0 };
    try { const s = JSON.parse(localStorage.getItem(key)); if (s && typeof s.hits === 'number') state = s; } catch (e) { /* ignore */ }
    state.hits += 1;
    const save = () => { try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) { /* ignore */ } };
    save();
    root.querySelector(P + 'total').textContent = String(state.hits).padStart(6, '0');
    const clap = root.querySelector(P + 'clap');
    const co = clap.querySelector('output');
    co.textContent = state.claps;
    clap.addEventListener('click', () => { state.claps += 1; co.textContent = state.claps; save(); });
    const btns = root.querySelectorAll(P + 'filter button');
    const items = root.querySelectorAll(P + 'list li');
    const count = root.querySelector(P + 'count');
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      let n = 0;
      items.forEach((li) => { const show = b.dataset.f === 'all' || li.dataset.k === b.dataset.f; li.hidden = !show; if (show) n += 1; });
      count.textContent = 'mostrando ' + n + (n === 1 ? ' reseña' : ' reseñas');
    }));
    const loop = root.querySelector(P + 'loop');
    if (reduce) { root.classList.add('ik-pixel-sprite-header-review-filter-stack--paused'); }
    loop.addEventListener('click', () => {
      const p = root.classList.toggle('ik-pixel-sprite-header-review-filter-stack--paused');
      loop.setAttribute('aria-pressed', String(p));
      loop.textContent = p ? '▶ reanudar fondo' : '⏸ pausar fondo';
    });
  });
})();
