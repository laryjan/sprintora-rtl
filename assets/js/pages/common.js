/**
 * Sprintora – shared page helpers (load on any page that needs them).
 * Every block checks for its markup first, so unused blocks do nothing.
 * NOTE: all forms are demo-only. They validate in the browser and never
 * send data anywhere. Connect them to your own backend.
 */
(function () {
  'use strict';

  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var icons = function () { if (window.feather) feather.replace({ 'stroke-width': 2 }); };

  // ---------- Copy to clipboard ----------
  function copyText(text, done) {
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      ta.remove(); done();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy], [data-copy-target]');
    if (!b) return;
    var text = b.getAttribute('data-copy');
    if (!text) {
      var t = document.querySelector(b.getAttribute('data-copy-target'));
      text = t ? ('value' in t && t.tagName !== 'PRE' ? t.value : t.textContent) : '';
    }
    copyText(text, function () {
      var old = b.innerHTML;
      b.innerHTML = '<i data-feather="check"></i>' + (b.textContent.trim() ? ' Copied' : '');
      icons();
      setTimeout(function () { b.innerHTML = old; icons(); }, 1300);
    });
  });
  window.Sprintora = window.Sprintora || {};
  window.Sprintora.copyText = copyText;

  // ---------- Reveal / hide secret ----------
  $$('[data-secret]').forEach(function (wrap) {
    var span = wrap.querySelector('span');
    var btn = wrap.querySelector('button');
    var full = wrap.getAttribute('data-secret');
    var masked = span.textContent;
    if (btn) btn.addEventListener('click', function () {
      var show = span.textContent === masked;
      span.textContent = show ? full : masked;
      btn.setAttribute('aria-label', show ? 'Hide key' : 'Show key');
      btn.innerHTML = '<i data-feather="' + (show ? 'eye-off' : 'eye') + '"></i>';
      icons();
    });
  });

  // ---------- Select-all checkboxes ----------
  $$('table').forEach(function (table) {
    var all = table.querySelector('thead input[type="checkbox"]');
    if (!all) return;
    var rows = function () { return $$('tbody input[type="checkbox"]', table); };
    all.addEventListener('change', function () { rows().forEach(function (c) { c.checked = all.checked; }); });
    table.addEventListener('change', function (e) {
      if (!e.target.matches('tbody input[type="checkbox"]')) return;
      var r = rows(), n = r.filter(function (c) { return c.checked; }).length;
      all.checked = n === r.length; all.indeterminate = n > 0 && n < r.length;
    });
  });

  // ---------- Instant table search: data-table-search="#tableId" ----------
  $$('[data-table-search]').forEach(function (input) {
    var table = document.querySelector(input.getAttribute('data-table-search'));
    if (!table) return;
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      $$('tbody tr', table).forEach(function (tr) { tr.hidden = q && tr.textContent.toLowerCase().indexOf(q) === -1; });
    });
  });

  // ---------- Range sliders with live output ----------
  $$('input[type="range"][data-output]').forEach(function (r) {
    var out = document.querySelector(r.getAttribute('data-output'));
    var fmt = r.getAttribute('data-format') || '{v}';
    var upd = function () { if (out) out.textContent = fmt.replace('{v}', r.value); };
    r.addEventListener('input', upd); upd();
  });

  // ---------- Password show / hide + strength ----------
  $$('[data-pass-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = b.parentElement.querySelector('input');
      var show = i.type === 'password';
      i.type = show ? 'text' : 'password';
      b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      b.innerHTML = '<i data-feather="' + (show ? 'eye-off' : 'eye') + '"></i>';
      icons();
    });
  });
  $$('[data-strength]').forEach(function (i) {
    var bar = document.querySelector(i.getAttribute('data-strength'));
    if (!bar) return;
    i.addEventListener('input', function () {
      var v = i.value, s = 0;
      if (v.length >= 8) s++;
      if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++;
      if (/\d/.test(v)) s++;
      if (/[^A-Za-z0-9]/.test(v)) s++;
      bar.setAttribute('data-level', v ? Math.max(1, s) : 0);
    });
  });

  // ---------- One-time code inputs ----------
  $$('[data-otp]').forEach(function (wrap) {
    var ins = $$('input', wrap);
    ins.forEach(function (inp, i) {
      inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 1); if (inp.value && ins[i + 1]) ins[i + 1].focus(); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) ins[i - 1].focus(); });
      inp.addEventListener('paste', function (e) {
        var t = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
        if (!t) return; e.preventDefault();
        ins.forEach(function (x, j) { x.value = t[j] || ''; });
        (ins[Math.min(t.length, ins.length) - 1] || inp).focus();
      });
    });
  });

  // ---------- Demo form validation (no data is sent) ----------
  $$('[data-validate]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.classList.add('was-validated');
      if (!form.checkValidity()) return;
      var btn = form.querySelector('[type="submit"]');
      var go = form.getAttribute('data-redirect');
      if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Please wait…'; }
      setTimeout(function () {
        if (go) { window.location.href = go; return; }
        if (btn) { btn.disabled = false; btn.innerHTML = '<i data-feather="check"></i> Saved (demo)'; icons(); }
      }, 800);
    });
  });

  // ---------- Countdown: data-countdown="2027-02-01T09:00:00" ----------
  var cd = document.querySelector('[data-countdown]');
  if (cd) {
    var end = new Date(cd.getAttribute('data-countdown')).getTime();
    var set = function (k, v) { var el = cd.querySelector('[data-cd="' + k + '"]'); if (el) el.textContent = String(v).padStart(2, '0'); };
    var tick = function () { var d = Math.max(0, end - Date.now()); set('d', Math.floor(d / 864e5)); set('h', Math.floor(d / 36e5) % 24); set('m', Math.floor(d / 6e4) % 60); set('s', Math.floor(d / 1e3) % 60); };
    tick(); setInterval(tick, 1000);
  }

  // ---------- Preview / Code tabs on component pages ----------
  document.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-demo-tab]');
    if (!tab) return;
    var card = tab.closest('.sp-demo');
    var mode = tab.getAttribute('data-demo-tab');
    $$('[data-demo-tab]', card).forEach(function (b) { b.classList.toggle('active', b === tab); b.setAttribute('aria-pressed', b === tab); });
    card.querySelector('.sp-demo__preview').hidden = mode !== 'preview';
    card.querySelector('.sp-demo__code').hidden = mode !== 'code';
  });

  // ---------- Show a Bootstrap toast: data-toast-show="#id" ----------
  $$('[data-toast-show]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = document.querySelector(b.getAttribute('data-toast-show'));
      if (t && window.bootstrap) bootstrap.Toast.getOrCreateInstance(t).show();
    });
  });

  // ---------- Create API key modal (demo) ----------
  var keyForm = document.querySelector('[data-key-form]');
  if (keyForm) {
    keyForm.addEventListener('submit', function (e) {
      e.preventDefault();
      keyForm.classList.add('was-validated');
      if (!keyForm.checkValidity()) return;
      var chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
      var key = 'sk_live_';
      for (var i = 0; i < 32; i++) key += chars[Math.floor(Math.random() * chars.length)];
      var out = document.querySelector('[data-key-result]');
      if (out) {
        out.hidden = false;
        out.querySelector('code').textContent = key;
        out.querySelector('[data-copy]').setAttribute('data-copy', key);
      }
      keyForm.hidden = true;
    });
  }

  // ---------- Toggle rows off (dim) ----------
  document.addEventListener('change', function (e) {
    if (!e.target.matches('[data-row-toggle]')) return;
    var row = e.target.closest('tr, .sp-toggle-row');
    if (row) row.style.opacity = e.target.checked ? '' : '.55';
  });
})();

// ---------- Pricing: monthly / yearly switch ----------
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-period]');
  if (!b) return;
  var y = b.getAttribute('data-period') === 'y';
  Array.prototype.forEach.call(document.querySelectorAll('[data-price-m]'), function (s) {
    s.textContent = s.getAttribute(y ? 'data-price-y' : 'data-price-m');
  });
});
