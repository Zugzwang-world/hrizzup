(() => {
  'use strict';
  const KEY = 'ik:wishlist';

  document.querySelectorAll('.ik-wishlist').forEach((root) => {
    const boxes = [...root.querySelectorAll('.ik-wishlist__box')];
    const count = root.querySelector('.ik-wishlist__count');
    const reset = root.querySelector('.ik-wishlist__reset');
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (err) { saved = []; }
    if (!Array.isArray(saved)) saved = [];

    const render = () => {
      let n = 0;
      boxes.forEach((box) => {
        const li = box.closest('.ik-wishlist__item');
        if (li) li.classList.toggle('ik-wishlist__item--claimed', box.checked);
        if (box.checked) n += 1;
      });
      if (count) count.textContent = `${n} of ${boxes.length} claimed`;
      try {
        localStorage.setItem(KEY, JSON.stringify(boxes.filter((b) => b.checked).map((b) => b.dataset.ikId)));
      } catch (err) { /* private mode: marks just won't be remembered */ }
    };

    boxes.forEach((box) => {
      box.checked = saved.includes(box.dataset.ikId);
      box.addEventListener('change', render);
    });
    if (reset) reset.addEventListener('click', () => { boxes.forEach((b) => { b.checked = false; }); render(); });
    render();
  });
})();
