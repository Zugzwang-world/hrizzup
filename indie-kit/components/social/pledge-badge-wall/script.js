(() => {
  'use strict';

  document.querySelectorAll('.ik-pledge-badge-wall').forEach((root) => {
    const badges = [...root.querySelectorAll('.ik-pledge-badge-wall__badge')];
    const name = root.querySelector('.ik-pledge-badge-wall__oath-name');
    const text = root.querySelector('.ik-pledge-badge-wall__oath-text');
    const count = root.querySelector('.ik-pledge-badge-wall__count');
    if (!badges.length || !name || !text) return;

    const read = new Set(badges.filter((b) => b.getAttribute('aria-pressed') === 'true'));
    const tally = () => {
      if (!count) return;
      count.textContent = read.size === badges.length
        ? `all ${badges.length} read. you are thorough.`
        : `${read.size} of ${badges.length} read`;
    };

    // Pressing a badge pins it as the current one and puts its fine print on the certificate.
    const show = (badge) => {
      badges.forEach((b) => b.setAttribute('aria-pressed', String(b === badge)));
      name.textContent = badge.dataset.ikName || '';
      text.textContent = badge.dataset.ikOath || '';
      read.add(badge);
      tally();
    };

    badges.forEach((badge) => badge.addEventListener('click', () => show(badge)));
    tally();
  });
})();
