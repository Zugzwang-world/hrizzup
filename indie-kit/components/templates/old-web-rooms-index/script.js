(() => {
  'use strict';
  const KEY = 'ik:old-web-rooms-index';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(KEY + ':' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  document.querySelectorAll('.ik-old-web-rooms-index').forEach((root) => {
    const $ = (s) => root.querySelector(s);

    /* visitor number */
    const visits = store.get('visits', 1203) + 1;
    store.set('visits', visits);
    $('[data-visits]').textContent = String(visits);

    /* poll */
    const labels = ['Dunked, obviously', 'Dry, like a hero', 'In a sandwich of two'];
    const counts = store.get('poll', [58, 21, 33]);
    const bars = $('[data-bars]');
    const draw = () => {
      const total = counts.reduce((a, b) => a + b, 0);
      bars.textContent = '';
      counts.forEach((c, i) => {
        const row = document.createElement('div'), l = document.createElement('span'), b = document.createElement('i'), n = document.createElement('span');
        row.className = 'ik-old-web-rooms-index__bar'; l.textContent = labels[i];
        b.style.width = Math.max(3, Math.round(c / total * 100)) + '%';
        n.textContent = Math.round(c / total * 100) + '%';
        row.append(l, b, n); bars.append(row);
      });
    };
    $('[data-poll]').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = e.target.querySelector('input:checked');
      if (!v) { bars.textContent = 'Please pick a biscuit style first!'; return; }
      counts[+v.value] += 1; store.set('poll', counts); draw();
    });

    /* hidden 404 link */
    const four = $('[data-404]');
    $('[data-secret]').addEventListener('click', () => { four.hidden = !four.hidden; });
    $('[data-close404]').addEventListener('click', () => { four.hidden = true; $('[data-secret]').focus(); });

    /* tooltip on touch / keyboard click as well as hover */
    const tip = $('[data-tooltip]');
    $('[data-tip]').addEventListener('click', () => {
      tip.classList.add('is-on');
      setTimeout(() => tip.classList.remove('is-on'), 2600);
    });

    /* webring */
    const ring = ['Captain Biscuit HQ', 'Moon Tin Shrine', 'The Dunking Dungeon', 'Pudding Scene Archive', 'Sidekick Supporters'];
    let ri = 0;
    root.querySelectorAll('[data-ring]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const d = +a.dataset.ring;
      ri = d === 0 ? 0 : (ri + d + ring.length) % ring.length;
      $('[data-ringnote]').textContent = 'You are at: ' + ring[ri];
    }));

    /* theme tune: WebAudio, only after the click */
    const btn = $('[data-music]'), note = $('[data-musicnote]');
    const tune = [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 2];
    let ctx = null, master = null, tmr = null, n = 0, on = false;
    const beep = () => {
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square'; o.frequency.value = 262 * Math.pow(2, tune[n % tune.length] / 12); n += 1;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.25);
    };
    const set = (v) => {
      on = v; clearInterval(tmr);
      btn.setAttribute('aria-pressed', String(v));
      btn.textContent = v ? '\u275A\u275A Stop the HQ theme' : '\u266B Play the HQ theme';
      note.textContent = v ? '(8-bit Captain, loop forever)' : '(sound only when you click!)';
      if (!v) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { note.textContent = '(no audio in this browser)'; on = false; return; }
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.25; master.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume();
      beep(); tmr = setInterval(beep, 260);
    };
    btn.addEventListener('click', () => set(!on));
    document.addEventListener('visibilitychange', () => { if (document.hidden && on) set(false); });
    if (reduce.matches) root.dataset.calm = '1';
    draw();
  });
})();
