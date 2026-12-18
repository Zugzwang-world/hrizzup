(() => {
  'use strict';
  const KEY = 'ik:mailing-list-signup';

  document.querySelectorAll('.ik-mailing-list-signup').forEach((root) => {
    const form = root.querySelector('.ik-mailing-list-signup__form');
    const input = root.querySelector('.ik-mailing-list-signup__input');
    const msg = root.querySelector('.ik-mailing-list-signup__msg');
    const done = root.querySelector('.ik-mailing-list-signup__done');
    const thanks = root.querySelector('.ik-mailing-list-signup__thanks');
    const undo = root.querySelector('.ik-mailing-list-signup__undo');
    const valid = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

    const finish = (email, freq) => {
      root.classList.add('is-done');
      done.hidden = false;
      thanks.textContent = `Stamped! ${freq === 'monthly' ? 'On the first Tuesday of each month' : 'Every Tuesday'}, a letter will head for ${email}. (This demo sends nothing; your own site would.)`;
    };

    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && saved.email) finish(saved.email, saved.freq);
    } catch (err) { /* ignore */ }

    input.addEventListener('input', () => { input.classList.remove('is-bad'); msg.textContent = ''; });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = input.value.trim();
      if (!valid(email)) {
        input.classList.add('is-bad');
        msg.textContent = email ? 'That address looks a bit lost. Check the @ and the dot.' : 'The envelope is empty! Add your address.';
        input.focus();
        return;
      }
      const freq = form.querySelector('input[name="ik-mls-freq"]:checked').value;
      try { localStorage.setItem(KEY, JSON.stringify({ email, freq })); } catch (err) { /* ignore */ }
      finish(email, freq);
      undo.focus();
    });

    undo.addEventListener('click', () => {
      try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
      root.classList.remove('is-done');
      done.hidden = true;
      input.value = '';
      input.focus();
    });
  });
})();
