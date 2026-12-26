/**
 * Sprintora – Charts demo page (ApexCharts examples with demo data).
 */
(function () {
  'use strict';
  var S = window.Sprintora;
  if (!S || !S.chart) return;
  var d14 = S.days(14), wave = S.wave;
  var money = function (v) { return Number(v).toLocaleString() + 'h'; };
  var donut = function (t, labels) {
    return {
      chart: { type: 'donut', height: 280 },
      labels: labels,
      stroke: { width: 3, colors: [t.surface] },
      legend: { show: true, position: 'bottom', fontFamily: t.body, labels: { colors: t.ink2 }, markers: { size: 6 } },
      plotOptions: { pie: { donut: { size: '68%', labels: { show: true, name: { fontFamily: t.body }, value: { fontFamily: t.mono, color: t.ink, fontWeight: 600 }, total: { show: true, label: 'Total', color: t.soft, fontFamily: t.body } } } } }
    };
  };

  // ---------- Charts demo page ----------
  S.chart('#demo-area', function (t) { return { chart: { type: 'area', height: 260 }, series: [{ name: 'Created', data: wave(14, 70, 12, 1, 1) }, { name: 'Completed', data: wave(14, 24, 5, 3, .4) }], colors: [t.m1, t.primary], stroke: { curve: 'smooth', width: 2 }, fill: { type: 'gradient', gradient: { shadeIntensity: 0, opacityFrom: .35, opacityTo: 0 } }, xaxis: { categories: d14, tickAmount: 6, labels: { rotate: 0 } } }; });
  S.chart('#demo-line', function (t) { return { chart: { type: 'line', height: 260 }, series: [{ name: 'Lead time (d)', data: wave(14, 9, 1.2, 1, -.05) }, { name: 'Cycle time (d)', data: wave(14, 6.5, .8, 2, -.04) }, { name: 'Review time (d)', data: wave(14, 1.6, .3, 3, 0) }], colors: [t.m2, t.m1, t.danger], stroke: { width: 2, curve: 'smooth' }, xaxis: { categories: d14, tickAmount: 6, labels: { rotate: 0 } } }; });
  S.chart('#demo-bar', function (t) { return { chart: { type: 'bar', height: 260 }, series: [{ name: 'Completed', data: [44, 55, 41, 67, 22, 43, 21] }, { name: 'Bugs', data: [3, 5, 2, 6, 1, 3, 2] }], colors: [t.primary, t.danger], plotOptions: { bar: { columnWidth: '50%', borderRadius: 3 } }, xaxis: { categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] } }; });
  S.chart('#demo-hbar', function (t) { return { chart: { type: 'bar', height: 260 }, series: [{ name: 'Hours', data: [182, 110, 86, 64, 31] }], colors: [t.m1], plotOptions: { bar: { horizontal: true, barHeight: '55%', borderRadius: 3 } }, xaxis: { categories: ['Checkout', 'Mobile', 'Data', 'Brand', 'Support'], labels: { formatter: function (v) { return Number(v).toLocaleString(); } } } }; });
  S.chart('#demo-donut', function (t) { return Object.assign(donut(t, ['Done', 'In progress', 'In review', 'To do']), { series: [212, 48, 19, 74], colors: [t.success, t.info, t.warning, t.line2] }); });
  S.chart('#demo-radial', function (t) { return { chart: { type: 'radialBar', height: 280 }, series: [82, 64, 41], colors: [t.primary, t.m1, t.success], labels: ['Checkout', 'Mobile', 'Brand'], plotOptions: { radialBar: { hollow: { size: '32%' }, track: { background: t.bg2 }, dataLabels: { name: { color: t.soft }, value: { color: t.ink, fontFamily: t.mono } } } }, legend: { show: true, position: 'bottom', labels: { colors: t.ink2 } } }; });
  S.chart('#demo-heat', function (t) {
    var hrs = ['00', '03', '06', '09', '12', '15', '18', '21'];
    return { chart: { type: 'heatmap', height: 280 }, series: ['Sun', 'Sat', 'Fri', 'Thu', 'Wed', 'Tue', 'Mon'].map(function (dname, i) { return { name: dname, data: hrs.map(function (h, j) { return { x: h, y: Math.round(20 + Math.sin(j * .8 + i) * 15 + (j > 2 && j < 7 && i > 1 ? 40 : 0)) }; }) }; }), colors: [t.primary], stroke: { width: 2, colors: [t.surface] }, plotOptions: { heatmap: { radius: 3, shadeIntensity: .6 } } };
  });
  S.chart('#demo-mixed', function (t) { return { chart: { type: 'line', height: 280 }, series: [{ name: 'Created', type: 'column', data: wave(14, 60, 10, 1, 1) }, { name: 'Completed', type: 'line', data: wave(14, 58, 8, 2, 0) }], colors: [t.line2, t.primary], stroke: { width: [0, 2.5], curve: 'smooth' }, plotOptions: { bar: { columnWidth: '55%', borderRadius: 2 } }, xaxis: { categories: d14, tickAmount: 6, labels: { rotate: 0 } }, yaxis: [{ labels: { formatter: function (v) { return v.toFixed(0); } } }, { opposite: true, labels: { formatter: function (v) { return v.toFixed(0); } } }] }; });
})();
