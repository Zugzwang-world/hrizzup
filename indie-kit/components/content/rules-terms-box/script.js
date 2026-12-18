(() => {
  'use strict';
  const KEY = 'ik:rules-terms-box';

  document.querySelectorAll('.ik-rules-terms-box').forEach((root) => {
    const scroll = root.querySelector('.ik-rules-terms-box__scroll');
    const check = root.querySelector('.ik-rules-terms-box__check');
    const enter = root.querySelector('.ik-rules-terms-box__enter');
    const msg = root.querySelector('.ik-rules-terms-box__msg');
    let read = false;

    const atEnd = () => scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 4;
    const unlock = () => {
      if (read || !atEnd()) return;
      read = true;
      check.disabled = false;
      msg.textContent = 'Thank you for reading. Tick the box to continue.';
    };

    scroll.addEventListener('scroll', unlock, { passive: true });
    root.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', unlock));
    // Short content that never needs scrolling counts as read.
    unlock();

    check.addEventListener('change', () => {
      enter.disabled = !check.checked;
      msg.textContent = check.checked ? 'The gate is ready.' : 'Tick the box to continue.';
    });

    enter.addEventListener('click', () => {
      root.classList.add('is-open');
      msg.textContent = 'Welcome in, neighbour! The gate swings open.';
      try { localStorage.setItem(KEY, 'agreed'); } catch (err) { /* ignore */ }
    });

    try {
      if (localStorage.getItem(KEY) === 'agreed') {
        read = true;
        check.disabled = false;
        check.checked = true;
        enter.disabled = false;
        msg.textContent = 'You agreed before. Welcome back!';
      }
    } catch (err) { /* ignore */ }
  });
})();
