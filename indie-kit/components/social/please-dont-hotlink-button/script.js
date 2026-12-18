(() => {
  'use strict';

  document.querySelectorAll('.ik-please-dont-hotlink-button').forEach((root) => {
    const btn = root.querySelector('.ik-please-dont-hotlink-button__button');
    const why = root.querySelector('.ik-please-dont-hotlink-button__why');
    const code = root.querySelector('.ik-please-dont-hotlink-button__code');
    const copy = root.querySelector('.ik-please-dont-hotlink-button__copy');
    const status = root.querySelector('.ik-please-dont-hotlink-button__status');
    const radios = [...root.querySelectorAll('input[type="radio"]')];
    if (!btn || !code) return;

    const src = root.dataset.ikCodeSrc || 'my-button.gif';
    const way = () => (radios.find((r) => r.checked) || { value: 'moss' }).value;

    const paint = () => {
      const w = way();
      btn.className = `ik-please-dont-hotlink-button__button ik-please-dont-hotlink-button__button--${w}`;
      code.value = `<a href="PUT-MY-ADDRESS-HERE"><img src="${src.replace('.gif', `-${w}.gif`)}" width="88" height="31" alt="Moss & Mug"></a>`;
      if (status) status.textContent = '';
    };
    radios.forEach((r) => r.addEventListener('change', paint));
    paint();

    const setOpen = (open) => {
      root.classList.toggle('is-open', open);
      if (why) why.setAttribute('aria-expanded', String(open));
    };
    setOpen(root.dataset.ikOpen === 'true');
    if (why) why.addEventListener('click', () => setOpen(!root.classList.contains('is-open')));
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

    if (copy) {
      copy.addEventListener('click', () => {
        code.focus();
        code.select();
        const done = (msg) => { if (status) status.textContent = msg; };
        try {
          navigator.clipboard.writeText(code.value).then(() => done('Copied! Now save the image too.'), () => done('Selected: press Ctrl+C.'));
        } catch (err) {
          done('Selected: press Ctrl+C.');
        }
      });
    }
  });
})();
