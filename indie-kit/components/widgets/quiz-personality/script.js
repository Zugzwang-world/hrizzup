(() => {
  'use strict';
  const KEY = 'ik:quiz-personality';
  const RESULTS = {
    atlas: { name: 'The Dusty Atlas', glyph: '\u{1F9ED}', blurb: 'You are the big flat book on the bottom shelf that nobody opens but everybody needs. Curious, a little crumpled, secretly in charge of where everyone goes next.' },
    lamp: { name: 'The Reading Lamp', glyph: '\u{1F4A1}', blurb: 'Warm, steady and best at about nine in the evening. People come and sit near you without knowing why, and leave with better ideas than they came with.' },
    cards: { name: 'The Card Catalogue', glyph: '\u{1F5C3}', blurb: 'Tiny drawers, tiny labels, tiny joy. You remember where everything is and you quietly judge anyone who dog-ears a page. Lovingly.' },
    annex: { name: 'The Spooky Annex', glyph: '\u{1F987}', blurb: 'Third door past the radiator, where the good weird books live. You are most awake after dark and never bored. Bring a torch and a snack.' }
  };
  const QUESTIONS = [
    { q: 'It is Saturday and nothing is booked. You...', a: [['Wander somewhere I have never been', 'atlas'], ['Make tea and stay put', 'lamp'], ['Finally sort the shoebox of photos', 'cards'], ['Wait for it to get dark', 'annex']] },
    { q: 'Pick a snack for a long afternoon.', a: [['Whatever the corner shop has', 'atlas'], ['Buttered toast, cut in triangles', 'lamp'], ['Seven crackers, in a row', 'cards'], ['Black liquorice, obviously', 'annex']] },
    { q: 'Your homepage would have...', a: [['A map and a "you are here" dot', 'atlas'], ['A cosy banner and a cat', 'lamp'], ['A links page with categories', 'cards'], ['Moving stars and a bat', 'annex']] },
    { q: 'Someone leaves a loud message in your guestbook. You...', a: [['Reply with a postcard-length story', 'atlas'], ['Thank them kindly', 'lamp'], ['File it under "feedback"', 'cards'], ['Frame it. Loud is good.', 'annex']] },
    { q: 'Pick a sound.', a: [['A train announcement', 'atlas'], ['Rain on a window', 'lamp'], ['A stamp hitting an inkpad', 'cards'], ['A creaky stair', 'annex']] }
  ];

  document.querySelectorAll('.ik-quiz-personality').forEach((root) => {
    const play = root.querySelector('[data-ik-play]');
    const result = root.querySelector('[data-ik-result]');
    const step = root.querySelector('[data-ik-step]');
    const dots = root.querySelector('[data-ik-dots]');
    const legend = root.querySelector('[data-ik-legend]');
    const answersEl = root.querySelector('[data-ik-answers]');
    const back = root.querySelector('[data-ik-back]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let picks = [];

    const dotEls = QUESTIONS.map(() => {
      const d = document.createElement('span');
      d.className = 'ik-quiz-personality__dot';
      dots.appendChild(d);
      return d;
    });

    const showQuestion = () => {
      const i = picks.length;
      const q = QUESTIONS[i];
      step.textContent = 'Question ' + (i + 1) + ' of ' + QUESTIONS.length;
      legend.textContent = q.q;
      dotEls.forEach((d, n) => { d.classList.toggle('is-done', n < i); d.classList.toggle('is-now', n === i); });
      answersEl.textContent = '';
      q.a.forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ik-quiz-personality__answer';
        b.textContent = opt[0];
        b.addEventListener('click', () => { picks.push(opt[1]); next(); });
        answersEl.appendChild(b);
      });
      back.disabled = i === 0;
    };

    const showResult = (key, fresh) => {
      const r = RESULTS[key];
      play.hidden = true;
      result.hidden = false;
      root.querySelector('[data-ik-name]').textContent = r.name;
      root.querySelector('[data-ik-glyph]').textContent = r.glyph;
      root.querySelector('[data-ik-blurb]').textContent = r.blurb;
      const tally = root.querySelector('[data-ik-tally]');
      tally.textContent = '';
      if (picks.length) {
        Object.keys(RESULTS).forEach((k) => {
          const n = picks.filter((p) => p === k).length;
          const li = document.createElement('li');
          li.textContent = RESULTS[k].name.replace('The ', '') + ': ' + n;
          tally.appendChild(li);
        });
      }
      if (fresh) {
        if (!reduce.matches) { result.classList.remove('is-in'); void result.offsetWidth; result.classList.add('is-in'); }
        root.querySelector('[data-ik-name]').focus();
      }
    };

    const next = () => {
      if (picks.length < QUESTIONS.length) { showQuestion(); return; }
      const counts = {};
      picks.forEach((p) => { counts[p] = (counts[p] || 0) + 1; });
      const key = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || picks.lastIndexOf(b) - picks.lastIndexOf(a))[0];
      try { localStorage.setItem(KEY, key); } catch (err) { /* ignore */ }
      showResult(key, true);
    };

    back.addEventListener('click', () => { picks.pop(); showQuestion(); answersEl.firstChild.focus(); });
    root.querySelector('[data-ik-again]').addEventListener('click', () => {
      picks = [];
      result.hidden = true;
      play.hidden = false;
      showQuestion();
      answersEl.firstChild.focus();
    });

    let remembered = null;
    try { remembered = localStorage.getItem(KEY); } catch (err) { /* ignore */ }
    if (remembered && RESULTS[remembered]) showResult(remembered, false);
    else showQuestion();
  });
})();
