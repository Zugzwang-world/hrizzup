(() => {
  'use strict';
  const P = 'ik-fansite-pink-badge-wall';
  const KEY = 'ik:fansite-pink-badge-wall';

  const FANS = ['comet cafe', 'moon rabbits', 'jam jars', 'night bus', 'tea moth', 'pudding', 'snow owl', 'kite club', 'spoon', 'lantern',
    'paper boat', 'sleepy fox', 'cloud cake', 'tiny train', 'puddle', 'marmalade', 'wishbone', 'candle', 'pocket sun', 'plum rain',
    'bun bun', 'sugar mice', 'mitten', 'hot cocoa', 'daisy', 'comet 2', 'thimble', 'fern', 'bell', 'berry',
    'cosy cat', 'star jar', 'ribbon', 'cupcake', 'violet', 'honey', 'peach fizz', 'kiwi', 'maple', 'wobble'];
  const COLORS = ['#d6397f', '#7a4bd0', '#2b8a84', '#c46a12', '#3b6fd6', '#a63d9a', '#b8402a', '#3a8a3a'];
  const RINGS = ['mallow.corner', 'fern-and-fizz', 'tiny.tea.room', 'moth-lamp', 'jelly.shelf', 'paper-owl', 'quiet.kite', 'peach-pit'];
  const MOODS = { sparkly: '(\u25D5\u203F\u25D5)\u2728 sparkly', sleepy: '(-.-)zzz sleepy', snacky: '(\u00B4\u25BD`)\u3063\ud83c\udf6a snacky', dramatic: '(\u256F\u00B0\u25A1\u00B0)\u256F dramatic' };
  const NAMES = ['jam toast', 'rice crackers', 'pudding cup'];

  document.querySelectorAll('.' + P).forEach((root) => {
    const $ = (s) => root.querySelector('.' + P + '__' + s);

    // Season skin
    const seasonBtns = root.querySelectorAll('[data-season]');
    const setSeason = (s) => {
      root.dataset.ikSeason = s;
      seasonBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.season === s)));
      try { localStorage.setItem(KEY + ':season', s); } catch (err) { /* ignore */ }
    };
    seasonBtns.forEach((b) => b.addEventListener('click', () => setSeason(b.dataset.season)));
    try { const s = localStorage.getItem(KEY + ':season'); if (s) setSeason(s); } catch (err) { /* ignore */ }

    // Fanlisting badge wall
    const wall = $('badges');
    FANS.forEach((name, i) => {
      const a = document.createElement('a');
      a.href = '#'; a.className = P + '__fb'; a.textContent = name; a.title = name + ' fanlisting';
      a.style.background = COLORS[i % COLORS.length];
      wall.appendChild(a);
    });

    // Mood
    const face = $('face');
    $('moodselect').addEventListener('change', (e) => { face.textContent = MOODS[e.target.value]; });

    // Webrings
    const out = $('ringout');
    root.querySelectorAll('.' + P + '__ring').forEach((ring) => {
      let pos = Math.floor(Math.random() * RINGS.length);
      ring.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
        const act = b.dataset.act;
        pos = act === 'random' ? Math.floor(Math.random() * RINGS.length) : (pos + (act === 'next' ? 1 : -1) + RINGS.length) % RINGS.length;
        out.textContent = ring.dataset.ring + ': ' + act + ' takes you to ' + RINGS[pos] + ' (demo, no travel)';
      }));
    });

    // Chat
    const msgs = $('msgs'), cf = $('chatform');
    cf.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = cf.querySelector('input');
      const li = document.createElement('li');
      const b = document.createElement('b'); b.textContent = 'you: ';
      li.append(b, document.createTextNode(inp.value.trim()));
      msgs.appendChild(li); cf.reset();
    });

    // Poll
    const pf = $('pollform'), po = $('pollout');
    let votes = [7, 5, 9];
    try { const s = JSON.parse(localStorage.getItem(KEY + ':poll')); if (Array.isArray(s) && s.length === 3) votes = s.map(Number); } catch (err) { /* ignore */ }
    const draw = (msg) => {
      po.textContent = '';
      const total = votes.reduce((a, c) => a + c, 0);
      votes.forEach((v, i) => {
        const r = document.createElement('div'); r.className = P + '__bar';
        const n = document.createElement('span'); n.textContent = NAMES[i];
        const w = document.createElement('span'); const bar = document.createElement('i'); bar.style.width = Math.round(v * 100 / total) + '%'; w.appendChild(bar);
        const p = document.createElement('span'); p.textContent = Math.round(v * 100 / total) + '%';
        r.append(n, w, p); po.appendChild(r);
      });
      if (msg) { const m = document.createElement('p'); m.textContent = msg; po.appendChild(m); }
    };
    pf.addEventListener('submit', (e) => {
      e.preventDefault();
      votes[Number(pf.querySelector('input:checked').value)] += 1;
      try { localStorage.setItem(KEY + ':poll', JSON.stringify(votes)); } catch (err) { /* ignore */ }
      draw('thanks for voting!');
    });
    draw('');
  });
})();
