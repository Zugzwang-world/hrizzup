(() => {
  'use strict';
  const KEY = 'ik:link-back-button-code';
  const P = 'ik-link-back-button-code';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Three colourways: [top, bottom, text, border-light, border-dark]
  const STYLES = {
    honey: ['#ffcf3d', '#d98c00', '#2a1600', '#fff2b0', '#6b4200'],
    mint: ['#8df0c2', '#1fa774', '#052b1c', '#d8fff0', '#0b5a3d'],
    grape: ['#7a4fd6', '#4a238f', '#ffffff', '#cdb8ff', '#1f0b4a']
  };

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  document.querySelectorAll('.' + P).forEach((root) => {
    const button = root.querySelector('.' + P + '__button');
    const code = root.querySelector('.' + P + '__code');
    const copy = root.querySelector('.' + P + '__copy');
    const msg = root.querySelector('.' + P + '__msg');
    const radios = root.querySelectorAll('input[type="radio"]');
    if (!button || !code || !copy) return;
    const name = root.dataset.ikName || 'MY SITE';
    const tag = root.dataset.ikTag || 'link me!';
    const url = root.dataset.ikUrl || 'YOUR-SITE-ADDRESS';
    let choice = 'honey';
    try {
      const s = localStorage.getItem(KEY);
      if (s && STYLES[s]) choice = s;
    } catch (err) { /* ignore */ }

    // The preview wears exactly the inline style the snippet carries.
    const styleFor = (c) => {
      const [top, bottom, text, light, dark] = STYLES[c];
      return 'display:inline-block;box-sizing:border-box;width:88px;height:31px;padding:3px 4px;overflow:hidden;' +
        'text-align:center;text-decoration:none;font:bold 11px/12px Impact,Tahoma,sans-serif;letter-spacing:1px;' +
        'color:' + text + ';background:linear-gradient(' + top + ' 50%,' + bottom + ' 50%);' +
        'border:2px solid;border-color:' + light + ' ' + dark + ' ' + dark + ' ' + light + ';';
    };
    const inner = '<span style="display:block">' + esc(name) + '</span><span style="display:block;font:9px/10px Tahoma,sans-serif;letter-spacing:0">' + esc(tag) + '</span>';

    const render = () => {
      const st = styleFor(choice);
      button.setAttribute('style', st);
      button.innerHTML = inner;
      button.setAttribute('aria-label', name + ' - ' + tag);
      code.value = '<a href="' + url + '" style="' + st + '">' + inner + '</a>';
      radios.forEach((r) => { r.checked = r.value === choice; });
    };
    render();

    radios.forEach((r) => {
      r.addEventListener('change', () => {
        choice = r.value;
        try { localStorage.setItem(KEY, choice); } catch (err) { /* storage off */ }
        render();
      });
    });

    button.addEventListener('click', (ev) => ev.preventDefault());
    code.addEventListener('focus', () => code.select());

    const say = (text) => {
      if (!msg) return;
      msg.textContent = text;
      if (!calm.matches) {
        msg.classList.remove(P + '__msg--pop');
        void msg.offsetWidth;
        msg.classList.add(P + '__msg--pop');
      }
    };
    copy.addEventListener('click', () => {
      const fallback = () => {
        code.focus();
        code.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        say(ok ? 'copied! go forth and link.' : 'selected - press ctrl+c to copy.');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code.value).then(() => say('copied! go forth and link.'), fallback);
      } else {
        fallback();
      }
    });
  });
})();
