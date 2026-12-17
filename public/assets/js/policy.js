/* ==========================================================================
   CareerBridge BD — policy page
   Hash-linkable sections with a sticky side nav that tracks scroll position.
   ========================================================================== */
(function () {
  'use strict';

  var S = window.Store;
  var D = window.JobData;
  var CFG = window.CONFIG || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* Highlight the section currently in view */
  function initScrollSpy() {
    var links = $$('[data-policy-link]');
    var sections = links.map(function (link) {
      return document.querySelector(link.getAttribute('href'));
    }).filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return;

    function setActive(id) {
      links.forEach(function (link) {
        link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
      });
    }

    var io = new IntersectionObserver(function (entries) {
      var visible = entries
        .filter(function (entry) { return entry.isIntersecting; })
        .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
      if (visible.length) setActive(visible[0].target.id);
    }, { rootMargin: '-25% 0px -60% 0px', threshold: 0 });

    sections.forEach(function (section) { io.observe(section); });

    function fromHash() {
      var id = window.location.hash.replace('#', '');
      if (id) setActive(id);
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  function initAlerts() {
    var field = $('#footer-field');
    if (!field) return;

    D.categories.forEach(function (cat) {
      var opt = document.createElement('option');
      opt.value = cat.name;
      opt.textContent = cat.name;
      field.appendChild(opt);
    });

    $('#footer-alerts-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!field.value) { field.focus(); S.toast('Choose a field first', 'warn'); return; }
      var res = S.openWhatsApp([
        '🔔 JOB ALERTS — ' + CFG.brandName,
        '',
        'Field: ' + field.value,
        'Source: policy page',
        '',
        'Please send me new job alerts on WhatsApp. I will reply STOP to unsubscribe.'
      ]);
      S.toast(res.opened ? 'WhatsApp opened — press send to join' : 'Tap Open WhatsApp to finish');
      e.target.reset();
    });
  }

  function boot() {
    initScrollSpy();
    initAlerts();
    if (window.lucide) window.lucide.createIcons();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
