(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.ik-gothic-village-button-grid-hub').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const P = 'ik-gothic-village-button-grid-hub__';
    // moon phase
    const phases = [['🌑', 'new moon'], ['🌒', 'waxing crescent'], ['🌓', 'first quarter'], ['🌔', 'waxing gibbous'], ['🌕', 'full moon'], ['🌖', 'waning gibbous'], ['🌗', 'last quarter'], ['🌘', 'waning crescent']];
    const days = (Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
    const age = ((days % 29.530588) + 29.530588) % 29.530588;
    const ph = phases[Math.floor((age / 29.530588) * 8 + 0.5) % 8];
    q('.' + P + 'moonicon').textContent = ph[0];
    q('.' + P + 'moonname').textContent = ph[1] + ', day ' + Math.floor(age + 1);
    // pets
    const fed = {};
    const msg = q('.' + P + 'petmsg');
    root.querySelectorAll('[data-pet]').forEach((b) => {
      b.addEventListener('click', () => {
        const n = b.dataset.pet;
        fed[n] = (fed[n] || 0) + 1;
        b.classList.remove('is-fed'); void b.offsetWidth; b.classList.add('is-fed');
        msg.textContent = n + ' munches happily (fed ' + fed[n] + ' time' + (fed[n] > 1 ? 's' : '') + '). ' + b.dataset.icon;
      });
    });
    // mood
    const sel = q('select');
    sel.addEventListener('change', () => { q('.' + P + 'moodout').textContent = 'Currently: ' + sel.value + ' 🕯'; });
    // chat
    const list = q('.' + P + 'chat ul');
    const key = 'ik:gothic-village-button-grid-hub';
    let msgs = ['Mothgirl: love the new cage!', 'Ned: the moon looks great'];
    try { const s = JSON.parse(localStorage.getItem(key)); if (Array.isArray(s)) msgs = s; } catch (e) { /* ignore */ }
    const draw = () => { list.textContent = ''; msgs.forEach((m) => { const li = document.createElement('li'); li.textContent = m; list.appendChild(li); }); list.scrollTop = list.scrollHeight; };
    draw();
    const form = q('.' + P + 'chat form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = form.querySelector('input');
      const t = inp.value.trim();
      if (!t) return;
      msgs.push('You: ' + t); msgs = msgs.slice(-12); inp.value = ''; draw();
      try { localStorage.setItem(key, JSON.stringify(msgs)); } catch (e2) { /* ignore */ }
    });
    // cursor cat
    const cat = q('.' + P + 'cat');
    const cb = q('.' + P + 'neko input');
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      root.style.setProperty('--ik-x', x + 'px'); root.style.setProperty('--ik-y', y + 'px');
      raf = (Math.abs(tx - x) + Math.abs(ty - y) > 0.5) ? requestAnimationFrame(tick) : 0;
    };
    const move = (e) => {
      tx = e.clientX + 12; ty = e.clientY + 12;
      if (reduce) { x = tx; y = ty; root.style.setProperty('--ik-x', x + 'px'); root.style.setProperty('--ik-y', y + 'px'); } else if (!raf) raf = requestAnimationFrame(tick);
    };
    cb.addEventListener('change', () => {
      cat.hidden = !cb.checked;
      if (cb.checked) window.addEventListener('pointermove', move); else window.removeEventListener('pointermove', move);
    });
  });
})();
