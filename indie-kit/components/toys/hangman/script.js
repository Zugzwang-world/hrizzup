(() => {
  'use strict';
  const KEY = 'ik:hangman';
  const WORDS = [
    ['treehouse', 'a place to hide from chores'],
    ['lemonade stand', 'summer business idea'],
    ['bicycle bell', 'ding ding'],
    ['pillow fort', 'built in the living room'],
    ['sparkler', 'held on a warm night'],
    ['mixtape', 'made with a finger on pause'],
    ['hopscotch', 'chalk on the pavement'],
    ['marshmallow', 'toasted on a stick'],
    ['lighthouse', 'it keeps ships from the rocks'],
    ['dandelion', 'make a wish and blow'],
    ['pocket calculator', 'spells words upside down'],
    ['rainy afternoon', 'good for board games'],
    ['sock puppet', 'has opinions about everything'],
    ['paper airplane', 'folded during maths'],
  ];
  const MAX = 6;

  document.querySelectorAll('.ik-hangman').forEach((root) => {
    const q = (c) => root.querySelector('.ik-hangman__' + c);
    const wordEl = q('word'); const catEl = q('category'); const statusEl = q('status'); const keysEl = q('keys');
    const wonEl = q('won'); const lostEl = q('lost'); const leftEl = q('left');
    const parts = [...root.querySelectorAll('.ik-hangman__part')];
    const keyBtns = {};
    let word = ''; let guessed = new Set(); let wrong = 0; let over = false; let last = -1;
    let won = 0; let lost = 0;
    try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); won = s.won | 0; lost = s.lost | 0; } catch (err) { won = 0; lost = 0; }

    const saveScore = () => {
      wonEl.textContent = won; lostEl.textContent = lost;
      try { localStorage.setItem(KEY, JSON.stringify({ won, lost })); } catch (err) { /* ignore */ }
    };

    for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ik-hangman__key'; b.textContent = ch; b.setAttribute('aria-label', 'Letter ' + ch);
      b.addEventListener('click', () => guess(ch));
      keysEl.appendChild(b); keyBtns[ch] = b;
    }

    function render() {
      wordEl.textContent = '';
      // One unbreakable chunk per word, so a long word never splits across lines.
      for (const part of word.split(' ')) {
        const chunk = document.createElement('span');
        chunk.className = 'ik-hangman__chunk';
        for (const ch of part) {
          const s = document.createElement('span');
          const show = guessed.has(ch) || (over && wrong >= MAX);
          s.className = 'ik-hangman__slot' + (show && !guessed.has(ch) ? ' ik-hangman__slot--missed' : '');
          s.textContent = show ? ch : '';
          chunk.appendChild(s);
        }
        wordEl.appendChild(chunk);
      }
      parts.forEach((p, i) => p.classList.toggle('is-shown', i < wrong));
      leftEl.textContent = MAX - wrong;
      root.classList.toggle('ik-hangman--lost', over && wrong >= MAX);
      root.classList.toggle('ik-hangman--won', over && wrong < MAX);
      wordEl.setAttribute('aria-label', [...word].map((c) => (c === ' ' ? 'space' : guessed.has(c) ? c : 'blank')).join(' '));
    }

    function guess(ch) {
      if (over || guessed.has(ch)) return;
      guessed.add(ch);
      const hit = word.includes(ch);
      keyBtns[ch].disabled = true; keyBtns[ch].classList.add(hit ? 'ik-hangman__key--hit' : 'ik-hangman__key--miss');
      if (!hit) wrong += 1;
      const solved = [...word].every((c) => c === ' ' || guessed.has(c));
      if (solved) { over = true; won += 1; statusEl.textContent = 'You saved Gus! The word was "' + word + '".'; saveScore(); }
      else if (wrong >= MAX) { over = true; lost += 1; statusEl.textContent = 'Oh no, Gus is toast. The word was "' + word + '".'; saveScore(); }
      else statusEl.textContent = hit ? 'Yes! "' + ch + '" is in there.' : 'Nope, no "' + ch + '". ' + (MAX - wrong) + ' left.';
      render();
      if (over) Object.values(keyBtns).forEach((b) => { b.disabled = true; });
    }

    function fresh() {
      let i = last; while (i === last) i = Math.floor(Math.random() * WORDS.length);
      last = i; word = WORDS[i][0]; catEl.textContent = WORDS[i][1];
      guessed = new Set(); wrong = 0; over = false;
      Object.values(keyBtns).forEach((b) => { b.disabled = false; b.className = 'ik-hangman__key'; });
      statusEl.textContent = 'Pick a letter. Six wrong guesses and Gus the gingerbread man is gone.';
      render();
    }

    q('new').addEventListener('click', fresh);
    q('reset').addEventListener('click', () => { won = 0; lost = 0; saveScore(); fresh(); });
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const ch = e.key.toLowerCase();
      if (keyBtns[ch]) guess(ch);
    });
    saveScore(); fresh();
  });
})();
