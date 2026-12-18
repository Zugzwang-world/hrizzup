(() => {
  'use strict';
  const KEY = 'ik:table-era-dashboard';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SONGS = [
    { name: 'Dial-up Daydream', step: 0.22, wave: 'square', notes: [0, 4, 7, 4, 0, 4, 7, 12, 9, 5, 2, 5, 9, 5, 2, null] },
    { name: 'Hamster Cathedral', step: 0.3, wave: 'triangle', notes: [7, 7, 12, 12, 11, 9, 7, null, 5, 5, 9, 9, 7, 4, 2, null] },
    { name: 'Screensaver Rain', step: 0.26, wave: 'sine', notes: [12, 11, 7, 4, 7, 11, 12, null, 14, 12, 9, 5, 9, 12, 14, null] },
  ];

  document.querySelectorAll('.ik-table-era-dashboard').forEach((root) => {
    const $ = (s) => root.querySelector(s);
    const get = (k, d) => { try { const v = localStorage.getItem(KEY + ':' + k); return v === null ? d : v; } catch (e) { return d; } };
    const put = (k, v) => { try { localStorage.setItem(KEY + ':' + k, String(v)); } catch (e) { /* ignore */ } };
    const pad = (n) => String(n).padStart(2, '0');
    const span = (ms) => {
      const s = Math.max(0, Math.floor(ms / 1000));
      const d = Math.floor(s / 86400); const h = Math.floor((s % 86400) / 3600);
      return (d ? d + 'd ' : '') + pad(h) + 'h ' + pad(Math.floor((s % 3600) / 60)) + 'm ' + pad(s % 60) + 's';
    };

    // Clocks and world data
    const hh = $('.ik-table-era-dashboard__hand-h'); const hm = $('.ik-table-era-dashboard__hand-m'); const hs = $('.ik-table-era-dashboard__hand-s');
    const year = $('[data-count="year"]'); const day = $('[data-count="day"]'); const here = $('[data-count="here"]');
    const iss = $('.ik-table-era-dashboard__iss'); const issText = $('[data-iss]'); const sun = $('[data-sun]');
    const started = Date.now();
    const update = () => {
      const now = new Date();
      const s = now.getSeconds(); const m = now.getMinutes() + s / 60; const h = (now.getHours() % 12) + m / 60;
      if (hh) hh.setAttribute('transform', 'rotate(' + h * 30 + ')');
      if (hm) hm.setAttribute('transform', 'rotate(' + m * 6 + ')');
      if (hs) hs.setAttribute('transform', reduce ? 'rotate(0)' : 'rotate(' + s * 6 + ')');
      if (hs && reduce) hs.setAttribute('visibility', 'hidden');
      if (year) year.textContent = span(new Date(now.getFullYear() + 1, 0, 1) - now);
      if (day) day.textContent = span(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now);
      if (here) here.textContent = Math.floor((Date.now() - started) / 1000) + 's';
      // A made-up orbit: 92 minutes per lap, drifting west each time round.
      const t = now.getTime() / 1000;
      const lon = ((((t / 5520) * 360 * -1) % 360) + 540) % 360 - 180;
      const lat = 51 * Math.sin((t / 5520) * Math.PI * 2);
      if (iss) { iss.setAttribute('cx', ((lon + 180) / 360 * 120).toFixed(1)); iss.setAttribute('cy', ((90 - lat) / 180 * 60).toFixed(1)); }
      if (issText) issText.textContent = 'lat ' + lat.toFixed(1) + ' lon ' + lon.toFixed(1);
      if (sun) sun.textContent = String(Math.round(120 + 14 * Math.sin(t / 40) + 6 * Math.sin(t / 7)));
    };
    update();
    window.setInterval(() => { if (!document.hidden) update(); }, 1000);

    // Moon phase from the date (29.53 day cycle)
    const age = (((Date.now() / 86400000) - 10.6) % 29.53 + 29.53) % 29.53;
    const frac = age / 29.53;
    const moon = $('.ik-table-era-dashboard__moon'); const moonText = $('[data-moon]');
    if (moon) {
      const k = Math.cos(frac * Math.PI * 2);
      const rx = Math.abs(k) * 24;
      const waxing = frac < 0.5;
      const sweepOuter = waxing ? 1 : 0;
      const sweepInner = (k > 0) === waxing ? 0 : 1;
      moon.setAttribute('d', 'M0 -24A24 24 0 0 ' + sweepOuter + ' 0 24A' + rx.toFixed(1) + ' 24 0 0 ' + sweepInner + ' 0 -24z');
    }
    if (moonText) {
      const names = ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'];
      moonText.textContent = names[Math.round(frac * 8) % 8] + ', day ' + Math.floor(age);
    }

    // Hit counter
    const hits = $('[data-hits]');
    if (hits) { const n = (parseInt(get('hits', '31337'), 10) || 0) + 1; put('hits', n); hits.textContent = String(n).padStart(6, '0'); }

    // Cursor picker
    root.querySelectorAll('[data-cursor-pick]').forEach((b) => b.addEventListener('click', () => {
      root.dataset.cursor = b.dataset.cursorPick;
      root.querySelectorAll('[data-cursor-pick]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    }));

    // Guestbook
    const form = $('.ik-table-era-dashboard__guestform'); const list = $('.ik-table-era-dashboard__signed'); const view = $('[data-view]');
    const entry = (n, m) => { const li = document.createElement('li'); const b = document.createElement('b'); b.textContent = n; li.append(b, ' wrote: ' + m); list.prepend(li); };
    [['Gina', 'cool site!! the moon thing is neat'], ['dave99', 'visit my page too :)']].forEach((e) => entry(e[0], e[1]));
    try { JSON.parse(get('guests', '[]')).forEach((g) => entry(g.n, g.m)); } catch (e) { /* ignore */ }
    if (view) view.addEventListener('click', () => { list.hidden = !list.hidden; view.textContent = list.hidden ? 'View guestbook' : 'Hide guestbook'; });
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const n = form.querySelector('input').value.trim(); const m = form.querySelector('textarea').value.trim();
      if (!n || !m) return;
      entry(n, m); list.hidden = false; if (view) view.textContent = 'Hide guestbook';
      let all = []; try { all = JSON.parse(get('guests', '[]')); } catch (err) { all = []; }
      all.push({ n, m }); put('guests', JSON.stringify(all.slice(-20))); form.reset();
    });

    // Egg pet
    const heat = $('[data-heat]'); const face = $('[data-pet-face]'); const line = $('[data-pet-line]'); const warm = $('[data-warm]');
    if (heat && face && warm) {
      let hatched = false;
      warm.addEventListener('click', () => {
        if (hatched) { hatched = false; heat.value = 0; face.textContent = '\u{1F95A}'; face.removeAttribute('data-hatched'); warm.textContent = 'Warm up'; line.textContent = 'A fresh egg. Warm it up again!'; return; }
        heat.value += 1;
        line.textContent = 'Warm... ' + heat.value + ' of 10.';
        if (heat.value >= 10) { hatched = true; face.textContent = '\u{1F425}'; if (!reduce) face.setAttribute('data-hatched', ''); warm.textContent = 'New egg'; line.textContent = 'It hatched! Cheep!'; }
      });
    }

    // MIDI-style player
    const music = $('.ik-table-era-dashboard__music');
    if (music) {
      const label = music.querySelector('.ik-table-era-dashboard__songname');
      let ctx = null; let timer = null; let song = 0; let i = 0;
      const show = (state) => { label.textContent = (state || 'Now') + ': "' + SONGS[song].name + '" (MIDI)'; };
      const stop = () => { window.clearInterval(timer); timer = null; };
      const play = () => {
        try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return; }
        stop();
        timer = window.setInterval(() => {
          const s = SONGS[song]; const n = s.notes[i % s.notes.length]; i += 1;
          if (n === null) return;
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = s.wave; o.frequency.value = 262 * Math.pow(2, n / 12);
          g.gain.setValueAtTime(0.0001, ctx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + s.step * 0.95);
          o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + s.step);
        }, SONGS[song].step * 1000);
        show('Playing');
      };
      music.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
        const t = b.dataset.t;
        if (t === 'play') play();
        else if (t === 'pause') { stop(); show('Paused'); }
        else if (t === 'stop') { stop(); i = 0; show('Stopped'); }
        else { const was = timer !== null; song = (song + 1) % SONGS.length; i = 0; if (was) play(); else show('Next'); }
      }));
      document.addEventListener('visibilitychange', () => { if (document.hidden && timer !== null) { stop(); show('Paused'); } });
    }
  });
})();
