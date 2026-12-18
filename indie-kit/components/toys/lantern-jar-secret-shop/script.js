(() => {
  'use strict';
  const KEY = 'ik:lantern-jar-secret-shop';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const BASE = { auto: 30, spawn: 20, mult: 50, lure: 80 };
  const GROWTH = 1.6;

  document.querySelectorAll('.ik-lantern-jar-secret-shop').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const meadow = q('[data-ik-meadow]');
    const out = { glow: q('[data-ik-glow]'), value: q('[data-ik-value]'), rate: q('[data-ik-rate]'), embers: q('[data-ik-embers]') };
    const fill = q('[data-ik-fill]');
    const log = q('[data-ik-log]');
    const max = Math.max(3, parseInt(root.dataset.ikMax, 10) || 14);
    const cards = {};
    root.querySelectorAll('[data-ik-upgrade]').forEach((c) => { cards[c.dataset.ikUpgrade] = c; });

    const fresh = () => ({ glow: 0, auto: 0, spawn: 0, mult: 0, lure: 0, embers: 0 });
    let s = fresh();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object') s = Object.assign(fresh(), saved);
    } catch (err) { /* ignore a broken save */ }

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (err) { /* ignore */ } };
    const cost = (k) => Math.ceil(BASE[k] * Math.pow(GROWTH, s[k]));
    const prestigeCost = () => 400 * Math.pow(2, s.embers);
    const value = () => (1 + s.mult) * (1 + 0.25 * s.embers);
    const fmt = (n) => (n >= 10000 ? (n / 1000).toFixed(1) + 'k' : String(Math.floor(n * 10) / 10).replace(/\.0$/, ''));
    const say = (t) => { log.textContent = t; };

    const flies = [];
    let w = 300;
    let h = 300;
    const measure = () => { const r = meadow.getBoundingClientRect(); w = r.width || 300; h = r.height || 300; };

    const ui = () => {
      out.glow.textContent = fmt(s.glow);
      out.value.textContent = fmt(value());
      out.rate.textContent = fmt(s.auto * value());
      out.embers.textContent = String(s.embers);
      fill.style.height = Math.min(100, 10 + Math.log10(1 + s.glow) * 22) + '%';
      ['auto', 'spawn', 'mult', 'lure'].forEach((k) => {
        const c = cards[k];
        c.querySelector('[data-ik-level]').textContent = String(s[k]);
        c.querySelector('[data-ik-cost]').textContent = fmt(cost(k));
        c.querySelector('[data-ik-buy]').disabled = s.glow < cost(k);
      });
      const p = cards.prestige;
      p.querySelector('[data-ik-level]').textContent = String(s.embers);
      p.querySelector('[data-ik-cost]').textContent = fmt(prestigeCost());
      p.querySelector('[data-ik-buy]').disabled = s.glow < prestigeCost();
    };

    const pop = (x, y, text) => {
      const el = document.createElement('span');
      el.className = 'ik-lantern-jar-secret-shop__pop';
      el.textContent = '+' + text;
      el.style.left = Math.max(0, Math.min(w - 40, x)) + 'px';
      el.style.top = Math.max(0, y) + 'px';
      meadow.appendChild(el);
      setTimeout(() => el.remove(), 900);
    };

    const catchFly = (f) => {
      const i = flies.indexOf(f);
      if (i < 0) return;
      flies.splice(i, 1);
      f.el.remove();
      const gain = value() * (f.gold ? 10 : 1);
      s.glow += gain;
      pop(f.x, f.y, fmt(gain));
      if (f.gold) say('A golden one! +' + fmt(gain) + ' glow.');
      ui();
    };

    const spawn = () => {
      const gold = Math.random() < Math.min(0.5, 0.03 + 0.04 * s.lure) && s.lure > 0;
      const el = document.createElement('button');
      el.type = 'button';
      el.tabIndex = -1;
      el.setAttribute('aria-hidden', 'true');
      el.className = 'ik-lantern-jar-secret-shop__fly' + (gold ? ' ik-lantern-jar-secret-shop__fly--gold' : '');
      el.style.setProperty('--ik-d', (-Math.random() * 1.6).toFixed(2) + 's');
      const f = {
        el, gold,
        x: Math.random() * (w - 40) + 6, y: Math.random() * (h * 0.7) + 10,
        vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 22, life: 24,
      };
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); catchFly(f); });
      meadow.appendChild(el);
      flies.push(f);
      place(f);
    };
    const place = (f) => { f.el.style.transform = 'translate(' + f.x.toFixed(1) + 'px,' + f.y.toFixed(1) + 'px)'; };

    let acc = 0;
    let autoAcc = 0;
    let uiAcc = 0;
    const step = (dt) => {
      acc += dt * 0.55 * (1 + 0.45 * s.spawn);
      while (acc >= 1) { acc -= 1; if (flies.length < max) spawn(); }
      autoAcc += dt;
      while (autoAcc >= 1) {
        autoAcc -= 1;
        for (let n = 0; n < s.auto && flies.length; n += 1) catchFly(flies[Math.floor(Math.random() * flies.length)]);
      }
      const lx = w / 2 - 14;
      const ly = h * 0.8;
      for (let i = flies.length - 1; i >= 0; i -= 1) {
        const f = flies[i];
        f.life -= dt;
        if (f.life <= 0) { flies.splice(i, 1); f.el.remove(); continue; }
        if (!reduce.matches) {
          f.vx += (Math.random() - 0.5) * 60 * dt + (lx - f.x) * 0.05 * s.lure * dt;
          f.vy += (Math.random() - 0.5) * 50 * dt + (ly - f.y) * 0.05 * s.lure * dt;
          f.vx = Math.max(-40, Math.min(40, f.vx));
          f.vy = Math.max(-30, Math.min(30, f.vy));
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          if (f.x < 0 || f.x > w - 28) f.vx *= -1;
          if (f.y < 0 || f.y > h - 40) f.vy *= -1;
          f.x = Math.max(0, Math.min(w - 28, f.x));
          f.y = Math.max(0, Math.min(h - 40, f.y));
          place(f);
        }
      }
      uiAcc += dt;
      if (uiAcc > 0.25) { uiAcc = 0; ui(); save(); }
    };

    let raf = 0;
    let last = 0;
    const frame = (t) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      step(dt);
      raf = requestAnimationFrame(frame);
    };
    const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const halt = () => { cancelAnimationFrame(raf); raf = 0; };
    document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); else run(); });

    q('[data-ik-net]').addEventListener('click', () => {
      if (!flies.length) { say('The net comes up empty. Wait a moment.'); return; }
      catchFly(flies[0]);
    });

    ['auto', 'spawn', 'mult', 'lure'].forEach((k) => {
      cards[k].querySelector('[data-ik-buy]').addEventListener('click', () => {
        const c = cost(k);
        if (s.glow < c) return;
        s.glow -= c;
        s[k] += 1;
        say('Bought level ' + s[k] + '.');
        ui(); save();
      });
    });
    cards.prestige.querySelector('[data-ik-buy]').addEventListener('click', () => {
      const c = prestigeCost();
      if (s.glow < c) return;
      s = Object.assign(fresh(), { embers: s.embers + 1 });
      say('The lantern is rekindled. Everything is worth more now.');
      ui(); save();
    });
    q('[data-ik-reset]').addEventListener('click', () => { s = fresh(); say('Fresh meadow. Fresh start.'); ui(); save(); });

    window.addEventListener('resize', measure);
    measure();
    ui();
    for (let n = 0; n < 4; n += 1) spawn();
    run();
  });
})();
