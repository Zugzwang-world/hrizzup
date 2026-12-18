(() => {
  'use strict';

  document.querySelectorAll('.ik-contact-form').forEach((root) => {
    const name = root.querySelector('input[name="name"]');
    const email = root.querySelector('input[name="email"]');
    const message = root.querySelector('textarea[name="message"]');
    const count = root.querySelector('.ik-contact-form__count');
    const status = root.querySelector('.ik-contact-form__status');
    const thanks = root.querySelector('.ik-contact-form__thanks');
    const again = root.querySelector('.ik-contact-form__again');
    if (!name || !email || !message) return;
    const max = parseInt(root.dataset.ikMax, 10) || 280;
    message.maxLength = max;

    const updateCount = () => {
      const left = max - message.value.length;
      if (count) {
        count.innerHTML = `<b>${left}</b> character${left === 1 ? '' : 's'} left`;
        if (left <= 20) count.setAttribute('data-low', ''); else count.removeAttribute('data-low');
      }
    };
    message.addEventListener('input', updateCount);
    updateCount();

    const check = (field, ok, text) => {
      field.setAttribute('aria-invalid', String(!ok));
      return ok ? null : { field, text };
    };

    root.addEventListener('submit', (e) => {
      e.preventDefault();
      const problems = [
        check(name, name.value.trim().length > 0, 'Please sign your name.'),
        check(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()), 'That email looks a bit off.'),
        check(message, message.value.trim().length >= 5, 'A few more words, please.'),
      ].filter(Boolean);
      if (problems.length) {
        if (status) status.textContent = problems[0].text;
        problems[0].field.focus();
        return;
      }
      if (status) status.textContent = '';
      if (thanks) {
        thanks.hidden = false;
        if (again) again.focus();
      }
    });

    if (again) {
      again.addEventListener('click', () => {
        root.reset();
        [name, email, message].forEach((f) => f.removeAttribute('aria-invalid'));
        updateCount();
        if (thanks) thanks.hidden = true;
        name.focus();
      });
    }
  });
})();
