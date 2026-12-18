(() => {
  'use strict';
  const KEY = 'ik:pet-rock';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  document.querySelectorAll('.ik-pet-rock').forEach((root) => {
    const name = root.dataset.ikName || 'Rocky';
    const rock = root.querySelector('.ik-pet-rock__rock');
    const bubble = root.querySelector('.ik-pet-rock__bubble');
    const moodEl = root.querySelector('.ik-pet-rock__mood');
    const bondEl = root.querySelector('.ik-pet-rock__bond');
    let st = { bond: 0, mood: 'content', pokes: 0 };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved.bond === 'number') st = Object.assign(st, saved);
    } catch (err) { /* ignore */ }

    const say = {
      pet: [`${name} does not move. This is love.`, `${name} feels it, deep in the quartz.`, 'A tiny pebble of joy.'],
      talk: [`${name} listens. ${name} always listens.`, `${name} has heard worse.`, `You told ${name} everything. ${name} told nobody.`, `${name} nods. Or settled slightly.`],
      polish: ['Gleaming. Terribly vain now.', `${name} has never looked so smooth.`],
      poke: [`${name} is very, very still. Angrily.`, 'Rude.', `${name} will remember this for 400 million years.`],
      reset: [`A new rock! Say hello to ${name}.`],
      idle: [`${name} is thinking about nothing.`, `${name} is sitting. Excellent sitting.`],
    };
    const clamp = (n) => Math.max(0, Math.min(100, n));
    const show = (text) => { bubble.textContent = text; };
    const render = () => {
      rock.dataset.mood = st.mood;
      moodEl.textContent = st.mood;
      bondEl.textContent = String(st.bond);
      try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (err) { /* ignore */ }
    };
    const animate = (cls) => {
      if (reduce) return;
      rock.classList.remove('is-wobble', 'is-hop');
      void rock.offsetWidth;
      rock.classList.add(cls);
    };

    const act = (name2) => {
      if (name2 === 'pet') {
        st.bond = clamp(st.bond + 6);
        st.pokes = Math.max(0, st.pokes - 1);
        st.mood = st.bond > 80 ? 'ecstatic' : 'content';
        animate('is-wobble');
      } else if (name2 === 'talk') {
        st.bond = clamp(st.bond + 3);
        st.mood = st.bond > 50 ? 'thoughtful' : 'sleepy';
      } else if (name2 === 'polish') {
        st.bond = clamp(st.bond + 4);
        st.mood = 'shiny';
        animate('is-hop');
      } else if (name2 === 'poke') {
        st.pokes += 1;
        st.bond = clamp(st.bond - 8);
        st.mood = 'grumpy';
        animate('is-wobble');
      } else if (name2 === 'reset') {
        st = { bond: 0, mood: 'content', pokes: 0 };
      }
      show(pick(say[name2]));
      render();
    };

    root.addEventListener('click', (ev) => {
      if (ev.target.closest('.ik-pet-rock__rock')) { act('pet'); return; }
      const b = ev.target.closest('[data-act]');
      if (b) act(b.dataset.act);
    });

    show(pick(say.idle));
    render();
  });
})();
