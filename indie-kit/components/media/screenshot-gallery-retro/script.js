(() => {
  'use strict';
  const KEY = 'ik:screenshot-gallery-retro';

  document.querySelectorAll('.ik-screenshot-gallery-retro').forEach((root) => {
    const q = (s) => root.querySelector('.ik-screenshot-gallery-retro__' + s);
    const thumbs = [...root.querySelectorAll('.ik-screenshot-gallery-retro__thumb')];
    const picture = q('picture');
    const badge = q('badge');
    const title = q('caption-title');
    const caption = q('caption');
    const total = q('total');
    const count = q('count');
    const likeBtn = q('like');
    const likesOut = q('likes');
    const word = root.dataset.ikViewsLabel || 'views';
    if (!thumbs.length || !picture) return;

    // Counts are seeded from data attributes, then your own clicks add to them.
    let store = { views: {}, likes: {}, liked: {} };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved === 'object') store = Object.assign(store, saved);
    } catch (err) { /* private mode: counts just reset on reload */ }
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (err) { /* ignore */ }
    };

    const base = (el, name) => parseInt(el.dataset[name], 10) || 0;
    const views = (i) => base(thumbs[i], 'views') + (store.views[i] || 0);
    const likes = (i) => base(thumbs[i], 'likes') + (store.likes[i] || 0);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    let current = -1;
    const refresh = () => {
      let sum = 0;
      thumbs.forEach((t, i) => {
        sum += views(i);
        t.querySelector('.ik-screenshot-gallery-retro__seen').textContent = views(i).toLocaleString('en-US') + ' ' + word;
      });
      total.textContent = sum.toLocaleString('en-US') + ' ' + word + ' in all';
      if (current >= 0) {
        likesOut.textContent = String(likes(current));
        likeBtn.setAttribute('aria-pressed', store.liked[current] ? 'true' : 'false');
      }
    };

    const show = (i, countView) => {
      current = (i + thumbs.length) % thumbs.length;
      const t = thumbs[current];
      thumbs.forEach((x) => x.removeAttribute('aria-current'));
      t.setAttribute('aria-current', 'true');
      picture.textContent = '';
      picture.appendChild(t.querySelector('svg').cloneNode(true));
      picture.classList.remove('is-new');
      if (!reduce.matches) {
        void picture.offsetWidth; // restart the wipe
        picture.classList.add('is-new');
      }
      badge.textContent = t.dataset.level;
      title.textContent = t.dataset.title;
      caption.textContent = t.dataset.caption;
      count.textContent = 'shot ' + (current + 1) + ' of ' + thumbs.length;
      if (countView) {
        store.views[current] = (store.views[current] || 0) + 1;
        save();
      }
      refresh();
    };

    thumbs.forEach((t, i) => t.addEventListener('click', () => { if (i !== current) show(i, true); }));
    root.querySelector('[data-ik-prev]').addEventListener('click', () => show(current - 1, true));
    root.querySelector('[data-ik-next]').addEventListener('click', () => show(current + 1, true));
    likeBtn.addEventListener('click', () => {
      const on = !store.liked[current];
      store.liked[current] = on;
      store.likes[current] = (store.likes[current] || 0) + (on ? 1 : -1);
      save();
      refresh();
    });
    root.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1, true); }
    });

    show(0, true);
  });
})();
