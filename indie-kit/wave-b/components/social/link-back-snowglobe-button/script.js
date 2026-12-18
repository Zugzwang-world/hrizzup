(() => {
  'use strict';
  let count = 0;
  document.querySelectorAll('.ik-link-back-snowglobe-button').forEach((root) => {
    count += 1;
    const code = root.querySelector('.ik-link-back-snowglobe-button__code');
    const copyBtn = root.querySelector('.ik-link-back-snowglobe-button__copy');
    const status = root.querySelector('.ik-link-back-snowglobe-button__status');
    const radios = root.querySelectorAll('.ik-link-back-snowglobe-button__choice input[type="radio"]');
    let timer = 0;

    radios.forEach((radio) => {
      radio.name = 'ik-lbsb-kind-' + count;
      radio.addEventListener('change', () => {
        if (!radio.checked || !code) return;
        const snippet = radio.value === 'text' ? root.dataset.ikCodeText : root.dataset.ikCodeButton;
        if (snippet) code.value = snippet;
      });
    });

    const say = (text) => {
      if (!status) return;
      status.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 3000);
    };

    const fallback = () => {
      code.focus();
      code.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      say(ok ? 'copied! shake well before pasting.' : 'selected! press ctrl+c (or cmd+c).');
    };

    if (copyBtn && code) {
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code.value)
            .then(() => say('copied! shake well before pasting.'))
            .catch(fallback);
        } else {
          fallback();
        }
      });
    }
  });
})();
