(() => {
  'use strict';
  const TITLES = [
    'Glitter Gun Summer', 'Eyeliner Elegy', 'Bus Stop Cry Club', 'Pink Fringe Anthem', 'Rawr Means Hello',
    '2am Pizza Run', 'Sticker on My Guitar', 'Fake ID, Real Hearts', 'Skate Park Slow Dance', 'Zipper Zipper',
    'Hand-Me-Down Hoodie', 'Dial Tone Love Song', 'Wristband Collection', 'Moshpit for One', 'Burnt CD Number 7',
    'Sleepover Sirens', 'Backstage Pass (Fake)', 'Mascara Rain', 'Parking Lot Prom', 'Last Song, Lights On',
  ];
  const LENGTHS = ['2:41', '3:08', '2:55', '3:30', '2:12', '3:47', '2:36', '3:02', '4:05', '1:58', '3:19', '2:49', '3:24', '2:27', '3:51', '3:33', '2:44', '3:15', '2:59', '4:12'];
  const SCALE = [0, 2, 3, 7, 9, 12, 14, 15];

  // Each track gets its own tune, worked out from its number so it is the same every time.
  const tune = (n) => {
    let seed = (n + 3) * 7919;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    return Array.from({ length: 16 }, (_, i) => (i % 8 === 7 && rnd() < 0.5 ? null : SCALE[Math.floor(rnd() * SCALE.length)]));
  };

  document.querySelectorAll('.ik-scene-profile-pocket-player').forEach((root) => {
    const $ = (s) => root.querySelector(s);
    const toast = $('[data-toast]');
    const say = (t) => { toast.textContent = t; window.clearTimeout(say.t); say.t = window.setTimeout(() => { toast.textContent = ''; }, 2600); };

    // Profile buttons
    root.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.act;
      if (a === 'add') { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Friend request sent!' : 'Add to friends'; say(on ? 'Request sent to Rosie.' : 'Request cancelled.'); }
      else if (a === 'msg') { const f = $('#ik-scene-im'); if (f) f.focus(); say('Opening the chat window below...'); }
      else say('Rosie has 14 more pictures (not in this demo).');
    }));

    // Mood changes every click on the mood cell
    const mood = $('[data-mood]');
    const moods = ['glittery', 'sleepy', 'dramatic', 'caffeinated', 'dreamy'];
    let mi = 0;
    if (mood) { mood.tabIndex = 0; mood.title = 'click to change'; const next = () => { mi = (mi + 1) % moods.length; mood.textContent = moods[mi]; }; mood.addEventListener('click', next); mood.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } }); }

    // Fake chat
    const imForm = $('[data-im]'); const log = $('[data-log]');
    const replies = ['lol same', 'omg tell me everything', 'brb, band practice', 'you have to come to the show!!', 'xD xD xD', 'ok but did you hear the new demo?'];
    let r = 0;
    const line = (who, text) => { const li = document.createElement('li'); const b = document.createElement('b'); b.textContent = who + ': '; li.append(b, text); log.append(li); log.scrollTop = log.scrollHeight; };
    if (imForm) imForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = imForm.querySelector('input'); const t = input.value.trim();
      if (!t) return;
      line('rosie_v', t); input.value = '';
      window.setTimeout(() => line('kasper_xo', replies[r++ % replies.length]), 900);
    });

    // click-wheel player
    const clickwheel = $('[data-clickwheel]');
    if (!clickwheel) return;
    const list = clickwheel.querySelector('[data-tracks]'); const title = clickwheel.querySelector('[data-screen-title]');
    let ctx = null; let timer = null; let cur = -1; let step = 0;
    const buttons = TITLES.map((t, i) => {
      const li = document.createElement('li'); const b = document.createElement('button');
      b.type = 'button';
      const name = document.createElement('span'); name.textContent = (i + 1) + '. ' + t;
      const len = document.createElement('span'); len.textContent = LENGTHS[i];
      b.append(name, len); b.setAttribute('aria-current', 'false');
      b.addEventListener('click', () => (cur === i && timer !== null ? pause() : play(i)));
      li.append(b); list.append(li); return b;
    });
    const mark = () => buttons.forEach((b, i) => b.setAttribute('aria-current', String(i === cur)));
    const stop = () => { window.clearInterval(timer); timer = null; };
    const pause = () => { stop(); title.textContent = cur >= 0 ? 'Paused: ' + TITLES[cur] : "Rosie's Mix"; };
    const play = (n) => {
      try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return; }
      if (n !== cur) { step = 0; }
      cur = n; mark(); stop();
      const notes = tune(n); const gap = 0.16 + (n % 5) * 0.03;
      timer = window.setInterval(() => {
        const note = notes[step++ % notes.length];
        if (note === null) return;
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.type = n % 2 ? 'square' : 'sawtooth'; o.frequency.value = 220 * Math.pow(2, note / 12);
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.07, ctx.currentTime + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + gap * 0.95);
        o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + gap);
      }, gap * 1000);
      title.textContent = '\u25B6 ' + TITLES[n];
      buttons[n].scrollIntoView({ block: 'nearest' });
    };
    const move = (d) => play((cur < 0 ? (d > 0 ? 0 : TITLES.length - 1) : (cur + d + TITLES.length) % TITLES.length));
    clickwheel.querySelectorAll('[data-wheel]').forEach((b) => b.addEventListener('click', () => {
      const w = b.dataset.wheel;
      if (w === 'next') move(1);
      else if (w === 'prev') move(-1);
      else if (w === 'menu') { stop(); cur = -1; mark(); title.textContent = "Rosie's Mix"; list.scrollTop = 0; }
      else if (timer !== null) pause();
      else play(cur < 0 ? 0 : cur);
    }));
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer !== null) pause(); });
  });
})();
