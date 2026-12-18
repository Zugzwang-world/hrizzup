(() => {
  'use strict';

  const ROOT = 'ik-crimson-tile-splash-gate';
  const KEY = 'ik:crimson-tile-splash-gate:theme';
  const NAMES = { garnet: 'garnet', dusk: 'dusk', quiet: 'quiet', plain: 'plain' };

  const readSaved = () => {
    try {
      return window.localStorage.getItem(KEY);
    } catch (err) {
      return null;
    }
  };

  const save = (value) => {
    try {
      window.localStorage.setItem(KEY, value);
    } catch (err) {
      /* storage unavailable: the choice lasts for this visit only */
    }
  };

  document.querySelectorAll('.' + ROOT).forEach((root, index) => {
    /* ---- theme picker ---- */
    const radios = root.querySelectorAll('.' + ROOT + '__choice input[type="radio"]');
    const themeStatus = root.querySelector('.' + ROOT + '__theme-status');

    radios.forEach((radio) => {
      radio.name = ROOT + '-theme-' + index;
    });

    const apply = (theme, announce) => {
      if (!Object.prototype.hasOwnProperty.call(NAMES, theme)) return;
      root.setAttribute('data-ik-theme', theme);
      radios.forEach((radio) => {
        radio.checked = radio.value === theme;
      });
      if (announce && themeStatus) {
        themeStatus.textContent = 'Theme set to ' + NAMES[theme] + '. It will be waiting next time.';
      }
    };

    apply(readSaved() || root.getAttribute('data-ik-theme') || 'garnet', false);

    radios.forEach((radio) => {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        apply(radio.value, true);
        save(radio.value);
      });
    });

    /* ---- copy the contact address ---- */
    const copyButton = root.querySelector('.' + ROOT + '__copy');
    const copyStatus = root.querySelector('.' + ROOT + '__copy-status');
    const code = root.querySelector('.' + ROOT + '__email code');
    const address = root.getAttribute('data-ik-email') || '';

    const selectAddress = () => {
      if (!code) return;
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    };

    const say = (text) => {
      if (copyStatus) copyStatus.textContent = text;
    };

    if (copyButton && address) {
      copyButton.addEventListener('click', () => {
        const fallback = () => {
          selectAddress();
          say('Your browser said no, so the address is highlighted: copy it by hand. Swap [at] and [dot] for the real symbols.');
        };
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(address).then(
              () => say('Copied! The kettle is on.'),
              fallback
            );
          } else {
            fallback();
          }
        } catch (err) {
          fallback();
        }
      });
    }
  });
})();
