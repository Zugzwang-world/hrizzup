(() => {
  'use strict';
  const KEY = 'ik:rpg-stats-sheet';
  const STATS = [['STR', 'Strength'], ['DEX', 'Dexterity'], ['CON', 'Constitution'], ['INT', 'Cleverness'], ['WIS', 'Wisdom'], ['CHA', 'Charm']];
  const MAX = 10;
  // Base stats and free bonus per calling.
  const CLASSES = {
    tinker: { base: [4, 6, 5, 8, 5, 3], bonus: [0, 0, 0, 2, 0, 0], msg: 'Tinkers start clever; +2 on INT.' },
    warden: { base: [6, 5, 8, 3, 7, 3], bonus: [0, 0, 2, 0, 0, 0], msg: 'Moss Wardens are sturdy; +2 on CON.' },
    bard: { base: [3, 6, 4, 5, 4, 8], bonus: [0, 0, 0, 0, 0, 2], msg: 'Bards start charming; +2 on CHA.' }
  };

  document.querySelectorAll('.ik-rpg-stats-sheet').forEach((root) => {
    const total = parseInt(root.dataset.ikPoints, 10) || 8;
    const list = root.querySelector('[data-ik-stats]');
    const poolEl = root.querySelector('[data-ik-pool]');
    const select = root.querySelector('[data-ik-class]');
    const msg = root.querySelector('[data-ik-msg]');
    let cls = select.value;
    let spent = STATS.map(() => 0);

    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && CLASSES[s.cls] && Array.isArray(s.spent) && s.spent.length === STATS.length) {
        cls = s.cls;
        spent = s.spent.map((n) => Math.max(0, Math.min(MAX, Number(n) || 0)));
        if (spent.reduce((a, b) => a + b, 0) > total) spent = STATS.map(() => 0);
      }
    } catch (err) { /* defaults */ }
    select.value = cls;

    const rows = STATS.map(([abbr, full], i) => {
      const li = document.createElement('li');
      li.className = 'ik-rpg-stats-sheet__stat';
      li.innerHTML = '<span class="ik-rpg-stats-sheet__abbr"></span><span class="ik-rpg-stats-sheet__meter" aria-hidden="true"></span><span class="ik-rpg-stats-sheet__ctl"><button type="button" class="ik-rpg-stats-sheet__btn" data-d="-1">-</button><span class="ik-rpg-stats-sheet__val"></span><button type="button" class="ik-rpg-stats-sheet__btn" data-d="1">+</button></span>';
      li.querySelector('.ik-rpg-stats-sheet__abbr').textContent = abbr;
      const meter = li.querySelector('.ik-rpg-stats-sheet__meter');
      for (let n = 0; n < MAX; n += 1) {
        const p = document.createElement('span');
        p.className = 'ik-rpg-stats-sheet__pip';
        meter.appendChild(p);
      }
      const btns = li.querySelectorAll('button');
      btns[0].setAttribute('aria-label', 'Lower ' + full);
      btns[1].setAttribute('aria-label', 'Raise ' + full);
      btns.forEach((b) => b.addEventListener('click', () => {
        const d = Number(b.dataset.d);
        const left = total - spent.reduce((a, c) => a + c, 0);
        if (d > 0 && (left <= 0 || value(i) >= MAX)) return;
        if (d < 0 && spent[i] <= 0) return;
        spent[i] += d;
        save();
        paint();
      }));
      list.appendChild(li);
      return { li, meter, btns };
    });

    const value = (i) => CLASSES[cls].base[i] + CLASSES[cls].bonus[i] + spent[i];
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ cls, spent })); } catch (err) { /* ignore */ } };
    const setBar = (sel, n, max, label) => {
      root.querySelector('[data-ik-' + sel + ']').style.width = Math.min(100, (n / max) * 100) + '%';
      root.querySelector('[data-ik-' + sel + '-n]').textContent = label;
    };

    function paint() {
      const left = total - spent.reduce((a, c) => a + c, 0);
      poolEl.textContent = String(left);
      rows.forEach((r, i) => {
        const v = value(i);
        const base = CLASSES[cls].base[i];
        r.li.querySelector('.ik-rpg-stats-sheet__val').textContent = String(v);
        r.meter.querySelectorAll('.ik-rpg-stats-sheet__pip').forEach((p, n) => {
          p.classList.toggle('is-on', n < base);
          p.classList.toggle('is-bonus', n >= base && n < v);
        });
        r.btns[0].disabled = spent[i] <= 0;
        r.btns[1].disabled = left <= 0 || v >= MAX;
      });
      const v = (i) => value(i);
      const hp = 20 + v(2) * 6 + v(0) * 2;
      const mp = 10 + v(3) * 4 + v(4) * 3;
      const sp = 5 + v(1) * 3 + v(5);
      setBar('hp', hp, 100, String(hp));
      setBar('mp', mp, 60, String(mp));
      setBar('sp', sp, 40, String(sp));
    }

    select.addEventListener('change', () => { cls = select.value; spent = STATS.map(() => 0); msg.textContent = CLASSES[cls].msg; save(); paint(); });
    root.querySelector('[data-ik-reset]').addEventListener('click', () => { spent = STATS.map(() => 0); msg.textContent = 'Points returned to the pool.'; save(); paint(); });
    paint();
  });
})();
