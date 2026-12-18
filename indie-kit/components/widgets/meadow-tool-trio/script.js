(() => {
  'use strict';
  const KEY = 'ik:meadow-tool-trio';
  const BUDDIES = [
    { name: 'Puffmoth', moves: [['Dust Flap', 1, 'air'], ['Nibble', 1, 'bite'], ['Lamp Glow', 6, 'light'], ['Spore Puff', 12, 'moss'], ['Moon Dive', 20, 'air'], ['Quiet Gale', 30, 'air']] },
    { name: 'Gloamfox', moves: [['Pounce', 1, 'bite'], ['Yip', 1, 'noise'], ['Ember Tail', 8, 'fire'], ['Shade Step', 14, 'dusk'], ['Night Howl', 24, 'noise'], ['Lantern Bite', 32, 'fire']] },
    { name: 'Thistlepig', moves: [['Snuffle', 1, 'noise'], ['Roll Up', 1, 'guard'], ['Burr Toss', 5, 'moss'], ['Mud Bath', 11, 'guard'], ['Thorn Wall', 19, 'moss'], ['Big Dig', 28, 'earth']] }
  ];
  const GIFTS = [
    { name: 'Welcome Basket', code: 'MEAD', from: -30, to: 20 },
    { name: 'Lantern Moth (winter)', code: 'GLOW', from: -5, to: 6 },
    { name: 'Golden Seed x3', code: 'SEED', from: 4, to: 14 },
    { name: 'Old Mossy Hat', code: 'HATS', from: -40, to: -3 }
  ];
  const EGGS = [
    { need: 2000, odds: [['Puffmoth', 50], ['Thistlepig', 40], ['Dewsnail', 10]] },
    { need: 3000, odds: [['Gloamfox', 55], ['Puffmoth', 35], ['Emberwren', 10]] },
    { need: 4000, odds: [['Dewsnail', 45], ['Thistlepig', 45], ['Cloudlamb', 10]] }
  ];

  const DAY = 86400000;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  document.querySelectorAll('.ik-meadow-tool-trio').forEach((root) => {
    const P = 'ik-meadow-tool-trio__';
    const q = (s) => root.querySelector(s);
    let store = {};
    try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (err) { store = {}; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (err) { /* private mode */ } };
    store.claimed = store.claimed || {};

    // ---- tabs
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = [...root.querySelectorAll('[role="tabpanel"]')];
    const pick = (i, focus) => {
      tabs.forEach((t, k) => {
        t.setAttribute('aria-selected', String(k === i));
        t.tabIndex = k === i ? 0 : -1;
        panels[k].hidden = k !== i;
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', (e) => {
        let n = -1;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i + tabs.length - 1) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n >= 0) { e.preventDefault(); pick(n, true); }
      });
    });

    // ---- move reminder
    let buddy = 0;
    let chosen = ['Dust Flap', 'Lamp Glow', 'Spore Puff'];
    const level = q('[data-ik-level]');
    const list = q('[data-ik-movelist]');
    const setOut = q('[data-ik-setout]');
    const drawMoves = () => {
      const lv = Number(level.value);
      q('[data-ik-levelout]').textContent = String(lv);
      list.textContent = '';
      BUDDIES[buddy].moves.forEach(([name, at, type]) => {
        const li = el('li');
        const b = el('button', P + 'move');
        b.type = 'button';
        const open = at <= lv;
        b.disabled = !open;
        b.setAttribute('aria-pressed', String(open && chosen.includes(name)));
        b.append(el('span', '', name + ' [' + type + ']'), el('span', '', open ? (at === 1 ? 'free' : at <= 10 ? '1 shell' : '2 shells') : 'Lv ' + at));
        b.addEventListener('click', () => {
          if (chosen.includes(name)) chosen = chosen.filter((n) => n !== name);
          else if (chosen.length < 4) chosen.push(name);
          else chosen = [...chosen.slice(1), name];
          drawMoves();
        });
        li.appendChild(b);
        list.appendChild(li);
      });
      chosen = chosen.filter((n) => BUDDIES[buddy].moves.some((m) => m[0] === n && m[1] <= lv));
      let cost = 0;
      chosen.forEach((n) => { const m = BUDDIES[buddy].moves.find((x) => x[0] === n); cost += m[1] === 1 ? 0 : m[1] <= 10 ? 1 : 2; });
      const slots = q('[data-ik-slots]');
      if (slots) {
        slots.textContent = '';
        for (let i = 0; i < 4; i += 1) {
          const n = chosen[i];
          const m = n && BUDDIES[buddy].moves.find((x) => x[0] === n);
          const li = el('li', P + 'slot' + (m ? '' : ' ' + P + 'slot--empty'));
          li.append(el('span', P + 'slot-num', String(i + 1)), el('span', P + 'slot-name', m ? m[0] : '- empty -'), el('span', P + 'slot-type', m ? m[2] : ''));
          slots.appendChild(li);
        }
      }
      setOut.textContent = chosen.length
        ? BUDDIES[buddy].name + ' knows: ' + chosen.join(', ') + '. Reminder cost: ' + cost + ' shell' + (cost === 1 ? '' : 's') + '.'
        : BUDDIES[buddy].name + ' has no set yet. Tap a move above.';
    };
    root.querySelectorAll('[data-ik-buddy]').forEach((b) => b.addEventListener('click', () => {
      buddy = Number(b.dataset.ikBuddy);
      chosen = [];
      root.querySelectorAll('[data-ik-buddy]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      drawMoves();
    }));
    level.addEventListener('input', drawMoves);
    drawMoves();

    // ---- gift station
    const today = new Date((root.dataset.ikToday || '2026-12-18') + 'T00:00:00Z');
    q('[data-ik-todaytext]').textContent = today.toISOString().slice(0, 10);
    const ticket = q('[data-ik-ticket]');
    const giftList = q('[data-ik-giftlist]');
    const code = (g) => {
      let h = 7;
      for (const ch of g.name) h = (h * 31 + ch.charCodeAt(0)) % 99991;
      return g.code + '-' + String(h).padStart(5, '0') + '-' + String(today.getUTCDate()).padStart(2, '0');
    };
    const drawGifts = () => {
      giftList.textContent = '';
      GIFTS.forEach((g) => {
        const live = g.from <= 0 && g.to >= 0;
        const soon = g.from > 0;
        const li = el('li', P + 'gift');
        li.appendChild(el('span', P + 'gift-name', g.name));
        li.appendChild(el('span', P + 'tag' + (soon ? ' ' + P + 'tag--soon' : live ? '' : ' ' + P + 'tag--gone'), live ? 'LIVE' : soon ? 'SOON' : 'GONE'));
        li.appendChild(el('span', P + 'gift-when', live ? g.to + ' day' + (g.to === 1 ? '' : 's') + ' left' : soon ? 'starts in ' + g.from + ' days' : 'ended ' + (-g.to) + ' days ago'));
        const b = el('button', P + 'claim', store.claimed[g.code] ? 'Show ticket' : 'Claim');
        b.type = 'button';
        b.disabled = !live;
        b.addEventListener('click', () => {
          store.claimed[g.code] = true;
          save();
          const c = code(g);
          ticket.textContent = 'Ticket for ' + g.name + ': ' + c + ' (type it at the mailbox post).';
          try { if (navigator.clipboard) navigator.clipboard.writeText(c).catch(() => {}); } catch (err) { /* no clipboard */ }
          drawGifts();
        });
        li.appendChild(b);
        giftList.appendChild(li);
      });
    };
    drawGifts();

    // ---- egg peeker
    let egg = 0;
    const steps = q('[data-ik-steps]');
    const svg = q('[data-ik-eggsvg]');
    const eggOut = q('[data-ik-eggout]');
    const meter = q('[data-ik-meter]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const drawEgg = () => {
      const e = EGGS[egg];
      const s = Number(steps.value);
      const pct = Math.min(100, Math.round((s / e.need) * 100));
      q('[data-ik-stepsout]').textContent = String(s);
      q('[data-ik-need]').textContent = String(e.need);
      q('[data-ik-meterfill]').style.width = pct + '%';
      meter.setAttribute('aria-valuenow', String(pct));
      svg.dataset.ikKind = String(egg);
      svg.dataset.ikReady = pct >= 100 ? '1' : '0';
      svg.dataset.ikWobble = pct >= 70 && !reduce.matches ? '1' : '0';
      const odds = q('[data-ik-odds]');
      odds.textContent = '';
      e.odds.forEach(([n, p]) => { const li = el('li'); li.append(el('span', '', n), el('span', '', p + '%')); odds.appendChild(li); });
      eggOut.textContent = pct >= 100 ? 'It is trembling! Press Peek to see who is inside.' : 'About ' + (e.need - s) + ' more steps. Something is dreaming in there.';
    };
    root.querySelectorAll('[data-ik-egg]').forEach((b) => b.addEventListener('click', () => {
      egg = Number(b.dataset.ikEgg);
      root.querySelectorAll('[data-ik-egg]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      drawEgg();
    }));
    steps.addEventListener('input', drawEgg);
    q('[data-ik-peek]').addEventListener('click', () => {
      const e = EGGS[egg];
      if (Number(steps.value) < e.need) { eggOut.textContent = 'Too early! The shell is still thick. Walk ' + (e.need - Number(steps.value)) + ' more steps.'; return; }
      let r = Math.random() * 100;
      let who = e.odds[0][0];
      for (const [n, p] of e.odds) { if (r < p) { who = n; break; } r -= p; }
      eggOut.textContent = 'Peeked: it is a ' + who + '! (A practice roll; your real egg decides for itself.)';
    });
    drawEgg();
  });
})();
