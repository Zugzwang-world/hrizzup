(() => {
  'use strict';

  document.querySelectorAll('.ik-two-banners-hotlink-note').forEach((root) => {
    const toggle = root.querySelector('.ik-two-banners-hotlink-note__toggle');
    const copy = root.querySelector('.ik-two-banners-hotlink-note__copy');
    const status = root.querySelector('.ik-two-banners-hotlink-note__status');
    if (!toggle || !copy || !status) return;

    // The scolding is a demo of what your own server could swap in for hotlinkers.
    toggle.addEventListener('change', () => {
      root.classList.toggle('is-hotlinked', toggle.checked);
      status.textContent = toggle.checked ? 'This is what a hotlinked banner shows. Rude, but fair.' : '';
    });

    const code = '<a href="//sunsetarcade.example/"><img src="my-own-copy.gif" alt="Sunset Arcade"></a>';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code);
        status.textContent = 'Copied! Now upload the banner to your own host first.';
      } catch (err) {
        status.textContent = `Code: ${code}`;
      }
    });
  });
})();
