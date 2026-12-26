/**
 * Sprintora – timesheet totals, timer and file drop area (demo only).
 */
(function () {
  'use strict';

  // ---------- Timesheet totals ----------
  var ts = document.querySelector('[data-timesheet]');
  if (ts) {
    var fmt = function (n) { return (Math.round(n * 10) / 10) + 'h'; };
    var recalc = function () {
      var cols = [0, 0, 0, 0, 0, 0, 0], grand = 0;
      Array.prototype.forEach.call(ts.querySelectorAll('tbody tr'), function (tr) {
        var sum = 0;
        Array.prototype.forEach.call(tr.querySelectorAll('[data-hrs]'), function (inp, i) {
          var v = Math.max(0, parseFloat(inp.value) || 0);
          sum += v; cols[i] += v;
        });
        grand += sum;
        var cell = tr.querySelector('[data-row-total]'); if (cell) cell.textContent = fmt(sum);
      });
      cols.forEach(function (v, i) { var c = ts.querySelector('[data-col-total="' + i + '"]'); if (c) c.textContent = fmt(v); });
      var g = ts.querySelector('[data-grand-total]'); if (g) g.textContent = fmt(grand);
    };
    ts.addEventListener('input', recalc);
    recalc();
  }

  // ---------- Timer ----------
  var btn = document.querySelector('[data-timer]');
  var out = document.querySelector('[data-timer-display]');
  if (btn && out) {
    var started = 0, elapsed = 0, id = null;
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var draw = function () {
      var s = Math.floor((elapsed + (started ? Date.now() - started : 0)) / 1000);
      out.textContent = pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
    };
    btn.addEventListener('click', function () {
      if (id) { elapsed += Date.now() - started; started = 0; clearInterval(id); id = null; btn.classList.remove('is-running'); btn.setAttribute('aria-label', 'Start timer'); btn.innerHTML = '<i data-feather="play"></i>'; }
      else { started = Date.now(); id = setInterval(draw, 500); btn.classList.add('is-running'); btn.setAttribute('aria-label', 'Stop timer'); btn.innerHTML = '<i data-feather="pause"></i>'; }
      if (window.feather) feather.replace();
      draw();
    });
  }

  // ---------- File drop area (visual only) ----------
  var drop = document.querySelector('[data-drop]');
  if (drop) {
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('is-over'); }); });
    drop.addEventListener('drop', function (e) {
      var n = e.dataTransfer && e.dataTransfer.files ? e.dataTransfer.files.length : 0;
      var b = drop.querySelector('b'); if (b) b.textContent = n ? n + ' file(s) ready (demo: nothing uploaded)' : 'Drop files here';
    });
  }
})();
