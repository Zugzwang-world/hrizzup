(() => {
  'use strict';
  const COLOURS = ['Red', 'Blue', 'Green', 'Gold'];
  const NUMBERS = ['1', '2', '3', '4'];
  const WORDS = ['Maybe', 'Soon', 'Cake', 'Gravy'];
  const FORTUNES = [
    'A pigeon will soon bring you good news. Do not ask where it got it.',
    'You will find a coin in an old coat. It will be foreign. It will be lucky.',
    'Someone is thinking of you. It is probably the cat.',
    'Tomorrow a stranger will compliment your socks. Accept with grace.',
    'You will win an argument by being quiet and having snacks.',
    'A small adventure waits behind the next door you were too shy to open.',
    'Your best idea will arrive in the shower. Keep a pencil nearby.',
    'Good luck follows the person who returns the shopping trolley.',
    'The thing you lost is in the other bag.',
    'A friend will lend you a book that changes your Tuesday.',
    'Expect a message from someone you almost forgot. Reply with a joke.',
    'You will be unreasonably good at a game you try for the first time.',
  ];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-paper-fortune-teller').forEach((root) => {
    const q = (c) => root.querySelector('.ik-paper-fortune-teller__' + c);
    const body = q('body'); const say = q('say'); const fortune = q('fortune'); const again = q('again');
    const flaps = [...root.querySelectorAll('.ik-paper-fortune-teller__flap')];
    const steps = [...root.querySelectorAll('.ik-paper-fortune-teller__steps li')];
    const beat = () => (parseFloat(getComputedStyle(root).getPropertyValue('--ik-beat')) || 0.3) * 1000;
    let phase = 0; let picks = []; let offset = 0; let timers = []; let busy = false;

    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const labels = () => [COLOURS, NUMBERS, WORDS][Math.min(phase, 2)];
    const paint = () => {
      const l = labels();
      flaps.forEach((f, i) => {
        f.querySelector('text').textContent = l[i];
        f.setAttribute('aria-label', (['Colour', 'Number', 'Secret word'][Math.min(phase, 2)]) + ' ' + l[i]);
        f.setAttribute('aria-disabled', String(busy || phase > 2));
      });
      root.classList.toggle('ik-paper-fortune-teller--inner', phase > 0);
      root.classList.toggle('ik-paper-fortune-teller--busy', busy || phase > 2);
      steps.forEach((s, i) => { s.classList.toggle('is-current', i === phase); s.classList.toggle('is-done', i < phase); });
    };

    const chomp = (n, done, spelled) => {
      busy = true; paint();
      if (reduce.matches) { say.textContent = 'Counting ' + n + '... done.'; busy = false; done(); return; }
      const ms = beat();
      for (let i = 1; i <= n; i += 1) {
        later(() => {
          body.classList.remove('is-wide', 'is-tall'); body.classList.add(i % 2 ? 'is-wide' : 'is-tall');
          say.textContent = spelled ? spelled.slice(0, i).split('').join(' - ').toUpperCase() : String(i);
        }, i * ms * 1.3);
      }
      later(() => { body.classList.remove('is-wide', 'is-tall'); busy = false; done(); }, (n + 1) * ms * 1.3);
    };

    const pick = (slot) => {
      if (busy || phase > 2) return;
      picks[phase] = slot;
      if (phase === 0) {
        const name = COLOURS[slot];
        chomp(name.length, () => { phase = 1; say.textContent = 'Now pick one of the numbers inside.'; paint(); }, name);
      } else if (phase === 1) {
        const n = slot + 1;
        chomp(n, () => { phase = 2; say.textContent = 'One last choice: pick a secret word.'; paint(); }, null);
      } else {
        phase = 3; paint();
        const idx = (picks[0] * 5 + picks[1] * 3 + picks[2] * 7 + offset) % FORTUNES.length;
        say.textContent = 'Lift the flap... your fortune says:';
        fortune.textContent = FORTUNES[idx]; fortune.hidden = false;
        steps.forEach((s) => { s.classList.remove('is-current'); s.classList.add('is-done'); });
      }
    };

    flaps.forEach((f) => {
      f.addEventListener('click', () => pick(parseInt(f.dataset.slot, 10)));
      f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(parseInt(f.dataset.slot, 10)); } });
    });
    const reset = () => {
      timers.forEach(clearTimeout); timers = [];
      phase = 0; picks = []; busy = false; offset = Math.floor(Math.random() * FORTUNES.length);
      body.classList.remove('is-wide', 'is-tall'); fortune.hidden = true;
      say.textContent = "Pick a colour from the paper and I'll spell it out."; paint();
    };
    again.addEventListener('click', reset);
    reset();
  });
})();
