(() => {
  'use strict';
  const CLS = 'ik-microblog-mood-log';
  const KEY = 'ik:microblog-mood-log';

  const two = (n) => String(n).padStart(2, '0');

  document.querySelectorAll(`.${CLS}`).forEach((root) => {
    const form = root.querySelector(`.${CLS}__form`);
    const list = root.querySelector(`.${CLS}__list`);
    const count = root.querySelector(`.${CLS}__count`);
    const area = form.elements.post;
    const max = parseInt(root.dataset.ikMax, 10) || 30;
    const seeds = [...list.children];

    let posts = [];
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved)) posts = saved.slice(0, max);
    } catch (err) { posts = []; }

    function entry(p) {
      const li = document.createElement('li');
      li.className = `${CLS}__entry`;
      const face = document.createElement('span');
      face.className = `${CLS}__face`;
      face.setAttribute('aria-hidden', 'true');
      face.textContent = p.face;
      const body = document.createElement('div');
      body.className = `${CLS}__body`;
      const time = document.createElement('time');
      time.className = `${CLS}__date`;
      time.dateTime = p.iso;
      time.textContent = p.date;
      const text = document.createElement('p');
      text.className = `${CLS}__post`;
      text.textContent = p.post;
      const st = document.createElement('p');
      st.className = `${CLS}__status`;
      st.textContent = `mood: ${p.mood}${p.doing ? ` \u00b7 doing: ${p.doing}` : ''}`;
      body.append(time, text, st);
      li.append(face, body);
      return li;
    }

    function render() {
      list.textContent = '';
      posts.forEach((p) => list.appendChild(entry(p)));
      seeds.forEach((s) => list.appendChild(s));
    }

    area.addEventListener('input', () => { count.textContent = String(140 - area.value.length); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = area.value.trim();
      if (!text) return;
      const d = new Date();
      posts.unshift({
        face: form.elements.face.value,
        post: text,
        mood: form.elements.mood.value,
        doing: form.elements.doing.value.trim(),
        date: `${two(d.getDate())}-${two(d.getMonth() + 1)}-${d.getFullYear()}`,
        iso: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
      });
      posts = posts.slice(0, max);
      try { localStorage.setItem(KEY, JSON.stringify(posts)); } catch (err) { /* private mode: fine */ }
      form.elements.post.value = '';
      form.elements.doing.value = '';
      count.textContent = '140';
      render();
      area.focus();
    });

    root.querySelector('[data-ik-reset]').addEventListener('click', () => {
      posts = [];
      try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
      render();
    });

    render();
  });
})();
