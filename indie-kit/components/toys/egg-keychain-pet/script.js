(() => {
  'use strict';
  const KEY = 'ik:egg-keychain-pet';
  const P = 'ik-egg-keychain-pet';
  const BASE = [
    '....####....', '..########..', '.##########.', '.##o####o##.', '.##########.', '.##########.',
    '.##########.', '..########..', '..########..', '...######...', '..##....##..', '..##....##..',
  ];
  const EGG = [
    '....####....', '...######...', '..###oo###..', '..########..', '.####o#####.', '.##########.',
    '.#o#######o.', '.##########.', '..###o####..', '..########..', '...######...', '....####....',
  ];
  const MENU = ['feed', 'play', 'lamp', 'clean'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const rects = (rows, x0, y0) => {
    let out = '';
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => { if (ch === '#') out += `<rect x="${x0 + x}" y="${y0 + y}" width="1" height="1"/>`; });
    });
    return out;
  };

  const creature = (s, mood, dy) => {
    const g = BASE.map((r) => [...r]);
    const hole = (r, c) => { g[r][c] = 'o'; };
    const fill = (r, c) => { g[r][c] = '#'; };
    if (s.stage === 'kid') { g[0] = [...'..#.####.#..']; }
    if (mood === 'sleep') { fill(3, 3); fill(3, 8); } else if (mood === 'blink') { fill(3, 3); fill(3, 8); }
    if (mood === 'happy') { hole(5, 4); hole(5, 7); hole(6, 5); hole(6, 6); }
    else if (mood === 'sad') { hole(6, 4); hole(6, 7); hole(5, 5); hole(5, 6); }
    else if (mood === 'eat') { hole(5, 4); hole(5, 5); hole(5, 6); hole(5, 7); hole(6, 5); hole(6, 6); }
    else if (mood !== 'sleep') { hole(5, 5); hole(5, 6); }
    return rects(g.map((r) => r.join('')), 4, dy);
  };
  const POOP = ['..#..', '.###.', '#####'];
  const APPLE = ['.#.', '###', '###'];
  const ZZZ = ['###..', '.#...', '###..'];

  document.querySelectorAll('.' + P).forEach((root) => {
    const view = root.querySelector('.' + P + '__view');
    const text = root.querySelector('.' + P + '__text');
    const items = [...root.querySelectorAll('.' + P + '__menu li')];
    const tick = Math.max(1000, parseInt(root.dataset.ikTick, 10) || 5000);
    const fresh = () => ({ stage: 'egg', warm: 0, food: 3, fun: 3, poop: 0, lamp: true, age: 0, t: 0 });
    let s = fresh();
    try { const saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved && saved.stage) s = saved; } catch (e) { /* ignore */ }
    let sel = 0;
    let flash = '';
    let flashMood = '';
    let flashUntil = 0;
    let frame = 0;
    let food = false;

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ } };
    const hearts = (n) => '♥'.repeat(n) + '♡'.repeat(4 - n);
    const say = (t, mood, ms) => { flash = t; flashMood = mood || ''; flashUntil = Date.now() + (ms || 1800); food = mood === 'eat'; draw(); setTimeout(draw, (ms || 1800) + 30); };
    const baseMood = () => {
      if (!s.lamp) return 'sleep';
      if (s.food === 0 || s.fun === 0) return 'sad';
      return s.fun >= 3 && s.food >= 2 ? 'happy' : 'ok';
    };

    function draw() {
      root.classList.toggle('is-dark', !s.lamp);
      items.forEach((li, i) => li.classList.toggle('is-on', i === sel));
      const live = Date.now() < flashUntil;
      let art = '';
      let line = '';
      if (s.stage === 'egg') {
        art = rects(EGG, 4, 1 + (frame && s.warm ? 0 : 0));
        if (s.warm >= 2) art += '<rect x="9" y="4" width="1" height="1" fill="var(--ik-lcd)"/><rect x="10" y="5" width="1" height="1" fill="var(--ik-lcd)"/><rect x="9" y="6" width="2" height="1" fill="var(--ik-lcd)"/>';
        line = live ? flash : `WARM ${s.warm}/3 - PRESS B`;
      } else {
        const m = live && flashMood ? flashMood : baseMood();
        const mood = m === 'happy' || m === 'sad' || m === 'sleep' || m === 'eat' ? m : (frame && m === 'ok' ? 'blink' : m);
        art = creature(s, mood, 1 + (reduce.matches || m === 'sleep' ? 0 : frame));
        if (s.poop > 0) art += rects(POOP, 15, 9);
        if (s.poop > 1) art += rects(POOP, 15, 5);
        if (food && live) art += rects(APPLE, 0, 5);
        if (!s.lamp) art += rects(ZZZ, 0, 1);
        line = live ? flash : !s.lamp ? 'ZZZ...' : s.poop ? 'IT IS SMELLY!' : s.food === 0 ? 'SO HUNGRY...' : `FOOD ${hearts(s.food)}`;
      }
      view.innerHTML = art;
      if (text.textContent !== line) text.textContent = line;
    }

    const step = () => {
      if (s.stage === 'egg') return;
      s.t += 1;
      if (s.lamp) {
        s.age += 1;
        if (s.t % 2 === 0) s.food = Math.max(0, s.food - 1);
        if (s.t % 3 === 0) s.fun = Math.max(0, s.fun - 1);
        if (s.t % 4 === 0 && s.food > 0 && s.poop < 2) s.poop += 1;
        if (s.stage === 'baby' && s.age >= 24) { s.stage = 'kid'; say('GREW UP!', 'happy', 3000); }
      }
      save(); draw();
    };

    const press = (k) => {
      if (k === 'a') { sel = (sel + 1) % MENU.length; draw(); return; }
      if (k === 'c') {
        if (s.stage === 'egg') { say('STILL AN EGG', '', 1500); return; }
        say(`AGE ${s.age}  FUN ${hearts(s.fun)}`, '', 2400); return;
      }
      if (s.stage === 'egg') {
        s.warm += 1;
        if (!reduce.matches) { root.classList.remove('is-wobble'); void root.offsetWidth; root.classList.add('is-wobble'); }
        if (s.warm >= 3) { s.stage = 'baby'; s.age = 0; say('IT HATCHED!', 'happy', 2600); } else say(s.warm === 2 ? 'CRACK...' : 'SO WARM', '', 1400);
        save(); return;
      }
      const what = MENU[sel];
      if (what === 'lamp') { s.lamp = !s.lamp; say(s.lamp ? 'GOOD MORNING' : 'NIGHT NIGHT', '', 1400); }
      else if (!s.lamp) { say('SHH, SLEEPING', 'sleep', 1400); }
      else if (what === 'feed') {
        if (s.food >= 4) say('NOT HUNGRY', 'ok', 1400); else { s.food += 1; say('NOM NOM', 'eat', 1600); }
      } else if (what === 'play') {
        if (s.food === 0) say('TOO HUNGRY', 'sad', 1400); else { s.fun = Math.min(4, s.fun + 1); say('WHEEE!', 'happy', 1600); }
      } else if (what === 'clean') {
        if (s.poop) { s.poop = 0; say('SPARKLY', 'happy', 1400); } else say('ALL CLEAN', 'ok', 1200);
      }
      save(); draw();
    };

    root.querySelectorAll('[data-key]').forEach((b) => b.addEventListener('click', () => press(b.dataset.key)));
    root.querySelector('.' + P + '__new').addEventListener('click', () => {
      s = fresh(); sel = 0; flash = ''; flashUntil = 0; save(); say('A NEW EGG!', '', 1600);
    });

    setInterval(() => { if (!document.hidden) step(); }, tick);
    setInterval(() => { if (document.hidden || reduce.matches) return; frame = 1 - frame; draw(); }, 700);
    draw();
  });
})();
