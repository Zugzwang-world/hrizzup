(() => {
  'use strict';

  document.querySelectorAll('.ik-select-custom-dropdown').forEach((root) => {
    const button = root.querySelector('.ik-select-custom-dropdown__button');
    const valueEl = root.querySelector('.ik-select-custom-dropdown__value');
    const list = root.querySelector('.ik-select-custom-dropdown__list');
    const hidden = root.querySelector('input[type="hidden"]');
    if (!button || !list || !valueEl) return;

    const options = [...list.querySelectorAll('[role="option"]')];
    const enabled = () => options.filter((o) => o.getAttribute('aria-disabled') !== 'true');
    let active = -1;
    let typed = '';
    let typedTimer = 0;
    options.forEach((o, i) => { o.id = o.id || `ik-scd-opt-${Math.random().toString(36).slice(2, 7)}-${i}`; });

    const isOpen = () => !list.hidden;

    function setActive(opt) {
      options.forEach((o) => o.removeAttribute('data-active'));
      if (!opt) { active = -1; list.removeAttribute('aria-activedescendant'); return; }
      opt.setAttribute('data-active', '');
      active = options.indexOf(opt);
      list.setAttribute('aria-activedescendant', opt.id);
      opt.scrollIntoView({ block: 'nearest' });
    }

    function open() {
      list.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      const chosen = options.find((o) => o.getAttribute('aria-selected') === 'true') || enabled()[0];
      setActive(chosen);
      list.focus({ preventScroll: true });
    }

    function close(refocus) {
      list.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      setActive(null);
      if (refocus) button.focus();
    }

    function choose(opt) {
      if (!opt || opt.getAttribute('aria-disabled') === 'true') return;
      options.forEach((o) => o.removeAttribute('aria-selected'));
      opt.setAttribute('aria-selected', 'true');
      valueEl.textContent = opt.textContent;
      if (hidden) hidden.value = opt.dataset.value || opt.textContent;
      // Tell the page: a bubbling "change" from the root, with the value in detail.
      root.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { name: root.dataset.ikName || '', value: hidden ? hidden.value : '', label: opt.textContent } }));
    }

    function move(step) {
      const list2 = enabled();
      if (!list2.length) return;
      const cur = list2.indexOf(options[active]);
      const next = cur === -1 ? (step > 0 ? 0 : list2.length - 1) : Math.min(list2.length - 1, Math.max(0, cur + step));
      setActive(list2[next]);
    }

    button.addEventListener('click', () => (isOpen() ? close(true) : open()));
    button.addEventListener('keydown', (e) => {
      if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); open(); }
    });

    list.addEventListener('keydown', (e) => {
      switch (e.key) {
        case 'ArrowDown': e.preventDefault(); move(1); break;
        case 'ArrowUp': e.preventDefault(); move(-1); break;
        case 'Home': e.preventDefault(); setActive(enabled()[0]); break;
        case 'End': e.preventDefault(); setActive(enabled().slice(-1)[0]); break;
        case 'Enter':
        case ' ': e.preventDefault(); if (options[active] && options[active].getAttribute('aria-disabled') !== 'true') { choose(options[active]); close(true); } break;
        case 'Escape': e.preventDefault(); close(true); break;
        case 'Tab': close(false); break;
        default:
          if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
            // type-ahead: jump to the next option starting with what was typed
            typed += e.key.toLowerCase();
            clearTimeout(typedTimer);
            typedTimer = setTimeout(() => { typed = ''; }, 600);
            const hit = enabled().find((o) => o.textContent.toLowerCase().startsWith(typed));
            if (hit) setActive(hit);
          }
      }
    });

    list.addEventListener('mousemove', (e) => {
      const opt = e.target.closest('[role="option"]');
      if (opt && opt.getAttribute('aria-disabled') !== 'true') setActive(opt);
    });
    list.addEventListener('click', (e) => { const o = e.target.closest('[role="option"]'); if (o && o.getAttribute('aria-disabled') !== 'true') { choose(o); close(true); } });

    document.addEventListener('click', (e) => {
      if (isOpen() && !root.contains(e.target)) close(false);
    });

    // An option marked aria-selected in the HTML starts chosen.
    const preset = options.find((o) => o.getAttribute('aria-selected') === 'true');
    if (preset) choose(preset);
  });

  // Demo only: mirror each choice into any [data-ik-demo-show="<name>"] element.
  const show = (name, label) => document.querySelectorAll(`[data-ik-demo-show="${name}"]`).forEach((el) => { el.textContent = label.toLowerCase(); });
  document.addEventListener('change', (e) => {
    if (e.detail && e.target.classList && e.target.classList.contains('ik-select-custom-dropdown')) show(e.detail.name, e.detail.label);
  });
  document.querySelectorAll('.ik-select-custom-dropdown').forEach((root) => {
    const chosen = root.querySelector('[role="option"][aria-selected="true"]');
    if (chosen) show(root.dataset.ikName || '', chosen.textContent);
  });
})();
