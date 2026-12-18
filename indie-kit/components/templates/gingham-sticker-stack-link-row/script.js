(() => {
  'use strict';
  const moods = ['wobbly but sweet', 'extra caramel', 'sleepy custard', 'sparkly jelly', 'a bit melty'];
  document.querySelectorAll('.ik-gingham-sticker-stack-link-row').forEach((root) => {
    const btn = root.querySelector('.ik-gingham-sticker-stack-link-row__moodbtn');
    const word = root.querySelector('.ik-gingham-sticker-stack-link-row__moodword');
    if (!btn || !word) return;
    let i = 0;
    btn.addEventListener('click', () => {
      i = (i + 1) % moods.length;
      word.textContent = moods[i];
    });
  });
})();
