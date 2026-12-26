/**
 * Sprintora – app.js
 * Top menu, active item, header actions, Theme Customizer,
 * dismissible notices, tooltips and Feather icons.
 * Requires theme-init.js (in <head>), bootstrap.bundle and feather.
 */
(function () {
  'use strict';

  var T = window.Sprintora.theme;
  var html = document.documentElement;
  var body = document.body;
  var settings = T.read();
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function emit() { document.dispatchEvent(new CustomEvent('sp:settings', { detail: settings })); }

  function update(key, value) {
    settings[key] = value;
    T.save(settings);
    T.apply(settings);
    syncCustomizer();
    emit();
  }

  // ---------- Icons ----------
  if (window.feather) window.feather.replace({ 'stroke-width': 2 });

  // ---------- Active menu item (from the current file name) ----------
  var current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  $$('.sp-menu a[href], .sp-mnav ul a[href], .sp-side nav a[href]:not([data-noactive])').forEach(function (a) {
    if ((a.getAttribute('href') || '').toLowerCase() !== current) return;
    a.classList.add('active');
    a.setAttribute('aria-current', 'page');
    var item = a.closest('.sp-menu__item');
    if (item) { var t = item.querySelector('.sp-menu__link'); if (t) t.classList.add('active'); }
  });

  // Vertical layout: collapse / expand the sidebar
  $$('[data-sp-toggle="sidebar"]').forEach(function (b) {
    b.addEventListener('click', function () { update('sidebarSize', settings.sidebarSize === 'compact' ? 'full' : 'compact'); });
  });
  var activeSide = document.querySelector('.sp-side a.active');
  if (activeSide && activeSide.scrollIntoView) { var body2 = document.querySelector('.sp-side__body'); if (body2) body2.scrollTop = activeSide.offsetTop - 120; }

  // Open menu dropdowns on hover (desktop, mouse only)
  var hoverable = window.matchMedia('(hover: hover) and (min-width: 1200px)');
  $$('.sp-menu__item.dropdown').forEach(function (item) {
    var btn = item.querySelector('[data-bs-toggle="dropdown"]');
    var t;
    item.addEventListener('mouseenter', function () { if (!hoverable.matches || !window.bootstrap) return; clearTimeout(t); bootstrap.Dropdown.getOrCreateInstance(btn).show(); btn.blur(); });
    item.addEventListener('mouseleave', function () { if (!hoverable.matches || !window.bootstrap) return; t = setTimeout(function () { bootstrap.Dropdown.getOrCreateInstance(btn).hide(); }, 120); });
  });

  // ---------- Header ----------
  $$('[data-sp-toggle="theme"]').forEach(function (b) {
    b.addEventListener('click', function () { update('theme', settings.theme === 'dark' ? 'light' : 'dark'); });
  });
  $$('[data-sp-toggle="fullscreen"]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!document.fullscreenElement) { if (html.requestFullscreen) html.requestFullscreen(); }
      else if (document.exitFullscreen) document.exitFullscreen();
    });
  });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      var s = document.querySelector('.sp-topbar .sp-search input');
      if (s) { e.preventDefault(); s.focus(); }
    }
  });

  // ---------- Customizer ----------
  var cz = document.getElementById('spCustomizer');
  function syncCustomizer() {
    if (!cz) return;
    $$('input[data-setting]', cz).forEach(function (i) { i.checked = settings[i.getAttribute('data-setting')] === i.value; });
  }
  if (cz) {
    cz.addEventListener('change', function (e) {
      if (e.target.matches('input[data-setting]')) update(e.target.getAttribute('data-setting'), e.target.value);
    });
    var reset = cz.querySelector('[data-sp-reset]');
    if (reset) reset.addEventListener('click', function () {
      settings = Object.assign({}, T.DEFAULTS);
      T.save(settings); T.apply(settings); syncCustomizer(); emit();
    });
    syncCustomizer();
  }

  // ---------- Dismissible notices (remembered per browser) ----------
  $$('[data-sp-notice]').forEach(function (box) {
    var key = 'sprintora-notice-' + box.getAttribute('data-sp-notice');
    var seen = false;
    try { seen = localStorage.getItem(key) === '1'; } catch (e) { /* ignore */ }
    if (seen) box.hidden = true;
    var btn = box.querySelector('[data-sp-dismiss]');
    if (btn) btn.addEventListener('click', function () {
      box.hidden = true;
      try { localStorage.setItem(key, '1'); } catch (e) { /* ignore */ }
    });
  });

  // ---------- Bootstrap helpers ----------
  if (window.bootstrap) {
    $$('[data-bs-toggle="tooltip"]').forEach(function (el) { new bootstrap.Tooltip(el); });
    $$('[data-bs-toggle="popover"]').forEach(function (el) { new bootstrap.Popover(el); });
  }

  // Segmented controls
  $$('.sp-seg').forEach(function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $$('button', g).forEach(function (x) { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', x === b); });
    });
  });

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  window.Sprintora.settings = function () { return settings; };
})();
