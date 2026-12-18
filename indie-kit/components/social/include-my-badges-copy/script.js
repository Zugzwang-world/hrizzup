(() => {
  'use strict';

  document.querySelectorAll('.ik-include-my-badges-copy').forEach((root) => {
    const badges = [...root.querySelectorAll('[data-ik-badge]')];
    const box = root.querySelector('[data-ik-code]');
    const status = root.querySelector('[data-ik-status]');
    if (!badges.length || !box) return;
    const site = root.dataset.ikSite || '//example.example/';

    const codeFor = (badge) => {
      const key = badge.dataset.ikBadge;
      const alt = badge.dataset.ikAlt;
      return `<a href="${site}"><img src="${site}badges/${key}-88x31.gif" width="88" height="31" alt="${alt}"></a>`;
    };

    const say = (msg, ok) => {
      if (!status) return;
      status.textContent = msg;
      status.classList.toggle('ik-include-my-badges-copy__status--ok', Boolean(ok));
    };

    const fallbackCopy = () => {
      box.focus();
      box.select();
      try { return document.execCommand('copy'); } catch (err) { return false; }
    };

    badges.forEach((badge) => badge.addEventListener('click', () => {
      badges.forEach((b) => b.setAttribute('aria-pressed', String(b === badge)));
      const code = codeFor(badge);
      box.value = code;
      const done = () => say(`Copied! Paste it where you want the ${badge.dataset.ikBadge} badge to appear.`, true);
      const fail = () => {
        if (fallbackCopy()) done();
        else say('Your browser blocked copying. The code is selected, press Ctrl+C.', false);
        badge.focus();
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, fail);
      else fail();
    }));
  });
})();
