(() => {
  'use strict';
  const KEY = 'ik:claw-machine';
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#3b2230';
  const art = (inner) => `<svg xmlns="${NS}" viewBox="0 0 60 64" aria-hidden="true" focusable="false"><g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  const eyes = (y, x1, x2) => `<circle cx="${x1}" cy="${y}" r="2.7" fill="${INK}" stroke="none"/><circle cx="${x2}" cy="${y}" r="2.7" fill="${INK}" stroke="none"/>`;
  const blush = (y, x1, x2) => `<ellipse cx="${x1}" cy="${y}" rx="4" ry="2.6" fill="#ff8fb0" opacity=".7" stroke="none"/><ellipse cx="${x2}" cy="${y}" rx="4" ry="2.6" fill="#ff8fb0" opacity=".7" stroke="none"/>`;

  const KINDS = [
    { name: 'Biscuit the bear', svg: art(
      '<circle cx="14" cy="14" r="9" fill="#a9683b"/><circle cx="46" cy="14" r="9" fill="#a9683b"/>' +
      '<circle cx="14" cy="14" r="4" fill="#e9b184" stroke="none"/><circle cx="46" cy="14" r="4" fill="#e9b184" stroke="none"/>' +
      '<circle cx="30" cy="36" r="24" fill="#c98a52"/><ellipse cx="30" cy="44" rx="11" ry="8" fill="#f3d9ad" stroke="none"/>' +
      eyes(30, 21, 39) + blush(40, 12, 48) +
      `<ellipse cx="30" cy="40" rx="4" ry="3" fill="${INK}"/><path d="M30 43v3M25 47q5 4 10 0" fill="none" stroke-width="1.6"/>`) },
    { name: 'Waddles the duck', svg: art(
      '<ellipse cx="30" cy="44" rx="25" ry="18" fill="#ffd23f"/><path d="M8 42q6 14 18 6" fill="#f5b800"/>' +
      '<circle cx="30" cy="22" r="16" fill="#ffd23f"/><path d="M26 6q4-6 8 0" fill="none"/>' +
      '<path d="M19 26q11 10 22 0q-2 9-11 9t-11-9z" fill="#ff8a1f" stroke-width="1.6"/>' + eyes(19, 23, 37) + blush(26, 14, 46)) },
    { name: 'Gus the frog', svg: art(
      '<ellipse cx="30" cy="40" rx="26" ry="21" fill="#59c26b"/><ellipse cx="30" cy="52" rx="13" ry="7" fill="#c9f2a8" stroke="none"/>' +
      '<circle cx="17" cy="17" r="10" fill="#59c26b"/><circle cx="43" cy="17" r="10" fill="#59c26b"/>' +
      '<circle cx="17" cy="17" r="5.5" fill="#fff" stroke-width="1.5"/><circle cx="43" cy="17" r="5.5" fill="#fff" stroke-width="1.5"/>' +
      eyes(18, 18, 42) + blush(38, 12, 48) + '<path d="M14 40q16 14 32 0" fill="none" stroke-width="2.2"/>') },
    { name: 'Pom the bunny', svg: art(
      '<ellipse cx="20" cy="15" rx="7" ry="14" fill="#f4e8ff"/><ellipse cx="40" cy="15" rx="7" ry="14" fill="#f4e8ff"/>' +
      '<ellipse cx="20" cy="16" rx="3" ry="9" fill="#ffb8d6" stroke="none"/><ellipse cx="40" cy="16" rx="3" ry="9" fill="#ffb8d6" stroke="none"/>' +
      '<circle cx="30" cy="40" r="22" fill="#f4e8ff"/>' + eyes(37, 22, 38) + blush(45, 14, 46) +
      '<path d="M27 42h6l-3 3z" fill="#ff8fb0"/><path d="M30 45v2M26 48q4 3 8 0" fill="none" stroke-width="1.6"/>') },
    { name: 'Twinkle the star', svg: art(
      '<g transform="translate(0 4)"><path d="M30 3l8.2 17.6 19.3 2.2-14.4 13.2 4 19L30 45.2 12.9 55l4-19L2.5 22.8l19.3-2.2z" fill="#ffe14d"/>' +
      eyes(28, 24, 36) + blush(34, 18, 42) + '<path d="M25 35q5 5 10 0" fill="none" stroke-width="1.8"/></g>') },
    { name: 'Bolt-9 the robot', svg: art(
      `<path d="M30 12V6" fill="none"/><circle cx="30" cy="5" r="3.4" fill="#ff5a5a"/>` +
      '<rect x="3" y="26" width="6" height="10" rx="2" fill="#7d93aa"/><rect x="51" y="26" width="6" height="10" rx="2" fill="#7d93aa"/>' +
      '<rect x="8" y="12" width="44" height="34" rx="7" fill="#9fb4c7"/><rect x="14" y="18" width="32" height="14" rx="4" fill="#14233a"/>' +
      '<rect x="19" y="22" width="7" height="6" fill="#7dffa0" stroke="none"/><rect x="34" y="22" width="7" height="6" fill="#7dffa0" stroke="none"/>' +
      '<path d="M18 38h24M18 42h24" fill="none" stroke-width="1.4"/><rect x="14" y="46" width="32" height="14" rx="4" fill="#7d93aa"/><circle cx="30" cy="53" r="3" fill="#ffd23f"/>') },
    { name: 'Mango the cat', svg: art(
      '<path d="M7 26L9 3l15 10z" fill="#ff9d3c"/><path d="M53 26L51 3 36 13z" fill="#ff9d3c"/>' +
      '<path d="M11 18l1-8 7 5z" fill="#ffb3c8" stroke="none"/><path d="M49 18l-1-8-7 5z" fill="#ffb3c8" stroke="none"/>' +
      '<ellipse cx="30" cy="38" rx="25" ry="22" fill="#ff9d3c"/><path d="M24 17v7M30 15v8M36 17v7" fill="none" stroke="#c4691a" stroke-width="2.4"/>' +
      '<ellipse cx="30" cy="46" rx="10" ry="6.5" fill="#ffe3c2" stroke="none"/>' +
      `<ellipse cx="21" cy="35" rx="2.6" ry="3.4" fill="${INK}" stroke="none"/><ellipse cx="39" cy="35" rx="2.6" ry="3.4" fill="${INK}" stroke="none"/>` +
      '<path d="M27 42h6l-3 3z" fill="#ff7fa3" stroke-width="1.4"/><path d="M30 45q-3 4-7 2M30 45q3 4 7 2" fill="none" stroke-width="1.4"/>' +
      '<path d="M5 40l12 2M5 47l12-2M55 40l-12 2M55 47l-12-2" fill="none" stroke-width="1.1"/>') },
  ];

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };

  document.querySelectorAll('.ik-claw-machine').forEach((root) => {
    const q = (name) => root.querySelector(`.ik-claw-machine__${name}`);
    const field = q('field');
    const carriage = q('carriage');
    const pile = q('pile');
    const glass = q('glass');
    const msg = q('msg');
    const tray = q('tray');
    const coinsEl = q('coins');
    const wonEl = q('won');
    const lifeEl = q('life-n');
    const dropBtn = q('drop');
    const leftBtn = q('left');
    const rightBtn = q('right');
    const resetBtn = q('reset');
    if (!field || !carriage || !pile || !dropBtn) return;

    const maxTries = Math.max(1, parseInt(root.dataset.ikTries, 10) || 6);
    const prizeCount = clamp(parseInt(root.dataset.ikPrizes, 10) || 7, 1, KINDS.length);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const HOME = 0.085;
    const REST_Y = 0.08;
    const TIP = 0.2;
    const FLOOR = 0.065;
    const OPEN = 24;
    const MIN_X = 0.1;
    const MAX_X = 0.93;

    let ratio = 4 / 3;
    let pw = 0.13;
    let ph = 0.18;
    let yMax = 0.62;
    let prizes = [];
    let hold = 0;
    let raf = 0;
    let last = 0;
    let lifetime = 0;
    const s = {};

    try {
      lifetime = parseInt(localStorage.getItem(KEY), 10) || 0;
    } catch (err) {
      lifetime = 0;
    }

    const say = (text) => { if (msg) msg.textContent = text; };
    const pad2 = (n) => String(n).padStart(2, '0');
    const canDrop = () => s.phase === 'idle' && s.tries > 0;

    function measure() {
      ratio = field.clientWidth / (field.clientHeight || 1) || 4 / 3;
      pw = parseFloat(getComputedStyle(root).getPropertyValue('--ik-prize')) || 0.13;
      ph = pw * (64 / 60) * ratio;
      yMax = (1 - FLOOR - 0.6 * ph) - TIP;
    }

    function place(p, now) {
      const tilt = p.state === 'carried' && !reduced.matches ? Math.sin(now / 170) * 3 : 0;
      p.el.style.left = `${p.x * 100}%`;
      p.el.style.bottom = `${p.py * 100}%`;
      p.el.style.transform = `translateX(-50%) rotate(${p.tilt + tilt}deg)`;
    }

    function updateUi() {
      if (coinsEl) coinsEl.textContent = pad2(s.tries);
      if (wonEl) wonEl.textContent = pad2(s.won);
      if (lifeEl) lifeEl.textContent = String(lifetime);
      dropBtn.setAttribute('aria-disabled', canDrop() ? 'false' : 'true');
      root.dataset.ikPhase = s.phase;
    }

    function makePrizes() {
      pile.textContent = '';
      const kinds = shuffle(KINDS.slice(0, prizeCount));
      const lo = 0.26;
      const hi = 0.9;
      prizes = kinds.map((kind, i) => {
        const el = document.createElement('div');
        el.className = 'ik-claw-machine__prize';
        el.innerHTML = kind.svg;
        el.style.zIndex = String(1 + (i % 4));
        pile.appendChild(el);
        return {
          el,
          kind,
          x: lo + ((hi - lo) * (i + 0.5)) / kinds.length + (Math.random() - 0.5) * 0.02,
          py: FLOOR - 0.01 + Math.random() * 0.03,
          tilt: (Math.random() - 0.5) * 14,
          state: 'floor',
          vy: 0,
          target: 0,
          win: false,
          grip: 1,
        };
      });
      prizes.forEach((p) => place(p, 0));
    }

    function reset() {
      s.x = 0.5;
      s.y = REST_Y;
      s.open = OPEN;
      s.phase = 'idle';
      s.t = 0;
      s.tries = maxTries;
      s.won = 0;
      s.carried = null;
      s.willSlip = false;
      s.slipAt = 0;
      s.closedTo = OPEN;
      s.openFrom = OPEN;
      hold = 0;
      tray.textContent = '';
      measure();
      makePrizes();
      render(performance.now());
      updateUi();
      say('Fresh coins in! Hold the arrows to slide the claw, then hit DROP.');
    }

    function tryGrab() {
      let best = null;
      let bestD = 1;
      prizes.forEach((p) => {
        if (p.state !== 'floor') return;
        const d = Math.abs(p.x - s.x);
        if (d < bestD) { bestD = d; best = p; }
      });
      const reach = pw * 0.55;
      if (best && bestD < reach) {
        s.carried = best;
        best.grip = 1 - 0.55 * (bestD / reach);
        s.willSlip = Math.random() > best.grip;
        s.slipAt = REST_Y + (yMax - REST_Y) * (0.25 + Math.random() * 0.5);
        s.closedTo = 3;
        say(`Got a grip on ${best.kind.name}... hold on...`);
      } else {
        s.carried = null;
        s.closedTo = -8;
        say('Whiff! The claw closed on nothing but air.');
      }
    }

    function finishTurn() {
      s.phase = 'idle';
      const left = prizes.filter((p) => p.state !== 'won').length;
      if (left === 0) say('You emptied the machine! The owner is gently weeping.');
      else if (s.tries === 0) say(s.won ? `Out of coins. You took home ${s.won}! Press "Insert coins" for another go.` : 'Out of coins, and nothing to show. Press "Insert coins" to try again.');
      updateUi();
    }

    function land(p) {
      if (p.win) {
        p.state = 'won';
        p.el.remove();
        s.won += 1;
        lifetime += 1;
        try { localStorage.setItem(KEY, String(lifetime)); } catch (err) { /* private mode */ }
        const mini = document.createElement('span');
        mini.className = 'ik-claw-machine__mini';
        mini.title = p.kind.name;
        mini.innerHTML = p.kind.svg;
        tray.appendChild(mini);
        say(`Plink! ${p.kind.name} drops into the prize door.`);
      } else {
        p.state = 'floor';
        p.py = p.target;
      }
      updateUi();
    }

    function startFall(p, target, win) {
      p.state = 'falling';
      p.vy = 0;
      p.target = target;
      p.win = win;
    }

    function step(dt) {
      const k = reduced.matches ? 2.2 : 1;
      switch (s.phase) {
        case 'idle':
          if (hold) s.x = clamp(s.x + hold * 0.4 * dt, MIN_X, MAX_X);
          break;
        case 'down':
          s.y += 0.75 * k * dt;
          if (s.y >= yMax) { s.y = yMax; s.phase = 'close'; s.t = 0; tryGrab(); }
          break;
        case 'close':
          s.t += (dt * k) / 0.5;
          s.open = lerp(OPEN, s.closedTo, clamp(s.t, 0, 1));
          if (s.t >= 1) {
            if (s.carried) s.carried.state = 'carried';
            s.phase = 'up';
          }
          break;
        case 'up':
          s.y -= 0.5 * k * dt;
          if (s.carried && s.willSlip && s.y <= s.slipAt) {
            const p = s.carried;
            startFall(p, FLOOR - 0.01 + Math.random() * 0.03, false);
            s.carried = null;
            s.willSlip = false;
            say(`Oh no, ${p.kind.name} slipped out!`);
          }
          if (s.y <= REST_Y) { s.y = REST_Y; s.phase = 'home'; }
          break;
        case 'home': {
          const dx = HOME - s.x;
          const mv = 0.55 * k * dt;
          if (Math.abs(dx) <= mv) {
            s.x = HOME;
            s.phase = 'release';
            s.t = 0;
            s.openFrom = s.open;
            if (s.carried) {
              const p = s.carried;
              p.x = HOME;
              startFall(p, -0.2, true);
              s.carried = null;
            }
          } else {
            s.x += Math.sign(dx) * mv;
          }
          break;
        }
        case 'release':
          s.t += dt * k;
          s.open = lerp(s.openFrom, OPEN, clamp(s.t / 0.35, 0, 1));
          if (s.t >= 0.7 && !prizes.some((p) => p.state === 'falling')) s.phase = 'return';
          break;
        case 'return': {
          const dx = 0.5 - s.x;
          const mv = 0.6 * k * dt;
          if (Math.abs(dx) <= mv) { s.x = 0.5; finishTurn(); } else { s.x += Math.sign(dx) * mv; }
          break;
        }
        default:
      }
      prizes.forEach((p) => {
        if (p.state !== 'falling') return;
        p.vy += 2.8 * k * dt;
        p.py -= p.vy * dt;
        if (p.py <= p.target) land(p);
      });
    }

    function render(now) {
      carriage.style.setProperty('--ik-x', s.x.toFixed(4));
      carriage.style.setProperty('--ik-y', s.y.toFixed(4));
      carriage.style.setProperty('--ik-open', `${s.open.toFixed(2)}deg`);
      prizes.forEach((p) => {
        if (p.state === 'carried') {
          p.x = s.x;
          p.py = 1 - (s.y + TIP - 0.4 * ph) - ph;
          place(p, now);
        } else if (p.state === 'falling') {
          place(p, now);
        }
      });
    }

    const active = () => s.phase !== 'idle' || hold !== 0 || prizes.some((p) => p.state === 'falling');

    function frame(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
      render(now);
      if (active()) raf = requestAnimationFrame(frame);
    }

    function kick() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function drop() {
      if (!canDrop()) return;
      hold = 0;
      s.tries -= 1;
      s.phase = 'down';
      s.open = OPEN;
      say('Down she goes...');
      updateUi();
      kick();
    }

    function holdButton(btn, dir) {
      if (!btn) return;
      const on = (e) => {
        if (e.type === 'keydown') {
          if (e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return;
          e.preventDefault();
        }
        hold = dir;
        kick();
      };
      const off = () => { if (hold === dir) hold = 0; };
      btn.addEventListener('pointerdown', (e) => {
        try { btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        on(e);
      });
      ['pointerup', 'pointercancel', 'lostpointercapture', 'keyup', 'blur'].forEach((n) => btn.addEventListener(n, off));
      btn.addEventListener('keydown', on);
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    holdButton(leftBtn, -1);
    holdButton(rightBtn, 1);

    dropBtn.addEventListener('click', drop);
    resetBtn.addEventListener('click', () => { reset(); kick(); });

    glass.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        hold = e.key === 'ArrowLeft' ? -1 : 1;
        kick();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!e.repeat) drop();
      }
    });
    glass.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') hold = 0;
    });
    glass.addEventListener('blur', () => { hold = 0; });

    window.addEventListener('resize', () => {
      measure();
      prizes.forEach((p) => { if (p.state === 'floor') place(p, 0); });
    });

    reset();
  });
})();
