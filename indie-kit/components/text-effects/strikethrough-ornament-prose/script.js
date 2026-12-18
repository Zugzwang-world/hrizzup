(() => {
  'use strict';
  // Combining marks used as ornament, one per style.
  const MARKS = { strike: '\u0336', tilde: '\u0334', cross: '\u0353', arch: '\u0361', plain: '' };

  function ornament(text, mark) {
    if (!mark) return text;
    let out = '';
    for (const ch of text) out += /\s/.test(ch) ? ch : ch + mark;
    return out;
  }

  document.querySelectorAll('.ik-strikethrough-ornament-prose').forEach((root) => {
    const targets = [];
    root.querySelectorAll('[data-ik-mark]').forEach((el) => {
      const plain = el.textContent;
      el.textContent = '';
      const sr = document.createElement('span');
      sr.className = 'ik-strikethrough-ornament-prose__sr';
      sr.textContent = plain;
      const vis = document.createElement('span');
      vis.className = 'ik-strikethrough-ornament-prose__marked';
      vis.setAttribute('aria-hidden', 'true');
      el.append(sr, vis);
      targets.push({ vis, plain });
    });
    const picks = Array.from(root.querySelectorAll('[data-ik-pick]'));

    function apply(style) {
      const mark = MARKS[style] !== undefined ? MARKS[style] : MARKS.strike;
      targets.forEach((t) => { t.vis.textContent = ornament(t.plain, mark); });
      picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPick === style)));
      root.dataset.ikStyle = style;
    }
    picks.forEach((b) => b.addEventListener('click', () => apply(b.dataset.ikPick)));
    apply(root.dataset.ikStyle || 'strike');
  });
})();
