(() => {
  'use strict';

  document.querySelectorAll('.ik-teaser-shards-fragments').forEach((root) => {
    const shards = Array.from(root.querySelectorAll('.ik-teaser-shards-fragments__shard'));
    const seen = root.querySelector('.ik-teaser-shards-fragments__seen');
    const update = () => {
      seen.textContent = shards.filter((s) => s.getAttribute('aria-expanded') === 'true').length;
    };
    shards.forEach((s) => {
      s.addEventListener('click', () => {
        s.setAttribute('aria-expanded', String(s.getAttribute('aria-expanded') !== 'true'));
        update();
      });
    });
    update();
  });
})();
