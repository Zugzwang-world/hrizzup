(() => {
  'use strict';
  const P = 'ik-build-log-progress-filter';
  document.querySelectorAll('.' + P).forEach((root) => {
    const entries = Array.from(root.querySelectorAll('.' + P + '__entry'));
    const planned = Math.max(entries.length, parseInt(root.dataset.ikPlanned || '0', 10) || entries.length);
    const built = root.querySelector('[data-ik-built]');
    const total = root.querySelector('[data-ik-total]');
    const fill = root.querySelector('.' + P + '__meter i');
    if (built) built.textContent = String(entries.length);
    if (total) total.textContent = String(planned);
    if (fill) requestAnimationFrame(() => { fill.style.width = Math.round((entries.length / planned) * 100) + '%'; });

    const chips = root.querySelectorAll('[data-ik-filter]');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const kind = chip.dataset.ikFilter;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        entries.forEach((li) => { li.hidden = kind !== 'all' && li.dataset.ikKind !== kind; });
      });
    });

    const order = root.querySelector('[data-ik-order]');
    if (order) {
      order.addEventListener('click', () => {
        const reversed = root.classList.toggle(P + '--reversed');
        order.textContent = reversed ? 'show oldest first' : 'show newest first';
      });
    }
  });
})();
