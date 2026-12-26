/**
 * Sprintora – theme-init.js
 * Load in <head>, right after the stylesheet (not deferred).
 * Applies saved Theme Customizer settings before the page paints.
 * Fonts are bundled locally (assets/fonts), so nothing loads from Google.
 *
 * To change the defaults for everyone, edit DEFAULTS below.
 */
(function () {
  'use strict';

  var KEY = 'sprintora-settings';

  var DEFAULTS = {
    theme: 'light',        // light | dark
    dir: 'rtl',            // ltr | rtl
    font: 'bricolage',     // see FONTS
    fontSize: '14',        // 13 | 14 | 15
    primary: 'forest',     // see COLORS
    radius: 'round',       // sharp | soft | round
    density: 'comfortable',// comfortable | compact
    menu: 'vertical',      // vertical (sidebar) | horizontal (top menu)
    sidebarSize: 'full',   // full | compact (vertical layout only)
    nav: 'light',          // menu color: light | dark
    layout: 'fluid'        // fluid | boxed
  };

  // Heading + body pairs. All fonts live in assets/fonts (SIL OFL 1.1).
  var FONTS = {
    bricolage: { heading: 'Bricolage Grotesque', body: 'Figtree' },
    inter:   { heading: 'Inter', body: 'Inter' },
    grotesk: { heading: 'Space Grotesk', body: 'Inter' },
    manrope: { heading: 'Manrope', body: 'Manrope' }
  };

  // [color, "r, g, b", text color on top of it]
  var COLORS = {
    forest:  ['#2B7A5B', '43, 122, 91', '#FFFFFF'],
    violet:  ['#7A5AF8', '122, 90, 248', '#FFFFFF'],
    blue:    ['#3E7BFA', '62, 123, 250', '#FFFFFF'],
    tangerine: ['#F07A2B', '240, 122, 43', '#FFFFFF'],
    berry:   ['#C2407A', '194, 64, 122', '#FFFFFF'],
    ink:     ['#1C1B19', '28, 27, 25', '#FFFFFF']
  };

  function apply(s) {
    var html = document.documentElement;
    html.setAttribute('data-bs-theme', s.theme);
    html.setAttribute('dir', s.dir);
    html.setAttribute('data-radius', s.radius);
    html.setAttribute('data-density', s.density);
    html.setAttribute('data-nav', s.nav);
    html.setAttribute('data-menu', s.menu);
    html.setAttribute('data-sidebar-size', s.sidebarSize);
    html.setAttribute('data-layout', s.layout);

    var f = FONTS[s.font] || FONTS.bricolage;
    html.style.setProperty('--sp-font-heading', "'" + f.heading + "', system-ui, sans-serif");
    html.style.setProperty('--sp-font-body', "'" + f.body + "', system-ui, sans-serif");
    html.style.setProperty('--sp-fs', s.fontSize + 'px');

    var c = COLORS[s.primary] || COLORS.forest;
    html.style.setProperty('--sp-primary', c[0]);
    html.style.setProperty('--sp-primary-rgb', c[1]);
    html.style.setProperty('--sp-on-primary', c[2]);

    var link = document.getElementById('sp-style');
    if (link) {
      var want = s.dir === 'rtl' ? link.getAttribute('data-rtl') : link.getAttribute('data-ltr');
      if (want && link.getAttribute('href') !== want) link.setAttribute('href', want);
    }
  }

  function read() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }
    return Object.assign({}, DEFAULTS, saved);
  }

  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage blocked */ }
  }

  window.Sprintora = window.Sprintora || {};
  window.Sprintora.theme = { KEY: KEY, DEFAULTS: DEFAULTS, FONTS: FONTS, COLORS: COLORS, apply: apply, read: read, save: save };

  apply(read());
})();
