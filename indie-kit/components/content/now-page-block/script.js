(() => {
  'use strict';
  document.querySelectorAll('.ik-now-page-block').forEach((root) => {
    const out = root.querySelector('.ik-now-page-block__ago');
    const stamp = Date.parse(root.dataset.ikUpdated || '');
    if (!out || Number.isNaN(stamp)) return;
    const days = Math.floor((Date.now() - stamp) / 86400000);
    if (days < 0) return;
    let text;
    if (days === 0) text = '(today)';
    else if (days === 1) text = '(yesterday)';
    else if (days < 60) text = `(${days} days ago)`;
    else text = `(${Math.round(days / 30)} months ago, so it may be a bit stale)`;
    out.textContent = text;
  });
})();
