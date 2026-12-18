(() => {
  'use strict';
  const KEY = 'ik:pink-frog-window-heading-garden';
  const load = (name) => {
    try { return localStorage.getItem(KEY + ':' + name); } catch (err) { return null; }
  };
  const save = (name, value) => {
    try { localStorage.setItem(KEY + ':' + name, String(value)); } catch (err) { /* private mode */ }
  };

  // A tiny save-point chime. Only created after the visitor ticks the box and eats a snack.
  let audio = null;
  const chime = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audio) audio = new AC();
    if (audio.state === 'suspended') audio.resume();
    [660, 880, 1320].forEach((f, i) => {
      const t = audio.currentTime + i * 0.1;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  };

  const FACTS = [
    'a famous pond was drained for a frog-jumping contest and refilled by dinner.',
    'the first teapot with a built-in strainer was patented. tea lovers rejoiced.',
    'a lighthouse keeper recorded 31 days of nothing but fog, and wrote a poem about each.',
    'the city of Lower Bellwether held its first quiet-reading parade.',
    'a very small library opened in a phone box, with room for nine books and one cat.',
    'a night-train conductor started leaving jam sandwiches for the early shift.',
    'the first pink-tiled bakery opened, and the queue went around the block.'
  ];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  document.querySelectorAll('.ik-pink-frog-window-heading-garden').forEach((root) => {
    // Fold / unfold windows with the x glyph.
    root.querySelectorAll('.ik-pink-frog-window-heading-garden__win').forEach((win) => {
      const btn = win.querySelector('.ik-pink-frog-window-heading-garden__close');
      if (!btn) return;
      btn.addEventListener('click', () => {
        const folded = win.dataset.ikFolded === 'true';
        win.dataset.ikFolded = String(!folded);
        btn.setAttribute('aria-expanded', String(folded));
        btn.textContent = folded ? 'x' : '+';
      });
    });

    // Save Point: snacks restore HP.
    const msg = root.querySelector('.ik-pink-frog-window-heading-garden__save-msg');
    const fill = root.querySelector('.ik-pink-frog-window-heading-garden__hp-fill');
    const num = root.querySelector('.ik-pink-frog-window-heading-garden__hp-num');
    const sound = root.querySelector('.ik-pink-frog-window-heading-garden__sound-box');
    let hp = parseInt(load('hp'), 10);
    if (Number.isNaN(hp)) hp = 42;
    const paintHp = () => {
      if (fill) fill.style.width = Math.round((hp / 60) * 100) + '%';
      if (num) num.textContent = hp + '/60';
    };
    paintHp();
    root.querySelectorAll('.ik-pink-frog-window-heading-garden__snack').forEach((b) => {
      b.addEventListener('click', () => {
        const heal = parseInt(b.dataset.ikHeal, 10) || 5;
        const before = hp;
        hp = Math.min(60, hp + heal);
        save('hp', hp);
        paintHp();
        if (msg) {
          msg.textContent = hp === 60 && before === 60
            ? '\u2726 you are already full. the frogs nod approvingly.'
            : '\u2726 you ate the ' + b.dataset.ikName + '. HP +' + (hp - before) + '. game saved!';
        }
        if (sound && sound.checked) chime();
      });
    });

    // Adopts.
    const adoptSaved = (load('adopted') || '').split(',');
    root.querySelectorAll('[data-ik-adopt]').forEach((b) => {
      const li = b.closest('.ik-pink-frog-window-heading-garden__adopt');
      const mark = (taken) => {
        b.disabled = taken;
        b.textContent = taken ? 'adopted!' : 'adopt';
        if (li) li.dataset.ikTaken = String(taken);
      };
      mark(adoptSaved.includes(b.dataset.ikAdopt));
      b.addEventListener('click', () => {
        mark(true);
        const names = [...root.querySelectorAll('[data-ik-adopt]')].filter((x) => x.disabled).map((x) => x.dataset.ikAdopt);
        save('adopted', names.join(','));
      });
    });

    // Poll.
    const form = root.querySelector('.ik-pink-frog-window-heading-garden__poll-form');
    const results = root.querySelector('.ik-pink-frog-window-heading-garden__results');
    if (form && results) {
      const names = [...form.querySelectorAll('.ik-pink-frog-window-heading-garden__opt')].map((l) => l.textContent.trim());
      let votes = [4, 3, 2];
      try {
        const v = JSON.parse(load('votes'));
        if (Array.isArray(v) && v.length === names.length) votes = v;
      } catch (err) { /* keep defaults */ }
      let voted = load('voted') === '1';
      const draw = () => {
        results.textContent = '';
        const total = votes.reduce((a, b) => a + b, 0) || 1;
        votes.forEach((n, i) => {
          const li = document.createElement('li');
          const label = document.createElement('span');
          label.textContent = names[i];
          const count = document.createElement('span');
          count.textContent = Math.round((n / total) * 100) + '% (' + n + ')';
          const bar = document.createElement('span');
          bar.className = 'ik-pink-frog-window-heading-garden__res-bar';
          const f = document.createElement('span');
          f.className = 'ik-pink-frog-window-heading-garden__res-fill';
          f.style.width = Math.round((n / total) * 100) + '%';
          bar.appendChild(f);
          li.append(label, count, bar);
          results.appendChild(li);
        });
      };
      draw();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (voted) return;
        const picked = form.querySelector('input[name="ik-pink-frog-window-heading-garden-poll"]:checked');
        if (!picked) return;
        votes[parseInt(picked.value, 10)] += 1;
        voted = true;
        save('votes', JSON.stringify(votes));
        save('voted', '1');
        draw();
        const b = form.querySelector('button');
        if (b) { b.disabled = true; b.textContent = 'thanks!'; }
      });
      if (voted) {
        const b = form.querySelector('button');
        if (b) { b.disabled = true; b.textContent = 'thanks!'; }
      }
    }

    // On this day.
    const now = new Date();
    const dateEl = root.querySelector('.ik-pink-frog-window-heading-garden__today-date');
    const factEl = root.querySelector('.ik-pink-frog-window-heading-garden__today-fact');
    if (dateEl) dateEl.textContent = MONTHS[now.getMonth()] + ' ' + now.getDate();
    if (factEl) factEl.textContent = 'On this day, long ago, ' + FACTS[(now.getMonth() * 31 + now.getDate()) % FACTS.length];

    // Chat box: messages kept locally.
    const chat = root.querySelector('.ik-pink-frog-window-heading-garden__chat-form');
    const msgs = root.querySelector('.ik-pink-frog-window-heading-garden__msgs');
    if (chat && msgs) {
      const add = (name, text) => {
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = name + ': ';
        li.append(b, document.createTextNode(text));
        msgs.appendChild(li);
        msgs.scrollTop = msgs.scrollHeight;
      };
      let stored = [];
      try { stored = JSON.parse(load('chat')) || []; } catch (err) { stored = []; }
      stored.forEach((m) => add(m[0], m[1]));
      chat.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameIn = chat.querySelector('input[type="text"]');
        const msgIn = chat.querySelectorAll('input[type="text"]')[1];
        const text = (msgIn.value || '').trim();
        if (!text) return;
        const name = (nameIn.value || '').trim() || 'a frog';
        add(name, text);
        stored.push([name, text]);
        save('chat', JSON.stringify(stored.slice(-12)));
        msgIn.value = '';
      });
    }

    // Visitor counter.
    const counter = root.querySelector('[data-ik-counter] .ik-pink-frog-window-heading-garden__counter-digits');
    if (counter) {
      let n = parseInt(load('count'), 10);
      n = Number.isNaN(n) ? 4172 : n;
      n += 1;
      save('count', n);
      counter.textContent = String(n).padStart(6, '0');
    }
  });
})();
