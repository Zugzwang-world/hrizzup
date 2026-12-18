(() => {
  'use strict';
  const P = 'ik-old-browser-banners';

  document.querySelectorAll('.' + P).forEach((root) => {
    const $ = (s) => root.querySelector('.' + P + '__' + s);
    const size = $('size');
    const verdict = $('verdict');
    const gauge = $('gauge');
    const ideal = $('ideal');
    const box = $('pin').querySelector('input');
    const IDEAL_W = Number(root.dataset.ikWidth) || 800;
    const IDEAL_H = Number(root.dataset.ikHeight) || 600;

    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      size.textContent = `${w} \u00D7 ${h}`;
      // The dark box is your window; the dashed box is the 800 x 600 target drawn to the same scale.
      const aspect = Math.max(0.6, Math.min(2.2, w / h));
      gauge.style.setProperty('--ik-aspect', aspect.toFixed(3));
      ideal.style.width = `${Math.min(100, (IDEAL_W / w) * 100)}%`;
      ideal.style.height = `${Math.min(100, (IDEAL_H / h) * 100)}%`;
      let text;
      if (w < 500) text = 'A pocket-sized window! Gullwing 3.0 never dreamed of this. Everything stacks nicely, though.';
      else if (w <= 900) text = 'Perfect. This is exactly how the webmaster saw it. Proceed.';
      else if (w <= 1400) text = 'A roomy window. Plenty of margin for the page to stretch its legs.';
      else text = 'Whoa, a giant monitor! The page will float in the middle like a postage stamp.';
      verdict.textContent = text;
    };

    box.addEventListener('change', () => root.classList.toggle('is-squeezed', box.checked));
    let t = null;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(measure, 120);
    });
    measure();
  });
})();
