(() => {
  'use strict';
  const KEY = 'ik:welcome-note-latest-teasers';

  const CAPTIONS = [
    '"lantern fish", pen and markers, a very deep puddle.',
    '"tea mountain", gouache, painted on a train.',
    '"sleepy acorn", pencil, drawn during a long meeting about nothing.'
  ];

  document.querySelectorAll('.ik-welcome-note-latest-teasers').forEach((root) => {
    // status line, editable and remembered
    const status = root.querySelector('[data-ik-status]');
    const input = root.querySelector('#ik-wnl-edit');
    const set = root.querySelector('[data-ik-set]');
    try {
      const saved = localStorage.getItem(`${KEY}:status`);
      if (saved) status.textContent = saved;
    } catch (err) { /* ignore */ }
    const apply = () => {
      const text = input.value.trim().slice(0, 40);
      if (!text) return;
      status.textContent = text;
      try { localStorage.setItem(`${KEY}:status`, text); } catch (err) { /* ignore */ }
      input.value = '';
    };
    set.addEventListener('click', apply);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') apply(); });

    // content-warning acknowledgement
    const warn = root.querySelector('[data-ik-warn]');
    const thanks = root.querySelector('[data-ik-thanks]');
    warn.addEventListener('click', () => {
      const on = warn.getAttribute('aria-pressed') !== 'true';
      warn.setAttribute('aria-pressed', String(on));
      thanks.hidden = !on;
    });

    // read more
    const toggle = root.querySelector('[data-ik-toggle]');
    const more = root.querySelector('[data-ik-more]');
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      const open = more.hidden;
      more.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'read less \u2191' : 'read more \u2192';
    });

    // art thumbnails
    const thumbs = root.querySelectorAll('[data-ik-thumb]');
    const caption = root.querySelector('[data-ik-caption]');
    thumbs.forEach((t) => {
      t.addEventListener('click', () => {
        thumbs.forEach((o) => o.setAttribute('aria-pressed', String(o === t)));
        caption.textContent = CAPTIONS[Number(t.dataset.ikThumb)] || '';
      });
    });
  });
})();
