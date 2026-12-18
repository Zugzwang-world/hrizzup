(() => {
  'use strict';

  document.querySelectorAll('.ik-where-am-i-icon-grid').forEach((root) => {
    const lcd = root.querySelector('.ik-where-am-i-icon-grid__lcd');
    const text = root.querySelector('.ik-where-am-i-icon-grid__lcdtext');
    if (!lcd || !text) return;
    const idle = text.textContent;
    let timer = 0;

    const say = (msg) => { text.textContent = `> ${msg}`; };
    root.querySelectorAll('[data-ik-say]').forEach((btn) => {
      const name = btn.querySelector('.ik-where-am-i-icon-grid__label').textContent;
      const on = () => { if (!lcd.classList.contains('is-warping')) say(btn.dataset.ikSay); };
      const off = () => { if (!lcd.classList.contains('is-warping')) text.textContent = idle; };
      btn.addEventListener('mouseenter', on);
      btn.addEventListener('focus', on);
      btn.addEventListener('mouseleave', off);
      btn.addEventListener('blur', off);
      // The demo links go nowhere, so show a little warp instead of leaving the page.
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        clearTimeout(timer);
        lcd.classList.remove('is-warping');
        void lcd.offsetWidth;
        lcd.classList.add('is-warping');
        say(`warping to ${name}...`);
        timer = setTimeout(() => {
          lcd.classList.remove('is-warping');
          say(`${name} is closed for the demo.`);
        }, 1500);
      });
    });
  });
})();
