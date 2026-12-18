(() => {
  'use strict';
  const KEY = 'ik:os-window-idle-shop';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BASE = { auto: 25, spawn: 15, mult: 40, lure: 60 };
  const MAX = { auto: 12, spawn: 8, mult: 20, lure: 8 };
  const PRESTIGE_AT = 2000;

  document.querySelectorAll('.ik-os-window-idle-shop').forEach((root) => {
    const $ = (s) => root.querySelector(s);
    const $$ = (s) => Array.from(root.querySelectorAll(s));
    const P = 'ik-os-window-idle-shop';
    let s = { glow: 0, lv: { auto: 0, spawn: 0, mult: 0, lure: 0 }, stars: 0, done: [] };
    try { const saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved && saved.lv) s = Object.assign(s, saved); } catch (e) { /* fresh start */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ } };

    const tank = $('[data-tank]'); const glowEl = $('[data-glow]'); const rateEl = $('[data-rate]');
    const toast = $('[data-toast]'); const address = $('[data-address]');
    const perClick = () => Math.floor((1 + s.lv.mult) * (1 + s.stars * 0.25));
    const cost = (k) => Math.ceil(BASE[k] * Math.pow(1.6, s.lv[k]));
    const say = (t) => { toast.textContent = t; window.clearTimeout(say.t); say.t = window.setTimeout(() => { toast.textContent = ''; }, 2600); };

    const award = (id) => {
      if (s.done.includes(id)) return;
      s.done.push(id); save(); paint();
      const li = $('[data-ach="' + id + '"]'); say('Achievement: ' + (li ? li.textContent.replace('\u2605 ', '') : id));
    };
    const paint = () => {
      glowEl.textContent = Math.floor(s.glow).toLocaleString();
      rateEl.textContent = '(' + perClick() + ' per lantern' + (s.lv.auto ? ', +' + s.lv.auto + '/s helpers' : '') + (s.stars ? ', ' + s.stars + ' stars' : '') + ')';
      ['auto', 'spawn', 'mult', 'lure'].forEach((k) => {
        const b = $('[data-buy="' + k + '"]'); const maxed = s.lv[k] >= MAX[k];
        $('[data-cost="' + k + '"]').textContent = maxed ? 'MAX' : Math.floor(cost(k)) + ' glow';
        b.disabled = maxed || s.glow < cost(k);
        b.querySelector('b').textContent = { auto: 'Auto-collect', spawn: 'Spawn rate', mult: 'Multiplier', lure: 'Lure' }[k] + ' (Lv ' + s.lv[k] + ')';
      });
      const pb = $('[data-buy="prestige"]');
      $('[data-cost="prestige"]').textContent = s.glow >= PRESTIGE_AT ? '+1 star' : PRESTIGE_AT + ' glow';
      pb.disabled = s.glow < PRESTIGE_AT;
      $$('[data-ach]').forEach((li) => { if (s.done.includes(li.dataset.ach)) li.setAttribute('data-done', ''); else li.removeAttribute('data-done'); });
    };

    const gain = (n, x, y) => {
      s.glow += n; paint();
      if (s.glow >= 1) award('first');
      if (s.glow >= 100) award('hundred');
      if (x !== undefined) {
        const pop = document.createElement('span'); pop.className = P + '__pop'; pop.textContent = '+' + n;
        pop.style.left = x + 'px'; pop.style.top = y + 'px'; tank.append(pop);
        window.setTimeout(() => pop.remove(), 850);
      }
    };

    const spawn = () => {
      if (tank.querySelectorAll('.' + P + '__lantern').length >= 8) return;
      const gold = Math.random() < 0.04 + s.lv.lure * 0.04;
      const b = document.createElement('button');
      b.type = 'button'; b.className = P + '__lantern' + (gold ? ' ' + P + '__lantern--gold' : '');
      b.setAttribute('aria-label', gold ? 'Collect gold lantern' : 'Collect lantern');
      const w = Math.max(60, tank.clientWidth - 50);
      b.style.left = Math.floor(Math.random() * w) + 'px'; b.style.top = (130 + Math.floor(Math.random() * 100)) + 'px';
      b.style.setProperty('--ik-life', (reduce ? 8 : 6 + Math.random() * 4).toFixed(1) + 's');
      const kill = () => b.remove();
      b.addEventListener('animationend', (e) => { if (e.animationName.indexOf('drift') > -1) kill(); });
      if (reduce) window.setTimeout(kill, 8000);
      b.addEventListener('click', () => {
        const n = perClick() * (gold ? 5 : 1);
        gain(n, b.offsetLeft, b.offsetTop); if (gold) award('gold'); kill();
      });
      tank.append(b);
    };

    $$('[data-buy]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.buy;
      if (k === 'prestige') {
        if (s.glow < PRESTIGE_AT) return;
        s.stars += 1; s.glow = 0; s.lv = { auto: 0, spawn: 0, mult: 0, lure: 0 };
        tank.textContent = ''; award('star'); say('You earned a star! Everything resets, glow is brighter.'); save(); paint(); return;
      }
      if (s.lv[k] >= MAX[k] || s.glow < cost(k)) return;
      s.glow -= cost(k); s.lv[k] += 1; if (k === 'auto') award('helper'); save(); paint();
    }));

    // Main loop: spawn and auto-collect. Stops while the tab is hidden.
    let acc = 0; let autoAcc = 0;
    window.setInterval(() => {
      if (document.hidden) return;
      acc += 250; autoAcc += 250;
      if (acc >= 1800 - s.lv.spawn * 170) { acc = 0; spawn(); }
      if (autoAcc >= 1000) { autoAcc = 0; if (s.lv.auto) gain(s.lv.auto * perClick()); save(); }
    }, 250);
    spawn(); spawn();

    // Trophies window and updates search
    const tw = $('[data-trophies]'); const close = $('[data-close]');
    if (close) close.addEventListener('click', () => { tw.hidden = true; });
    const search = $('[data-search]');
    if (search) search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      $$('[data-updates] li').forEach((li) => { li.hidden = q !== '' && li.textContent.toLowerCase().indexOf(q) < 0; });
    });

    // Fake browser toolbar: back and forward step through the page's sections.
    const pages = [['home', '#ik-os-home'], ['shop', '#ik-os-shop'], ['updates', '#ik-os-updates']];
    let at = 0;
    const go = (n) => {
      at = Math.max(0, Math.min(pages.length - 1, n));
      address.textContent = 'lantern-cove/' + pages[at][0];
      const target = $(pages[at][1]); if (target) target.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    };
    $$('[data-tool]').forEach((b) => b.addEventListener('click', () => {
      const t = b.dataset.tool;
      if (t === 'back') go(at - 1);
      else if (t === 'forward') go(at + 1);
      else if (t === 'tab') say('Opened in a new tab (pretend).');
      else if (t === 'save') say('Saved tank.png to Downloads (pretend).');
      else if (t === 'copy') {
        const text = address.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => say('Address copied.'), () => say('Copy blocked by the browser.'));
        else say('Copy blocked by the browser.');
      }
    }));

    // Music gate and the hidden player
    let ctx = null; let timer = null; let i = 0;
    const NOTES = [0, 3, 7, 10, 7, 3, 5, 8, 12, 8, 5, 3];
    const startMusic = () => {
      try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return false; }
      window.clearInterval(timer);
      timer = window.setInterval(() => {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = 196 * Math.pow(2, NOTES[i++ % NOTES.length] / 12);
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
        o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.75);
      }, 480);
      return true;
    };
    const stopMusic = () => { window.clearInterval(timer); timer = null; };
    const pbtn = $('[data-player]');
    const setPlayer = (on) => { pbtn.setAttribute('aria-pressed', String(on)); pbtn.innerHTML = on ? '&#10074;&#10074; pause' : '&#9654; play'; };
    pbtn.addEventListener('click', () => { if (timer !== null) { stopMusic(); setPlayer(false); } else if (startMusic()) setPlayer(true); });
    const gateState = $('[data-gate-state]');
    $$('[data-gate]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.gate === 'yes') { if (startMusic()) { setPlayer(true); gateState.textContent = 'music on. enjoy.'; } }
      else { stopMusic(); setPlayer(false); gateState.textContent = 'silent mode. cosy too.'; }
    }));
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer !== null) { stopMusic(); setPlayer(false); } });

    paint();
  });
})();
