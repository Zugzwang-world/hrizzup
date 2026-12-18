(() => {
  'use strict';
  const KEY = 'ik:whack-a-mole';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // keys 1 to 9 map to holes in reading order
  const rand = (a, b) => a + Math.random() * (b - a);

  document.querySelectorAll('.ik-whack-a-mole').forEach((root) => {
    const holes = [...root.querySelectorAll('.ik-whack-a-mole__hole')];
    const timeEl = root.querySelector('.ik-whack-a-mole__time');
    const scoreEl = root.querySelector('.ik-whack-a-mole__score');
    const bestEl = root.querySelector('.ik-whack-a-mole__best');
    const startBtn = root.querySelector('.ik-whack-a-mole__start');
    const msg = root.querySelector('.ik-whack-a-mole__msg');
    const seconds = Math.max(5, parseInt(root.dataset.ikSeconds, 10) || 30);
    let score = 0;
    let left = seconds;
    let playing = false;
    let best = 0;
    let clock = 0;
    let spawner = 0;
    const timers = new Map();
    try { best = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { best = 0; }
    bestEl.textContent = String(best);

    const setKind = (h, kind) => {
      if (kind) h.dataset.kind = kind; else delete h.dataset.kind;
      const i = holes.indexOf(h) + 1;
      const word = kind === 'mole' ? 'mole popping up' : kind === 'gnome' ? 'garden gnome' : kind === 'whacked' ? 'whacked' : kind === 'peek' ? 'a mole asleep' : kind === 'oops' ? 'gnome bopped' : 'empty';
      h.setAttribute('aria-label', `Hole ${i}, ${word}`);
    };
    const clearHole = (h) => { clearTimeout(timers.get(h)); timers.delete(h); setKind(h, null); };
    const clearAll = () => { holes.forEach(clearHole); };
    // between rounds two moles doze at the top of their holes
    const doze = () => { [1, 5].forEach((i) => { if (holes[i]) setKind(holes[i], 'peek'); }); };

    const spawn = () => {
      if (!playing) return;
      const free = holes.filter((h) => !h.dataset.kind);
      if (free.length) {
        const h = free[Math.floor(Math.random() * free.length)];
        const gnome = Math.random() < 0.18;
        setKind(h, gnome ? 'gnome' : 'mole');
        const stay = rand(650, 1250) * (left < seconds / 3 ? 0.75 : 1);
        timers.set(h, setTimeout(() => setKind(h, null), stay));
      }
      const gap = rand(380, 780) * (left < seconds / 3 ? 0.7 : 1);
      spawner = setTimeout(spawn, gap);
    };

    const end = () => {
      playing = false;
      clearInterval(clock);
      clearTimeout(spawner);
      clearAll();
      startBtn.textContent = 'Play again';
      startBtn.disabled = false;
      const verdict = score >= 200 ? 'The marrows are safe. Mum owes you a cuppa.' : score >= 100 ? 'Respectable lawn defence.' : 'The moles are already planning a party.';
      let text = `Time! ${score} points. ${verdict}`;
      if (score > best) {
        best = score;
        bestEl.textContent = String(best);
        text += ' New best!';
        try { localStorage.setItem(KEY, String(best)); } catch (err) { /* ignore */ }
      }
      msg.textContent = text;
      doze();
    };
    const start = () => {
      clearAll();
      score = 0;
      left = seconds;
      scoreEl.textContent = '0';
      timeEl.textContent = String(left);
      playing = true;
      startBtn.disabled = true;
      startBtn.textContent = 'Digging...';
      msg.textContent = 'Here they come! Mind Gerald.';
      clock = setInterval(() => {
        if (document.hidden) return;
        left -= 1;
        timeEl.textContent = String(left);
        if (left <= 0) end();
      }, 1000);
      spawner = setTimeout(spawn, 300);
    };
    const whack = (h) => {
      if (!playing) {
        if (h.dataset.kind === 'peek') msg.textContent = 'Shh, they are napping. Press Start digging! to wake the whole tunnel.';
        return;
      }
      const kind = h.dataset.kind;
      if (kind !== 'mole' && kind !== 'gnome') return;
      clearTimeout(timers.get(h));
      if (kind === 'mole') { score += 10; setKind(h, 'whacked'); } else { score = Math.max(0, score - 5); setKind(h, 'oops'); }
      scoreEl.textContent = String(score);
      timers.set(h, setTimeout(() => setKind(h, null), reduce ? 400 : 300));
    };

    holes.forEach((h) => h.addEventListener('pointerdown', (ev) => { ev.preventDefault(); whack(h); }));
    holes.forEach((h) => h.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); whack(h); } }));
    document.addEventListener('keydown', (ev) => {
      if (!playing || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (/^[1-9]$/.test(ev.key)) whack(holes[Number(ev.key) - 1]);
    });
    startBtn.addEventListener('click', start);
    doze();
  });
})();
