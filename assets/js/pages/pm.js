/**
 * Sprintora – shared project-management interactions and charts.
 * Every block checks for its markup first. Demo only: nothing is saved.
 * Connect drag & drop, checkboxes and forms to your own API.
 */
(function () {
  'use strict';

  var S = window.Sprintora || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------- Collapsible groups in task tables ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-group-toggle]');
    if (!b) return;
    var open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open);
    var tr = b.closest('tr').nextElementSibling;
    while (tr && tr.hasAttribute('data-group-row')) { tr.hidden = !open; tr = tr.nextElementSibling; }
  });

  // Round "complete" checkboxes strike the row
  document.addEventListener('change', function (e) {
    if (!e.target.matches('.sp-tasktable .sp-round')) return;
    e.target.closest('tr').classList.toggle('is-done', e.target.checked);
  });
  $$('.sp-tasktable .sp-round:checked').forEach(function (c) { c.closest('tr').classList.add('is-done'); });

  // ---------- Drag & drop (board columns, backlog lists) ----------
  var dragged = null;
  document.addEventListener('dragstart', function (e) {
    var card = e.target.closest && e.target.closest('[data-task]');
    if (!card) return;
    dragged = card;
    card.classList.add('is-dragging');
    if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', ''); } catch (err) { /* ignore */ } }
  });
  document.addEventListener('dragend', function () {
    if (dragged) dragged.classList.remove('is-dragging');
    dragged = null;
    $$('[data-dropzone]').forEach(function (z) { z.classList.remove('is-over'); });
    $$('.sp-col').forEach(function (c) { var n = $('.sp-count', c); if (n) n.textContent = $$('[data-task]', c).length; });
  });
  $$('[data-dropzone]').forEach(function (zone) {
    zone.addEventListener('dragover', function (e) {
      if (!dragged) return;
      e.preventDefault();
      zone.classList.add('is-over');
      var after = $$('[data-task]:not(.is-dragging)', zone).find(function (el) { var r = el.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
      if (after) zone.insertBefore(dragged, after); else zone.appendChild(dragged);
    });
    zone.addEventListener('dragleave', function (e) { if (!zone.contains(e.relatedTarget)) zone.classList.remove('is-over'); });
    zone.addEventListener('drop', function (e) { e.preventDefault(); zone.classList.remove('is-over'); });
  });
  // Links inside draggable cards should still work on click
  $$('a[data-task]').forEach(function (a) { a.addEventListener('dragstart', function () { a.blur(); }); });

  // ---------- Inbox ----------
  var items = $$('.sp-msg');
  items.forEach(function (it) {
    it.addEventListener('click', function () {
      items.forEach(function (x) { x.classList.toggle('active', x === it); });
      it.classList.remove('is-unread');
      var dot = $('.sp-unread', it); if (dot) dot.remove();
    });
  });
  var mark = $('[data-mark-read]');
  if (mark) mark.addEventListener('click', function () { items.forEach(function (it) { it.classList.remove('is-unread'); var d = $('.sp-unread', it); if (d) d.remove(); }); });

  // ---------- Subtasks ----------
  var subs = $('[data-subs]');
  if (subs) {
    var upd = function () {
      var all = $$('input', subs), done = all.filter(function (c) { return c.checked; });
      var n = $('[data-sub-count]'), bar = $('[data-sub-bar]');
      if (n) n.textContent = done.length + '/' + all.length;
      if (bar) bar.style.width = Math.round(done.length / all.length * 100) + '%';
    };
    subs.addEventListener('change', upd); upd();
  }

  // ---------- Charts ----------
  if (!S.chart) return;
  var fmt = function (v) { return Number(v).toLocaleString('en-US'); };
  function donut(t, labels, series, colors, label) {
    return {
      chart: { type: 'donut', height: 250 },
      series: series, labels: labels, colors: colors,
      stroke: { width: 3, colors: [t.surface] },
      legend: { show: true, position: 'bottom', fontFamily: t.body, labels: { colors: t.ink2 }, markers: { size: 6 } },
      plotOptions: { pie: { donut: { size: '70%', labels: { show: true, name: { fontFamily: t.body, color: t.soft }, value: { fontFamily: t.heading || t.body, color: t.ink, fontWeight: 600, formatter: function (v) { return fmt(v); } }, total: { show: true, label: label, color: t.soft, fontFamily: t.body, formatter: function (w) { return fmt(w.globals.seriesTotals.reduce(function (a, b) { return a + b; }, 0)); } } } } } }
    };
  }

  S.chart('#chart-mytasks', function (t) { return donut(t, ['Done', 'In progress', 'To do', 'Blocked'], [9, 4, 6, 1], [t.success, t.info, t.line2, t.danger], 'Tasks'); });
  S.chart('#chart-velocity', function (t) {
    return {
      chart: { type: 'bar', height: 280 },
      series: [{ name: 'Committed', data: [36, 42, 38, 40, 44, 58] }, { name: 'Completed', data: [31, 39, 36, 38, 41, 34] }],
      colors: [t.line2, t.primary],
      plotOptions: { bar: { columnWidth: '52%', borderRadius: 4 } },
      xaxis: { categories: ['S19', 'S20', 'S21', 'S22', 'S23', 'S24'] }
    };
  });
  S.chart('#chart-scope', function (t) { return donut(t, ['Features', 'Bugs', 'Tech debt', 'Design'], [28, 12, 10, 8], [t.primary, t.danger, t.warning, t.m1], 'Points'); });
  S.chart('#chart-team-load', function (t) {
    return {
      chart: { type: 'bar', height: 300, stacked: true },
      series: [{ name: 'Checkout', data: [14, 22, 10, 0, 4, 6] }, { name: 'Mobile', data: [6, 0, 4, 30, 8, 12] }, { name: 'Brand', data: [8, 4, 0, 0, 20, 0] }, { name: 'Data', data: [6, 18, 14, 9, 0, 18] }],
      colors: [t.m1, t.m2, t.m3, t.m4],
      plotOptions: { bar: { horizontal: true, barHeight: '58%', borderRadius: 3 } },
      xaxis: { categories: ['Ria', 'Daniel', 'Aisha', 'Leo', 'Nora', 'Tom'], max: 50, labels: { formatter: function (v) { return v + 'h'; } } },
      annotations: { xaxis: [{ x: 40, borderColor: t.danger, strokeDashArray: 4, label: { text: 'Capacity 40h', style: { background: t.danger, color: '#fff', fontFamily: t.body } } }] }
    };
  });
  S.chart('#chart-hours', function (t) {
    return {
      chart: { type: 'bar', height: 260, stacked: true },
      series: [{ name: 'Billable', data: [6.5, 7, 5.5, 7.5, 5, 0, 0] }, { name: 'Internal', data: [1.5, 1, 2, .5, 2, 0, 0] }],
      colors: [t.primary, t.line2],
      plotOptions: { bar: { columnWidth: '46%', borderRadius: 4 } },
      xaxis: { categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
      yaxis: { labels: { formatter: function (v) { return v + 'h'; } } }
    };
  });
  S.chart('#chart-throughput', function (t) {
    var w = ['W39', 'W40', 'W41', 'W42', 'W43', 'W44', 'W45', 'W46', 'W47', 'W48', 'W49', 'W50'];
    return { chart: { type: 'area', height: 290 }, series: [{ name: 'Created', data: [32, 41, 38, 45, 39, 50, 47, 44, 52, 48, 55, 51] }, { name: 'Completed', data: [28, 36, 40, 42, 41, 44, 49, 46, 50, 51, 53, 56] }], colors: [t.m1, t.primary], stroke: { curve: 'smooth', width: 2 }, fill: { type: 'gradient', gradient: { shadeIntensity: 0, opacityFrom: .25, opacityTo: 0 } }, xaxis: { categories: w } };
  });
  S.chart('#chart-cycle', function (t) {
    return { chart: { type: 'bar', height: 290 }, series: [{ name: 'Days', data: [1.2, 2.8, 1.6, .9] }], colors: [t.primary], plotOptions: { bar: { horizontal: true, barHeight: '50%', borderRadius: 4, distributed: true } }, legend: { show: false }, xaxis: { categories: ['To do', 'In progress', 'In review', 'QA'], labels: { formatter: function (v) { return v + 'd'; } } }, colors: [t.line2, t.info, t.warning, t.m1] };
  });
  S.chart('#chart-status', function (t) { return donut(t, ['Done', 'In progress', 'In review', 'To do', 'Blocked'], [212, 48, 19, 74, 6], [t.success, t.info, t.warning, t.line2, t.danger], 'Tasks'); });
  S.chart('#chart-storage', function (t) { return donut(t, ['Design', 'Docs', 'Images', 'Video', 'Other'], [12.4, 3.1, 6.8, 14.2, 1.5], [t.m3, t.m4, t.m1, t.m2, t.line2], 'GB'); });
})();
