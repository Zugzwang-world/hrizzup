(() => {
  'use strict';

  document.querySelectorAll('.ik-login-box-mock').forEach((root) => {
    const handle = root.querySelector('input[name="handle"]');
    const pw = root.querySelector('input[name="pw"]');
    const peek = root.querySelector('.ik-login-box-mock__peek');
    const msg = root.querySelector('.ik-login-box-mock__msg');
    const submit = root.querySelector('.ik-login-box-mock__submit');
    if (!handle || !pw || !msg) return;
    const secret = root.dataset.ikPassword || 'bats';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const say = (text, ok) => {
      msg.textContent = text;
      if (ok) msg.setAttribute('data-ok', ''); else msg.removeAttribute('data-ok');
    };
    const fail = (field, text) => {
      say(text, false);
      [handle, pw].forEach((f) => f.setAttribute('aria-invalid', String(f === field)));
      field.focus();
      if (!reduce) {
        root.classList.remove('ik-login-box-mock--shake');
        void root.offsetWidth; // restart the shake
        root.classList.add('ik-login-box-mock--shake');
      }
    };

    if (peek) {
      peek.addEventListener('click', () => {
        const show = pw.type === 'password';
        pw.type = show ? 'text' : 'password';
        peek.textContent = show ? 'hide' : 'show';
        peek.setAttribute('aria-pressed', String(show));
      });
    }

    root.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = handle.value.trim();
      [handle, pw].forEach((f) => f.removeAttribute('aria-invalid'));
      if (!name) { fail(handle, 'A nameless guest cannot enter.'); return; }
      if (!pw.value) { fail(pw, 'The door needs a password.'); return; }
      if (pw.value !== secret) { fail(pw, 'The door does not recognise that word.'); return; }
      say(`The door creaks open. Welcome back, ${name}.`, true);
      if (submit) submit.textContent = 'You are in';
    });
  });
})();
