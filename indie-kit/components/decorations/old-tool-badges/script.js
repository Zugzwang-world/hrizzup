(() => {
  'use strict';

  document.querySelectorAll('.ik-old-tool-badges').forEach((root) => {
    const line = root.querySelector('.ik-old-tool-badges__note-line');
    const badges = root.querySelectorAll('.ik-old-tool-badges__badge');
    badges.forEach((b) => {
      const say = () => { line.textContent = b.dataset.ikNote || ''; };
      b.addEventListener('focus', say);
      b.addEventListener('mouseenter', say);
      // Demo links go nowhere; keep the page where it is.
      b.addEventListener('click', (e) => { if (b.getAttribute('href') === '#') e.preventDefault(); say(); });
    });
  });
})();
