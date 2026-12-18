(() => {
  'use strict';
  const KEY = 'ik:time-of-day-theme-picker';
  const THEMES = {
    morning: ['Good morning, wanderer', 'The kettle is on and the garden journal is open to a fresh page.'],
    afternoon: ['Good afternoon, friend', 'Sun on the windowsill, bees in the lavender. Nothing needs doing yet.'],
    sunset: ['Evening, traveller', 'Everything has gone orange. The swifts are doing their last loops.'],
    night: ['Night owl, hello', 'Lamp low, tea cold. The site is dark so your eyes can rest.']
  };
  const pick = (hour) => (hour >= 5 && hour < 12 ? 'morning' : hour < 17 && hour >= 12 ? 'afternoon' : hour >= 17 && hour < 20 ? 'sunset' : 'night');

  document.querySelectorAll('.ik-time-of-day-theme-picker').forEach((root) => {
    const radios = [...root.querySelectorAll('input[type="radio"]')];
    const status = root.querySelector('[data-field="status"]');
    const hello = root.querySelector('[data-field="hello"]');
    const note = root.querySelector('[data-field="note"]');
    let choice = root.dataset.ikDefault || 'auto';
    try {
      const s = localStorage.getItem(KEY);
      if (s) choice = s;
    } catch (err) { /* ignore */ }
    if (choice !== 'auto' && !THEMES[choice]) choice = 'auto';

    const apply = () => {
      const theme = choice === 'auto' ? pick(new Date().getHours()) : choice;
      Object.keys(THEMES).forEach((t) => root.classList.toggle('ik-time-of-day-theme-picker--' + t, t === theme));
      status.textContent = choice === 'auto' ? 'auto: your clock says ' + theme : 'showing: ' + theme;
      hello.textContent = THEMES[theme][0];
      note.textContent = THEMES[theme][1];
      radios.forEach((r) => { r.checked = r.value === choice; });
    };
    radios.forEach((r) => r.addEventListener('change', () => {
      if (!r.checked) return;
      choice = r.value;
      try { localStorage.setItem(KEY, choice); } catch (err) { /* ignore */ }
      apply();
    }));
    apply();
    // In auto mode, notice when the hour rolls over.
    setInterval(() => { if (choice === 'auto' && !document.hidden) apply(); }, 60000);
  });
})();
