(() => {
  'use strict';

  const notes = [
    'reshuffled. still me though.',
    'new order, same weirdo.',
    'shuffled! the vibes are unchanged.',
    'the words moved. i did not.'
  ];

  document.querySelectorAll('.ik-hello-i-am-word-run').forEach((root) => {
    const list = root.querySelector('.ik-hello-i-am-word-run__words');
    const button = root.querySelector('.ik-hello-i-am-word-run__shuffle');
    const note = root.querySelector('.ik-hello-i-am-word-run__note');
    if (!list || !button) return;
    let count = 0;

    button.addEventListener('click', () => {
      const items = Array.from(list.children);
      for (let i = items.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const swap = items[i];
        items[i] = items[j];
        items[j] = swap;
      }
      items.forEach((item) => list.appendChild(item));
      if (note) {
        note.textContent = notes[count % notes.length];
        count += 1;
      }
    });
  });
})();
