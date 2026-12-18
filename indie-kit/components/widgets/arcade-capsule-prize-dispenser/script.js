(() => {
  'use strict';
  const KEY = 'ik:arcade-capsule-prize-dispenser';
  const INK = '#2a1d3a';
  // 8x8 pixel sprites. Letters map to the palette: k outline, a/b prize colours, w white, g green.
  const PRIZES = [
    { name: 'Lucky Star', rarity: 'common', a: '#ffd23f', b: '#ff9f1c', cap: '#ffd23f', art: ['...kk...', '..kaak..', 'kkkaakkk', 'kaaaabak', '.kaaabk.', '.kaabak.', '.kaakak.', '..kk.kk.'] },
    { name: 'Porch Moth', rarity: 'common', a: '#c9a9ff', b: '#ff8fc7', cap: '#a07cf0', art: ['k......k', 'kak..kak', 'kaakkaak', 'kabkkbak', '.kaabaak', '..kkkk..', '..k..k..', '........'] },
    { name: 'Red Cap Mushroom', rarity: 'common', a: '#e5232b', b: '#fff', cap: '#e5232b', art: ['..kkkk..', '.kaabaak', 'kabaaaak', 'kaaaabak', 'kkkkkkkk', '..kwwk..', '..kwwk..', '..kkkk..'] },
    { name: 'Mix Tape', rarity: 'common', a: '#2ec4b6', b: '#fff4e0', cap: '#2ec4b6', art: ['kkkkkkkk', 'kaaaaaak', 'kabbbbak', 'kabkkbak', 'kabbbbak', 'kaaaaaak', 'kakaakak', 'kkkkkkkk'] },
    { name: 'Tiny Rocket', rarity: 'rare', a: '#ff5d5d', b: '#4aa3e8', cap: '#4aa3e8', art: ['...kk...', '..kwwk..', '..kwwk..', '.kkbbkk.', '.kwbbwk.', 'kaaaaaak', 'ka.kk.ak', 'k..aa..k'] },
    { name: 'Shy Ghost', rarity: 'rare', a: '#f4f0ff', b: '#bda8ff', cap: '#bda8ff', art: ['..kkkk..', '.kaaaak.', 'kaaaaaak', 'kakaakak', 'kaaaaaak', 'kaabbaak', 'kaaaaaak', 'kk.kk.kk'] },
    { name: 'Cherry Pair', rarity: 'rare', a: '#d6153b', b: '#4caf50', cap: '#d6153b', art: ['...kgk..', '..kg.gk.', '.kg...gk', '.k.....k', 'kaak.kak', 'kaak.kak', '.kk...k.', '........'] },
    { name: 'Golden Crown', rarity: 'shiny', a: '#ffd23f', b: '#e5232b', cap: '#fff08a', art: ['k..k..k.', 'kk.kk.kk', 'kakkakak', 'kaaaaaak', 'kabaabak', 'kaaaaaak', 'kkkkkkkk', '........'] }
  ];
  const WEIGHT = { common: 60, rare: 30, shiny: 10 };
  const SVG = 'http://www.w3.org/2000/svg';

  const sprite = (p) => {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('aria-hidden', 'true');
    const pal = { k: INK, a: p.a, b: p.b, w: '#ffffff', g: '#3f9f4f' };
    p.art.forEach((row, y) => [...row.padEnd(8, '.').slice(0, 8)].forEach((ch, x) => {
      if (!pal[ch]) return;
      const r = document.createElementNS(SVG, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', 1); r.setAttribute('height', 1);
      r.setAttribute('fill', pal[ch]);
      svg.appendChild(r);
    }));
    return svg;
  };

  document.querySelectorAll('.ik-arcade-capsule-prize-dispenser').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const btn = q('.ik-arcade-capsule-prize-dispenser__button');
    const hint = q('.ik-arcade-capsule-prize-dispenser__hint');
    const dome = q('.ik-arcade-capsule-prize-dispenser__dome');
    const art = q('.ik-arcade-capsule-prize-dispenser__art');
    const nameEl = q('.ik-arcade-capsule-prize-dispenser__prize-name');
    const rarityEl = q('.ik-arcade-capsule-prize-dispenser__prize-rarity');
    const shelf = q('.ik-arcade-capsule-prize-dispenser__shelf');
    const countEl = q('[data-ik-count]');
    const soundBtn = q('[data-ik-sound]');
    const resetBtn = q('[data-ik-reset]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let owned = [];
    let sound = false;
    let ctx = null;
    let current = null;
    let state = 'idle';
    try { owned = JSON.parse(localStorage.getItem(KEY) || '[]').filter((n) => Number.isInteger(n) && n >= 0 && n < PRIZES.length); } catch (err) { owned = []; }

    // Capsules piled in the glass dome, placed with script-set custom properties.
    const colors = ['#ff6b6b', '#ffd23f', '#2ec4b6', '#a07cf0', '#4aa3e8', '#ff8fc7'];
    for (let i = 0; i < 14; i += 1) {
      const ball = document.createElement('span');
      ball.className = 'ik-arcade-capsule-prize-dispenser__ball';
      ball.style.setProperty('--ik-x', String(4 + ((i * 37) % 70)));
      ball.style.setProperty('--ik-y', String(i < 5 ? 10 + (i % 3) * 8 : 38 + ((i * 11) % 30)));
      ball.style.setProperty('--c', colors[i % colors.length]);
      dome.appendChild(ball);
    }

    const slots = PRIZES.map((p, i) => {
      const li = document.createElement('li');
      li.className = 'ik-arcade-capsule-prize-dispenser__slot';
      const q1 = document.createElement('span');
      q1.textContent = '?';
      li.appendChild(q1);
      li.appendChild(sprite(p));
      li.querySelector('svg').style.display = 'none';
      li.title = '';
      shelf.appendChild(li);
      return li;
    });
    const drawShelf = () => {
      slots.forEach((li, i) => {
        const got = owned.includes(i);
        li.dataset.ikGot = String(got);
        li.querySelector('svg').style.display = got ? '' : 'none';
        li.setAttribute('aria-label', got ? PRIZES[i].name : 'empty slot');
      });
      countEl.textContent = `${owned.length} / ${PRIZES.length}`;
    };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(owned)); } catch (err) { /* ignore */ } };

    // Sound: tiny synthesized blips, created only after the visitor allows them.
    const tone = (freq, start, dur, type, vol) => {
      if (!sound || !ctx) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type || 'square'; o.frequency.value = freq;
      const t = ctx.currentTime + start;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    };
    const sfx = {
      crank: () => { for (let i = 0; i < 6; i += 1) tone(180 + (i % 2) * 60, i * 0.12, 0.06, 'square', 0.1); },
      drop: () => { tone(220, 0, 0.35, 'triangle', 0.2); tone(90, 0.45, 0.25, 'sine', 0.25); },
      open: (rarity) => {
        const notes = rarity === 'shiny' ? [523, 659, 784, 1047, 1319] : rarity === 'rare' ? [523, 659, 784] : [440, 554];
        notes.forEach((f, i) => tone(f, i * 0.09, 0.18, 'square', 0.1));
      }
    };

    const say = (t) => { hint.textContent = t; };
    const setState = (s) => {
      state = s;
      root.dataset.ikState = s;
      btn.disabled = s === 'turning' || s === 'dropping' || s === 'opening';
    };
    const pick = () => {
      let total = 0;
      PRIZES.forEach((p) => { total += WEIGHT[p.rarity]; });
      let r = Math.random() * total;
      for (let i = 0; i < PRIZES.length; i += 1) { r -= WEIGHT[PRIZES[i].rarity]; if (r <= 0) return i; }
      return 0;
    };
    const wait = (ms) => new Promise((res) => { setTimeout(res, reduce.matches ? Math.min(ms, 80) : ms); });

    const dispense = async () => {
      current = pick();
      root.style.setProperty('--ik-cap-a', PRIZES[current].cap);
      setState('turning'); say('Turning the knob...'); sfx.crank();
      await wait(800);
      setState('dropping'); say('Here it comes...'); sfx.drop();
      await wait(900);
      setState('ready'); say('A capsule! Press the button again to open it.');
    };
    const open = async () => {
      setState('opening'); sfx.open(PRIZES[current].rarity);
      await wait(500);
      const p = PRIZES[current];
      const fresh = !owned.includes(current);
      if (fresh) { owned.push(current); save(); }
      art.replaceChildren(sprite(p));
      nameEl.textContent = p.name;
      rarityEl.textContent = `${p.rarity}${fresh ? ' - new!' : ' - you had this one'}`;
      root.dataset.ikRarity = p.rarity;
      drawShelf();
      setState('idle');
      say(owned.length === PRIZES.length ? 'Shelf complete! The machine hums proudly.' : 'Nice. Press the red button for another.');
    };

    btn.addEventListener('click', () => {
      if (state === 'idle') dispense();
      else if (state === 'ready') open();
    });
    soundBtn.addEventListener('click', () => {
      sound = !sound;
      if (sound && !ctx) {
        try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (err) { ctx = null; sound = false; }
      }
      if (ctx && ctx.state === 'suspended') ctx.resume();
      soundBtn.setAttribute('aria-pressed', String(sound));
      soundBtn.textContent = `Sound: ${sound ? 'on' : 'off'}`;
      if (sound) tone(660, 0, 0.12, 'square', 0.1);
    });
    resetBtn.addEventListener('click', () => {
      owned = []; save(); drawShelf();
      art.replaceChildren(); nameEl.textContent = '?'; rarityEl.textContent = 'nothing yet'; root.dataset.ikRarity = '';
      say('Shelf emptied. Fresh start.');
    });

    drawShelf();
  });
})();
