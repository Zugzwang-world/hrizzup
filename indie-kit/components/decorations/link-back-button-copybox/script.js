(() => {
  'use strict';

  document.querySelectorAll('.ik-link-back-button-copybox').forEach((root) => {
    const button = root.querySelector('.ik-link-back-button-copybox__button');
    const code = root.querySelector('.ik-link-back-button-copybox__code');
    const copy = root.querySelector('.ik-link-back-button-copybox__copy');
    const status = root.querySelector('.ik-link-back-button-copybox__status');
    const radios = root.querySelectorAll('input[type="radio"]');
    if (!button || !code) return;

    const site = root.dataset.ikSite || 'My site';
    const url = root.dataset.ikUrl || '//example.invalid/';
    const file = root.dataset.ikFile || 'button-88x31.gif';
    let colour = 'night';

    const render = () => {
      const name = file.replace(/(\.[a-z]+)$/, '-' + colour + '$1');
      code.value = '<a href="' + url + '"><img src="' + name + '" width="88" height="31" alt="' + site + '"></a>';
      button.className = 'ik-link-back-button-copybox__button ik-link-back-button-copybox__button--' + colour;
      const mini = root.querySelector('.ik-link-back-button-copybox__mini--you');
      if (mini) mini.dataset.ikColour = colour;
    };

    radios.forEach((r) => r.addEventListener('change', () => {
      if (r.checked) { colour = r.value; render(); if (status) status.textContent = ''; }
    }));

    // The demo button is just a picture of a link; keep the page still.
    button.addEventListener('click', (e) => e.preventDefault());

    if (copy) {
      copy.addEventListener('click', () => {
        const done = (ok) => { if (status) status.textContent = ok ? 'copied! thank you :)' : 'press ctrl+c to copy'; };
        code.focus();
        code.select();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code.value).then(() => done(true), () => {
            try { done(document.execCommand('copy')); } catch (err) { done(false); }
          });
        } else {
          try { done(document.execCommand('copy')); } catch (err) { done(false); }
        }
      });
    }
    render();
  });
})();
