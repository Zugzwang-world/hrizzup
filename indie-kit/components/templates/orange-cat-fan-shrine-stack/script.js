(() => {
  'use strict';
  const KEY = 'ik:orange-cat-fan-shrine-stack';
  const load = (name) => {
    try { return localStorage.getItem(KEY + ':' + name); } catch (err) { return null; }
  };
  const save = (name, value) => {
    try { localStorage.setItem(KEY + ':' + name, String(value)); } catch (err) { /* private mode */ }
  };
  const MOODS = ['watching for the 6:40', 'sniffing a mooring rope', 'greeting the passengers', 'counting gulls (badly)', 'checking the gangplank', 'helping at the ticket hatch', 'waving the last ferry off'];

  document.querySelectorAll('.ik-orange-cat-fan-shrine-stack').forEach((root) => {
    // Mood poke.
    const mood = root.querySelector('.ik-orange-cat-fan-shrine-stack__mood-text');
    const poke = root.querySelector('[data-ik-action="mood"]');
    let m = parseInt(load('mood'), 10);
    if (Number.isNaN(m)) m = 0;
    if (mood) mood.textContent = MOODS[m % MOODS.length];
    if (poke && mood) {
      poke.addEventListener('click', () => {
        m = (m + 1) % MOODS.length;
        mood.textContent = MOODS[m];
        save('mood', m);
      });
    }

    // Clap button.
    const clap = root.querySelector('.ik-orange-cat-fan-shrine-stack__clap');
    const count = root.querySelector('.ik-orange-cat-fan-shrine-stack__clap-count');
    let claps = parseInt(load('claps'), 10);
    if (Number.isNaN(claps)) claps = 2318;
    if (count) count.textContent = String(claps);
    if (clap && count) {
      clap.addEventListener('click', () => {
        claps += 1;
        count.textContent = String(claps);
        save('claps', claps);
        clap.dataset.ikHit = 'true';
        setTimeout(() => { clap.dataset.ikHit = 'false'; }, 140);
      });
    }

    // Dress-up toy.
    const dress = root.querySelector('.ik-orange-cat-fan-shrine-stack__dress');
    if (dress) {
      const items = ['hat', 'glasses', 'scarf'];
      const buttons = [...dress.querySelectorAll('[data-ik-item]')];
      const paint = () => {
        buttons.forEach((b) => {
          const item = b.dataset.ikItem;
          if (item === 'reset') return;
          b.setAttribute('aria-pressed', String(dress.dataset['ik' + item[0].toUpperCase() + item.slice(1)] === 'on'));
        });
      };
      const saved = (load('dress') || '').split(',');
      items.forEach((it) => { dress.dataset['ik' + it[0].toUpperCase() + it.slice(1)] = saved.includes(it) ? 'on' : 'off'; });
      paint();
      buttons.forEach((b) => b.addEventListener('click', () => {
        const item = b.dataset.ikItem;
        if (item === 'reset') {
          items.forEach((it) => { dress.dataset['ik' + it[0].toUpperCase() + it.slice(1)] = 'off'; });
        } else {
          const k = 'ik' + item[0].toUpperCase() + item.slice(1);
          dress.dataset[k] = dress.dataset[k] === 'on' ? 'off' : 'on';
        }
        paint();
        save('dress', items.filter((it) => dress.dataset['ik' + it[0].toUpperCase() + it.slice(1)] === 'on').join(','));
      }));
    }

    // Chat box.
    const form = root.querySelector('.ik-orange-cat-fan-shrine-stack__chat-form');
    const msgs = root.querySelector('.ik-orange-cat-fan-shrine-stack__msgs');
    const input = root.querySelector('.ik-orange-cat-fan-shrine-stack__input');
    if (form && msgs && input) {
      const add = (text) => {
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = 'you: ';
        li.append(b, document.createTextNode(text));
        msgs.appendChild(li);
        msgs.scrollTop = msgs.scrollHeight;
      };
      let stored = [];
      try { stored = JSON.parse(load('chat')) || []; } catch (err) { stored = []; }
      stored.forEach(add);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        add(text);
        stored.push(text);
        save('chat', JSON.stringify(stored.slice(-10)));
        input.value = '';
      });
    }
  });
})();
