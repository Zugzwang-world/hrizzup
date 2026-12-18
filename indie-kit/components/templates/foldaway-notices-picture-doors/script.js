(() => {
  'use strict';
  const KEY = 'ik:foldaway-notices-picture-doors';
  const BASE = 'ik-foldaway-notices-picture-doors';

  document.querySelectorAll('.' + BASE).forEach((root) => {
    const remember = root.dataset.ikRemember !== 'false';
    const sections = [...root.querySelectorAll('[data-ik-fold]')];
    let saved = {};

    if (remember) {
      try {
        saved = JSON.parse(localStorage.getItem(KEY)) || {};
      } catch (err) {
        saved = {};
      }
    }

    const store = () => {
      if (!remember) return;
      try {
        localStorage.setItem(KEY, JSON.stringify(saved));
      } catch (err) {
        /* private browsing: the notes simply unfold again next visit */
      }
    };

    // Fold or unfold one note; the button's own words change to say what it does next.
    const setFolded = (section, folded) => {
      const text = section.querySelector('.' + BASE + '__text');
      const button = section.querySelector('.' + BASE + '__hide');
      if (!text || !button) return;
      text.hidden = folded;
      button.setAttribute('aria-expanded', String(!folded));
      button.textContent = folded
        ? (button.dataset.ikShow || 'click once to bring the text back')
        : (button.dataset.ikHide || 'click once to hide this text');
      saved[section.dataset.ikFold] = folded;
    };

    sections.forEach((section) => {
      const text = section.querySelector('.' + BASE + '__text');
      const button = section.querySelector('.' + BASE + '__hide');
      if (!text || !button) return;
      button.addEventListener('click', () => {
        setFolded(section, !text.hidden);
        store();
      });
      if (saved[section.dataset.ikFold] === true) setFolded(section, true);
    });

    const unfold = root.querySelector('.' + BASE + '__unfold');
    if (unfold) {
      unfold.addEventListener('click', () => {
        sections.forEach((section) => setFolded(section, false));
        store();
      });
    }
  });
})();
