(() => {
  'use strict';
  const KEY = 'ik:password-door';

  // Riddle, accepted answers, hint. Answers are compared in lower case, letters only.
  const RIDDLES = [
    ['Hands but no gloves, a face but no nose; I tick on while everyone sleeps.', ['clock', 'watch', 'aclock'], 'Look at the wall. Or your wrist.'],
    ['I get wetter the more I dry things.', ['towel', 'atowel'], 'Hung up in every bathroom.'],
    ['Say my name and I disappear.', ['silence', 'quiet'], 'The library wants a lot of me.'],
    ['I have a spine and no bones, a hundred stories and no mouth.', ['book', 'abook'], 'Best read under a blanket.']
  ];
  const WRONG = [
    'The door hums, unimpressed.',
    'The little eye above the door narrows.',
    'Knock knock. Nobody home for that answer.',
    'The door sighs a creaky sigh.'
  ];
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, '');

  document.querySelectorAll('.ik-password-door').forEach((root) => {
    const q = (s) => root.querySelector('.ik-password-door__' + s);
    const riddleEl = q('riddle'), msg = q('msg'), count = q('count'), input = q('input'), form = q('form');
    const hintAfter = Math.max(1, parseInt(root.dataset.ikHintAfter, 10) || 2);
    let idx = 0, tries = 0, open = false;

    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) idx = saved % RIDDLES.length;
    } catch (err) { /* ignore */ }

    const setOpen = (v) => {
      open = v;
      root.classList.toggle('ik-password-door--open', v);
      q('secret').setAttribute('aria-hidden', String(!v));
      input.disabled = v;
      q('knock').disabled = v;
    };

    const show = () => {
      riddleEl.textContent = RIDDLES[idx][0];
      tries = 0;
      count.textContent = '0';
      input.value = '';
      setOpen(false);
      msg.textContent = 'The door waits, very patiently.';
      try { localStorage.setItem(KEY, String(idx)); } catch (err) { /* ignore */ }
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (open) return;
      const a = norm(input.value);
      if (!a) { msg.textContent = 'You have to say something first.'; return; }
      if (RIDDLES[idx][1].includes(a)) {
        setOpen(true);
        msg.textContent = 'Click... the door swings open. Come in!';
        return;
      }
      tries += 1;
      count.textContent = String(tries);
      let text = WRONG[(tries - 1) % WRONG.length];
      if (tries >= hintAfter) text += ' Hint: ' + RIDDLES[idx][2];
      msg.textContent = text;
      if (!reduce) {
        root.classList.remove('ik-password-door--shake');
        void root.offsetWidth;
        root.classList.add('ik-password-door--shake');
      }
      input.select();
    });

    root.querySelector('[data-ik-act="next"]').addEventListener('click', () => { idx = (idx + 1) % RIDDLES.length; show(); });
    root.querySelector('[data-ik-act="lock"]').addEventListener('click', () => { show(); input.focus(); });
    show();
  });
})();
