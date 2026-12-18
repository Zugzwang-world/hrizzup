(() => {
  'use strict';
  const KEY = 'ik:follow-feed-buttons';

  document.querySelectorAll('.ik-follow-feed-buttons').forEach((root) => {
    const buttons = [...root.querySelectorAll('.ik-follow-feed-buttons__follow')];
    const status = root.querySelector('.ik-follow-feed-buttons__status');
    const url = root.querySelector('.ik-follow-feed-buttons__url');
    const copy = root.querySelector('.ik-follow-feed-buttons__copy');
    let on = [];
    try { on = JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) { on = []; }

    const nameOf = (btn) => btn.closest('.ik-follow-feed-buttons__item').querySelector('b').textContent;
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(on.includes(btn.dataset.id)));
      btn.setAttribute('aria-label', `Follow ${nameOf(btn)}`);
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const i = on.indexOf(id);
        if (i >= 0) on.splice(i, 1); else on.push(id);
        btn.setAttribute('aria-pressed', String(i < 0));
        try { localStorage.setItem(KEY, JSON.stringify(on)); } catch (err) { /* ignore */ }
        status.textContent = i < 0 ? `Following ${nameOf(btn)}. Lovely.` : `Unfollowed ${nameOf(btn)}. No hard feelings.`;
      });
    });

    copy.addEventListener('click', () => {
      url.focus();
      url.select();
      const done = () => { status.textContent = 'Feed address copied!'; };
      const fallback = () => {
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        status.textContent = ok ? 'Feed address copied!' : 'Selected! Press Ctrl+C (or Cmd+C) to copy.';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url.value).then(done, fallback);
      } else fallback();
    });
  });
})();
