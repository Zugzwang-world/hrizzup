(() => {
  'use strict';
  const KEY = 'ik:bookshelf-reading-list';
  const LABEL = { read: 'READ', reading: 'READING NOW', want: 'WANT TO READ' };

  document.querySelectorAll('.ik-bookshelf-reading-list').forEach((root) => {
    const books = [...root.querySelectorAll('.ik-bookshelf-reading-list__book')];
    const filters = [...root.querySelectorAll('.ik-bookshelf-reading-list__filter')];
    const title = root.querySelector('.ik-bookshelf-reading-list__ctitle');
    const by = root.querySelector('.ik-bookshelf-reading-list__cby');
    const stat = root.querySelector('.ik-bookshelf-reading-list__cstat');
    const note = root.querySelector('.ik-bookshelf-reading-list__cnote');
    if (!books.length) return;

    const stars = (n) => (n > 0 ? '\u2605'.repeat(n) + '\u2606'.repeat(5 - n) + '  ' : '');

    const pick = (book) => {
      books.forEach((b) => b.setAttribute('aria-pressed', String(b === book)));
      title.textContent = book.dataset.ikTitle;
      by.textContent = 'by ' + book.dataset.ikAuthor;
      stat.textContent = stars(parseInt(book.dataset.ikRating, 10) || 0) + (LABEL[book.dataset.ikStatus] || '');
      note.textContent = book.dataset.ikNote;
      try { localStorage.setItem(KEY + ':last', book.dataset.ikTitle); } catch (err) { /* ignore */ }
    };

    const show = (kind) => {
      filters.forEach((f) => f.setAttribute('aria-pressed', String(f.dataset.ikShow === kind)));
      books.forEach((b) => { b.parentElement.hidden = !(kind === 'all' || b.dataset.ikStatus === kind); });
    };

    books.forEach((book) => {
      book.setAttribute('aria-pressed', 'false');
      book.setAttribute('aria-label', book.dataset.ikTitle + ', ' + (LABEL[book.dataset.ikStatus] || '').toLowerCase());
      book.addEventListener('click', () => pick(book));
    });
    filters.forEach((f) => f.addEventListener('click', () => show(f.dataset.ikShow)));

    let last = null;
    try { last = localStorage.getItem(KEY + ':last'); } catch (err) { /* ignore */ }
    const start = books.find((b) => b.dataset.ikTitle === last) || books[2] || books[0];
    show('all');
    pick(start);
  });
})();
