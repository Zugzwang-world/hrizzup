(() => {
  'use strict';

  document.querySelectorAll('.ik-washi-tape-strips').forEach((root) => {
    const strips = [...root.querySelectorAll('.ik-washi-tape-strips__strip')];
    const reset = root.querySelector('.ik-washi-tape-strips__reset');

    // A note comes loose only when every strip holding it has been peeled.
    const refresh = (note) => {
      const own = [...note.querySelectorAll('.ik-washi-tape-strips__strip')];
      const loose = own.length > 0 && own.every((s) => s.getAttribute('aria-pressed') === 'true');
      note.classList.toggle('is-loose', loose);
    };

    strips.forEach((strip) => {
      strip.addEventListener('click', () => {
        const on = strip.getAttribute('aria-pressed') !== 'true';
        strip.setAttribute('aria-pressed', String(on));
        const note = strip.closest('.ik-washi-tape-strips__note');
        if (note) refresh(note);
      });
    });

    if (reset) {
      reset.addEventListener('click', () => {
        strips.forEach((s) => s.setAttribute('aria-pressed', 'false'));
        root.querySelectorAll('.ik-washi-tape-strips__note').forEach((n) => n.classList.remove('is-loose'));
      });
    }
  });
})();
