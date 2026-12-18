(() => {
  'use strict';
  const KEY = 'ik:moonlit-hotel-star-menu';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(KEY + ':' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  document.querySelectorAll('.ik-moonlit-hotel-star-menu').forEach((root) => {
    const $ = (s) => root.querySelector(s);
    const $$ = (s) => [...root.querySelectorAll(s)];

    /* LED counter */
    const hits = store.get('hits', 31337) + 1;
    store.set('hits', hits);
    $('[data-led]').textContent = String(hits).padStart(6, '0');
    $('[data-led]').setAttribute('aria-label', 'visitor number ' + hits);

    /* status table */
    const cells = $$('[data-statusbody] tr');
    const all = $('[data-allstatus]');
    const born = Date.now();
    const ages = () => {
      const s = Math.floor((Date.now() - born) / 1000);
      $$('[data-age]').forEach((c, i) => { const t = s + i; c.textContent = t < 5 ? 'just now' : t + 's ago'; });
    };
    let ageTimer = setInterval(ages, 5000);
    document.addEventListener('visibilitychange', () => {
      clearInterval(ageTimer);
      if (!document.hidden) ageTimer = setInterval(ages, 5000);
    });
    $('[data-recheck]').addEventListener('click', () => {
      const cs = cells.map((r) => r.querySelector('td'));
      cs.forEach((c) => { c.textContent = 'checking...'; c.classList.add('is-checking'); });
      all.textContent = 'checking...'; all.classList.add('is-checking');
      cs.forEach((c, i) => setTimeout(() => {
        c.textContent = 'OK'; c.classList.remove('is-checking');
        if (i === cs.length - 1) {
          all.textContent = 'OK'; all.classList.remove('is-checking');
          $('[data-checknote]').textContent = 'All rooms answered. Next check in a while.';
          $$('[data-age]').forEach((a) => { a.textContent = 'just now'; });
        }
      }, (reduce.matches ? 0 : 350) * (i + 1)));
    });

    /* chat */
    const msgs = $('[data-msgs]');
    const log = store.get('chat', []);
    const add = (who, text, me) => {
      const li = document.createElement('li'), b = document.createElement('b');
      li.className = 'ik-moonlit-hotel-star-menu__msg ' + (me ? 'ik-moonlit-hotel-star-menu__msg--me' : 'ik-moonlit-hotel-star-menu__msg--them');
      b.textContent = who; li.append(b, text); msgs.append(li);
      msgs.scrollTop = msgs.scrollHeight;
    };
    log.forEach((m) => add(m[0], m[1], m[2]));
    const replies = ['A moth has been dispatched.', 'I will pass that to Room 12.', 'Noted. The kettle is on.', 'Please hold. (Elevator music.)', 'We have no rooms with a view, only rooms with a lamp.', 'That sounds like a question for the night porter, who is asleep.'];
    $('[data-chatform]').addEventListener('submit', (e) => {
      e.preventDefault();
      const nick = ($('[data-nick]').value.trim() || 'guest').slice(0, 14), text = $('[data-say]').value.trim();
      if (!text) return;
      add(nick, text, true); $('[data-say]').value = '';
      const reply = pick(replies);
      log.push([nick, text, true]);
      setTimeout(() => { add('concierge', reply, false); log.push(['concierge', reply, false]); store.set('chat', log.slice(-16)); }, reduce.matches ? 200 : 1100);
      store.set('chat', log.slice(-16));
    });

    /* webring */
    const ring = ['The Lantern Moth Inn', 'Ashtray Lighthouse', 'Pine Cone Motel', 'The Tidy Void', 'Hotel Paper Crane', 'Seventh Floor Radio'];
    let ri = 0;
    $$('[data-ringlink]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault(); ri = (ri + Number(a.dataset.ringlink) + ring.length) % ring.length;
      $('[data-ringname]').textContent = ring[ri];
    }));

    /* music line + mute (sound is opt-in, starts off) */
    const music = $('[data-music]'), mute = $('[data-mute]');
    setTimeout(() => { music.textContent = '\u266B Lobby Piano at 3am \u2014 Moth & Mattress'; }, 1200);
    let ctx = null, master = null, tmr = null, n = 0, on = false;
    const chord = [[0, 4, 7, 11], [5, 9, 12, 16], [7, 11, 14, 17], [2, 5, 9, 12]];
    const play = () => {
      const t = ctx.currentTime, c = chord[Math.floor(n / 4) % chord.length], deg = c[n % 4];
      n += 1;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 220 * Math.pow(2, deg / 12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.7);
    };
    const setSound = (v) => {
      on = v;
      mute.setAttribute('aria-pressed', String(!v));
      mute.textContent = v ? '\uD83D\uDD0A sound on' : '\uD83D\uDD07 sound off';
      clearInterval(tmr);
      if (v) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { mute.textContent = 'no audio here'; on = false; return; }
        if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.3; master.connect(ctx.destination); }
        if (ctx.state === 'suspended') ctx.resume();
        play(); tmr = setInterval(play, 700);
      }
    };
    mute.addEventListener('click', () => setSound(!on));
    document.addEventListener('visibilitychange', () => { if (document.hidden && on) setSound(false); });

    /* custom cursor (decorative; can be hidden) */
    const star = $('[data-star]'), hide = $('[data-hidecursor]');
    hide.checked = store.get('hidecursor', false);
    const sync = () => { if (hide.checked) star.classList.remove('is-on'); };
    hide.addEventListener('change', () => { store.set('hidecursor', hide.checked); sync(); });
    if (!reduce.matches) {
      document.addEventListener('pointermove', (e) => {
        if (hide.checked || e.pointerType === 'touch') return;
        star.style.setProperty('--ik-x', (e.clientX + 10) + 'px');
        star.style.setProperty('--ik-y', (e.clientY + 10) + 'px');
        star.classList.add('is-on');
      });
    }
  });
})();
