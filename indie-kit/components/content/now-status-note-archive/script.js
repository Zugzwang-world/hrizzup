(() => {
  'use strict';

  document.querySelectorAll('.ik-now-status-note-archive').forEach((root) => {
    const q = (s) => root.querySelector('.ik-now-status-note-archive__' + s);
    const entries = [...root.querySelectorAll('.ik-now-status-note-archive__past li')];
    const note = q('note');
    const date = q('date');
    const count = q('count');
    const prev = q('prev');
    const next = q('next');
    const all = q('all');
    const past = q('past');
    const meter = q('meter');
    if (!entries.length || !note || !prev || !next) return;
    let i = 0;

    const show = () => {
      const e = entries[i];
      note.textContent = e.textContent;
      date.textContent = e.dataset.date;
      count.textContent = i === 0 ? 'latest' : i + ' status' + (i === 1 ? '' : 'es') + ' ago';
      prev.disabled = i >= entries.length - 1;
      next.disabled = i <= 0;
      if (meter) meter.hidden = i !== 0;
    };

    prev.addEventListener('click', () => { if (i < entries.length - 1) { i += 1; show(); } });
    next.addEventListener('click', () => { if (i > 0) { i -= 1; show(); } });
    if (all && past) {
      all.addEventListener('click', (e) => {
        e.preventDefault();
        past.hidden = !past.hidden;
        all.textContent = past.hidden ? 'see all past statuses' : 'hide past statuses';
      });
    }
    show();
  });
})();
