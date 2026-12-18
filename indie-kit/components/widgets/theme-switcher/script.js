(() => {
  'use strict';
  const KEY = 'ik:theme-switcher';

  document.querySelectorAll('.ik-theme-switcher').forEach((root) => {
    const radios = [...root.querySelectorAll('input[type="radio"]')];
    const reset = root.querySelector('.ik-theme-switcher__reset');
    const status = root.querySelector('.ik-theme-switcher__status');
    if (!radios.length) return;
    const fallback = root.dataset.ikDefault || radios[0].value;

    const apply = (name, announce) => {
      const radio = radios.find((r) => r.value === name) || radios.find((r) => r.value === fallback);
      if (!radio) return;
      radio.checked = true;
      root.dataset.ikTheme = radio.value;
      if (announce && status) {
        const label = radio.parentElement.querySelector('.ik-theme-switcher__name');
        status.textContent = 'Theme: ' + (label ? label.textContent : radio.value) + ' (remembered on this device)';
      }
    };

    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch (err) { /* no memory, fine */ }
    apply(saved || fallback, false);

    radios.forEach((radio) => radio.addEventListener('change', () => {
      apply(radio.value, true);
      try { localStorage.setItem(KEY, radio.value); } catch (err) { /* ignore */ }
    }));

    if (reset) reset.addEventListener('click', () => {
      apply(fallback, false);
      if (status) status.textContent = 'Back to the default theme.';
      try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
    });
  });
})();
