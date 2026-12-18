(() => {
  'use strict';

  const POOL = [
    ['maple', 'red', 'number 2, Wilf', 'put up a photo album: "Ducks I have met"', 'Maple Lane'],
    ['pixel', 'blue', 'number 15, Zinnia', 'added you to their webring', 'Pixel Street'],
    ['moss', 'green', 'the Old Mill', 'posted a recipe for nettle soup (it bites back)', 'Moss Road'],
    ['pixel', 'yellow', 'number 7, Orla', 'is looking for a pen pal who likes snails', 'Pixel Street'],
    ['maple', 'blue', 'number 6, Jory', 'fixed a broken link and is very smug about it', 'Maple Lane'],
  ];

  document.querySelectorAll('.ik-neighbour-activity-feed').forEach((root) => {
    const list = root.querySelector('.ik-neighbour-activity-feed__list');
    const status = root.querySelector('.ik-neighbour-activity-feed__status');
    const chips = [...root.querySelectorAll('.ik-neighbour-activity-feed__chip')];
    if (!list) return;
    const P = 'ik-neighbour-activity-feed__';
    let street = 'all';
    let next = 0;

    const say = (text) => { if (status) status.textContent = text; };
    const applyFilter = () => {
      let shown = 0;
      list.querySelectorAll('.' + P + 'item').forEach((li) => {
        const ok = street === 'all' || li.dataset.ikStreet === street;
        li.hidden = !ok;
        if (ok) shown += 1;
      });
      return shown;
    };
    const wireWave = (btn) => {
      btn.addEventListener('click', () => {
        const span = btn.querySelector('span');
        const on = btn.getAttribute('aria-pressed') !== 'true';
        const n = (parseInt(span.textContent, 10) || 0) + (on ? 1 : -1);
        span.textContent = String(n);
        btn.setAttribute('aria-pressed', String(on));
        btn.setAttribute('aria-label', `${on ? 'Take back wave' : 'Wave'}, ${n} waves so far`);
      });
    };
    list.querySelectorAll('.' + P + 'wave').forEach(wireWave);

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        street = chip.dataset.ikStreet;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        const n = applyFilter();
        say(n ? `Showing ${n} update${n === 1 ? '' : 's'}.` : 'Quiet on this street.');
      });
    });

    root.querySelector('[data-ik-action="seen"]').addEventListener('click', () => {
      list.querySelectorAll('[data-ik-unseen]').forEach((li) => li.removeAttribute('data-ik-unseen'));
      say('All caught up.');
    });

    root.querySelector('[data-ik-action="refresh"]').addEventListener('click', () => {
      const [st, colour, who, what, place] = POOL[next % POOL.length];
      next += 1;
      const li = document.createElement('li');
      li.className = P + 'item ' + P + 'item--new';
      li.dataset.ikStreet = st;
      li.dataset.ikUnseen = 'true';
      const house = document.createElement('span');
      house.className = `${P}house ${P}house--${colour}`;
      house.setAttribute('aria-hidden', 'true');
      const box = document.createElement('div');
      box.className = P + 'text';
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = '#';
      a.textContent = who;
      p.append(a, ` ${what}`);
      const when = document.createElement('span');
      when.className = P + 'when';
      when.textContent = `just now \u00b7 ${place}`;
      box.append(p, when);
      const wave = document.createElement('button');
      wave.type = 'button';
      wave.className = P + 'wave';
      wave.setAttribute('aria-label', `Wave, 0 waves so far`);
      wave.append('\uD83D\uDC4B ');
      const count = document.createElement('span');
      count.textContent = '0';
      wave.appendChild(count);
      wireWave(wave);
      li.append(house, box, wave);
      list.prepend(li);
      while (list.children.length > 8) list.lastElementChild.remove();
      const n = applyFilter();
      say(li.hidden ? `A neighbour on another street did something (${n} shown).` : `New: ${who} ${what}.`);
    });
  });
})();
