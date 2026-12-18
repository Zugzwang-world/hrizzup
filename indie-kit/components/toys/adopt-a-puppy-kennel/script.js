(() => {
  'use strict';
  const KEY = 'ik:adopt-a-puppy-kennel';
  const P = 'ik-adopt-a-puppy-kennel';

  const dogSvg = (coat, patch, mood) => {
    const mouth = mood === 'sad' ? 'M13 42 q5 -5 10 0' : 'M13 37 q5 6 10 0';
    const tongue = mood === 'happy' ? '<path d="M17 39 q2 7 4 0z" fill="#e8667a"/>' : '';
    const brow = mood === 'sad' ? '<path d="M19 21 l5 2 M34 23 l5 -2" stroke="#2a1a14" stroke-width="1.6" fill="none"/>' : '';
    return '<svg viewBox="0 0 80 64" aria-hidden="true">' +
      `<path class="${P}__tail" d="M62 42 q12 -4 10 -20" stroke="${coat}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="40" cy="45" rx="24" ry="13" fill="${coat}"/>` +
      `<g fill="${coat}"><rect x="21" y="50" width="7" height="12" rx="3"/><rect x="31" y="52" width="7" height="10" rx="3"/><rect x="47" y="52" width="7" height="10" rx="3"/><rect x="57" y="50" width="7" height="12" rx="3"/></g>` +
      `<ellipse cx="50" cy="41" rx="9" ry="6" fill="${patch}"/>` +
      `<circle cx="24" cy="29" r="14" fill="${coat}"/>` +
      `<path d="M11 17 q-8 12 0 23 q8 -4 6 -19z" fill="${patch}"/><path d="M35 15 q11 6 4 24 q-9 -2 -9 -17z" fill="${patch}"/>` +
      '<ellipse cx="18" cy="35" rx="9" ry="6.5" fill="#fff6e6"/><circle cx="12" cy="32" r="2.8" fill="#2a1a14"/>' +
      '<circle cx="22" cy="26" r="2.3" fill="#2a1a14"/><circle cx="32" cy="26" r="2.3" fill="#2a1a14"/>' +
      '<circle cx="22.8" cy="25.2" r="0.8" fill="#fff"/><circle cx="32.8" cy="25.2" r="0.8" fill="#fff"/>' +
      `${brow}<path d="${mouth}" stroke="#2a1a14" stroke-width="1.5" fill="none" stroke-linecap="round"/>${tongue}</svg>`;
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    const $ = (s) => root.querySelector(s);
    const pens = [...root.querySelectorAll('.' + P + '__pen')];
    const form = $('.' + P + '__form');
    const yard = $('.' + P + '__yard');
    const dogBox = $('.' + P + '__dog');
    const msg = $('.' + P + '__msg');
    const input = $('.' + P + '__input');
    const bars = { full: $('[data-bar="full"]'), joy: $('[data-bar="joy"]') };
    const tick = Math.max(1000, parseInt(root.dataset.ikTick, 10) || 4000);
    const clamp = (n) => Math.max(0, Math.min(100, n));
    let pick = null;
    let pet = null;
    let timer = null;

    pens.forEach((pen) => {
      pen.querySelector('.' + P + '__pup').innerHTML = dogSvg(pen.dataset.coat, pen.dataset.patch, 'happy');
    });

    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(pet)); } catch (e) { /* private mode */ }
    };
    const say = (t) => { msg.textContent = t; };
    const mood = () => (pet.full < 25 || pet.joy < 25 ? 'sad' : pet.joy > 60 ? 'happy' : 'ok');

    const draw = () => {
      const m = mood();
      dogBox.innerHTML = dogSvg(pet.coat, pet.patch, m);
      dogBox.classList.toggle('is-happy', m === 'happy');
      $('.' + P + '__dogname').textContent = pet.name;
      $('.' + P + '__age').textContent = `Adopted ${pet.days} day${pet.days === 1 ? '' : 's'} of play ago. ${pet.trait}`;
      bars.full.value = pet.full;
      bars.joy.value = pet.joy;
    };

    const stop = () => { clearInterval(timer); timer = null; };
    const decay = (steps) => {
      pet.full = clamp(pet.full - 4 * steps);
      pet.joy = clamp(pet.joy - 3 * steps);
      if (steps === 1) {
        if (pet.full < 25) say(pet.name + "'s tummy is rumbling...");
        else if (pet.joy < 25) say(pet.name + ' is a bit lonely. Maybe a pet?');
      }
    };
    const run = () => {
      stop();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { /* still tick: it is state, not motion */ }
      timer = setInterval(() => {
        if (document.hidden) return;
        decay(1); draw(); save();
      }, tick);
    };

    const show = (adopted) => {
      form.hidden = true;
      yard.hidden = !adopted;
      $('.' + P + '__pens').hidden = adopted;
    };

    pens.forEach((pen) => pen.addEventListener('click', () => {
      pens.forEach((p) => p.setAttribute('aria-pressed', String(p === pen)));
      pick = pen;
      $('.' + P + '__picked').textContent = pen.dataset.name;
      input.value = pen.dataset.name;
      form.hidden = false;
      say(pen.dataset.name + ' wags so hard the pen rattles.');
      input.focus();
      input.select();
    }));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!pick) return;
      pet = {
        name: input.value.trim() || pick.dataset.name, coat: pick.dataset.coat, patch: pick.dataset.patch,
        trait: pick.dataset.trait, full: 70, joy: 75, days: 0,
      };
      save(); show(true); draw(); run();
      say(`Paperwork signed! ${pet.name} is yours now.`);
      yard.querySelector('[data-act="feed"]').focus();
    });

    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'cancel') { form.hidden = true; pens.forEach((p) => p.setAttribute('aria-pressed', 'false')); say('No rush. They will keep waiting.'); return; }
      if (!pet) return;
      if (act === 'feed') {
        if (pet.full > 90) say(pet.name + ' sniffs the bowl and burps politely.');
        else { pet.full = clamp(pet.full + 30); say('Crunch crunch. ' + pet.name + ' licks the bowl clean.'); }
      } else if (act === 'pet') { pet.joy = clamp(pet.joy + 18); say(pet.name + ' leans into your hand.'); }
      else if (act === 'walk') { pet.joy = clamp(pet.joy + 28); pet.full = clamp(pet.full - 12); pet.days += 1; say('A lap round the block. ' + pet.name + ' met a very interesting leaf.'); }
      else if (act === 'return') {
        stop(); pet = null; pick = null;
        try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
        pens.forEach((p) => p.setAttribute('aria-pressed', 'false'));
        show(false); say('Back at the kennel. Four pups are waiting again.');
        return;
      }
      draw(); save();
    });

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && saved.name) {
        pet = saved;
        show(true);
        draw();
        run();
        say('Welcome back! ' + pet.name + ' missed you.');
      }
    } catch (e) { /* ignore */ }
  });
})();
