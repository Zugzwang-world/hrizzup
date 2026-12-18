(() => {
  'use strict';

  document.querySelectorAll('.ik-blog-post-list').forEach((root) => {
    const buttons = [...root.querySelectorAll('.ik-blog-post-list__filters button')];
    const posts = [...root.querySelectorAll('.ik-blog-post-list__post')];
    const count = root.querySelector('.ik-blog-post-list__count');
    if (!buttons.length || !posts.length) return;

    const apply = (tag) => {
      let shown = 0;
      posts.forEach((post) => {
        const tags = (post.dataset.tags || '').split(/\s+/);
        const match = tag === 'all' || tags.includes(tag);
        post.hidden = !match;
        if (match) shown += 1;
      });
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tag === tag)));
      if (count) {
        const what = tag === 'all' ? 'posts' : `posts tagged #${tag}`;
        count.textContent = `${shown} of ${posts.length} ${what}`;
      }
    };

    buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.tag || 'all')));
    apply('all');
  });
})();
