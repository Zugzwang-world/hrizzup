(() => {
  'use strict';
  const KEY = 'ik:mystery-doors-404';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const notes = {
    1: 'Door 1 creaks open onto an empty room. A single chair. No page.',
    2: 'Door 2 swings wide. Somebody swept in here, then left. No page.',
    3: 'Door 3 sticks, then gives. Smells of rain and old paper. No page.'
  };
  document.querySelectorAll('.ik-mystery-doors-404').forEach((root, index) => {
    const lost = root.querySelector('.ik-mystery-doors-404__lost');
    const msg = root.querySelector('.ik-mystery-doors-404__msg');
    const tally = root.querySelector('.ik-mystery-doors-404__tally');
    const back = root.querySelector('.ik-mystery-doors-404__back');
    const doors = root.querySelectorAll('.ik-mystery-doors-404__link--mystery');
    if (!lost || !msg || !tally || !back || doors.length === 0) return;
    const store = KEY + ':' + index;
    const tried = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(store) || '[]');
      if (Array.isArray(saved)) saved.forEach((d) => tried.add(String(d)));
    } catch (err) {
      tried.clear();
    }
    let opener = null;
    const open = (link) => {
      const door = link.getAttribute('data-ik-door') || '?';
      tried.add(door);
      try {
        localStorage.setItem(store, JSON.stringify(Array.from(tried)));
      } catch (err) {
        /* storage unavailable: the tally lasts for this visit only */
      }
      msg.textContent = notes[door] || 'This door opens onto nothing at all. No page.';
      tally.textContent = tried.size >= doors.length
        ? 'All ' + doors.length + ' doors tried. Same empty room every time. Thanks for being thorough.'
        : 'Doors tried: ' + tried.size + ' of ' + doors.length + '.';
      opener = link;
      lost.hidden = false;
      if (!reduce) {
        lost.classList.remove('ik-mystery-doors-404__lost--in');
        void lost.offsetWidth;
        lost.classList.add('ik-mystery-doors-404__lost--in');
      }
      lost.focus();
    };
    doors.forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        open(link);
      });
    });
    back.addEventListener('click', () => {
      lost.hidden = true;
      if (opener) opener.focus();
    });
  });
})();
