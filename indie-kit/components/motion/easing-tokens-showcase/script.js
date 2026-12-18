(() => {
  'use strict';
  const CLS = 'ik-easing-tokens-showcase';
  const all = () => [...document.querySelectorAll('.' + CLS)];

  // Restart the race: take the class off and put it back so every dot leaves the line together.
  const restart = () => {
    const items = all();
    items.forEach((el) => el.classList.remove(CLS));
    void document.body.offsetWidth;
    items.forEach((el) => el.classList.add(CLS));
  };
  const again = document.querySelector('[data-ik-restart]');
  if (again) again.addEventListener('click', restart);

  const pause = document.querySelector('[data-ik-pause]');
  if (pause) {
    pause.addEventListener('change', () => {
      all().forEach((el) => {
        if (pause.checked) el.setAttribute('data-ik-paused', '');
        else el.removeAttribute('data-ik-paused');
      });
    });
  }

  // Copy a token to the clipboard, with a fallback for pages without clipboard access.
  const copyText = (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      area.remove();
      if (ok) resolve(); else reject(new Error('copy failed'));
    });
  };
  document.querySelectorAll('[data-ik-copy]').forEach((button) => {
    const label = button.textContent;
    button.addEventListener('click', () => {
      const done = (text) => {
        button.textContent = text;
        button.toggleAttribute('data-copied', text === 'copied!');
        setTimeout(() => {
          button.textContent = label;
          button.removeAttribute('data-copied');
        }, 1300);
      };
      copyText(button.dataset.ikCopy).then(() => done('copied!'), () => done('press ctrl+c'));
    });
  });

  // Try the chosen curve on a sticker, a heading and a link.
  const names = ['linear', 'swift', 'smooth', 'back', 'spring', 'steps'];
  document.querySelectorAll('input[name="ik-ease"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      document.querySelectorAll('[data-ik-try]').forEach((el) => {
        names.forEach((n) => el.classList.remove(CLS + '--' + n));
        el.classList.add(CLS + '--' + radio.value);
      });
      restart();
    });
  });
})();
