(() => {
  'use strict';
  const NAME = 'ik-crt-cafe-two-column';
  const KEY = 'ik:crt-cafe-two-column';
  const store = {
    get(k) { try { return localStorage.getItem(KEY + ':' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(KEY + ':' + k, v); } catch (e) { /* private mode */ } }
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MYSTERY = [
    'this door is still being painted. come back later?',
    'shh. the room behind this one is asleep.',
    'locked. the key is somewhere in the gallery, probably.'
  ];
  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  // a slow pentatonic loop: [semitones above A3, beats]
  const TUNE = [[0, 2], [7, 1], [12, 1], [10, 2], [7, 2], [3, 1], [5, 1], [7, 2], [0, 2], [3, 2], [5, 1], [3, 1], [0, 4]];

  document.querySelectorAll('.' + NAME).forEach((root) => {
    /* scanlines toggle */
    const crtBtn = root.querySelector('[data-ik-crt]');
    const setCrt = (on) => {
      root.classList.toggle(NAME + '--crt', on);
      if (crtBtn) {
        crtBtn.setAttribute('aria-pressed', String(on));
        crtBtn.textContent = 'scanlines: ' + (on ? 'on' : 'off');
      }
    };
    setCrt(store.get('crt') !== 'off' && root.dataset.ikCrt !== 'off');
    if (crtBtn) {
      crtBtn.addEventListener('click', () => {
        const on = !root.classList.contains(NAME + '--crt');
        setCrt(on);
        store.set('crt', on ? 'on' : 'off');
      });
    }

    /* mystery links */
    const navNote = root.querySelector('.' + NAME + '__nav-note');
    let m = 0;
    root.querySelectorAll('[data-ik-mystery]').forEach((link) => {
      link.addEventListener('click', (ev) => {
        ev.preventDefault();
        if (navNote) navNote.textContent = MYSTERY[m % MYSTERY.length];
        m += 1;
      });
    });

    /* in-store music, synthesized, only after a click */
    const playBtn = root.querySelector('[data-ik-play]');
    let ctx = null;
    let master = null;
    let timer = 0;
    let step = 0;
    const beat = 0.42;
    const note = (semi, len) => {
      const t = ctx.currentTime + 0.02;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'triangle';
      osc.frequency.value = 220 * Math.pow(2, semi / 12);
      filter.type = 'lowpass';
      filter.frequency.value = 1400;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.5, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + len * beat * 1.6);
      osc.connect(filter).connect(gain).connect(master);
      osc.start(t);
      osc.stop(t + len * beat * 1.7);
    };
    const tick = () => {
      const [semi, len] = TUNE[step % TUNE.length];
      note(semi, len);
      step += 1;
      timer = window.setTimeout(tick, len * beat * 1000);
    };
    const stop = () => {
      window.clearTimeout(timer);
      timer = 0;
      if (ctx) ctx.suspend();
      root.classList.remove(NAME + '--playing');
      playBtn.setAttribute('aria-pressed', 'false');
      playBtn.textContent = '▶ play softly';
    };
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (timer) { stop(); return; }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { playBtn.textContent = 'no sound here, sorry'; return; }
        if (!ctx) {
          ctx = new AC();
          master = ctx.createGain();
          master.gain.value = 0.12;
          master.connect(ctx.destination);
        }
        ctx.resume();
        root.classList.add(NAME + '--playing');
        playBtn.setAttribute('aria-pressed', 'true');
        playBtn.textContent = '❚❚ pause';
        tick();
      });
    }

    /* calendar */
    const body = root.querySelector('.' + NAME + '__grid tbody');
    const label = root.querySelector('.' + NAME + '__month');
    const marked = (root.dataset.ikMarked || '').split(',').map(Number).filter(Boolean);
    const today = new Date();
    let view = new Date(today.getFullYear(), today.getMonth(), 1);
    const draw = () => {
      if (!body) return;
      const y = view.getFullYear();
      const mo = view.getMonth();
      const first = new Date(y, mo, 1).getDay();
      const days = new Date(y, mo + 1, 0).getDate();
      if (label) label.textContent = y + '年' + (mo + 1) + '月 · ' + MONTHS[mo];
      body.textContent = '';
      let row = document.createElement('tr');
      for (let i = 0; i < first; i += 1) row.appendChild(document.createElement('td'));
      for (let d = 1; d <= days; d += 1) {
        const cell = document.createElement('td');
        cell.textContent = String(d);
        if (marked.includes(d)) cell.setAttribute('data-marked', '');
        if (y === today.getFullYear() && mo === today.getMonth() && d === today.getDate()) cell.setAttribute('aria-current', 'date');
        row.appendChild(cell);
        if (row.children.length === 7) { body.appendChild(row); row = document.createElement('tr'); }
      }
      if (row.children.length) {
        while (row.children.length < 7) row.appendChild(document.createElement('td'));
        body.appendChild(row);
      }
    };
    root.querySelectorAll('[data-ik-cal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        view = new Date(view.getFullYear(), view.getMonth() + Number(btn.dataset.ikCal), 1);
        draw();
      });
    });
    draw();

    /* link-me code copy */
    const copyBtn = root.querySelector('[data-ik-copy]');
    const code = root.querySelector('[data-ik-code]');
    const status = root.querySelector('.' + NAME + '__status');
    if (copyBtn && code) {
      copyBtn.addEventListener('click', () => {
        const done = (msg) => { if (status) status.textContent = msg; };
        const fallback = () => {
          const range = document.createRange();
          range.selectNodeContents(code);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          done('selected: press ctrl+c');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code.textContent).then(() => done('copied ✓'), fallback);
        } else {
          fallback();
        }
      });
    }

    /* chat box: notes stay in this browser only */
    const form = root.querySelector('[data-ik-chat]');
    const list = root.querySelector('.' + NAME + '__notes');
    const addNote = (who, msg) => {
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = who;
      li.appendChild(b);
      li.appendChild(document.createTextNode(msg));
      list.insertBefore(li, list.firstChild);
    };
    let saved = [];
    try { saved = JSON.parse(store.get('notes') || '[]'); } catch (e) { saved = []; }
    if (!Array.isArray(saved)) saved = [];
    if (list) saved.slice().reverse().forEach((n) => { if (n && n.who && n.msg) addNote(String(n.who), String(n.msg)); });
    if (form && list) {
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const who = form.elements.who.value.trim();
        const msg = form.elements.msg.value.trim();
        if (!who || !msg) return;
        addNote(who, msg);
        saved.unshift({ who, msg });
        saved = saved.slice(0, 20);
        store.set('notes', JSON.stringify(saved));
        form.elements.msg.value = '';
        if (!reduce.matches) list.scrollTop = 0;
      });
    }
  });
})();
