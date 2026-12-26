/**
 * Sprintora – ApexCharts helper.
 *   Sprintora.chart('#el', function (t) { return options; });
 * The builder gets theme colors (t) and runs again whenever the Theme
 * Customizer changes, so charts follow dark mode, fonts and colors.
 */
(function () {
  'use strict';

  var list = [];
  var css = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };

  function theme() {
    return {
      ink: css('--sp-ink'), ink2: css('--sp-ink-2'), soft: css('--sp-soft'), line: css('--sp-line'), line2: css('--sp-line-2'),
      surface: css('--sp-surface'), bg2: css('--sp-bg-2'), primary: css('--sp-primary'),
      m1: css('--sp-m1'), m2: css('--sp-m2'), m3: css('--sp-m3'), m4: css('--sp-m4'), m5: css('--sp-m5'),
      success: css('--sp-success'), high: css('--sp-high'), m6: css('--sp-m6'), warning: css('--sp-warning'), danger: css('--sp-danger'), info: css('--sp-info'),
      body: css('--sp-font-body'), heading: css('--sp-font-heading'), mono: css('--sp-font-mono'),
      dark: document.documentElement.getAttribute('data-bs-theme') === 'dark'
    };
  }

  function defaults(t) {
    return {
      chart: { toolbar: { show: false }, fontFamily: t.body, foreColor: t.soft, parentHeightOffset: 0, animations: { speed: 350 } },
      grid: { borderColor: t.line, strokeDashArray: 4, padding: { left: 6, right: 10, top: -6 } },
      dataLabels: { enabled: false },
      legend: { show: false },
      tooltip: { theme: t.dark ? 'dark' : 'light', style: { fontFamily: t.body } },
      xaxis: { axisBorder: { show: false }, axisTicks: { show: false }, labels: { style: { fontFamily: t.mono, fontSize: '11px' }, hideOverlappingLabels: true } },
      yaxis: { labels: { style: { fontFamily: t.mono, fontSize: '11px' } } }
    };
  }

  function merge(a, b) {
    var out = Array.isArray(a) ? a.slice() : Object.assign({}, a);
    Object.keys(b || {}).forEach(function (k) {
      var v = b[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && a && typeof a[k] === 'object' && a[k] && !Array.isArray(a[k])) out[k] = merge(a[k], v);
      else out[k] = v;
    });
    return out;
  }

  function chart(sel, build) {
    if (!window.ApexCharts) return null;
    var el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    if (!el) return null;
    var make = function () { var t = theme(); return merge(defaults(t), build(t)); };
    var c = new ApexCharts(el, make());
    c.render();
    list.push({ c: c, make: make });
    return c;
  }

  function days(n) {
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      out.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    }
    return out;
  }

  function wave(n, base, amp, seed, trend) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(+(base + Math.sin((i + seed) * 1.1) * amp + Math.cos((i + seed) * .55) * amp * .5 + i * (trend || 0)).toFixed(2));
    return out;
  }

  document.addEventListener('sp:settings', function () {
    requestAnimationFrame(function () { list.forEach(function (x) { x.c.updateOptions(x.make(), false, false); }); });
  });

  window.Sprintora = window.Sprintora || {};
  window.Sprintora.chart = chart;
  window.Sprintora.colors = theme;
  window.Sprintora.days = days;
  window.Sprintora.wave = wave;
})();
