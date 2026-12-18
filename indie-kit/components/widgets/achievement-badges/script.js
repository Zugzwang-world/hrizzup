(() => {
  'use strict';
  const KEY = 'ik:achievement-badges';
  const ACTS = ['wave', 'feed', 'ring'];
  // Each badge: what it needs. `c` = counter name with goal `n`, or `all` = every other badge, or `each` = every counter at least once.
  const BADGES = [
    { id: 'hello', n: 'Early Bird', d: 'Opened the pin collection.', g: '\u2600', tone: 'gold', open: true },
    { id: 'wave1', n: 'First Wave', d: 'Wave hello once.', g: '\u263A', tone: 'sky', c: 'wave', goal: 1 },
    { id: 'wave10', n: 'Town Crier', d: 'Wave hello 10 times.', g: '\u2665', tone: 'pink', c: 'wave', goal: 10 },
    { id: 'feed1', n: 'Snack Time', d: 'Feed Biscuit a treat.', g: '\u273F', tone: 'mint', c: 'feed', goal: 1 },
    { id: 'feed5', n: 'Well Fed', d: 'Feed 5 treats.', g: '\u2605', tone: 'gold', c: 'feed', goal: 5 },
    { id: 'ring1', n: 'Ding!', d: 'Ring the shop bell.', g: '\u266A', tone: 'sky', c: 'ring', goal: 1 },
    { id: 'ring10', n: 'Carillon', d: 'Ring the bell 10 times.', g: '\u266B', tone: 'pink', c: 'ring', goal: 10 },
    { id: 'each', n: 'Triple Threat', d: 'Do all three things at least once.', g: '\u2726', tone: 'mint', each: true },
    { id: 'all', n: 'Completionist', d: 'Earn every other pin.', g: '\u265B', tone: 'gold', all: true }
  ];

  document.querySelectorAll('.ik-achievement-badges').forEach((root) => {
    const board = root.querySelector('[data-ik-board]');
    const toast = root.querySelector('[data-ik-toast]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let counts = { wave: 0, feed: 0, ring: 0 };
    let earned = { hello: true };
    let timer = 0;

    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.counts) { ACTS.forEach((a) => { counts[a] = Math.max(0, Number(s.counts[a]) || 0); }); earned = Object.assign({ hello: true }, s.earned || {}); }
    } catch (err) { /* fresh */ }

    const els = {};
    BADGES.forEach((b) => {
      const el = document.createElement('div');
      el.className = 'ik-achievement-badges__badge';
      el.dataset.tone = b.tone;
      el.innerHTML = '<span class="ik-achievement-badges__pin" aria-hidden="true"></span><div><p class="ik-achievement-badges__name"></p><p class="ik-achievement-badges__desc"></p><span class="ik-achievement-badges__prog"><span class="ik-achievement-badges__prog-fill"></span></span></div>';
      board.appendChild(el);
      els[b.id] = el;
    });

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ counts, earned })); } catch (err) { /* ignore */ } };
    const progress = (b) => {
      if (b.open) return 1;
      if (b.c) return Math.min(1, counts[b.c] / b.goal);
      if (b.each) return ACTS.filter((a) => counts[a] > 0).length / ACTS.length;
      return BADGES.filter((x) => !x.all && earned[x.id]).length / (BADGES.length - 1);
    };

    const paint = (fresh) => {
      let got = 0;
      BADGES.forEach((b) => {
        const el = els[b.id];
        const p = progress(b);
        const on = !!earned[b.id];
        if (on) got += 1;
        el.classList.toggle('is-locked', !on);
        el.classList.toggle('is-new', fresh === b.id);
        el.querySelector('.ik-achievement-badges__pin').textContent = on ? b.g : '?';
        el.querySelector('.ik-achievement-badges__name').textContent = on ? b.n : '???';
        el.querySelector('.ik-achievement-badges__desc').textContent = b.d;
        el.querySelector('.ik-achievement-badges__prog-fill').style.width = Math.round(p * 100) + '%';
        el.setAttribute('role', 'group');
        el.setAttribute('aria-label', (on ? 'Unlocked: ' + b.n : 'Locked: ' + b.d) + ', ' + Math.round(p * 100) + ' percent');
      });
      root.querySelector('[data-ik-got]').textContent = String(got);
      root.querySelector('[data-ik-all]').textContent = String(BADGES.length);
      root.querySelector('[data-ik-meter]').style.width = Math.round(got / BADGES.length * 100) + '%';
      ACTS.forEach((a) => { root.querySelector('[data-ik-n="' + a + '"]').textContent = String(counts[a]); });
    };

    const check = () => {
      let newest = null;
      BADGES.forEach((b) => {
        if (earned[b.id] || b.all) return;
        if (progress(b) >= 1) { earned[b.id] = true; newest = b; }
      });
      const allBadge = BADGES.find((b) => b.all);
      if (!earned[allBadge.id] && progress(allBadge) >= 1) { earned[allBadge.id] = true; newest = allBadge; }
      return newest;
    };

    ACTS.forEach((a) => {
      root.querySelector('[data-ik-act="' + a + '"]').addEventListener('click', () => {
        counts[a] += 1;
        const nb = check();
        save();
        paint(nb && nb.id);
        if (nb) {
          toast.hidden = false;
          toast.textContent = 'Pin earned: ' + nb.n + '!';
          clearTimeout(timer);
          timer = setTimeout(() => { toast.hidden = true; }, reduce.matches ? 2500 : 3000);
        }
      });
    });
    root.querySelector('[data-ik-reset]').addEventListener('click', () => {
      counts = { wave: 0, feed: 0, ring: 0 };
      earned = { hello: true };
      toast.hidden = true;
      save();
      paint(null);
    });

    check();
    paint(null);
  });
})();
