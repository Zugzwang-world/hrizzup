(() => {
  'use strict';
  const KEY = 'ik:memory-match';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FACES = [
    { g: '\u2605', c: '#e0a100', n: 'gold star' },
    { g: '\u2665', c: '#e0316e', n: 'pink heart' },
    { g: '\u263E', c: '#5a6bd8', n: 'blue moon' },
    { g: '\u273F', c: '#d65bd0', n: 'purple flower' },
    { g: '\u2600', c: '#f07b1a', n: 'orange sun' },
    { g: '\u266A', c: '#1e9e8a', n: 'teal note' },
    { g: '\u2602', c: '#3a7bd5', n: 'blue umbrella' },
    { g: '\u2618', c: '#2f9e44', n: 'green clover' },
    { g: '\u2744', c: '#2a9fd6', n: 'snowflake' },
    { g: '\u2615', c: '#8a5a2f', n: 'coffee cup' },
  ];

  document.querySelectorAll('.ik-memory-match').forEach((root) => {
    const grid = root.querySelector('.ik-memory-match__grid');
    const movesEl = root.querySelector('.ik-memory-match__moves');
    const foundEl = root.querySelector('.ik-memory-match__found');
    const totalEl = root.querySelector('.ik-memory-match__total');
    const bestEl = root.querySelector('.ik-memory-match__best');
    const note = root.querySelector('.ik-memory-match__note');
    const pairs = Math.min(FACES.length, Math.max(2, parseInt(root.dataset.ikPairs, 10) || 8));
    let first = null;
    let lock = false;
    let moves = 0;
    let found = 0;
    let best = 0;
    try { best = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { best = 0; }
    bestEl.textContent = best ? String(best) : '--';
    totalEl.textContent = String(pairs);

    const shuffle = (a) => {
      for (let i = a.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    const label = (card) => `${card.dataset.name}, ${card.classList.contains('is-matched') ? 'matched' : card.classList.contains('is-open') ? 'face up' : 'face down'}`;
    const setLabel = (card) => { card.setAttribute('aria-label', card.classList.contains('is-open') || card.classList.contains('is-matched') ? label(card) : 'Face-down card'); };

    const build = () => {
      grid.textContent = '';
      first = null;
      lock = false;
      moves = 0;
      found = 0;
      movesEl.textContent = '0';
      foundEl.textContent = '0';
      note.textContent = 'Flip two cards. Find all the matching stickers!';
      const deck = shuffle(FACES.slice(0, pairs).concat(FACES.slice(0, pairs)));
      deck.forEach((f, i) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'ik-memory-match__card';
        card.dataset.key = f.g;
        card.dataset.name = f.n;
        card.setAttribute('aria-label', 'Face-down card');
        card.innerHTML = '<span class="ik-memory-match__inner"><span class="ik-memory-match__back"></span><span class="ik-memory-match__front"></span></span>';
        const front = card.querySelector('.ik-memory-match__front');
        front.textContent = f.g;
        front.style.color = f.c;
        front.setAttribute('aria-hidden', 'true');
        card.dataset.i = String(i);
        grid.appendChild(card);
      });
    };

    const close = (c) => { c.classList.remove('is-open'); setLabel(c); };
    grid.addEventListener('click', (ev) => {
      const card = ev.target.closest('.ik-memory-match__card');
      if (!card || lock || card.classList.contains('is-open') || card.classList.contains('is-matched')) return;
      card.classList.add('is-open');
      setLabel(card);
      if (!first) { first = card; note.textContent = `Flipped a ${card.dataset.name}.`; return; }
      moves += 1;
      movesEl.textContent = String(moves);
      if (first.dataset.key === card.dataset.key) {
        first.classList.add('is-matched');
        card.classList.add('is-matched');
        setLabel(first);
        setLabel(card);
        found += 1;
        foundEl.textContent = String(found);
        first = null;
        if (found === pairs) {
          const isBest = !best || moves < best;
          if (isBest) {
            best = moves;
            bestEl.textContent = String(best);
            try { localStorage.setItem(KEY, String(best)); } catch (err) { /* ignore */ }
          }
          note.textContent = `All matched in ${moves} moves!${isBest ? ' New best!' : ''} Shuffle to go again.`;
        } else note.textContent = `A match: ${card.dataset.name}!`;
      } else {
        lock = true;
        note.textContent = 'No match. Remember where they were...';
        const a = first;
        first = null;
        setTimeout(() => { close(a); close(card); lock = false; }, reduce ? 900 : 850);
      }
    });
    root.querySelector('.ik-memory-match__reset').addEventListener('click', build);
    build();
  });
})();
