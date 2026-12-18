(() => {
  'use strict';
  const KEY = 'ik:fortune-cookie:count';
  const FORTUNES = [
    'You will soon find a sock you thought was gone forever.',
    'A small kindness this week will come back wearing a hat.',
    'The bug you cannot find is in the line you trust most.',
    'Someone is quietly proud of how far you have come.',
    'Tomorrow, the first thing you try will work. Do not ask why.',
    'Your next great idea is waiting in the shower.',
    'Beware of tabs left open; they multiply at night.',
    'A friend you have not messaged in a while is thinking of you. Say hi.',
    'The soup is better on day two. So are most plans.',
    'You will be given a choice between two snacks. Choose both.',
    'Patience is a muscle. This cookie is not a gym.',
    'Today is a good day to make something slightly weird.',
    'An unexpected parcel brings an expected smile.',
    'You are the main character of at least one small story today.',
    'The path is long, but the playlist is longer.',
    'Pink skies at night mean you should go outside.',
    'Your handwriting will be admired by a stranger.',
    'Do the thing you are avoiding for exactly five minutes.',
    'Luck arrives disguised as a delayed bus.',
    'Reply to the nice email. It is not as scary as it looks.'
  ];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let last = -1;

  document.querySelectorAll('.ik-fortune-cookie').forEach((root) => {
    const cookie = root.querySelector('.ik-fortune-cookie__cookie');
    const slip = root.querySelector('.ik-fortune-cookie__slip');
    const text = root.querySelector('.ik-fortune-cookie__text');
    const nums = root.querySelector('.ik-fortune-cookie__numbers');
    const again = root.querySelector('.ik-fortune-cookie__again');
    const count = root.querySelector('.ik-fortune-cookie__count');
    if (!cookie || !text) return;

    let n = 0;
    try { n = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (e) { n = 0; }
    const showCount = () => { if (count && n > 0) count.textContent = `cookies cracked on this device: ${n}`; };
    showCount();

    const pick = () => {
      let i;
      do { i = Math.floor(Math.random() * FORTUNES.length); } while (i === last && FORTUNES.length > 1);
      last = i;
      return FORTUNES[i];
    };
    const lucky = () => {
      const set = new Set();
      while (set.size < 6) set.add(1 + Math.floor(Math.random() * 49));
      return [...set].sort((a, b) => a - b).join(' \u00b7 ');
    };

    const crack = () => {
      if (cookie.classList.contains('ik-fortune-cookie--cracked')) return;
      cookie.classList.add('ik-fortune-cookie--cracked');
      cookie.setAttribute('aria-label', 'Cookie cracked open');
      text.textContent = pick();
      if (nums) nums.textContent = `lucky numbers: ${lucky()}`;
      if (slip && !reduce.matches) {
        slip.classList.remove('ik-fortune-cookie__slip--new');
        void slip.offsetWidth;
        slip.classList.add('ik-fortune-cookie__slip--new');
      }
      n += 1;
      try { localStorage.setItem(KEY, String(n)); } catch (e) { /* ignore */ }
      showCount();
      if (again) { again.hidden = false; again.focus(); }
    };
    const reset = () => {
      cookie.classList.remove('ik-fortune-cookie--cracked');
      cookie.setAttribute('aria-label', 'Crack the cookie open');
      text.textContent = 'Tap the cookie. Destiny is a little crumbly.';
      if (nums) nums.textContent = '';
      if (again) again.hidden = true;
      cookie.focus();
    };
    cookie.addEventListener('click', crack);
    if (again) again.addEventListener('click', reset);
  });
})();
