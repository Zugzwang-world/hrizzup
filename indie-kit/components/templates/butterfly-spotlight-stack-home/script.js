(() => {
  'use strict';
  const KEY = 'ik:butterfly-spotlight-stack-home';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const BUTTERFLIES = [
    { name: 'Lemon Quilted Skipper', span: '3.4 cm', home: 'sunny verges and the edges of allotments', note: 'the pattern on its wings looks like a patchwork blanket, and it sleeps with them folded.', a: '#f2c230', b: '#d98a1c', dot: '#3a2208' },
    { name: 'Bluebell Lantern Wing', span: '5.1 cm', home: 'damp woods in late spring', note: 'its wings catch the light and seem to glow for about a second after it lands.', a: '#6fb3f2', b: '#3c6fc4', dot: '#0d1f4a' },
    { name: 'Rose-Cuff Wanderer', span: '6.8 cm', home: 'coastal paths and cottage gardens', note: 'travels hundreds of kilometres every year and still stops to look at every flower.', a: '#f08fb0', b: '#c24a7d', dot: '#4a0f2a' },
    { name: 'Moss Ribbon Hairstreak', span: '2.6 cm', home: 'old hedges, mostly at dusk', note: 'has a tiny false head on its tail to confuse sleepy birds.', a: '#9bd37a', b: '#4f9a4a', dot: '#173b12' }
  ];
  const MOODS = {
    happy: 'sunny and a bit silly',
    calm: 'calm, like a quiet pond',
    meh: 'meh, but with biscuits',
    tired: 'tired. blanket time',
    sad: 'a little blue. be gentle'
  };

  const load = (k, d) => { try { const v = localStorage.getItem(KEY + ':' + k); return v === null ? d : v; } catch (err) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(KEY + ':' + k, v); } catch (err) { /* private mode */ } };

  document.querySelectorAll('.ik-butterfly-spotlight-stack-home').forEach((root) => {
    const $ = (s) => root.querySelector(s);

    /* LED hit counter: counts visits on this device */
    const led = $('.ik-butterfly-spotlight-stack-home__led');
    if (led) {
      const hits = (parseInt(load('hits', '1204'), 10) || 1204) + 1;
      save('hits', String(hits));
      led.textContent = String(hits).padStart(7, '0');
      led.setAttribute('aria-label', 'visitor number ' + hits);
    }

    /* claps */
    const clap = $('.ik-butterfly-spotlight-stack-home__clap');
    const countEl = $('.ik-butterfly-spotlight-stack-home__clap-count');
    const burst = $('.ik-butterfly-spotlight-stack-home__burst');
    let claps = parseInt(load('claps', '312'), 10) || 312;
    if (countEl) countEl.textContent = String(claps);
    if (clap) {
      clap.addEventListener('click', () => {
        claps += 1;
        save('claps', String(claps));
        countEl.textContent = String(claps);
        if (!reduce.matches && burst) {
          const pop = document.createElement('span');
          pop.className = 'ik-butterfly-spotlight-stack-home__pop';
          pop.textContent = '+1 \u2606';
          pop.style.left = Math.round(Math.random() * 40 - 10) + 'px';
          burst.appendChild(pop);
          setTimeout(() => pop.remove(), 950);
        }
      });
    }

    /* status + mood */
    const statusText = $('.ik-butterfly-spotlight-stack-home__status-text');
    const sForm = $('.ik-butterfly-spotlight-stack-home__status-form');
    const saved = load('status', '');
    if (saved && statusText) statusText.textContent = saved;
    if (sForm) {
      sForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const input = sForm.querySelector('input');
        const v = input.value.trim();
        if (!v) return;
        statusText.textContent = v;
        save('status', v);
        input.value = '';
      });
    }
    const moodBtns = [...root.querySelectorAll('.ik-butterfly-spotlight-stack-home__moods button')];
    const moodName = $('.ik-butterfly-spotlight-stack-home__mood-name');
    const setMood = (m) => {
      if (!MOODS[m]) return;
      moodBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mood === m)));
      moodName.textContent = MOODS[m];
      save('mood', m);
    };
    moodBtns.forEach((b) => b.addEventListener('click', () => setMood(b.dataset.mood)));
    setMood(load('mood', 'happy'));

    /* butterfly of the week */
    let bi = 0;
    const next = $('.ik-butterfly-spotlight-stack-home__next');
    const showFly = (i) => {
      const f = BUTTERFLIES[i];
      root.style.setProperty('--ik-wing-a', f.a);
      root.style.setProperty('--ik-wing-b', f.b);
      root.style.setProperty('--ik-wing-dot', f.dot);
      $('.ik-butterfly-spotlight-stack-home__sp-name').textContent = f.name;
      $('.ik-butterfly-spotlight-stack-home__sp-span').textContent = f.span;
      $('.ik-butterfly-spotlight-stack-home__sp-home').textContent = f.home;
      $('.ik-butterfly-spotlight-stack-home__sp-note').textContent = f.note;
    };
    if (next) next.addEventListener('click', () => { bi = (bi + 1) % BUTTERFLIES.length; showFly(bi); });

    /* to-do list */
    const form = $('.ik-butterfly-spotlight-stack-home__todo-form');
    const list = $('.ik-butterfly-spotlight-stack-home__todo-list');
    const clear = $('.ik-butterfly-spotlight-stack-home__clear');
    let n = 0;
    const refresh = () => { if (clear) clear.hidden = !list.querySelector('input:checked'); };
    const addItem = (text) => {
      const li = document.createElement('li');
      const id = 'ik-butterfly-spotlight-stack-home-t' + (n += 1);
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.id = id;
      const label = document.createElement('label');
      label.setAttribute('for', id);
      const span = document.createElement('span');
      span.textContent = text;
      label.appendChild(span);
      cb.addEventListener('change', refresh);
      li.append(cb, label);
      list.appendChild(li);
    };
    if (form) {
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const input = form.querySelector('input');
        const v = input.value.trim();
        if (!v) return;
        addItem(v);
        input.value = '';
      });
    }
    if (clear) {
      clear.addEventListener('click', () => {
        list.querySelectorAll('input:checked').forEach((cb) => cb.closest('li').remove());
        refresh();
      });
    }
  });
})();
