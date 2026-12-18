(() => {
  'use strict';
  const KEY = 'ik:tier-list';
  const ORDER = ['s', 'a', 'b', 'c', 'd', 'pool'];

  document.querySelectorAll('.ik-tier-list').forEach((root) => {
    const status = root.querySelector('.ik-tier-list__status');
    const items = [...root.querySelectorAll('.ik-tier-list__item')];
    const zoneFor = (tier) => root.querySelector(
      tier === 'pool' ? '.ik-tier-list__zone--pool' : `.ik-tier-list__row[data-tier="${tier}"] .ik-tier-list__zone`
    );
    const start = {};
    items.forEach((b) => { start[b.dataset.id] = b.dataset.tier; });
    // The demo ships half-ranked: data-tier is each tile's starting tier ("pool" = unranked).
    const initial = () => {
      const s = {};
      items.forEach((b) => { s[b.dataset.id] = ORDER.includes(start[b.dataset.id]) ? start[b.dataset.id] : 'pool'; });
      return s;
    };
    let state = initial();
    let selected = null;

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object') {
        items.forEach((b) => { if (ORDER.includes(saved[b.dataset.id])) state[b.dataset.id] = saved[b.dataset.id]; });
      }
    } catch (err) { /* private mode: carry on without memory */ }

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ } };
    const name = (b) => b.querySelector('b').textContent;
    const say = (t) => { if (status) status.textContent = t; };

    const place = (b, tier, atIndex) => {
      const zone = zoneFor(tier);
      if (!zone) return;
      const li = b.parentElement;
      const kids = [...zone.children].filter((k) => k !== li);
      if (atIndex === undefined || atIndex >= kids.length) zone.appendChild(li);
      else zone.insertBefore(li, kids[Math.max(0, atIndex)]);
      state[b.dataset.id] = tier;
      save();
    };

    const select = (b) => {
      items.forEach((o) => o.setAttribute('aria-pressed', o === b ? 'true' : 'false'));
      selected = b;
      root.classList.toggle('is-carrying', !!b);
      if (b) say(`${name(b)} picked up. Click a tier, or use the arrow keys.`);
    };

    items.forEach((b) => {
      b.setAttribute('aria-pressed', 'false');
      b.draggable = true;
      place(b, state[b.dataset.id]);
      b.addEventListener('click', () => select(selected === b ? null : b));
      b.addEventListener('dragstart', (e) => { select(b); try { e.dataTransfer.setData('text/plain', b.dataset.id); } catch (err) { /* ignore */ } });
      b.addEventListener('keydown', (e) => {
        const tier = state[b.dataset.id];
        const zone = zoneFor(tier);
        const idx = [...zone.children].indexOf(b.parentElement);
        let handled = true;
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          const next = ORDER[ORDER.indexOf(tier) + (e.key === 'ArrowDown' ? 1 : -1)];
          if (next) { place(b, next); say(`${name(b)} moved to ${next === 'pool' ? 'the tray' : 'tier ' + next.toUpperCase()}.`); }
        } else if (e.key === 'ArrowLeft' && idx > 0) {
          place(b, tier, idx - 1); say(`${name(b)} moved left.`);
        } else if (e.key === 'ArrowRight' && idx < zone.children.length - 1) {
          place(b, tier, idx + 1); say(`${name(b)} moved right.`);
        } else handled = false;
        if (handled) { e.preventDefault(); b.focus(); }
      });
    });

    const drop = (tier) => {
      if (!selected) return;
      place(selected, tier);
      say(`${name(selected)} is now ${tier === 'pool' ? 'back in the tray' : 'tier ' + tier.toUpperCase()}.`);
      const b = selected;
      select(null);
      b.focus();
    };

    root.querySelectorAll('[data-tier]').forEach((area) => {
      if (area.classList.contains('ik-tier-list__item')) return;
      const tier = area.dataset.tier;
      area.addEventListener('click', (e) => {
        if (e.target.closest('.ik-tier-list__item')) return;
        drop(tier);
      });
      area.addEventListener('dragover', (e) => { e.preventDefault(); area.classList.add('is-over'); });
      area.addEventListener('dragleave', () => area.classList.remove('is-over'));
      area.addEventListener('drop', (e) => { e.preventDefault(); area.classList.remove('is-over'); drop(tier); });
    });

    root.querySelector('.ik-tier-list__reset').addEventListener('click', () => {
      state = initial();
      items.forEach((b) => place(b, state[b.dataset.id]));
      select(null);
      say('Back to the starting ranking.');
    });
  });
})();
