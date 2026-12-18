(() => {
  'use strict';

  // Clicking a smiley inserts its text code into the textarea named by data-ik-target,
  // at the caret, with a space on each side where needed.
  document.querySelectorAll('.ik-forum-smilies-set').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.querySelector(btn.dataset.ikTarget || 'textarea');
      const code = btn.dataset.ikCode || '';
      if (!target || !code) return;
      const start = target.selectionStart == null ? target.value.length : target.selectionStart;
      const end = target.selectionEnd == null ? start : target.selectionEnd;
      const before = target.value.slice(0, start);
      const after = target.value.slice(end);
      const lead = before && !/\s$/.test(before) ? ' ' : '';
      const insert = `${lead}${code} `;
      target.value = before + insert + after;
      const caret = (before + insert).length;
      target.focus();
      target.setSelectionRange(caret, caret);
    });
  });
})();
