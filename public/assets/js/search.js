/* ==========================================================================
   CareerBridge BD — job search page
   Filters, sorting, pagination and URL sync. The URL is the single source of
   truth, so every filtered view is shareable and the back button works.
   ========================================================================== */
(function () {
  'use strict';

  var S = window.Store;
  var D = window.JobData;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var PAGE_SIZE = 8;

  var EXPERIENCE_OPTIONS = [
    { value: 'fresher', label: 'Fresher / 0-1 yr' },
    { value: '1-3', label: '1–3 years' },
    { value: '3-5', label: '3–5 years' },
    { value: '5+', label: '5+ years' }
  ];

  var POSTED_OPTIONS = [
    { value: '1', label: 'Last 24 hours' },
    { value: '3', label: 'Last 3 days' },
    { value: '7', label: 'Last week' },
    { value: '30', label: 'Last month' }
  ];

  /* Current filter state, mirrored into the URL */
  var state = {
    q: '',
    type: [],
    category: [],
    location: [],
    country: '',
    company: '',
    experience: [],
    salary: 0,
    posted: '',
    urgent: false,
    hideExpired: false,
    sort: 'newest',
    shown: PAGE_SIZE
  };

  /* ------------------------------------------------------------------ */
  /* URL <-> state                                                       */
  /* ------------------------------------------------------------------ */
  function readUrl() {
    var params = new URLSearchParams(window.location.search);
    state.q = (params.get('q') || '').trim();
    state.type = (params.get('type') || '').split(',').filter(Boolean);
    state.category = (params.get('category') || '').split(',').filter(Boolean);
    state.location = (params.get('location') || '').split(',').filter(Boolean);
    state.country = params.get('country') || '';
    state.company = params.get('company') || '';
    state.experience = (params.get('experience') || '').split(',').filter(Boolean);
    state.salary = Number(params.get('salary') || 0) || 0;
    state.posted = params.get('posted') || '';
    state.urgent = params.get('urgent') === '1';
    state.hideExpired = params.get('expired') === 'hide';
    state.sort = params.get('sort') || 'newest';
    state.shown = PAGE_SIZE;
  }

  function writeUrl(push) {
    var params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.type.length) params.set('type', state.type.join(','));
    if (state.category.length) params.set('category', state.category.join(','));
    if (state.location.length) params.set('location', state.location.join(','));
    if (state.country) params.set('country', state.country);
    if (state.company) params.set('company', state.company);
    if (state.experience.length) params.set('experience', state.experience.join(','));
    if (state.salary) params.set('salary', String(state.salary));
    if (state.posted) params.set('posted', state.posted);
    if (state.urgent) params.set('urgent', '1');
    if (state.hideExpired) params.set('expired', 'hide');
    if (state.sort !== 'newest') params.set('sort', state.sort);

    var query = params.toString();
    var url = window.location.pathname.split('/').pop() + (query ? '?' + query : '');
    if (push) window.history.pushState({}, '', url);
    else window.history.replaceState({}, '', url);
    syncFormFromState();
  }

  /* ------------------------------------------------------------------ */
  /* Filtering                                                           */
  /* ------------------------------------------------------------------ */
  function matchesExperience(job, bucket) {
    var years = job.expMin || 0;
    if (bucket === 'fresher') return years <= 1;
    if (bucket === '1-3') return years >= 1 && years <= 3;
    if (bucket === '3-5') return years >= 3 && years <= 5;
    if (bucket === '5+') return years >= 5;
    return true;
  }

  function matches(job) {
    if (state.hideExpired && S.isExpired(job)) return false;
    if (state.urgent && !job.urgent) return false;
    if (state.type.length && state.type.indexOf(job.type) === -1) return false;
    if (state.category.length && state.category.indexOf(job.category) === -1) return false;
    if (state.country && job.country !== state.country) return false;
    if (state.company && job.companyId !== state.company) return false;
    if (state.location.length) {
      var hit = state.location.some(function (loc) {
        return job.location === loc || job.city === loc || job.country === loc;
      });
      if (!hit) return false;
    }
    if (state.experience.length) {
      var ok = state.experience.some(function (bucket) { return matchesExperience(job, bucket); });
      if (!ok) return false;
    }
    if (state.salary && job.salaryMax < state.salary) return false;
    if (state.posted) {
      var days = Number(state.posted);
      var age = (Date.now() - new Date(job.postedAt).getTime()) / 86400000;
      if (age > days) return false;
    }
    if (state.q) {
      var company = D.getCompany(job.companyId) || {};
      var haystack = [
        job.title, job.category, job.location, job.country, job.type,
        job.experience, job.education, company.name, (job.skills || []).join(' ')
      ].join(' ').toLowerCase();
      var needles = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      var all = needles.every(function (word) { return haystack.indexOf(word) !== -1; });
      if (!all) return false;
    }
    return true;
  }

  function sorted(list) {
    var copy = list.slice();
    if (state.sort === 'salary') {
      copy.sort(function (a, b) { return b.salaryMax - a.salaryMax; });
    } else if (state.sort === 'deadline') {
      copy.sort(function (a, b) {
        var ae = S.isExpired(a) ? 1 : 0;
        var be = S.isExpired(b) ? 1 : 0;
        if (ae !== be) return ae - be;
        return S.daysLeft(a.deadline) - S.daysLeft(b.deadline);
      });
    } else if (state.sort === 'relevance' && state.q) {
      var term = state.q.toLowerCase();
      copy.sort(function (a, b) {
        var aScore = (a.title.toLowerCase().indexOf(term) !== -1 ? 3 : 0) + (a.featured ? 1 : 0);
        var bScore = (b.title.toLowerCase().indexOf(term) !== -1 ? 3 : 0) + (b.featured ? 1 : 0);
        return bScore - aScore;
      });
    } else {
      copy.sort(function (a, b) { return new Date(b.postedAt) - new Date(a.postedAt); });
    }
    return copy;
  }

  function results() {
    return sorted(D.jobs.filter(matches));
  }

  /* ------------------------------------------------------------------ */
  /* Sidebar filter controls                                             */
  /* ------------------------------------------------------------------ */
  function optionRow(name, value, label, count, checked) {
    return '' +
      '<label class="filter-option">' +
        '<input type="checkbox" name="' + name + '" value="' + S.esc(value) + '"' + (checked ? ' checked' : '') + '>' +
        '<span>' + S.esc(label) + '</span>' +
        (count !== null ? '<span class="filter-option__count">' + count + '</span>' : '') +
      '</label>';
  }

  function locationList() {
    var set = {};
    D.jobs.forEach(function (job) {
      if (job.type === 'Overseas') set[job.country] = true;
      else if (job.type === 'Remote') set.Remote = true;
      else set[job.city] = true;
    });
    return Object.keys(set).sort();
  }

  function buildFilters() {
    var types = ['Full-time', 'Part-time', 'Remote', 'Overseas', 'Contract', 'Internship'];

    $('#filter-type').innerHTML = types.map(function (type) {
      var count = D.jobs.filter(function (job) { return job.type === type; }).length;
      return optionRow('type', type, type, count, state.type.indexOf(type) !== -1);
    }).join('');

    $('#filter-experience').innerHTML = EXPERIENCE_OPTIONS.map(function (opt) {
      var count = D.jobs.filter(function (job) { return matchesExperience(job, opt.value); }).length;
      return optionRow('experience', opt.value, opt.label, count, state.experience.indexOf(opt.value) !== -1);
    }).join('');

    $('#filter-category').innerHTML = D.categories.map(function (cat) {
      return optionRow('category', cat.name, cat.name, D.categoryCount(cat.name), state.category.indexOf(cat.name) !== -1);
    }).join('');

    $('#filter-location').innerHTML = locationList().map(function (loc) {
      var count = D.jobs.filter(function (job) { return job.location === loc || job.city === loc || job.country === loc; }).length;
      return optionRow('location', loc, loc, count, state.location.indexOf(loc) !== -1);
    }).join('');

    $('#filter-posted').innerHTML = POSTED_OPTIONS.map(function (opt) {
      return '' +
        '<label class="filter-option">' +
          '<input type="radio" name="posted" value="' + opt.value + '"' + (state.posted === opt.value ? ' checked' : '') + '>' +
          '<span>' + S.esc(opt.label) + '</span>' +
        '</label>';
    }).join('') +
      '<label class="filter-option"><input type="radio" name="posted" value=""' + (state.posted === '' ? ' checked' : '') + '><span>Any time</span></label>';

    var salary = $('#salary');
    salary.value = String(state.salary);
    paintRange();

    $('#hide-expired').checked = state.hideExpired;

    var sort = $('#sort');
    sort.value = state.sort;
  }

  function paintRange() {
    var salary = $('#salary');
    var max = Number(salary.max);
    var pct = (Number(salary.value) / max) * 100;
    salary.style.setProperty('--fill', pct + '%');
    $('#salary-label').textContent = Number(salary.value) === 0 ? 'Any salary' : S.money(Number(salary.value)) + '+';
  }

  function syncFormFromState() {
    $('#q').value = state.q;
    $('#location').value = state.location.length === 1 ? state.location[0] : (state.country || '');
    $('#category').value = state.category.length === 1 ? state.category[0] : '';
    if ($('#sort').value !== state.sort) $('#sort').value = state.sort;
  }

  function activeCount() {
    return state.type.length + state.category.length + state.location.length +
      state.experience.length + (state.salary ? 1 : 0) + (state.posted ? 1 : 0) +
      (state.urgent ? 1 : 0) + (state.hideExpired ? 1 : 0) + (state.country ? 1 : 0) +
      (state.company ? 1 : 0) + (state.q ? 1 : 0);
  }

  /* ------------------------------------------------------------------ */
  /* Results + chips                                                     */
  /* ------------------------------------------------------------------ */
  function renderChips() {
    var host = $('#active-chips');
    var chips = [];

    if (state.q) chips.push({ label: '“' + state.q + '”', kind: 'q' });
    state.type.forEach(function (t) { chips.push({ label: t, kind: 'type', value: t }); });
    state.category.forEach(function (c) { chips.push({ label: c, kind: 'category', value: c }); });
    state.location.forEach(function (l) { chips.push({ label: l, kind: 'location', value: l }); });
    state.experience.forEach(function (e) {
      var found = EXPERIENCE_OPTIONS.filter(function (o) { return o.value === e; })[0];
      chips.push({ label: found ? found.label : e, kind: 'experience', value: e });
    });
    if (state.salary) chips.push({ label: S.money(state.salary) + '+', kind: 'salary' });
    if (state.posted) {
      var posted = POSTED_OPTIONS.filter(function (o) { return o.value === state.posted; })[0];
      chips.push({ label: posted ? posted.label : state.posted, kind: 'posted' });
    }
    if (state.urgent) chips.push({ label: 'Urgent only', kind: 'urgent' });
    if (state.hideExpired) chips.push({ label: 'Hides expired', kind: 'hideExpired' });
    if (state.country) chips.push({ label: state.country, kind: 'country' });
    if (state.company) {
      var company = D.getCompany(state.company);
      chips.push({ label: company ? company.name : state.company, kind: 'company' });
    }

    host.innerHTML = chips.map(function (chip) {
      return '' +
        '<span class="chip chip--removable">' + S.esc(chip.label) +
          '<button type="button" class="chip__x" data-remove-chip="' + S.esc(chip.kind) + '" data-chip-value="' + S.esc(chip.value || '') + '" aria-label="Remove filter ' + S.esc(chip.label) + '">' +
            '<i data-lucide="x"></i>' +
          '</button>' +
        '</span>';
    }).join('');

    if (chips.length) {
      host.innerHTML += '<button type="button" class="chip" id="clear-chips">Clear all</button>';
    }

    var badge = $('#active-count');
    var count = activeCount();
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }

  function renderResults() {
    var list = results();
    var grid = $('#results');
    var empty = $('#empty-state');
    var showMoreWrap = $('#show-more-wrap');

    var visible = list.slice(0, state.shown);

    grid.innerHTML = visible.map(S.jobCardHTML).join('');
    grid.hidden = list.length === 0;
    empty.hidden = list.length !== 0;

    var countText = list.length === 0
      ? 'No roles match those filters'
      : '<strong>' + list.length + '</strong> role' + (list.length === 1 ? '' : 's') + ' found' +
        (state.q ? ' for “' + S.esc(state.q) + '”' : '');
    $('#results-count').innerHTML = countText;
    $('#filter-count').textContent = String(list.length);

    var remaining = list.length - visible.length;
    showMoreWrap.hidden = remaining <= 0;
    if (remaining > 0) {
      $('#show-more').textContent = 'Show ' + Math.min(PAGE_SIZE, remaining) + ' more';
      $('#show-more-note').textContent = 'Showing ' + visible.length + ' of ' + list.length;
    }

    renderChips();
    if (window.lucide) window.lucide.createIcons();
  }

  function update() {
    state.shown = PAGE_SIZE;
    writeUrl(true);
    renderResults();
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */
  function readFilterInputs() {
    state.type = $$('input[name="type"]:checked').map(function (i) { return i.value; });
    state.category = $$('input[name="category"]:checked').map(function (i) { return i.value; });
    state.location = $$('input[name="location"]:checked').map(function (i) { return i.value; });
    state.experience = $$('input[name="experience"]:checked').map(function (i) { return i.value; });
    var posted = $('input[name="posted"]:checked');
    state.posted = posted ? posted.value : '';
    state.salary = Number($('#salary').value) || 0;
    state.hideExpired = $('#hide-expired').checked;
    state.country = '';
    state.company = '';
  }

  function closeFilters() {
    var panel = $('#filters-panel');
    panel.classList.remove('is-open');
    var scrim = $('#scrim');
    if (scrim) { scrim.classList.remove('is-open'); scrim.hidden = true; }
    document.body.classList.remove('no-scroll');
  }

  function openFilters() {
    var panel = $('#filters-panel');
    panel.classList.add('is-open');
    var scrim = $('#scrim');
    if (scrim) { scrim.hidden = false; scrim.classList.add('is-open'); }
    document.body.classList.add('no-scroll');
  }

  function initEvents() {
    $('#search-form').addEventListener('submit', function (e) {
      e.preventDefault();
      state.q = $('#q').value.trim();
      var loc = $('#location').value;
      var cat = $('#category').value;
      state.location = loc ? [loc] : [];
      state.category = cat ? [cat] : [];
      update();
    });

    $('#q').addEventListener('input', function () {
      state.q = $('#q').value.trim();
      state.shown = PAGE_SIZE;
      renderResults();
    });

    /* Live filter changes from the sidebar */
    var panel = $('#filters-panel');
    panel.addEventListener('change', function (e) {
      if (e.target.matches('input[name="type"], input[name="category"], input[name="location"], input[name="experience"], input[name="posted"], #hide-expired')) {
        readFilterInputs();
        update();
      }
      if (e.target.matches('#salary')) {
        readFilterInputs();
        renderResults();
      }
    });

    $('#salary').addEventListener('input', function () {
      paintRange();
      readFilterInputs();
      renderResults();
    });

    $('#salary').addEventListener('change', function () {
      readFilterInputs();
      update();
    });

    $('#hide-expired').addEventListener('change', function () {
      readFilterInputs();
      update();
    });

    $('#sort').addEventListener('change', function () {
      state.sort = $('#sort').value;
      state.shown = PAGE_SIZE;
      writeUrl(true);
      renderResults();
    });

    $('#reset-filters').addEventListener('click', resetAll);
    $('#empty-reset').addEventListener('click', resetAll);

    $('#apply-filters').addEventListener('click', function () {
      readFilterInputs();
      update();
      closeFilters();
    });

    $('#filters-open').addEventListener('click', openFilters);
    $('#filters-close').addEventListener('click', closeFilters);

    $('#show-more').addEventListener('click', function () {
      state.shown += PAGE_SIZE;
      renderResults();
    });

    document.addEventListener('click', function (e) {
      var removeBtn = e.target.closest('[data-remove-chip]');
      if (removeBtn) {
        var kind = removeBtn.getAttribute('data-remove-chip');
        var value = removeBtn.getAttribute('data-chip-value');
        if (kind === 'q') { state.q = ''; $('#q').value = ''; }
        else if (kind === 'salary') { state.salary = 0; $('#salary').value = '0'; paintRange(); }
        else if (kind === 'posted') { state.posted = ''; }
        else if (kind === 'urgent') { state.urgent = false; }
        else if (kind === 'hideExpired') { state.hideExpired = false; $('#hide-expired').checked = false; }
        else if (kind === 'country') { state.country = ''; }
        else if (kind === 'company') { state.company = ''; }
        else if (state[kind]) {
          state[kind] = state[kind].filter(function (v) { return v !== value; });
        }
        buildFilters();
        update();
        return;
      }

      if (e.target.closest('#clear-chips')) resetAll();
    });

    window.addEventListener('popstate', function () {
      readUrl();
      buildFilters();
      renderResults();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && $('#filters-panel').classList.contains('is-open')) closeFilters();
    });
  }

  function resetAll() {
    state.q = '';
    state.type = [];
    state.category = [];
    state.location = [];
    state.experience = [];
    state.salary = 0;
    state.posted = '';
    state.urgent = false;
    state.hideExpired = false;
    state.country = '';
    state.company = '';
    state.sort = 'newest';
    $('#q').value = '';
    $('#location').value = '';
    $('#category').value = '';
    $('#sort').value = 'newest';
    buildFilters();
    update();
    S.toast('Filters cleared');
  }

  /* ------------------------------------------------------------------ */
  /* Header selects + boot                                               */
  /* ------------------------------------------------------------------ */
  function fillHeaderSelects() {
    var location = $('#location');
    locationList().forEach(function (loc) {
      var opt = document.createElement('option');
      opt.value = loc;
      opt.textContent = loc;
      location.appendChild(opt);
    });

    var category = $('#category');
    D.categories.forEach(function (cat) {
      var opt = document.createElement('option');
      opt.value = cat.name;
      opt.textContent = cat.name;
      category.appendChild(opt);
    });
  }

  function fillFooterAlerts() {
    var field = $('#footer-field');
    if (!field) return;
    D.categories.forEach(function (cat) {
      var opt = document.createElement('option');
      opt.value = cat.name;
      opt.textContent = cat.name;
      field.appendChild(opt);
    });

    var form = $('#footer-alerts-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!field.value) { field.focus(); S.toast('Choose a field first', 'warn'); return; }
        var res = S.openWhatsApp([
          '🔔 JOB ALERTS — ' + (window.CONFIG ? CONFIG.brandName : ''),
          '',
          'Field: ' + field.value,
          'Source: search page footer',
          '',
          'Please send me new job alerts on WhatsApp. I will reply STOP to unsubscribe.'
        ]);
        S.toast(res.opened ? 'WhatsApp opened — press send to join' : 'Tap Open WhatsApp to finish');
        form.reset();
      });
    }
  }

  function boot() {
    readUrl();
    fillHeaderSelects();
    buildFilters();
    syncFormFromState();
    renderResults();
    initEvents();
    fillFooterAlerts();
    if (window.lucide) window.lucide.createIcons();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
