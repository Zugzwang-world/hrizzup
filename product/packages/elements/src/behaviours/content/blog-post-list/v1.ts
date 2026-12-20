import type { Mount } from '../../types.ts';

/**
 * `content/blog-post-list` version 1's behaviour: the kit's tag filter (kit/content/blog-post-list/v1/script.js)
 * adapted to `mount(root, context) => cleanup` (design, section 12), for this one root only. Its cleanup
 * restores every post's `hidden`, every button's `aria-pressed` and the count's text, and aborts the listeners,
 * so the root is exactly the server's markup again. Nothing here moves, so reduced motion has nothing to stop.
 */
export const mount: Mount = (root) => {
  const controller = new AbortController();
  const { signal } = controller;
  const buttons = [
    ...root.querySelectorAll<HTMLButtonElement>('.ik-blog-post-list__filters button'),
  ];
  const posts = [...root.querySelectorAll<HTMLElement>('.ik-blog-post-list__post')];
  const count = root.querySelector<HTMLElement>('.ik-blog-post-list__count');
  if (!buttons.length || !posts.length) return () => undefined;

  const hidden = posts.map((post) => post.hidden);
  const pressed = buttons.map((button) => button.getAttribute('aria-pressed'));
  const countNodes = count ? [...count.childNodes] : [];

  const apply = (tag: string) => {
    let shown = 0;
    for (const post of posts) {
      const tags = (post.dataset.tags || '').split(/\s+/);
      const match = tag === 'all' || tags.includes(tag);
      post.hidden = !match;
      if (match) shown += 1;
    }
    for (const button of buttons)
      button.setAttribute('aria-pressed', String(button.dataset.tag === tag));
    if (count) {
      const what = tag === 'all' ? 'posts' : `posts tagged #${tag}`;
      count.textContent = `${shown} of ${posts.length} ${what}`;
    }
  };

  for (const button of buttons) {
    button.addEventListener('click', () => apply(button.dataset.tag || 'all'), { signal });
  }
  apply('all');

  return () => {
    controller.abort();
    posts.forEach((post, index) => {
      post.hidden = hidden[index] ?? false;
    });
    buttons.forEach((button, index) => {
      const was = pressed[index] ?? null;
      if (was === null) button.removeAttribute('aria-pressed');
      else button.setAttribute('aria-pressed', was);
    });
    if (count) count.replaceChildren(...countNodes);
  };
};
