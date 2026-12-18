(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'ik:win98-scrapbook-widget-page';
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(KEY + ':' + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  const pad = (n, w) => String(Math.max(0, n)).padStart(w, '0');

  document.querySelectorAll('.ik-win98-scrapbook-widget-page').forEach((root) => {
    const $ = (s) => root.querySelector(s);

    /* visits */
    const visits = (store.get('visits') || 0) + 1;
    store.set('visits', visits);
    if ($('[data-visits]')) $('[data-visits]').textContent = String(visits);

    /* radio */
    const tracks = [
      ['Marmalade Sunrise on Floor 3', 'The Lint Brothers', 197],
      ['Slow Dial-Up Waltz', 'Modem Meadow', 164],
      ['Cheese Moon', 'Pip & the Staplers', 221],
      ['Bus Window Blues (Rainy)', 'Anonymous Umbrella', 183],
      ['Attic Fan Lullaby', 'Dust Choir', 245]
    ];
    let ti = 0, elapsed = 0;
    const showTrack = () => {
      const t = tracks[ti];
      $('[data-track]').textContent = t[0];
      $('[data-artist]').textContent = t[1];
      $('[data-length]').textContent = Math.floor(t[2] / 60) + ':' + pad(t[2] % 60, 2);
      $('[data-art]').style.setProperty('--ik-hue', String((ti * 71 + 20) % 360));
    };
    const tick = () => {
      const t = tracks[ti];
      if (elapsed >= t[2]) { ti = (ti + 1) % tracks.length; elapsed = 0; showTrack(); }
      $('[data-elapsed]').textContent = Math.floor(elapsed / 60) + ':' + pad(elapsed % 60, 2);
      $('[data-bar] ').style.width = (elapsed / t[2] * 100) + '%';
    };
    if ($('[data-track]')) {
      showTrack(); elapsed = 37; tick();
      $('[data-refresh]').addEventListener('click', () => { ti = (ti + 1 + Math.floor(Math.random() * 3)) % tracks.length; elapsed = 0; showTrack(); tick(); });
      let timer = setInterval(() => { elapsed += 1; tick(); }, 1000);
      document.addEventListener('visibilitychange', () => {
        clearInterval(timer);
        if (!document.hidden) timer = setInterval(() => { elapsed += 1; tick(); }, 1000);
      });
    }

    /* currently */
    const cur = [['[data-watching]', ['Tuesday at the Egg Museum (1974)', 'a documentary about escalators', 'the same cooking show, again']],
      ['[data-playing]', ["Dungeon Dinner Deluxe", "Trampoline Tycoon 2", "a farm game, 4th farm"]],
      ['[data-eating]', ['toast, naturally', 'cold noodles', 'a suspicious pear']]];
    cur.forEach(([sel, list], i) => {
      const el = $(sel); if (!el) return;
      el.classList.add('is-loading');
      setTimeout(() => { el.classList.remove('is-loading'); el.textContent = pick(list); }, reduce ? 0 : 700 + i * 500);
    });

    /* local time */
    if ($('[data-place]')) {
      const d = new Date(), h = d.getHours();
      let zone = 'somewhere on Earth';
      try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g, ' '); } catch (e) { /* default */ }
      $('[data-place]').textContent = zone;
      $('[data-clock]').textContent = pad(h, 2) + ':' + pad(d.getMinutes(), 2);
      const part = h < 5 ? ['\uD83C\uDF03', 'the small hours'] : h < 12 ? ['\uD83C\uDF05', 'morning'] : h < 18 ? ['\u2600\uFE0F', 'afternoon'] : h < 22 ? ['\uD83C\uDF06', 'evening'] : ['\uD83C\uDF19', 'night'];
      const wx = [['\u2601\uFE0F', 'cloudy'], ['\uD83C\uDF27\uFE0F', 'drizzly'], ['\u26C5', 'mostly fine'], ['\uD83C\uDF2C\uFE0F', 'breezy']][(d.getDate() + h) % 4];
      const phase = ((d.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 % 29.530588 + 29.530588) % 29.530588;
      const mi = Math.round(phase / 29.530588 * 8) % 8;
      const moons = ['\uD83C\uDF11', '\uD83C\uDF12', '\uD83C\uDF13', '\uD83C\uDF14', '\uD83C\uDF15', '\uD83C\uDF16', '\uD83C\uDF17', '\uD83C\uDF18'];
      const names = ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'];
      $('[data-daypart]').textContent = part[0];
      $('[data-weather]').textContent = wx[0];
      $('[data-moon]').textContent = moons[mi];
      $('[data-timenote]').textContent = 'It is ' + part[1] + ', ' + wx[1] + ', under a ' + names[mi] + '. (Weather is made up. Moon is real maths.)';
    }

    /* poll */
    const poll = $('[data-poll]');
    if (poll) {
      const labels = ['Paneworks', 'Orchard', 'Burrow', 'Toaster'];
      const counts = store.get('poll') || [41, 23, 17, 6];
      const box = $('[data-resultsbox]');
      const show = () => {
        const total = counts.reduce((a, b) => a + b, 0) || 1;
        box.textContent = '';
        counts.forEach((c, i) => {
          const row = document.createElement('div'); row.className = 'ik-win98-scrapbook-widget-page__res';
          const l = document.createElement('span'); l.textContent = labels[i];
          const b = document.createElement('i'); b.style.width = Math.max(2, Math.round(c / total * 100)) + '%';
          const n = document.createElement('span'); n.textContent = Math.round(c / total * 100) + '%';
          row.append(l, b, n); box.append(row);
        });
      };
      poll.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = poll.querySelector('input:checked');
        if (!v) { box.textContent = 'Pick one first, silly.'; return; }
        counts[+v.value] += 1; store.set('poll', counts); show();
      });
      $('[data-results]').addEventListener('click', show);
    }

    /* webring */
    const ringNow = $('[data-ringnow]');
    if (ringNow) {
      const ring = ['Pocket Attic', 'The Soup Tin Society', 'Mothlight Archive', 'bean.exe', 'Corner Shop of Facts', 'Tiny Observatory 9'];
      let ri = 0;
      root.querySelectorAll('[data-ring]').forEach((b) => b.addEventListener('click', () => {
        const dir = +b.dataset.ring;
        ri = dir === 0 ? (ri + 1 + Math.floor(Math.random() * (ring.length - 1))) % ring.length : (ri + dir + ring.length) % ring.length;
        ringNow.textContent = 'You are at: ' + ring[ri];
      }));
    }

    /* cow generator */
    const moo = $('[data-moo]');
    if (moo) {
      const first = ['Moolissa', 'Sir Chewbert', 'Daisy-Mae', 'Bovina', 'Clover', 'Lord Udderly', 'Brisket', 'Marge'];
      const last = ['von Hayfield', 'McGrazington', 'of the Lower Field', 'Buttercup-Jones', 'the Unbothered', 'Pasture-Smythe'];
      const says = ['I regret nothing.', 'The grass is greener, I checked.', 'Have you seen my bell?', 'Moo. (Translation: hello.)', 'I saw a butterfly. I am changed.'];
      const cow = String.raw`        \   ^__^
         \  (oo)\_______
            (__)\       )\/\
                ||----w |
                ||     ||`;
      const say = (line) => {
        const w = Math.max(line.length, 10);
        $('[data-moosay]').textContent = ' ' + '_'.repeat(w + 2) + '\n< ' + line.padEnd(w) + ' >\n ' + '-'.repeat(w + 2) + '\n' + cow;
      };
      say('Press Moo. I will wait.');
      moo.addEventListener('click', () => {
        const name = pick(first) + ' ' + pick(last);
        $('[data-cowname]').textContent = 'Your cow is named ' + name;
        say(pick(says));
      });
    }

    /* trash */
    const pockets = $('[data-pockets]');
    if (pockets) {
      const stuff = ['a bus ticket from March', 'one (1) button', 'half a sticker', 'a receipt for nothing', 'lint, lovingly aged', 'a guitar pick, not mine', 'a tiny note saying "remember"', 'a pebble with a face', 'two pennies and a hairclip'];
      let fill = 0, items = [];
      $('[data-empty]').addEventListener('click', () => {
        items = [...stuff].sort(() => Math.random() - 0.5).slice(0, 3 + Math.floor(Math.random() * 3));
        pockets.textContent = '';
        items.forEach((t) => { const li = document.createElement('li'); li.textContent = t; pockets.append(li); });
      });
      $('[data-throw]').addEventListener('click', () => {
        fill += items.length; items = [];
        pockets.textContent = '';
        const li = document.createElement('li'); li.className = 'ik-win98-scrapbook-widget-page__muted';
        li.textContent = fill ? '(bin goes clunk. pockets are empty.)' : '(nothing to throw. bin is disappointed.)';
        pockets.append(li);
        $('[data-binfill]').textContent = String(fill);
      });
    }

    /* dust sweeper */
    const grid = $('[data-minegrid]');
    if (grid) {
      const N = 9, M = 10;
      let cells, mines, opened, started, over, flags, secs, mt, flagMode = false;
      const left = $('[data-minesleft]'), tm = $('[data-minetime]'), face = $('[data-face]');
      const idx = (r, c) => r * N + c;
      const nbrs = (i) => {
        const r = Math.floor(i / N), c = i % N, out = [];
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const rr = r + dr, cc = c + dc;
          if ((dr || dc) && rr >= 0 && rr < N && cc >= 0 && cc < N) out.push(idx(rr, cc));
        }
        return out;
      };
      const stop = () => { clearInterval(mt); mt = null; };
      const label = (i) => {
        const b = cells[i];
        b.textContent = ''; b.removeAttribute('data-n');
        if (b.classList.contains('is-open')) {
          if (mines.has(i)) { b.textContent = '*'; return; }
          const n = nbrs(i).filter((j) => mines.has(j)).length;
          if (n) { b.textContent = String(n); b.dataset.n = String(n); }
        } else if (b.dataset.flag) b.textContent = 'P';
      };
      const reset = () => {
        stop(); grid.textContent = '';
        mines = new Set(); opened = 0; started = false; over = false; flags = 0; secs = 0;
        cells = [];
        for (let i = 0; i < N * N; i++) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'ik-win98-scrapbook-widget-page__cell';
          b.setAttribute('aria-label', 'cell ' + (Math.floor(i / N) + 1) + ',' + (i % N + 1) + ', hidden');
          b.addEventListener('click', () => dig(i, true));
          b.addEventListener('contextmenu', (e) => { e.preventDefault(); flag(i); });
          cells.push(b); grid.append(b);
        }
        face.textContent = ':)'; draw();
      };
      const draw = () => { left.textContent = pad(M - flags, 3); tm.textContent = pad(secs, 3); };
      const flag = (i) => {
        const b = cells[i];
        if (over || b.classList.contains('is-open')) return;
        if (b.dataset.flag) { delete b.dataset.flag; flags--; } else { b.dataset.flag = '1'; flags++; }
        label(i); b.setAttribute('aria-label', 'cell ' + (i + 1) + (b.dataset.flag ? ', flagged' : ', hidden')); draw();
      };
      const end = (won) => {
        over = true; stop();
        face.textContent = won ? 'B)' : 'X(';
        mines.forEach((m) => { cells[m].classList.add('is-open'); if (!won) cells[m].classList.add('is-boom'); label(m); });
      };
      const dig = (i, user) => {
        if (over) return;
        const b = cells[i];
        if (user && flagMode) { flag(i); return; }
        if (b.dataset.flag || b.classList.contains('is-open')) return;
        if (!started) {
          started = true;
          const safe = new Set([i, ...nbrs(i)]);
          while (mines.size < M) { const m = Math.floor(Math.random() * N * N); if (!safe.has(m)) mines.add(m); }
          mt = setInterval(() => { secs = Math.min(999, secs + 1); draw(); }, 1000);
        }
        if (mines.has(i)) { end(false); return; }
        const stack = [i];
        while (stack.length) {
          const k = stack.pop(), kb = cells[k];
          if (kb.classList.contains('is-open') || kb.dataset.flag) continue;
          kb.classList.add('is-open'); opened++; label(k);
          kb.setAttribute('aria-label', 'cell ' + (k + 1) + ', ' + (kb.textContent || 'empty'));
          if (!kb.textContent) nbrs(k).forEach((j) => stack.push(j));
        }
        if (opened === N * N - M) end(true);
      };
      face.addEventListener('click', reset);
      const fm = $('[data-flagmode]');
      fm.addEventListener('click', () => {
        flagMode = !flagMode;
        fm.setAttribute('aria-pressed', String(flagMode));
        fm.textContent = 'Flag mode: ' + (flagMode ? 'on' : 'off');
      });
      reset();
    }

    /* drawing pad */
    const cv = $('[data-canvas]');
    if (cv) {
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      const colours = ['#111111', '#d93a3a', '#f08a24', '#f2cf1d', '#3fa34d', '#2a7fdc', '#7c4fd0', '#ff7eb3', '#7a4a21'];
      let tool = 'pen', colour = colours[0], size = 4, drawing = false, last = null;
      const undo = [];
      const snap = () => { undo.push(ctx.getImageData(0, 0, cv.width, cv.height)); if (undo.length > 20) undo.shift(); };
      const blank = () => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height); };
      blank();
      const sw = $('[data-swatches]');
      colours.forEach((c, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'ik-win98-scrapbook-widget-page__sw'; b.style.setProperty('--ik-c', c);
        b.setAttribute('aria-label', 'colour ' + (i + 1)); b.setAttribute('aria-pressed', String(i === 0));
        b.addEventListener('click', () => {
          colour = c; if (tool === 'eraser') setTool('pen');
          sw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        });
        sw.append(b);
      });
      const setTool = (t) => { tool = t; root.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === t))); };
      root.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));
      $('[data-size]').addEventListener('input', (e) => { size = +e.target.value; });
      const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
      const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
      const fill = (x, y) => {
        const img = ctx.getImageData(0, 0, cv.width, cv.height), d = img.data, W = cv.width, H = cv.height;
        x = Math.floor(x); y = Math.floor(y);
        const at = (px, py) => (py * W + px) * 4;
        const t = [d[at(x, y)], d[at(x, y) + 1], d[at(x, y) + 2]], n = rgb(colour);
        if (t[0] === n[0] && t[1] === n[1] && t[2] === n[2]) return;
        const same = (o) => Math.abs(d[o] - t[0]) < 40 && Math.abs(d[o + 1] - t[1]) < 40 && Math.abs(d[o + 2] - t[2]) < 40;
        const st = [[x, y]];
        while (st.length) {
          const [px, py] = st.pop();
          if (px < 0 || py < 0 || px >= W || py >= H) continue;
          const o = at(px, py);
          if (!same(o)) continue;
          d[o] = n[0]; d[o + 1] = n[1]; d[o + 2] = n[2]; d[o + 3] = 255;
          st.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
        }
        ctx.putImageData(img, 0, 0);
      };
      const stroke = (a, b) => {
        ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : colour;
        ctx.lineWidth = tool === 'eraser' ? size * 2 : size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      };
      cv.addEventListener('pointerdown', (e) => {
        e.preventDefault(); snap();
        const p = pos(e);
        if (tool === 'fill') { fill(p[0], p[1]); return; }
        drawing = true; last = p; cv.setPointerCapture(e.pointerId); stroke(p, [p[0] + 0.01, p[1]]);
      });
      cv.addEventListener('pointermove', (e) => { if (!drawing) return; const p = pos(e); stroke(last, p); last = p; });
      const up = () => { drawing = false; };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      $('[data-undo]').addEventListener('click', () => { const s = undo.pop(); if (s) ctx.putImageData(s, 0, 0); });
      $('[data-clear]').addEventListener('click', () => { snap(); blank(); });
      const wall = $('[data-wall]');
      const saved = store.get('doodles') || [];
      const addDoodle = (src, cap) => {
        const li = document.createElement('li'), f = document.createElement('figure');
        const im = document.createElement('img'); im.src = src; im.alt = 'A doodle from a visitor';
        const c = document.createElement('figcaption'); c.textContent = cap;
        f.append(im, c); li.append(f); wall.prepend(li);
      };
      saved.forEach((s) => addDoodle(s, 'doodle, by you'));
      $('[data-submit]').addEventListener('click', () => {
        const src = cv.toDataURL('image/png');
        addDoodle(src, 'new doodle, hot off the pad');
        saved.unshift(src); store.set('doodles', saved.slice(0, 4));
      });
      $('[data-download]').addEventListener('click', () => {
        cv.toBlob((blob) => {
          if (!blob) return;
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'attic-doodle.png';
          document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        });
      });
    }

    /* copy code */
    const copy = $('[data-copy]');
    if (copy) copy.addEventListener('click', () => {
      const ta = $('[data-code]'); ta.select();
      const done = () => { $('[data-copied]').textContent = 'copied!'; setTimeout(() => { $('[data-copied]').textContent = ''; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, () => { try { document.execCommand('copy'); done(); } catch (e) { /* select-only */ } });
      else { try { document.execCommand('copy'); done(); } catch (e) { /* select-only */ } }
    });
  });
})();
