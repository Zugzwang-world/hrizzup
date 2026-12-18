(() => {
  'use strict';
  document.querySelectorAll('.ik-ideas-map-forbidden-links').forEach((root) => {
    const btn = root.querySelector('.ik-ideas-map-forbidden-links__link--forbidden');
    const note = root.querySelector('.ik-ideas-map-forbidden-links__denied');
    const lines = [
      'ACCESS DENIED. The archivist (a moth) has eaten the key. Try again after lunch.',
      'Still sealed. Behind the door: 40 drafts of one sentence.',
      'Nothing forbidden here, only embarrassing. Denied anyway.'
    ];
    let n = 0;
    btn.addEventListener('click', () => {
      note.hidden = true;
      void note.offsetWidth;
      note.textContent = lines[n++ % lines.length];
      note.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
    });
    root.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  });
})();
