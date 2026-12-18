(() => {
  'use strict';
  const P = '.ik-older-posts-chevron-links';

  document.querySelectorAll(P).forEach((root) => {
    const older = root.querySelector(P + '__link--older');
    const posts = [...root.querySelectorAll(P + '__post')];
    if (!older || !posts.length) return;
    const batch = Math.max(1, parseInt(root.dataset.ikBatch, 10) || 2);
    const idleText = older.textContent;

    function refresh() {
      const left = posts.filter((p) => p.hidden).length;
      if (left === 0) {
        older.setAttribute('aria-disabled', 'true');
        older.textContent = 'No older posts, you are caught up';
      } else {
        older.removeAttribute('aria-disabled');
        older.textContent = idleText;
      }
    }

    older.addEventListener('click', (event) => {
      event.preventDefault();
      const hidden = posts.filter((p) => p.hidden).slice(0, batch);
      hidden.forEach((p) => {
        p.hidden = false;
        p.classList.add(P.slice(1) + '__post--new');
      });
      refresh();
    });
    refresh();
  });
})();
