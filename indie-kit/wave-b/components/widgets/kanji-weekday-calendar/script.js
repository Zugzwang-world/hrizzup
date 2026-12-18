(function () {
  var NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  var P = 'ik-kanji-weekday-calendar__day--';

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  Array.prototype.forEach.call(document.querySelectorAll('.ik-kanji-weekday-calendar'), function (root) {
    var body = root.querySelector('tbody');
    var label = root.querySelector('.ik-kanji-weekday-calendar__month');
    var marks = (root.getAttribute('data-ik-marks') || '').split(',').map(function (s) { return s.trim(); });
    var now = new Date();
    var todayKey = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    var start = /^(\d{4})-(\d{2})$/.exec(root.getAttribute('data-ik-month') || '');
    var view = start ? new Date(+start[1], +start[2] - 1, 1) : new Date(now.getFullYear(), now.getMonth(), 1);

    function cell(row) { var td = document.createElement('td'); row.appendChild(td); return td; }

    function draw() {
      var y = view.getFullYear();
      var m = view.getMonth();
      var first = new Date(y, m, 1).getDay();
      var days = new Date(y, m + 1, 0).getDate();
      label.textContent = y + '年' + (m + 1) + '月 · ' + NAMES[m] + ' ' + y;
      body.textContent = '';
      var row = document.createElement('tr');
      for (var i = 0; i < first; i++) cell(row);
      for (var d = 1; d <= days; d++) {
        if (row.children.length === 7) { body.appendChild(row); row = document.createElement('tr'); }
        var col = row.children.length;
        var td = cell(row);
        var key = y + '-' + pad(m + 1) + '-' + pad(d);
        td.textContent = d;
        if (col === 0) td.classList.add(P + 'sun');
        if (col === 6) td.classList.add(P + 'sat');
        if (key === todayKey) { td.classList.add(P + 'today'); td.setAttribute('aria-current', 'date'); }
        if (marks.indexOf(key) !== -1) { td.classList.add(P + 'mark'); td.title = 'updated'; }
      }
      while (row.children.length < 7) cell(row);
      body.appendChild(row);
    }

    root.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-ik-step]');
      if (!btn) return;
      view.setMonth(view.getMonth() + Number(btn.getAttribute('data-ik-step')));
      draw();
    });

    draw();
  });
})();
