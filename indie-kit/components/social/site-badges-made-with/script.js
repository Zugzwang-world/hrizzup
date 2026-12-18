(() => {
  'use strict';

  document.querySelectorAll('.ik-site-badges-made-with').forEach((root) => {
    const badges = [...root.querySelectorAll('.ik-site-badges-made-with__badge')];
    const out = root.querySelector('.ik-site-badges-made-with__out');
    const copy = root.querySelector('.ik-site-badges-made-with__copy');
    const status = root.querySelector('.ik-site-badges-made-with__status');
    if (!badges.length || !out) return;

    const codeFor = (badge) => {
      const label = badge.dataset.ikCode || badge.textContent.trim();
      const cls = [...badge.classList].find((c) => c.indexOf('__badge--') > -1) || '';
      const mod = cls.split('__badge--')[1] || 'badge';
      return `<a href="#" class="my-badge my-badge--${mod}" title="${label}">${label}</a>`;
    };
    const select = (badge) => {
      badges.forEach((b) => b.setAttribute('aria-pressed', String(b === badge)));
      out.value = codeFor(badge);
      if (status) status.textContent = '';
    };
    badges.forEach((b) => b.addEventListener('click', () => select(b)));
    select(badges.find((b) => b.getAttribute('aria-pressed') === 'true') || badges[0]);

    if (copy) {
      copy.addEventListener('click', () => {
        out.focus();
        out.select();
        const done = () => { if (status) status.textContent = 'Copied. Paste it into your footer.'; };
        const fail = () => { if (status) status.textContent = 'Selected. Press Ctrl+C (or Cmd+C) to copy.'; };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(out.value).then(done, fail);
        } else {
          fail();
        }
      });
    }
  });
})();
