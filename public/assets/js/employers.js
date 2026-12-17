/* ==========================================================================
   CareerBridge BD — employer page
   Counters, post-a-job brief and the WhatsApp handoff with its own reference.
   ========================================================================== */
(function () {
  'use strict';

  var S = window.Store;
  var D = window.JobData;
  var CFG = window.CONFIG || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------ */
  /* Counters                                                            */
  /* ------------------------------------------------------------------ */
  function initCounters() {
    var nodes = $$('[data-count]');
    if (!nodes.length) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function set(el, value) {
      el.textContent = S.groupBD(Math.round(value)) + (el.getAttribute('data-suffix') || '');
    }

    if (reduce || !('IntersectionObserver' in window)) {
      nodes.forEach(function (el) { set(el, Number(el.getAttribute('data-count'))); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var end = Number(el.getAttribute('data-count')) || 0;
        var start = performance.now();
        function step(now) {
          var t = Math.min(1, (now - start) / 1300);
          set(el, end * (1 - Math.pow(1 - t, 3)));
          if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    }, { threshold: 0.4 });

    nodes.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------ */
  /* Form helpers                                                        */
  /* ------------------------------------------------------------------ */
  function fillCategories() {
    var select = $('#e-category');
    if (!select) return;
    D.categories.forEach(function (cat) {
      var opt = document.createElement('option');
      opt.value = cat.name;
      opt.textContent = cat.name;
      select.appendChild(opt);
    });
  }

  function setDeadlineDefault() {
    var input = $('#e-deadline');
    if (!input) return;
    var d = new Date(Date.now() + 21 * 86400000);
    input.value = d.toISOString().slice(0, 10);
    input.min = new Date().toISOString().slice(0, 10);
  }

  function formatSalaryField(input) {
    var digits = String(input.value || '').replace(/[^\d]/g, '');
    input.value = digits ? S.groupBD(Number(digits)) : '';
  }

  function showError(message) {
    var box = $('#employer-error');
    box.innerHTML = '<strong>Please check this:</strong> ' + S.esc(message);
    box.classList.add('is-visible');
    box.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  function clearError() {
    var box = $('#employer-error');
    box.textContent = '';
    box.classList.remove('is-visible');
  }

  function validPhone(value) {
    var digits = String(value).replace(/\D/g, '');
    return (digits.length === 13 && digits.indexOf('880') === 0) ||
      (digits.length === 11 && digits.indexOf('0') === 0);
  }

  function readForm() {
    return {
      company: $('#e-company').value.trim(),
      contact: $('#e-contact').value.trim(),
      phone: $('#e-phone').value.trim(),
      email: $('#e-email').value.trim(),
      role: $('#e-role').value.trim(),
      category: $('#e-category').value,
      vacancies: $('#e-vacancies').value.trim(),
      type: $('#e-type').value,
      location: $('#e-location').value.trim(),
      experience: $('#e-experience').value,
      salaryMin: $('#e-salary-min').value.trim(),
      salaryMax: $('#e-salary-max').value.trim(),
      deadline: $('#e-deadline').value,
      negotiable: $('#e-negotiable').value,
      requirements: $('#e-requirements').value.trim(),
      notes: $('#e-notes').value.trim()
    };
  }

  function buildMessage(ref, data) {
    var lines = [];
    lines.push('🏢 JOB POSTING REQUEST — Ref: ' + ref);
    lines.push('');
    lines.push('🏷️ Company: ' + data.company);
    lines.push('👤 Contact: ' + data.contact + ' · 📞 ' + data.phone + (data.email ? ' · ✉️ ' + data.email : ''));
    lines.push('');
    lines.push('💼 Role: ' + data.role);
    lines.push('🗂️ Field: ' + data.category + ' · ' + data.type);
    lines.push('👥 Vacancies: ' + data.vacancies + ' · 🧠 Experience: ' + data.experience);
    lines.push('📍 Location: ' + data.location);
    lines.push('💰 Salary: ' + (CFG.currency || '৳') + data.salaryMin + ' – ' + (CFG.currency || '৳') + data.salaryMax + ' (' + data.negotiable + ')');
    lines.push('📅 Deadline: ' + S.formatDate(data.deadline));
    lines.push('');
    lines.push('🛠️ Requirements: ' + data.requirements);
    if (data.notes) lines.push('📝 Notes: ' + data.notes);
    lines.push('');
    lines.push('Time: ' + S.formatDateTime());
    lines.push('Please confirm the fee and timeline in writing.');
    return lines.join('\n');
  }

  function submit(e) {
    e.preventDefault();
    clearError();
    var data = readForm();

    if (!data.company || data.company.length < 2) { showError('Add the company name.'); $('#e-company').focus(); return; }
    if (!data.contact || data.contact.length < 3) { showError('Add the contact person’s name.'); $('#e-contact').focus(); return; }
    if (!validPhone(data.phone)) { showError('Add a valid Bangladeshi mobile number, for example 01712345678.'); $('#e-phone').focus(); return; }
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) { showError('That email address does not look right.'); $('#e-email').focus(); return; }
    if (!data.role) { showError('Add the job title.'); $('#e-role').focus(); return; }
    if (!data.category) { showError('Choose a field.'); $('#e-category').focus(); return; }
    if (!data.vacancies || Number(data.vacancies) < 1) { showError('Add how many vacancies you have.'); $('#e-vacancies').focus(); return; }
    if (!data.type) { showError('Choose the work type.'); $('#e-type').focus(); return; }
    if (!data.location) { showError('Add the work location.'); $('#e-location').focus(); return; }
    if (!data.experience) { showError('Choose the experience you need.'); $('#e-experience').focus(); return; }
    if (!data.salaryMin || !data.salaryMax) { showError('Add the salary range.'); $('#e-salary-min').focus(); return; }

    var min = Number(String(data.salaryMin).replace(/[^\d]/g, ''));
    var max = Number(String(data.salaryMax).replace(/[^\d]/g, ''));
    if (min > max) { showError('The “from” salary is higher than the “up to” salary.'); $('#e-salary-min').focus(); return; }
    if (!data.deadline) { showError('Choose an application deadline.'); $('#e-deadline').focus(); return; }
    if (new Date(data.deadline).getTime() < Date.now() - 86400000) { showError('That deadline is in the past.'); $('#e-deadline').focus(); return; }
    if (!data.requirements || data.requirements.length < 20) { showError('Add two or three lines describing what the candidate must have.'); $('#e-requirements').focus(); return; }

    var ref = S.refId();
    var result = S.openWhatsApp(buildMessage(ref, data));

    S.addHistory({
      type: 'employer',
      ref: ref,
      company: data.company,
      role: data.role,
      at: new Date().toISOString()
    });

    $('#employer-form-body').hidden = true;
    $('#employer-ref').textContent = ref;
    $('#employer-wa').setAttribute('href', result.url);
    var success = $('#employer-success');
    success.hidden = false;
    success.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (window.lucide) window.lucide.createIcons();

    S.toast(result.opened ? 'WhatsApp opened with your job brief' : 'Brief ready — tap Open WhatsApp', result.opened ? undefined : 'info');
  }

  /* ------------------------------------------------------------------ */
  /* Footer alerts + boot                                                */
  /* ------------------------------------------------------------------ */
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
        '🏢 EMPLOYER JOB ALERTS — ' + CFG.brandName,
        '',
        'Field: ' + field.value,
        'Source: employers page',
        '',
        'Please send me candidate availability for this field.'
      ]);
      S.toast(res.opened ? 'WhatsApp opened — press send to join' : 'Tap Open WhatsApp to finish');
      e.target.reset();
    });
  }

  function boot() {
    fillCategories();
    setDeadlineDefault();
    initCounters();
    initAlerts();

    var form = $('#employer-form');
    if (form) form.addEventListener('submit', submit);

    ['#e-salary-min', '#e-salary-max'].forEach(function (sel) {
      var input = $(sel);
      if (!input) return;
      input.addEventListener('blur', function () { formatSalaryField(input); });
    });

    document.addEventListener('click', function (e) {
      var again = e.target.closest('#employer-again');
      if (!again) return;
      $('#employer-success').hidden = true;
      $('#employer-form-body').hidden = false;
      clearError();
      $('#post-job').scrollIntoView({ block: 'start', behavior: 'smooth' });
      S.toast('Form cleared — edit and send again', 'info');
    });

    if (window.lucide) window.lucide.createIcons();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
