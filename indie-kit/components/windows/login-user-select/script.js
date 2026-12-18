(() => {
  'use strict';
  const KEY = 'ik:login-user-select';

  document.querySelectorAll('.ik-login-user-select').forEach((root) => {
    const q = (s) => root.querySelector('.ik-login-user-select__' + s);
    const users = [...root.querySelectorAll('[data-ik-user]')];
    const list = q('users');
    const form = q('form');
    const who = q('who');
    const pass = q('pass');
    const hint = q('hint');
    const err = q('err');
    const card = q('welcome-card');
    const hello = q('hello');
    const off = q('off');
    const act = (a) => root.querySelector('[data-ik-act="' + a + '"]');
    if (!users.length || !form || !card) return;

    let chosen = null;
    const mark = (btn) => users.forEach((u) => u.setAttribute('aria-pressed', String(u === btn)));
    users.forEach((u) => u.setAttribute('aria-pressed', 'false'));

    const showList = () => {
      chosen = null;
      form.hidden = true; card.hidden = true; list.hidden = false;
      mark(null);
      err.textContent = '';
      pass.value = '';
      const first = users[0];
      if (first) first.focus();
    };
    const logIn = (btn) => {
      list.hidden = true; form.hidden = true; card.hidden = false;
      const name = btn.dataset.ikUser;
      hello.textContent = 'Hello, ' + name + '!';
      try { localStorage.setItem(KEY, name); } catch (e) { /* storage may be off */ }
      act('logout').focus();
    };
    users.forEach((u) => u.addEventListener('click', () => {
      mark(u);
      chosen = u;
      if (!u.dataset.ikPass) { logIn(u); return; }
      who.textContent = u.dataset.ikUser;
      hint.textContent = 'Hint: ' + (u.dataset.ikHint || 'none');
      err.textContent = '';
      pass.value = '';
      list.hidden = true; form.hidden = false;
      pass.focus();
    }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!chosen) return;
      if (pass.value.trim().toLowerCase() === chosen.dataset.ikPass) { logIn(chosen); return; }
      err.textContent = pass.value ? 'That is not it. Try the hint?' : 'Please type a password first.';
      root.classList.remove('ik-login-user-select--shake');
      void root.offsetWidth;
      root.classList.add('ik-login-user-select--shake');
      pass.select();
    });
    act('back').addEventListener('click', showList);
    act('logout').addEventListener('click', showList);
    act('power').addEventListener('click', () => { off.hidden = false; act('wake').focus(); });
    act('wake').addEventListener('click', () => { off.hidden = true; act('power').focus(); });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!off.hidden) { off.hidden = true; act('power').focus(); }
        else if (!form.hidden) showList();
      }
    });
    // The demo password hints are public on purpose: this is a themed picker, not security.
  });
})();
