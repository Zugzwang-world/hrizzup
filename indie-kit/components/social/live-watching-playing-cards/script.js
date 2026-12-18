(() => {
  'use strict';

  // Invented stand-ins for what a film-log site and a game library would return.
  const WATCH = [
    { name: 'The Salt Cartographers', meta: '1987 · 1h 52m · rewatch', stars: 4, note: '"Fell asleep at the map scene, woke up at the best part."', a: '#d9772e', b: '#6b2d1e', c: '#f6d98a' },
    { name: 'Moonlight Laundromat', meta: '2019 · 1h 31m · first watch', stars: 5, note: '"Eleven loads of washing and not one dull minute."', a: '#2d4a8a', b: '#101a3a', c: '#cfe3ff' },
    { name: 'Gentle Thunder', meta: '2003 · 2h 08m · first watch', stars: 3, note: '"Lovely score. The ending needed another ten minutes."', a: '#4f8a5a', b: '#17301e', c: '#e8f5c8' }
  ];
  const PLAY = [
    { name: 'Turnip Frontier', meta: 'handheld · 42 h total', pct: 64, note: 'Online now: tending the south field.', a: '#8bb04a', b: '#2f4a18', c: '#f6f3b0' },
    { name: 'Lantern Depths', meta: 'desktop · 118 h total', pct: 88, note: 'Online now: stuck on the third bell.', a: '#4a3f8a', b: '#171235', c: '#ffd37a' },
    { name: 'Pocket Harbour', meta: 'handheld · 9 h total', pct: 18, note: 'Online now: naming a fourth boat.', a: '#3a8aa8', b: '#10303f', c: '#fff1c2' }
  ];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-live-watching-playing-cards').forEach((root) => {
    const P = 'ik-live-watching-playing-cards';
    const delay = Math.max(0, parseInt(root.dataset.ikDelay, 10) || 500);
    const btn = root.querySelector(`.${P}__refresh`);
    const syncText = root.querySelector(`.${P}__synctext`);
    const cards = [...root.querySelectorAll(`.${P}__card`)];
    let round = 0;
    let loaded = 0;
    let loadTimer = 0;
    let tick = 0;

    const setText = (el, text) => { el.textContent = text; };
    const fill = (card, d) => {
      setText(card.querySelector(`.${P}__name`), d.name);
      setText(card.querySelector(`.${P}__meta`), d.meta);
      setText(card.querySelector(`.${P}__note`), d.note);
      const art = card.querySelector(`.${P}__art`);
      art.style.setProperty('--ik-a', d.a);
      art.style.setProperty('--ik-b', d.b);
      art.style.setProperty('--ik-c', d.c);
      const stars = card.querySelector(`.${P}__stars`);
      if (stars) {
        stars.textContent = '\u2605'.repeat(d.stars) + '\u2606'.repeat(5 - d.stars);
        stars.setAttribute('aria-label', `${d.stars} out of 5 stars`);
      }
      const bar = card.querySelector(`.${P}__fill`);
      if (bar) bar.style.width = `${d.pct}%`;
      card.setAttribute('aria-busy', 'false');
    };

    const skeleton = (card) => {
      card.setAttribute('aria-busy', 'true');
      ['name', 'meta', 'note'].forEach((k) => {
        const el = card.querySelector(`.${P}__${k}`);
        el.textContent = '';
        const s = document.createElement('span');
        s.className = `${P}__skel`;
        s.innerHTML = '&nbsp;';
        el.appendChild(s);
      });
      const stars = card.querySelector(`.${P}__stars`);
      if (stars) { stars.textContent = ''; stars.setAttribute('aria-label', 'Rating pending'); }
      const bar = card.querySelector(`.${P}__fill`);
      if (bar) bar.style.width = '0';
    };

    const age = () => {
      const s = Math.round((Date.now() - loaded) / 1000);
      syncText.textContent = `synced ${s < 5 ? 'just now' : `${s}s ago`}`;
    };

    const load = () => {
      clearTimeout(loadTimer);
      clearInterval(tick);
      root.classList.remove(`${P}--live`);
      btn.disabled = true;
      syncText.textContent = 'fetching...';
      cards.forEach(skeleton);
      loadTimer = setTimeout(() => {
        cards.forEach((card) => {
          const list = card.dataset.ikKind === 'watch' ? WATCH : PLAY;
          fill(card, list[round % list.length]);
        });
        round += 1;
        loaded = Date.now();
        root.classList.add(`${P}--live`);
        btn.disabled = false;
        age();
        tick = setInterval(age, 5000);
      }, reduce.matches ? 0 : delay);
    };

    btn.addEventListener('click', load);
    load();
  });
})();
