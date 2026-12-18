(() => {
  'use strict';
  document.querySelectorAll('.ik-shoutout-corner-friends').forEach((root) => {
    const items = Array.from(root.querySelectorAll('.ik-shoutout-corner-friends__item'));
    const out = root.querySelector('.ik-shoutout-corner-friends__out');
    let last = -1;
    root.querySelector('.ik-shoutout-corner-friends__pick').addEventListener('click', () => {
      let i;
      do { i = Math.floor(Math.random() * items.length); } while (i === last && items.length > 1);
      last = i;
      items.forEach((li) => li.removeAttribute('data-hit'));
      items[i].setAttribute('data-hit', '1');
      out.textContent = 'Today: ' + items[i].querySelector('.ik-shoutout-corner-friends__link').textContent.trim();
    });
    root.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  });
})();
