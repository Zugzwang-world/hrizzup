(() => {
  'use strict';
  const FRAMES = [['【', '】'], ['《', '》'], ['「', '」'], ['『', '』'], ['〔', '〕']];

  // ASCII 0x21-0x7E sit 0xFEE0 below their fullwidth twins; space becomes the ideographic space.
  function toFullwidth(text) {
    let out = '';
    for (const ch of text) {
      const c = ch.codePointAt(0);
      if (c === 32) out += '\u3000';
      else if (c > 32 && c < 127) out += String.fromCodePoint(c + 0xfee0);
      else out += ch;
    }
    return out;
  }

  document.querySelectorAll('.ik-fullwidth-wave-title').forEach((root) => {
    const title = root.querySelector('.ik-fullwidth-wave-title__title');
    const input = root.querySelector('.ik-fullwidth-wave-title__input');
    const buttons = Array.from(root.querySelectorAll('.ik-fullwidth-wave-title__frame'));
    let frame = parseInt(root.dataset.ikFrame, 10) || 0;

    function render() {
      const plain = input.value.trim() || 'untitled';
      const f = FRAMES[frame] || FRAMES[0];
      title.textContent = f[0] + toFullwidth(plain.toUpperCase()) + f[1];
      title.setAttribute('aria-label', plain);
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === frame)));
    }
    input.addEventListener('input', render);
    buttons.forEach((b, i) => b.addEventListener('click', () => { frame = i; render(); }));
    render();
  });
})();
