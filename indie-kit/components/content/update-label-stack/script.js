(() => {
  'use strict';
  const KEY = 'ik:update-label-stack';
  document.querySelectorAll('.ik-update-label-stack').forEach((root) => {
    const list = root.querySelector('.ik-update-label-stack__list');
    const sort = root.querySelector('.ik-update-label-stack__sort');
    const foot = root.querySelector('.ik-update-label-stack__foot');
    const items = [...list.children];
    let read = [];
    try { read = JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) { read = []; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(read)); } catch (err) { /* ignore */ } };
    const status = () => {
      const left = items.filter((li) => !li.classList.contains('is-read')).length;
      foot.textContent = items.length + ' updates, ' + left + ' unread. tap one to tick it off.';
    };
    items.forEach((li) => {
      const id = li.dataset.ikDate;
      if (read.includes(id)) li.classList.add('is-read');
      li.querySelector('button').addEventListener('click', () => {
        li.classList.toggle('is-read');
        read = items.filter((x) => x.classList.contains('is-read')).map((x) => x.dataset.ikDate);
        save(); status();
      });
    });
    let newestFirst = true;
    sort.addEventListener('click', () => {
      newestFirst = !newestFirst;
      items.sort((a, b) => (newestFirst ? 1 : -1) * (b.dataset.ikDate - a.dataset.ikDate));
      items.forEach((li) => list.appendChild(li));
      sort.textContent = newestFirst ? 'newest first' : 'oldest first';
      sort.setAttribute('aria-pressed', String(!newestFirst));
    });
    status();
  });
})();
