(() => {
  'use strict';
  const P = 'ik-nostalgia-portal-link-stack';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const GAMES = [
    ['Jellybean Jump', 'arcade'], ['Sliding Tile Society', 'puzzle'], ['Cactus Kart', 'arcade'],
    ['Word Wobble', 'puzzle'], ['Teacup Garden', 'cozy'], ['Pocket Lighthouse', 'cozy'], ['Mazewalker 3', 'puzzle']
  ];
  const VIDEOS = [
    ['A cat watches a ceiling fan (4 min)', 'weird'], ['Ten-second dance, loop of one', 'short'],
    ['Homemade synth jingle', 'music'], ['The longest bus ride, sped up', 'weird'],
    ['Tiny cake in 15 seconds', 'short'], ['Lullaby for old computers', 'music']
  ];
  const PRIZES = [
    'You won: a virtual sticker of a sleepy cloud!', 'You won: 3 bonus high-five points!',
    'You won: the number 7. Treat it well.', 'You won: a pixel crown (one size fits all).',
    'You won: nothing, but with style.', 'You won: a coupon for one (1) free sigh.'
  ];

  document.querySelectorAll('.' + P).forEach((root) => {
    const $ = (s) => root.querySelector('.' + P + '__' + s);
    const skip = $('skipbox');

    // Random pickers
    root.querySelectorAll('.' + P + '__picker').forEach((box) => {
      const list = box.dataset.kind === 'game' ? GAMES : VIDEOS;
      const out = box.querySelector('.' + P + '__result');
      const go = box.querySelector('.' + P + '__go');
      let busy = false;
      go.addEventListener('click', () => {
        if (busy) return;
        const off = [...box.querySelectorAll('input:checked')].map((i) => i.value);
        const pool = list.filter((x) => !off.includes(x[1]));
        if (!pool.length) { out.textContent = 'you skipped everything! tick fewer boxes.'; return; }
        const pick = () => pool[Math.floor(Math.random() * pool.length)][0];
        if (skip.checked || reduce) { out.textContent = pick(); return; }
        busy = true;
        let n = 0;
        const t = setInterval(() => {
          out.textContent = pick() + ' ...';
          n += 1;
          if (n > 9) { clearInterval(t); out.textContent = pick(); busy = false; }
        }, 90);
      });
    });

    // Prize machine
    const cap = $('capsule'), prize = $('prize-text'), sound = $('soundbox');
    let ctx = null;
    const clunk = () => {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = ctx || new AC();
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
        o.type = 'triangle'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.18);
        g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.25);
      } catch (err) { /* sound is optional */ }
    };
    $('turn').addEventListener('click', () => {
      cap.hidden = true;
      void cap.offsetWidth;
      cap.hidden = false;
      prize.textContent = PRIZES[Math.floor(Math.random() * PRIZES.length)];
      if (sound.checked) setTimeout(clunk, reduce ? 0 : 520);
    });

    // Badges copy their code
    const note = $('copied');
    root.querySelectorAll('.' + P + '__badge').forEach((b) => b.addEventListener('click', () => {
      const code = b.dataset.code;
      const done = () => { note.textContent = 'copied: ' + code; };
      const fail = () => { note.textContent = 'copy this by hand: ' + code; };
      try { navigator.clipboard.writeText(code).then(done, fail); } catch (err) { fail(); }
    }));

    // Update log "loads"
    const loading = $('loading'), loaded = $('loaded');
    setTimeout(() => { loading.hidden = true; loaded.hidden = false; }, reduce ? 200 : 2200);

    // Language jump
    const sel = $('select'), jn = $('jump-note');
    $('jump').addEventListener('click', () => {
      jn.textContent = sel.value ? 'jumping to the ' + sel.value + ' pages... (demo: nothing moves)' : 'pick a language first!';
    });
  });
})();
