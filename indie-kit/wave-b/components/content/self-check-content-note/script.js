(function () {
  document.querySelectorAll('.ik-self-check-content-note').forEach(function (note) {
    var wide = parseInt(note.getAttribute('data-ik-wide'), 10) || 900;
    function set(item, ok, text) {
      item.classList.toggle('is-ok', ok);
      item.classList.toggle('is-hmm', !ok);
      var mark = item.querySelector('.ik-self-check-content-note__mark');
      var res = item.querySelector('.ik-self-check-content-note__result');
      if (mark) mark.textContent = ok ? '\u2713' : '~';
      if (res) res.textContent = text;
    }
    function run() {
      note.querySelectorAll('[data-ik-check]').forEach(function (item) {
        var kind = item.getAttribute('data-ik-check');
        if (kind === 'js') set(item, true, 'scripts are on. you are set.');
        if (kind === 'wide') {
          var big = window.innerWidth >= wide;
          set(item, big, big ? 'your screen is roomy. lovely.' : 'small screen spotted: it still works, just a bit squished.');
        }
      });
    }
    run();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(run, 150); });
  });
})();
