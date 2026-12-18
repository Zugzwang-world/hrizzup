(() => {
  'use strict';
  const KEY = 'ik:kawaii-desktop-card-hub';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(KEY + ':' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  const pad = (n) => String(n).padStart(2, '0');
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  document.querySelectorAll('.ik-kawaii-desktop-card-hub').forEach((root) => {
    const $ = (s) => root.querySelector(s);
    const $$ = (s) => [...root.querySelectorAll(s)];

    /* themes + poll */
    const themes = [['strawberry', '\uD83C\uDF53', 'strawberry milk'], ['mint', '\uD83C\uDF43', 'mint tea'], ['grape', '\uD83C\uDF47', 'grape soda'], ['night', '\uD83C\uDF19', 'midnight snack'], ['lemon', '\uD83C\uDF4B', 'lemon drop']];
    const votes = store.get('votes', [14, 9, 11, 7, 5]);
    const voted = store.get('voted', false);
    const pollBox = $('[data-pollopts]');
    const drawPoll = () => {
      const max = Math.max(...votes);
      $$('[data-pollopts] button').forEach((b, i) => {
        b.querySelector('i').style.setProperty('--ik-h', Math.max(8, votes[i] / max * 100) + '%');
        b.querySelector('span').textContent = themes[i][1] + ' ' + votes[i];
      });
    };
    themes.forEach((t, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'Vote for ' + t[0] + ' theme');
      b.innerHTML = '<i></i><span></span>';
      b.addEventListener('click', () => {
        if (store.get('voted', false)) { $('[data-pollnote]').textContent = 'You already voted today. Thank you!'; return; }
        votes[i] += 1; store.set('votes', votes); store.set('voted', true);
        $('[data-pollnote]').textContent = 'Voted for ' + t[0] + '!'; drawPoll();
      });
      pollBox.append(b);
    });
    drawPoll();
    if (voted) $('[data-pollnote]').textContent = 'You already voted. Results are live above.';
    const setTheme = (name) => {
      root.dataset.theme = name;
      const t = themes.find((x) => x[0] === name) || themes[0];
      $$('[data-set-theme]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === name)));
      $('[data-themename]').textContent = 'Now wearing: ' + t[2];
      $('[data-systheme]').textContent = name;
      store.set('theme', name);
    };
    $$('[data-set-theme]').forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.setTheme)));
    setTheme(store.get('theme', 'strawberry'));

    /* clock + uptime */
    const born = Date.now();
    const clock = () => {
      const d = new Date();
      $('[data-clock]').textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
      const s = Math.floor((Date.now() - born) / 1000);
      $('[data-uptime]').textContent = (s >= 60 ? Math.floor(s / 60) + 'm ' : '') + (s % 60) + 's';
    };
    clock();
    let clockTimer = setInterval(clock, 1000);
    document.addEventListener('visibilitychange', () => {
      clearInterval(clockTimer);
      if (!document.hidden) clockTimer = setInterval(clock, 1000);
    });

    /* start menu */
    const panel = $('[data-startpanel]'), sb = $('[data-startbtn]');
    const setStart = (open) => { panel.hidden = !open; sb.setAttribute('aria-expanded', String(open)); };
    sb.addEventListener('click', () => setStart(panel.hidden));
    $('[data-startclose]').addEventListener('click', () => { setStart(false); sb.focus(); });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { setStart(false); sb.focus(); } });

    /* dragging */
    let moved = 0, topZ = 10;
    const movedEl = $('[data-moved]');
    $$('[data-card]').forEach((card) => {
      const h = card.querySelector('[data-handle]');
      let dx = 0, dy = 0, sx = 0, sy = 0, ox = 0, oy = 0, on = false;
      const apply = () => { card.style.setProperty('--ik-dx', dx + 'px'); card.style.setProperty('--ik-dy', dy + 'px'); };
      const bump = () => { moved += 1; movedEl.textContent = String(moved); };
      h.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        on = true; sx = e.clientX; sy = e.clientY; ox = dx; oy = dy;
        h.setPointerCapture(e.pointerId); card.classList.add('is-dragging'); card.style.zIndex = String(++topZ);
      });
      h.addEventListener('pointermove', (e) => { if (!on) return; dx = ox + e.clientX - sx; dy = oy + e.clientY - sy; apply(); });
      const end = () => { if (!on) return; on = false; card.classList.remove('is-dragging'); if (dx !== ox || dy !== oy) bump(); };
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
      h.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 40 : 12;
        const m = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (e.key === 'Home') { dx = 0; dy = 0; apply(); e.preventDefault(); return; }
        if (!m) return;
        e.preventDefault(); dx += m[0]; dy += m[1]; apply(); card.style.zIndex = String(++topZ); bump();
      });
    });

    /* moon */
    const age = (((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) % 29.530588 + 29.530588) % 29.530588;
    const p = age / 29.530588, k = Math.cos(2 * Math.PI * p), rx = (28 * Math.abs(k)).toFixed(1);
    const waxing = p < 0.5;
    const sweep = waxing ? (k > 0 ? 0 : 1) : (k < 0 ? 0 : 1);
    $('[data-moonshade]').setAttribute('d', 'M32 4A28 28 0 0 ' + (waxing ? 1 : 0) + ' 32 60A' + rx + ' 28 0 0 ' + (1 - sweep) + ' 32 4z');
    $('[data-moonshade]').setAttribute('transform', 'translate(64 0) scale(-1 1)');
    const mi = Math.round(p * 8) % 8;
    $('[data-moonname]').textContent = ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'][mi];
    $('[data-mooninfo]').textContent = 'Day ' + Math.floor(age + 1) + ' of 30, ' + Math.round((1 - Math.cos(2 * Math.PI * p)) / 2 * 100) + '% lit. Good night for tea.';

    /* to-do */
    const count = () => {
      const all = $$('[data-todo] input'), done = all.filter((i) => i.checked).length;
      $('[data-todocount]').textContent = done + ' of ' + all.length + ' done. Tick them off!';
    };
    $$('[data-todo] input').forEach((i) => i.addEventListener('change', count));
    count();

    /* guestbook */
    const entries = $('[data-entries]');
    const add = (n, m) => {
      const li = document.createElement('li'), s = document.createElement('strong');
      s.textContent = n; li.append(s, ': ' + m); entries.prepend(li);
    };
    store.get('guests', []).forEach((g) => add(g[0], g[1]));
    $('[data-guest]').addEventListener('submit', (e) => {
      e.preventDefault();
      const n = $('[data-gname]').value.trim(), m = $('[data-gmsg]').value.trim();
      if (!n || !m) return;
      add(n, m);
      const g = store.get('guests', []); g.push([n, m]); store.set('guests', g.slice(-8));
      e.target.reset();
    });

    /* pet */
    const hunger = $('[data-hunger]'), joy = $('[data-joy]'), bubble = $('[data-bubble]'), pet = $('.ik-kawaii-desktop-card-hub__pet');
    const say = (t) => { bubble.textContent = 'Aurelia says: ' + t; };
    const mouth = $('[data-mouth]');
    const feel = () => {
      const bad = +hunger.value > 70;
      mouth.setAttribute('d', bad ? 'M54 68q6-6 12 0' : 'M54 64q6 6 12 0');
    };
    const set = (m, v) => { m.value = Math.max(0, Math.min(100, v)); feel(); };
    $('[data-feed]').addEventListener('click', () => { set(hunger, +hunger.value - 35); set(joy, +joy.value + 5); say(pick(['nom nom nom', 'is that a tiny cake?', 'crumbs everywhere (good)'])); });
    $('[data-pat]').addEventListener('click', () => { set(joy, +joy.value + 15); say(pick(['purr (blob purr)', 'again, again', 'my ears went wiggly'])); });
    $('[data-nap]').addEventListener('click', () => {
      pet.classList.toggle('is-asleep');
      say(pet.classList.contains('is-asleep') ? 'zzz...' : 'good morning!');
    });
    let petTimer = setInterval(() => { set(hunger, +hunger.value + 4); set(joy, +joy.value - 2); if (+hunger.value > 85) say('tummy rumble...'); }, 6000);
    document.addEventListener('visibilitychange', () => {
      clearInterval(petTimer);
      if (!document.hidden) petTimer = setInterval(() => { set(hunger, +hunger.value + 4); set(joy, +joy.value - 2); }, 6000);
    });

    /* player (WebAudio, only after Play) */
    const songs = [
      { n: 'Cloud Pudding Waltz', bpm: 112, w: 'triangle', root: 60, s: [0, 4, 7, 12, 7, 4, 0, null, 2, 5, 9, 14, 9, 5, 2, null] },
      { n: 'Bubble Tea at Midnight', bpm: 96, w: 'sine', root: 55, s: [0, null, 7, null, 12, 10, 7, null, 3, null, 10, 12, 15, 12, 10, 7] },
      { n: 'Sticker Sheet March', bpm: 132, w: 'square', root: 64, s: [0, 0, 7, 7, 9, 9, 7, null, 5, 5, 4, 4, 2, 2, 0, null] }
    ];
    let si = 0, step = 0, playing = false, ctx = null, master = null, tmr = null;
    const list = $('[data-playlist]');
    const showSong = () => {
      $$('[data-playlist] button').forEach((b, i) => b.setAttribute('aria-current', String(i === si)));
      $('[data-now]').textContent = playing ? 'Now playing: ' + songs[si].n : 'Ready: ' + songs[si].n;
    };
    songs.forEach((s, i) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = s.n;
      b.addEventListener('click', () => { si = i; step = 0; if (!playing) start(); else restart(); showSong(); });
      li.append(b); list.append(li);
    });
    const note = () => {
      const s = songs[si], v = s.s[step % s.s.length]; step += 1;
      if (v === null || !ctx) return;
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime, d = 60 / s.bpm / 2;
      o.type = s.w; o.frequency.value = 440 * Math.pow(2, (s.root + v - 69) / 12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d * 1.8);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + d * 2);
    };
    const restart = () => { clearInterval(tmr); tmr = setInterval(note, 60000 / songs[si].bpm / 2); };
    const start = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { $('[data-now]').textContent = 'Your browser has no WebAudio, sorry!'; return; }
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = +$('[data-vol]').value / 100 * 0.5; master.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume();
      playing = true; restart(); note();
      const pb = $('[data-play]'); pb.setAttribute('aria-pressed', 'true'); pb.innerHTML = '&#9208; Pause';
      showSong();
    };
    const stop = () => {
      playing = false; clearInterval(tmr);
      const pb = $('[data-play]'); pb.setAttribute('aria-pressed', 'false'); pb.innerHTML = '&#9654; Play';
      showSong();
    };
    $('[data-play]').addEventListener('click', () => (playing ? stop() : start()));
    const skip = (d) => { si = (si + d + songs.length) % songs.length; step = 0; if (playing) restart(); showSong(); };
    $('[data-next]').addEventListener('click', () => skip(1));
    $('[data-prev]').addEventListener('click', () => skip(-1));
    $('[data-vol]').addEventListener('input', (e) => { if (master) master.gain.value = +e.target.value / 100 * 0.5; });
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });
    showSong();
    if (reduce.matches) root.dataset.calm = '1';
  });
})();
