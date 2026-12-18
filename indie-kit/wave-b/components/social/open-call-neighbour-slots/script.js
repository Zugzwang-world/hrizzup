(function () {
  var P = 'ik-open-call-neighbour-slots';
  var KEY = 'ik:open-call-neighbour-slots';
  document.querySelectorAll('.' + P).forEach(function (root) {
    var form = root.querySelector('.' + P + '__form');
    var input = root.querySelector('.' + P + '__input');
    var cancel = root.querySelector('.' + P + '__cancel');
    var count = root.querySelector('.' + P + '__count');
    var current = null;
    var saved = [];

    function tally() {
      var filled = root.querySelectorAll('.' + P + '__button').length;
      var empty = root.querySelectorAll('.' + P + '__slot').length;
      count.textContent = filled + ' neighbours, ' + empty + (empty === 1 ? ' empty lot' : ' empty lots');
    }

    function fill(slot, name) {
      var a = document.createElement('a');
      a.href = '#';
      a.className = P + '__button ' + P + '__button--new';
      a.textContent = name;
      slot.replaceWith(a);
      return a;
    }

    try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { saved = []; }
    if (!Array.isArray(saved)) saved = [];
    saved.forEach(function (name) {
      var slot = root.querySelector('.' + P + '__slot');
      if (slot && typeof name === 'string') fill(slot, name.slice(0, 14));
    });
    tally();

    root.addEventListener('click', function (e) {
      var slot = e.target.closest('.' + P + '__slot');
      if (slot) {
        current = slot;
        form.hidden = false;
        input.value = '';
        input.focus();
        return;
      }
      if (e.target.closest('.' + P + '__button')) e.preventDefault();
    });

    cancel.addEventListener('click', function () {
      form.hidden = true;
      if (current) current.focus();
      current = null;
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = input.value.trim().slice(0, 14);
      if (!name || !current) return;
      var a = fill(current, name);
      saved.push(name);
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* storage off: keep it for this visit only */ }
      form.hidden = true;
      current = null;
      tally();
      a.focus();
    });
  });
})();
