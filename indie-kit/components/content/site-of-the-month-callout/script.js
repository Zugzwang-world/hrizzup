(() => {
  'use strict';
  document.querySelectorAll('.ik-site-of-the-month-callout').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const items = Array.from(root.querySelectorAll('.ik-site-of-the-month-callout__data li'));
    const btnText = q('.ik-site-of-the-month-callout__button span');
    let i = 0;
    const draw = () => {
      const d = items[i].dataset;
      q('.ik-site-of-the-month-callout__month').textContent = d.month;
      q('.ik-site-of-the-month-callout__name').textContent = d.name;
      q('.ik-site-of-the-month-callout__why').textContent = d.why;
      btnText.textContent = d.name.toLowerCase();
      root.style.setProperty('--ik-a', d.a);
      root.style.setProperty('--ik-b', d.b);
    };
    root.querySelectorAll('.ik-site-of-the-month-callout__flip').forEach((b) => {
      b.addEventListener('click', () => {
        i = (i + Number(b.dataset.step) + items.length) % items.length;
        draw();
      });
    });
  });
})();
