(() => {
  'use strict';

  // Thumbnail gradients, one per month, matching the scenes' main colours.
  const THUMBS = [
    'linear-gradient(160deg, #f2d9b0 0 45%, #c4571c 45% 70%, #7fa7a0 70%)',
    'linear-gradient(160deg, #f6b3a0 0 40%, #5c7a3a 40% 55%, #f08a1f 55%)',
    'linear-gradient(160deg, #8fd0f0 0 50%, #ffcf1a 50% 72%, #4f7a2c 72%)',
  ];

  document.querySelectorAll('.ik-month-banner-photo-card').forEach((root) => {
    const tabs = [...root.querySelectorAll('.ik-month-banner-photo-card__tab')];
    const scenes = [...root.querySelectorAll('.ik-month-banner-photo-card__scene')];
    const month = root.querySelector('.ik-month-banner-photo-card__month');
    const cap = root.querySelector('.ik-month-banner-photo-card__cap');
    const count = root.querySelector('.ik-month-banner-photo-card__count');
    const thumb = root.querySelector('.ik-month-banner-photo-card__thumb');
    if (!tabs.length || tabs.length !== scenes.length) return;

    const show = (n) => {
      tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === n ? 'true' : 'false'));
      scenes.forEach((s, k) => { s.hidden = k !== n; });
      const s = scenes[n];
      if (month) month.textContent = s.dataset.ikName;
      if (cap) cap.textContent = s.dataset.ikCap;
      if (count) count.textContent = s.dataset.ikCount;
      if (thumb && THUMBS[n]) thumb.style.background = THUMBS[n];
    };
    tabs.forEach((t, k) => t.addEventListener('click', () => show(k)));
    show(0);
  });
})();
