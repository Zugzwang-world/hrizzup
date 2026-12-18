(() => {
  'use strict';
  const KEY = 'ik:profile-card-oldsocial';

  document.querySelectorAll('.ik-profile-card-oldsocial').forEach((root) => {
    const friend = root.querySelector('[data-ik-action="friend"]');
    const msgBtn = root.querySelector('[data-ik-action="message"]');
    const form = root.querySelector('.ik-profile-card-oldsocial__compose');
    const note = root.querySelector('.ik-profile-card-oldsocial__note');
    const select = root.querySelector('.ik-profile-card-oldsocial__select');
    if (!friend || !msgBtn || !form || !note) return;

    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (err) { saved = {}; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* ignore */ } };

    const paintFriend = () => {
      friend.setAttribute('aria-pressed', String(!!saved.friend));
      friend.textContent = saved.friend ? '\u2713 Request sent!' : '+ Add to friends';
    };
    if (select && saved.mood) select.value = saved.mood;
    paintFriend();

    friend.addEventListener('click', () => {
      saved.friend = !saved.friend;
      save();
      paintFriend();
      note.textContent = saved.friend ? 'Marzipan will see your request next login.' : 'Request taken back.';
    });
    msgBtn.addEventListener('click', () => {
      const open = form.hidden;
      form.hidden = !open;
      msgBtn.setAttribute('aria-expanded', String(open));
      if (open) form.querySelector('textarea').focus();
    });
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const area = form.querySelector('textarea');
      if (!area.value.trim()) { note.textContent = 'Write something first, shy one.'; area.focus(); return; }
      area.value = '';
      form.hidden = true;
      msgBtn.setAttribute('aria-expanded', 'false');
      note.textContent = 'Message sent! (It went into the toaster.)';
    });
    if (select) {
      select.addEventListener('change', () => { saved.mood = select.value; save(); note.textContent = `Mood changed to ${select.value}.`; });
    }
  });
})();
