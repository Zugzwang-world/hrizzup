(() => {
  'use strict';
  const P = 'ik-dialog-confirm-yes-no';
  const REPLIES = {
    yes: 'Yay!! (\u2267\u25BD\u2266) You have excellent taste. Have a star: \u2605',
    no: 'Oh. Okay. (\uFF61\u2022\u0301\uFE3F\u2022\u0300\uFF61) I will try harder. Maybe more sparkles.',
    tired: '...fine, you caught me. (\u2299_\u2299) The No button gets tired. Choose again?',
  };

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const arena = root.querySelector(`.${P}__arena`);
    const no = root.querySelector(`.${P}__btn--no`);
    const result = root.querySelector(`.${P}__result`);
    const reply = root.querySelector(`.${P}__reply`);
    const again = root.querySelector(`.${P}__btn--again`);
    const main = root.querySelector(`.${P}__main`);
    if (!arena || !no || !result || !reply || !again) return;

    const max = Math.max(0, parseInt(root.dataset.ikDodges, 10) || 0);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let dodges = 0;

    const dodge = () => {
      if (calm.matches || dodges >= max) return;
      dodges += 1;
      const room = arena.getBoundingClientRect();
      const me = no.getBoundingClientRect();
      const baseLeft = me.left - (Number(no.dataset.dx) || 0);
      const baseTop = me.top - (Number(no.dataset.dy) || 0);
      const targetLeft = room.left + Math.random() * Math.max(1, room.width - me.width);
      const targetTop = room.top + Math.random() * Math.max(1, room.height - me.height);
      const dx = Math.round(targetLeft - baseLeft);
      const dy = Math.round(targetTop - baseTop);
      no.dataset.dx = String(dx);
      no.dataset.dy = String(dy);
      no.style.transform = `translate(${dx}px, ${dy}px)`;
    };

    const answer = (kind) => {
      arena.hidden = true;
      result.hidden = false;
      reply.textContent = REPLIES[kind];
      if (main) main.hidden = true;
      again.focus();
    };

    no.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse') dodge(); });
    no.addEventListener('pointerdown', (ev) => { if (ev.pointerType === 'touch' && dodges < max && !calm.matches) { ev.preventDefault(); dodge(); } });
    arena.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-ik-answer]');
      if (!b || !arena.contains(b)) return;
      answer(b.dataset.ikAnswer === 'yes' ? 'yes' : 'no');
    });
    again.addEventListener('click', () => {
      dodges = 0;
      delete no.dataset.dx;
      delete no.dataset.dy;
      no.style.transform = '';
      arena.hidden = false;
      result.hidden = true;
      if (main) main.hidden = false;
      arena.querySelector('[data-ik-answer="yes"]').focus();
    });
  });
})();
