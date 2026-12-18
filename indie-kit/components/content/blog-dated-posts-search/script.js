(() => {
  'use strict';
  const P = 'ik-blog-dated-posts-search__';

  document.querySelectorAll('.ik-blog-dated-posts-search').forEach((root) => {
    const input = root.querySelector('.' + P + 'input');
    const posts = [...root.querySelectorAll('.' + P + 'post')];
    const count = root.querySelector('.' + P + 'count');
    const none = root.querySelector('.' + P + 'none');
    if (!input || !posts.length) return;

    const update = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      posts.forEach((p) => {
        const hit = !q || p.textContent.toLowerCase().includes(q);
        p.hidden = !hit;
        if (hit) shown += 1;
      });
      if (count) count.textContent = q ? shown + ' of ' + posts.length + ' posts match' : posts.length + ' posts, newest first';
      if (none) none.hidden = shown > 0;
    };

    input.addEventListener('input', update);
    update();
  });
})();
