(() => {
  'use strict';

  document.querySelectorAll('.ik-tag-cloud-warning-gates').forEach((root) => {
    const gate = root.querySelector('[role="dialog"]');
    const status = root.querySelector('.ik-tag-cloud-warning-gates__status');
    const topic = root.querySelector('[data-ik-gate-topic]');
    const text = root.querySelector('[data-ik-gate-text]');
    const go = root.querySelector('[data-ik-go]');
    const back = root.querySelector('[data-ik-back]');
    if (!gate || !status || !go || !back) return;
    let pending = null;

    // A real site would navigate here; the demo reports where it would go.
    const enter = (link) => { status.textContent = 'Opening the "' + link.textContent.trim() + '" page...'; };
    const closeGate = (returnFocus) => {
      gate.hidden = true;
      if (returnFocus && pending) pending.focus();
      pending = null;
    };

    root.addEventListener('click', (event) => {
      const link = event.target.closest('.ik-tag-cloud-warning-gates__cloud a');
      if (!link) return;
      event.preventDefault();
      const warning = link.dataset.ikWarn;
      if (!warning) { closeGate(false); enter(link); return; }
      pending = link;
      topic.textContent = link.textContent.trim();
      text.textContent = warning;
      gate.hidden = false;
      status.textContent = 'Warning page for "' + link.textContent.trim() + '".';
      go.focus();
    });
    go.addEventListener('click', () => { const l = pending; closeGate(true); if (l) enter(l); });
    back.addEventListener('click', () => { status.textContent = 'Wise choice. Pick another topic.'; closeGate(true); });
    root.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !gate.hidden) back.click();
    });
  });
})();
