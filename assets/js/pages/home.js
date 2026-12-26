/**
 * Sprintora – Home: burndown chart and the "Today" task list.
 * Demo only: checking or adding tasks is kept in the page, nothing is saved.
 */
(function () {
  'use strict';

  var S = window.Sprintora || {};

  // ---------- Sprint burndown ----------
  if (S.chart) {
    S.chart('#chart-burndown', function (t) {
      var days = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14'];
      var ideal = days.map(function (_, i) { return Math.round(58 - (58 / 13) * i); });
      var actual = [58, 57, 54, 52, 47, 45, 40, 33, 24, null, null, null, null, null]; // day 9 = today
      return {
        chart: { type: 'area', height: 220 },
        series: [{ name: 'Remaining', data: actual }, { name: 'Ideal', data: ideal }],
        colors: [t.primary, t.line2],
        stroke: { curve: 'straight', width: [2.5, 1.5], dashArray: [0, 5] },
        fill: { type: ['gradient', 'solid'], opacity: [1, 0], gradient: { shadeIntensity: 0, opacityFrom: .25, opacityTo: 0 } },
        markers: { size: [0, 0], discrete: [{ seriesIndex: 0, dataPointIndex: 8, size: 5, fillColor: t.primary, strokeColor: t.surface }] },
        xaxis: { categories: days, labels: { rotate: 0 } },
        yaxis: { min: 0, max: 60, tickAmount: 3 }
      };
    });
  }

  // ---------- Today list ----------
  var list = document.querySelector('.sp-todos');
  var count = document.querySelector('[data-todo-count]');
  function recount() {
    if (!list || !count) return;
    var all = list.querySelectorAll('[data-todo]');
    var done = list.querySelectorAll('[data-todo]:checked');
    count.textContent = done.length + ' of ' + all.length + ' done';
  }
  if (list) {
    list.addEventListener('change', function (e) {
      if (!e.target.matches('[data-todo]')) return;
      e.target.closest('.sp-todo').classList.toggle('is-done', e.target.checked);
      recount();
    });
    recount();
  }
  var add = document.querySelector('[data-todo-add]');
  if (add && list) {
    add.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = add.querySelector('input');
      var text = input.value.trim();
      if (!text) return;
      var id = 'td' + Date.now();
      var li = document.createElement('li');
      li.className = 'sp-todo is-new';
      li.innerHTML = '<input class="form-check-input" type="checkbox" id="' + id + '" data-todo><label for="' + id + '"><span class="sp-todo__title"></span><span class="sp-todo__meta"><span class="sp-proj"><i class="sp-pdot" style="background: var(--sp-soft)"></i>No project</span></span></label><span class="sp-todo__time">—</span><span class="sp-avstack"></span>';
      li.querySelector('.sp-todo__title').textContent = text;
      list.appendChild(li);
      input.value = '';
      recount();
    });
  }
})();
