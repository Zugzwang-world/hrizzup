(() => {
  'use strict';
  // Each page: [text before the link, the one link word, text after it].
  const PAGES = [
    ['There is a house at the end of the lane that I have not told you about. It leans a little, the way people lean when they are listening, and its windows are the colour of tea. Nothing else on this page is a link, so if you want to know what is inside you will have to ', 'knock', '.'],
    ['Nobody answers, but the door was never really shut. The hall smells of apples and wet wool, and a clock is ticking somewhere that sounds like it has been practising. At the far end a light is on. It would be rude not to ', 'follow', ' it.'],
    ['The kitchen holds one table, one chair and one very serious kettle. On the table there is a note in a hand you almost recognise: "Back soon. Help yourself to anything except the ', 'cellar', '."'],
    ['Of course you went. Down there it is warm, and the shelves are full of jars, and every jar holds a small weather: a drizzle, a gale the size of a plum, an afternoon in March. One jar is labelled with your name. You decide to ', 'open', ' it.'],
    ['It was only the first morning of the year you ever remember being happy. It smells of toast. You stand there a long time, and the house, politely, leans closer. Whenever you like, you can ', 'begin again', '.'],
  ];

  document.querySelectorAll('.ik-lone-word-doorway').forEach((root) => {
    const holder = root.querySelector('[data-ik-page]');
    const nEl = root.querySelector('[data-ik-n]');
    const total = PAGES.length;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let i = 0;

    function show(n, moveFocus) {
      i = n % total;
      const [a, word, b] = PAGES[i];
      const p = document.createElement('p');
      p.className = 'ik-lone-word-doorway__text' + (reduce.matches ? '' : ' is-in');
      const link = document.createElement('a');
      link.className = 'ik-lone-word-doorway__link';
      link.href = '#';
      link.textContent = word;
      p.append(document.createTextNode(a), link, document.createTextNode(b));
      holder.replaceChildren(p);
      nEl.textContent = String(i + 1);
      if (moveFocus) link.focus({ preventScroll: true });
    }
    holder.addEventListener('click', (e) => {
      if (!e.target.closest('.ik-lone-word-doorway__link')) return;
      e.preventDefault();
      show(i + 1, true);
    });
    show(0, false);
  });
})();
