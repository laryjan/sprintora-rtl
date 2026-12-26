/**
 * Sprintora – Icons page. Builds the grid from the Feather icons that ship
 * with the template (window.feather.icons), so it also works from file://.
 */
(function () {
  'use strict';

  var grid = document.querySelector('[data-icons]');
  if (!grid || !window.feather) return;
  var names = Object.keys(feather.icons).sort();
  var input = document.querySelector('.sp-filters input[type="search"]');
  var count = document.querySelector('[data-icon-count]');

  grid.innerHTML = names.map(function (n) {
    return '<button type="button" data-name="' + n + '" title="Copy ' + n + '">' + feather.icons[n].toSvg({ 'stroke-width': 1.75, 'aria-hidden': 'true' }) + '<span>' + n + '</span></button>';
  }).join('');
  if (count) count.textContent = names.length + ' icons';

  grid.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-name]');
    if (!b) return;
    var html = '<i data-feather="' + b.getAttribute('data-name') + '"></i>';
    var done = function () { b.classList.add('is-copied'); setTimeout(function () { b.classList.remove('is-copied'); }, 900); };
    if (window.Sprintora && Sprintora.copyText) Sprintora.copyText(html, done); else done();
  });

  if (input) input.addEventListener('input', function () {
    var q = input.value.trim().toLowerCase(), shown = 0;
    Array.prototype.forEach.call(grid.children, function (b) {
      var ok = !q || b.getAttribute('data-name').indexOf(q) !== -1;
      b.hidden = !ok; if (ok) shown++;
    });
    if (count) count.textContent = shown + ' icons';
  });
})();
