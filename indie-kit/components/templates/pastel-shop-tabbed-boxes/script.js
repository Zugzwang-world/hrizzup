(() => {
  'use strict';
  const KEY = 'ik:pastel-shop-tabbed-boxes';
  const P = 'ik-pastel-shop-tabbed-boxes';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const HUES = ['#ff8fb8', '#b9a2f5', '#7fd6ac', '#f5c84c', '#7cc4f5'];

  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { return {}; }
  };
  const save = (data) => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (err) { /* private mode */ }
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    const state = load();

    // falling butterflies
    const fx = root.querySelector('.' + P + '__fx');
    const count = parseInt(root.dataset.ikButterflies, 10) || 12;
    if (fx && !reduce.matches) {
      for (let i = 0; i < count; i += 1) {
        const b = document.createElement('span');
        b.className = P + '__fall';
        b.style.left = (4 + (i * 97) / count + (i % 3) * 2) + '%';
        b.style.setProperty('--ik-size', (16 + (i * 7) % 14) + 'px');
        b.style.setProperty('--ik-dur', (11 + (i * 5) % 9) + 's');
        b.style.setProperty('--ik-del', '-' + ((i * 3.7) % 14).toFixed(1) + 's');
        b.style.setProperty('--ik-hue', HUES[i % HUES.length]);
        b.innerHTML = '<svg viewBox="0 0 16 16"><use href="#ik-psb-butterfly"/></svg>';
        fx.appendChild(b);
      }
    }

    // tabs jump to boxes
    const tabs = [...root.querySelectorAll('.' + P + '__tab')];
    const sections = new Map([...root.querySelectorAll('[data-ik-section]')].map((s) => [s.dataset.ikSection, s]));
    const mark = (name) => {
      tabs.forEach((t) => {
        const on = t.dataset.ikTarget === name;
        t.classList.toggle('is-current', on);
        if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
      });
    };
    tabs.forEach((tab) => tab.addEventListener('click', (e) => {
      e.preventDefault();
      const box = sections.get(tab.dataset.ikTarget);
      if (!box) return;
      mark(tab.dataset.ikTarget);
      box.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
      box.classList.remove('is-flash');
      void box.offsetWidth;
      box.classList.add('is-flash');
    }));

    // view demo toggles a wireframe on the card
    root.querySelectorAll('[data-ik-demo]').forEach((link) => link.addEventListener('click', (e) => {
      e.preventDefault();
      const item = link.closest('.' + P + '__item');
      const on = item.classList.toggle('is-demo');
      link.textContent = on ? 'close demo' : 'view demo';
    }));

    // follow button
    const num = root.querySelector('[data-ik-followers]');
    const follow = root.querySelector('[data-ik-follow]');
    if (num && follow) {
      const base = parseInt(num.textContent, 10) || 0;
      const paint = () => {
        num.textContent = String(base + (state.follow ? 1 : 0));
        follow.setAttribute('aria-pressed', state.follow ? 'true' : 'false');
        follow.textContent = state.follow ? 'following!' : '+ follow';
      };
      paint();
      follow.addEventListener('click', () => { state.follow = !state.follow; save(state); paint(); });
    }

    // contact form
    const form = root.querySelector('[data-ik-form]');
    const sent = root.querySelector('[data-ik-sent]');
    if (form && sent) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        sent.hidden = false;
        form.reset();
      });
    }

    // poll
    const poll = root.querySelector('[data-ik-poll]');
    const out = root.querySelector('[data-ik-results]');
    if (poll && out) {
      const labels = [...poll.querySelectorAll('label')].map((l) => l.textContent.trim());
      const base = [41, 63, 22];
      const show = () => {
        const votes = base.map((n, i) => n + (state.pollVotes ? state.pollVotes[i] : 0));
        const total = votes.reduce((a, b) => a + b, 0);
        out.innerHTML = '';
        votes.forEach((v, i) => {
          const pct = Math.round((v / total) * 100);
          const li = document.createElement('li');
          const name = document.createElement('b');
          name.textContent = labels[i];
          const bar = document.createElement('span');
          const fill = document.createElement('i');
          fill.style.width = pct + '%';
          bar.appendChild(fill);
          const pc = document.createElement('em');
          pc.textContent = pct + '%';
          li.append(name, bar, pc);
          out.appendChild(li);
        });
        out.hidden = false;
      };
      if (state.pollVotes) show();
      poll.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!state.pollVotes) state.pollVotes = [0, 0, 0];
        const pick = poll.querySelector('input:checked');
        if (pick) state.pollVotes[parseInt(pick.value, 10)] += 1;
        save(state);
        show();
      });
      poll.querySelector('[data-ik-poll-reset]').addEventListener('click', () => {
        delete state.pollVotes;
        save(state);
        out.hidden = true;
        out.innerHTML = '';
      });
    }

    // effect switches
    root.querySelectorAll('[data-ik-toggle]').forEach((btn) => {
      const kind = btn.dataset.ikToggle;
      const apply = () => {
        const on = state['no_' + kind] !== true;
        root.classList.toggle('is-no-' + kind, !on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.textContent = (kind === 'fx' ? 'butterflies' : 'scanlines') + ': ' + (on ? 'on' : 'off');
      };
      apply();
      btn.addEventListener('click', () => {
        state['no_' + kind] = state['no_' + kind] !== true;
        save(state);
        apply();
      });
    });
  });
})();
