(() => {
  'use strict';
  const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
  const COUNTER = { rock: 'paper', paper: 'scissors', scissors: 'rock' };
  const MOVES = ['rock', 'paper', 'scissors'];
  const LETTER = { rock: 'R', paper: 'P', scissors: 'S' };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-rock-paper-scissors').forEach((root) => {
    const q = (c) => root.querySelector('.ik-rock-paper-scissors__' + c);
    const youEl = q('you'); const botEl = q('bot'); const call = q('call'); const log = q('log');
    const handYou = q('hand-you').querySelector('use'); const handBot = q('hand-bot').querySelector('use');
    const sideYou = root.querySelector('.ik-rock-paper-scissors__side--you');
    const sideBot = root.querySelector('.ik-rock-paper-scissors__side--bot');
    const picks = [...root.querySelectorAll('.ik-rock-paper-scissors__pick')];
    const goal = Math.max(1, parseInt(root.dataset.ikFirstTo, 10) || 3);
    q('goal').textContent = goal;
    let you = 0; let bot = 0; let busy = false; let over = false; let lastMove = null; let timers = [];

    const setHand = (use, move) => use.setAttribute('href', '#ik-rps-' + move);
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const lock = (v) => { busy = v; picks.forEach((p) => { p.disabled = v || over; }); };

    const botPick = () => (lastMove && Math.random() < 0.4 ? COUNTER[lastMove] : MOVES[Math.floor(Math.random() * 3)]);

    const reveal = (mine, theirs) => {
      sideYou.classList.remove('is-shaking'); sideBot.classList.remove('is-shaking');
      setHand(handYou, mine); setHand(handBot, theirs);
      const li = document.createElement('li');
      let text;
      if (mine === theirs) { text = 'Draw! Two ' + mine + 's.'; li.textContent = '= ' + LETTER[mine]; }
      else if (BEATS[mine] === theirs) {
        you += 1; sideYou.classList.add('is-winner'); li.className = 'is-win'; li.textContent = '\u2713 ' + LETTER[mine] + ' beats ' + LETTER[theirs];
        text = 'You win the round! ' + mine + ' beats ' + theirs + '.';
      } else {
        bot += 1; sideBot.classList.add('is-winner'); li.className = 'is-loss'; li.textContent = '\u2717 ' + LETTER[theirs] + ' beats ' + LETTER[mine];
        text = 'Mr. Pebblesworth takes it. ' + theirs + ' beats ' + mine + '.';
      }
      log.appendChild(li); youEl.textContent = you; botEl.textContent = bot; lastMove = mine;
      if (you >= goal || bot >= goal) {
        over = true;
        text += you >= goal ? ' MATCH WON! He is furious (in a polite way).' : ' Match lost. He does a tiny victory shuffle.';
      }
      call.textContent = text; lock(false);
    };

    const play = (mine) => {
      if (busy || over) return;
      lock(true); sideYou.classList.remove('is-winner'); sideBot.classList.remove('is-winner');
      const theirs = botPick();
      if (reduce.matches) { reveal(mine, theirs); return; }
      setHand(handYou, 'rock'); setHand(handBot, 'rock');
      sideYou.classList.add('is-shaking'); sideBot.classList.add('is-shaking');
      ['Rock...', 'Paper...', 'Scissors...'].forEach((w, i) => later(() => { call.textContent = w; }, i * 380));
      later(() => reveal(mine, theirs), 3 * 380);
    };

    picks.forEach((p) => p.addEventListener('click', () => play(p.dataset.move)));
    q('reset').addEventListener('click', () => {
      timers.forEach(clearTimeout); timers = [];
      you = 0; bot = 0; over = false; busy = false; lastMove = null; log.textContent = '';
      youEl.textContent = 0; botEl.textContent = 0; call.textContent = 'Pick your weapon!';
      setHand(handYou, 'rock'); setHand(handBot, 'paper');
      sideYou.classList.remove('is-shaking', 'is-winner'); sideBot.classList.remove('is-shaking', 'is-winner'); lock(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const m = { r: 'rock', p: 'paper', s: 'scissors' }[e.key.toLowerCase()];
      if (m) play(m);
    });
  });
})();
