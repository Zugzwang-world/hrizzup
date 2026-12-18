(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = 'ik-game-diary-radio-tables';

  const GAMES = [
    ['Turnip Tycoon', 'Run a market stall on a hill. Every sunset the prices change and so does my mood.'],
    ['Lantern Lane Racing', 'Tiny cars, big lanterns, and a drift button that has ruined at least two friendships.'],
    ['Moth Garden', 'Slow, glowing, and quiet. You water things. The moths approve of you.'],
    ['Block Bakery', 'Stack cakes before the oven bell. I am bad at it and I do it every night.']
  ];
  const REVIEWS = {
    2026: [
      ['Lantern Lane Racing', 'Pixelwick Studio', '2026', 'Handheld', 'Five minutes in I was hooked. The tracks are short enough that I always say one more lap, which is a lie. Music slaps. Loses a star for the loading screen.'],
      ['Moth Garden', 'Dusk &amp; Dew', '2025', 'Computer', 'My calm game. I water the ferns and listen to the rain. Nothing happens and I adore it.']
    ],
    2025: [
      ['Block Bakery', 'Whisk Works', '2024', 'Handheld', 'Frantic cakes. Great with friends, awful alone at 2am. I have named every sprite.']
    ],
    2024: [
      ['Turnip Tycoon', 'Hillside Games', '2023', 'Computer', 'The first game I reviewed here. I lost all my money twice and still say it is relaxing.']
    ]
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    const $ = (s) => root.querySelector('.' + P + '__' + s);

    // Carousel
    let gi = 0;
    const art = $('art'), title = $('slide-title'), blurb = $('slide-blurb'), count = $('count');
    const showGame = () => {
      art.dataset.art = String(gi);
      title.textContent = GAMES[gi][0];
      blurb.textContent = GAMES[gi][1];
      count.textContent = (gi + 1) + ' / ' + GAMES.length;
    };
    root.querySelectorAll('.' + P + '__arrow').forEach((b) => b.addEventListener('click', () => {
      gi = (gi + Number(b.dataset.dir) + GAMES.length) % GAMES.length;
      showGame();
    }));

    // Year pager
    const box = $('reviews');
    const years = root.querySelectorAll('.' + P + '__year');
    const renderYear = (y) => {
      years.forEach((b) => b.setAttribute('aria-current', String(b.dataset.year === y)));
      box.textContent = '';
      REVIEWS[y].forEach((r) => {
        const t = document.createElement('table');
        t.className = P + '__entry';
        t.innerHTML = '<caption>' + r[0] + '</caption><tbody><tr><td class="' + P + '__cover ' + P + '__cover--' + r[0].split(' ')[0].toLowerCase() + '" rowspan="3"><span>' + r[0].split(' ')[0].toUpperCase() +
          '</span></td><th>Developer</th><th>Year</th><th>Platform</th></tr><tr><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] +
          '</td></tr><tr><td colspan="3">' + r[4] + '</td></tr></tbody>';
        box.appendChild(t);
      });
    };
    years.forEach((b) => b.addEventListener('click', () => renderYear(b.dataset.year)));
    renderYear('2026');

    // Radio: a short invented melody on WebAudio, only after Play is pressed.
    const play = $('play'), lamp = $('lamp'), tune = $('tune');
    const NOTES = [392, 440, 523.25, 440, 392, 329.63, 392, 293.66, 329.63, 392, 440, 392, 329.63, 293.66, 261.63, 293.66];
    let ctx = null, timer = null, step = 0, master = null;
    const beep = (f, t0) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
      o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.3);
    };
    const tick = () => {
      const t0 = ctx.currentTime + 0.03;
      beep(NOTES[step % NOTES.length], t0);
      if (step % 4 === 0) beep(NOTES[step % NOTES.length] / 2, t0);
      step += 1;
    };
    const setLive = (on) => {
      lamp.dataset.state = on ? 'live' : 'offline';
      lamp.textContent = on ? 'LIVE' : 'OFFLINE';
      play.setAttribute('aria-pressed', String(on));
      play.innerHTML = on ? '&#10074;&#10074; pause' : '&#9654; play';
      tune.textContent = on ? '"Moth Garden Waltz" (on the air)' : '(tune in)';
    };
    play.addEventListener('click', () => {
      const on = play.getAttribute('aria-pressed') === 'true';
      if (on) { clearInterval(timer); timer = null; setLive(false); return; }
      try {
        if (!ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          ctx = new AC();
          master = ctx.createGain(); master.gain.value = 0.06; master.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') ctx.resume();
      } catch (err) { return; }
      tick();
      timer = setInterval(tick, 300);
      setLive(true);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && timer) { clearInterval(timer); timer = null; setLive(false); }
    });
    if (reduce) lamp.style.animation = 'none';
  });
})();
