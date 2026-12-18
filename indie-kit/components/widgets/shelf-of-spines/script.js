(() => {
  'use strict';

  document.querySelectorAll('.ik-shelf-of-spines').forEach((root) => {
    const books = [...root.querySelectorAll('.ik-shelf-of-spines__book')];
    const q = (s) => root.querySelector(`.ik-shelf-of-spines__${s}`);
    const hint = q('hint');
    const title = q('title');
    const author = q('author');
    const status = q('status');
    const note = q('note');
    const count = root.querySelector('[data-ik-count]');
    const labels = { finished: 'finished', reading: 'reading now', abandoned: 'gave up', want: 'want to read' };

    books.forEach((b) => b.setAttribute('data-status', b.dataset.status));
    if (count) count.textContent = String(books.filter((b) => b.dataset.status === 'finished').length);

    const pick = (book) => {
      const already = book.getAttribute('aria-pressed') === 'true';
      books.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      [title, author, status, note].forEach((el) => { el.hidden = already; });
      hint.hidden = !already;
      if (already) return;
      book.setAttribute('aria-pressed', 'true');
      title.textContent = book.dataset.title;
      author.textContent = `by ${book.dataset.author}`;
      status.textContent = labels[book.dataset.status] || book.dataset.status;
      status.dataset.s = book.dataset.status;
      note.textContent = book.dataset.note;
    };

    const start = books.find((b) => b.dataset.status === 'reading');
    books.forEach((b) => {
      b.setAttribute('aria-label', `${b.dataset.title}, ${b.dataset.author}`);
      b.addEventListener('click', () => pick(b));
    });
    if (start) pick(start);
  });
})();
