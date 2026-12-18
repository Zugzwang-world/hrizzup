(() => {
  'use strict';
  document.querySelectorAll('.ik-first-site-welcome').forEach((root) => {
    const idealW = parseInt(root.dataset.ikIdealW, 10) || 1920;
    const idealH = parseInt(root.dataset.ikIdealH, 10) || 1080;
    const dim = root.querySelector('.ik-first-site-welcome__dim');
    const verdict = root.querySelector('.ik-first-site-welcome__verdict');
    const you = root.querySelector('.ik-first-site-welcome__you');
    let raf = 0;
    const measure = () => {
      raf = 0;
      const w = window.innerWidth;
      const h = window.innerHeight;
      dim.textContent = w + ' \u00d7 ' + h;
      you.style.setProperty('--ik-you-w', Math.min(100, (w / idealW) * 100).toFixed(1) + '%');
      you.style.setProperty('--ik-you-h', Math.min(100, (h / idealH) * 100).toFixed(1) + '%');
      let text;
      let cls = '';
      if (w >= idealW * 0.95 && h >= idealH * 0.9) { text = 'perfect, you can see everything as drawn!'; cls = 'is-ok'; }
      else if (w >= 1000) { text = 'a bit smaller than ideal, but it all fits. zoom out if anything feels tight.'; cls = 'is-ok'; }
      else { text = 'a small window! it still works, but things get squished. a bigger screen is kinder to it.'; cls = 'is-small'; }
      verdict.textContent = text;
      verdict.className = 'ik-first-site-welcome__verdict ' + cls;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(measure); };
    window.addEventListener('resize', queue);
    measure();
  });
})();
