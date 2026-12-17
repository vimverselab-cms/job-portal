/* ==========================================================================
   CareerBridge BD — shared store & UI module
   --------------------------------------------------------------------------
   One IIFE exposed as window.Store. Every page loads this after config.js,
   jobs.js and style.css. It owns:
     - saved jobs (persisted, badge + drawer stay in sync)
     - the applicant profile and up to 6 saved candidate cards
     - local submission history and recently viewed jobs
     - theme switching, overlays, toasts, reveal-on-scroll, marquee, bubble
   No backend: everything lives in localStorage and is handed to WhatsApp.
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.CONFIG || {};
  var K = CFG.storageKeys || {};
  var DAY = 86400000;

  /* ------------------------------------------------------------------ */
  /* Storage helpers — every read/write is guarded                      */
  /* ------------------------------------------------------------------ */
  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (err) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function drop(key) {
    try { window.localStorage.removeItem(key); } catch (err) {}
  }

  var saved = [];
  (function () {
    var list = read(K.saved, []);
    if (!Array.isArray(list)) return;
    list.forEach(function (id) {
      if (typeof id === 'string' && window.JobData && window.JobData.getJob(id) && saved.indexOf(id) === -1) {
        saved.push(id);
      }
    });
  })();

  /* ------------------------------------------------------------------ */
  /* Formatting helpers                                                  */
  /* ------------------------------------------------------------------ */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Bangladeshi grouping: 125000 -> 1,25,000 */
  function groupBD(n) {
    var num = Math.round(Number(n) || 0);
    var str = String(Math.abs(num));
    var sign = num < 0 ? '-' : '';
    if (str.length <= 3) return sign + str;
    var last3 = str.slice(-3);
    var rest = str.slice(0, -3);
    rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return sign + rest + ',' + last3;
  }

  function money(n, opts) {
    opts = opts || {};
    var value = Number(n) || 0;
    var prefix = opts.bare ? '' : (CFG.currency || '৳');
    return prefix + groupBD(value);
  }

  function salaryRange(job) {
    if (!job) return '';
    if (job.negotiable) return money(job.salaryMin) + ' – ' + money(job.salaryMax) + ' · negotiable';
    return money(job.salaryMin) + ' – ' + money(job.salaryMax);
  }

  function salaryShort(job) {
    if (!job) return '';
    return money(job.salaryMin, { bare: true }) + '–' + money(job.salaryMax);
  }

  /* "3 days ago" / "today" */
  function timeAgo(iso) {
    var then = new Date(iso).getTime();
    if (isNaN(then)) return '';
    var diff = Date.now() - then;
    if (diff < 0) return 'just now';
    var mins = Math.floor(diff / 60000);
    if (mins < 60) return mins <= 1 ? 'just now' : mins + ' mins ago';
    var hours = Math.floor(mins / 60);
    if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
    var days = Math.floor(hours / 24);
    if (days === 1) return 'yesterday';
    if (days < 30) return days + ' days ago';
    var months = Math.floor(days / 30);
    return months + (months === 1 ? ' month ago' : ' months ago');
  }

  function daysLeft(iso) {
    var end = new Date(iso).getTime();
    if (isNaN(end)) return 0;
    return Math.ceil((end - Date.now()) / DAY);
  }

  function isExpired(job) {
    return !!job && daysLeft(job.deadline) <= 0;
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatDateTime(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    return d.toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  }

  /* ------------------------------------------------------------------ */
  /* WhatsApp + reference IDs                                            */
  /* ------------------------------------------------------------------ */
  function refId() {
    var prefix = CFG.refPrefix || 'CB';
    var d = new Date();
    var stamp = String(d.getFullYear()).slice(2) +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0');
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var tail = '';
    for (var i = 0; i < 4; i += 1) tail += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    return prefix + '-' + stamp + '-' + tail;
  }

  function whatsappText(lines) {
    var text = Array.isArray(lines) ? lines.filter(function (l) { return l !== null && l !== undefined; }).join('\n') : String(lines || '');
    if (text.length > 1800) text = text.slice(0, 1760).trimEnd() + '\n… (shortened)';
    return text;
  }

  function waLink(text) {
    var number = String(CFG.whatsappNumber || '').replace(/[^\d]/g, '');
    return 'https://wa.me/' + number + '?text=' + encodeURIComponent(whatsappText(text));
  }

  function openWhatsApp(text) {
    var url = waLink(text);
    var win = null;
    try { win = window.open(url, '_blank', 'noopener'); } catch (err) {}
    if (win) { try { win.opener = null; } catch (err) {} }
    return { url: url, opened: !!win };
  }

  /* ------------------------------------------------------------------ */
  /* Toasts                                                              */
  /* ------------------------------------------------------------------ */
  var toastTimer;
  function toast(message, tone) {
    var el = document.getElementById('toast');
    if (!el) return;
    var icon = tone === 'warn' ? 'alert-triangle' : tone === 'info' ? 'info' : 'check';
    el.innerHTML = '<span class="toast__icon"><i data-lucide="' + icon + '"></i></span><span>' + esc(message) + '</span>';
    el.setAttribute('role', 'status');
    el.classList.add('is-show');
    if (window.lucide) window.lucide.createIcons();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 2800);
  }

  /* ------------------------------------------------------------------ */
  /* Saved jobs                                                          */
  /* ------------------------------------------------------------------ */
  function save() { write(K.saved, saved); }

  function isSaved(id) { return saved.indexOf(id) !== -1; }

  function savedJobs() {
    return saved
      .map(function (id) { return window.JobData ? window.JobData.getJob(id) : null; })
      .filter(Boolean);
  }

  function toggleSaved(id) {
    var job = window.JobData ? window.JobData.getJob(id) : null;
    if (!job) return false;
    var index = saved.indexOf(id);
    var added;
    if (index === -1) { saved.unshift(id); added = true; }
    else { saved.splice(index, 1); added = false; }
    save();
    syncSaved();
    toast(added ? 'Saved — find it under Saved jobs' : 'Removed from saved jobs');
    return added;
  }

  function removeSaved(id) {
    var index = saved.indexOf(id);
    if (index === -1) return;
    saved.splice(index, 1);
    save();
    syncSaved();
  }

  function clearSaved() {
    saved = [];
    save();
    syncSaved();
  }

  function savedItemHTML(job) {
    var company = window.JobData.getCompany(job.companyId) || { name: '' };
    return '' +
      '<div class="saved-item">' +
        '<div class="saved-item__main">' +
          '<a class="saved-item__title" href="/job?id=' + encodeURIComponent(job.id) + '">' + esc(job.title) + '</a>' +
          '<p class="saved-item__meta">' + esc(company.name) + ' · ' + esc(job.location) + '</p>' +
          '<p class="saved-item__salary">' + money(job.salaryMin) + ' – ' + money(job.salaryMax) +
            (job.negotiable ? ' <span class="text-muted">negotiable</span>' : '') + '</p>' +
          '<div class="saved-item__actions">' +
            '<a class="btn btn-primary btn-sm" href="/job?id=' + encodeURIComponent(job.id) + '#apply">Apply</a>' +
            '<span class="badge badge--muted">' + esc(job.type) + '</span>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="saved-item__remove" data-unsave="' + esc(job.id) + '" aria-label="Remove ' + esc(job.title) + ' from saved jobs">' +
          '<i data-lucide="trash-2"></i>' +
        '</button>' +
      '</div>';
  }

  function renderSavedDrawer() {
    var body = document.getElementById('saved-body');
    if (!body) return;
    var list = savedJobs();
    var count = document.getElementById('saved-total');
    if (count) count.textContent = String(list.length);

    var footer = document.getElementById('saved-footer');
    if (footer) footer.hidden = list.length === 0;

    if (!list.length) {
      body.innerHTML = '' +
        '<div class="drawer-empty">' +
          '<span class="drawer-empty__icon"><i data-lucide="bookmark"></i></span>' +
          '<h3>No saved jobs yet</h3>' +
          '<p>Tap the bookmark on any job and it will wait for you here, even after you close the browser.</p>' +
          '<a class="btn btn-primary btn-sm" href="/jobs" data-close-drawer>Browse jobs</a>' +
        '</div>';
    } else {
      body.innerHTML = list.map(savedItemHTML).join('');
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function syncSaved() {
    var count = saved.length;
    document.querySelectorAll('[data-saved-count]').forEach(function (badge) {
      badge.textContent = String(count);
      badge.hidden = count === 0;
      if (count > 0) {
        badge.classList.remove('is-bumping');
        void badge.offsetWidth;
        badge.classList.add('is-bumping');
      }
    });
    document.querySelectorAll('[data-save]').forEach(function (btn) {
      var id = btn.getAttribute('data-save');
      var on = isSaved(id);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var label = btn.getAttribute('data-label') || 'job';
      btn.setAttribute('aria-label', (on ? 'Remove ' : 'Save ') + label + (on ? ' from saved jobs' : ' to saved jobs'));
      var icon = btn.querySelector('i');
      if (icon) icon.setAttribute('data-lucide', 'bookmark');
    });
    renderSavedDrawer();
  }

  /* ------------------------------------------------------------------ */
  /* Applicant profile + saved candidate cards                           */
  /* ------------------------------------------------------------------ */
  function getProfile() {
    var data = read(K.profile, {});
    return data && typeof data === 'object' ? data : {};
  }

  function setProfile(data) {
    var merged = Object.assign({}, getProfile(), data || {});
    write(K.profile, merged);
    return merged;
  }

  function clearProfile() {
    drop(K.profile);
    drop(K.applicants);
  }

  function savedApplicants() {
    var list = read(K.applicants, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (a) { return a && typeof a === 'object' && a.phone; }).slice(0, 6);
  }

  function rememberApplicant(data) {
    if (!data || !data.phone) return;
    var list = savedApplicants();
    var key = String(data.phone).replace(/\D/g, '');
    var next = list.filter(function (a) { return String(a.phone).replace(/\D/g, '') !== key; });
    next.unshift(data);
    write(K.applicants, next.slice(0, 6));
  }

  function forgetApplicant(phone) {
    var key = String(phone).replace(/\D/g, '');
    var next = savedApplicants().filter(function (a) { return String(a.phone).replace(/\D/g, '') !== key; });
    write(K.applicants, next);
    return next;
  }

  /* ------------------------------------------------------------------ */
  /* History + recently viewed                                           */
  /* ------------------------------------------------------------------ */
  function addHistory(entry) {
    var list = read(K.history, []);
    if (!Array.isArray(list)) list = [];
    list.unshift(entry);
    write(K.history, list.slice(0, 20));
  }

  function history() {
    var list = read(K.history, []);
    return Array.isArray(list) ? list : [];
  }

  function addRecent(jobId) {
    if (!jobId) return;
    var list = read(K.recent, []);
    if (!Array.isArray(list)) list = [];
    list = list.filter(function (id) { return id !== jobId; });
    list.unshift(jobId);
    write(K.recent, list.slice(0, 6));
  }

  function recentJobs(excludeId) {
    var list = read(K.recent, []);
    if (!Array.isArray(list)) return [];
    return list
      .filter(function (id) { return id !== excludeId; })
      .map(function (id) { return window.JobData ? window.JobData.getJob(id) : null; })
      .filter(Boolean)
      .slice(0, 6);
  }

  /* ------------------------------------------------------------------ */
  /* Shared card markup — used by every page so nothing drifts           */
  /* ------------------------------------------------------------------ */
  function typeBadge(job) {
    if (isExpired(job)) return '<span class="badge badge--expired"><i data-lucide="calendar-x"></i> Expired</span>';
    if (job.type === 'Overseas') return '<span class="badge badge--overseas"><i data-lucide="plane"></i> Overseas</span>';
    if (job.type === 'Remote') return '<span class="badge badge--remote"><i data-lucide="wifi"></i> Remote</span>';
    return '';
  }

  function cardBadges(job) {
    var out = '';
    if (job.urgent && !isExpired(job)) out += '<span class="badge badge--urgent"><i data-lucide="flame"></i> Urgent</span>';
    var ageHours = (Date.now() - new Date(job.postedAt).getTime()) / 3600000;
    if (!isExpired(job) && isFinite(ageHours) && ageHours <= 48) out += '<span class="badge badge--new"><i data-lucide="sparkles"></i> New</span>';
    out += typeBadge(job);
    return out;
  }

  function jobCardHTML(job) {
    if (!job) return '';
    var company = window.JobData.getCompany(job.companyId) || { name: '', initials: '?', color: '#2563eb', ink: '#fff' };
    var days = daysLeft(job.deadline);
    var deadlineText = isExpired(job)
      ? '<span class="expired">Closed ' + esc(formatDate(job.deadline)) + '</span>'
      : days <= 5
        ? '<span class="closing-soon">Closes in ' + days + (days === 1 ? ' day' : ' days') + '</span>'
        : 'Deadline ' + esc(formatDate(job.deadline));

    return '' +
      '<article class="job-card' + (isExpired(job) ? ' is-expired' : '') + '">' +
        '<div class="job-card__top">' +
          '<span class="jd-logo" style="--logo:' + esc(company.color) + ';--logo-ink:' + esc(company.ink || '#fff') + '" aria-hidden="true">' + esc(company.initials) + '</span>' +
          '<div class="jd-body">' +
            '<div class="jd-flags">' + cardBadges(job) + '</div>' +
            '<h3 class="job-title">' + esc(job.title) + '</h3>' +
            '<p class="job-company"><strong>' + esc(company.name) + '</strong></p>' +
          '</div>' +
          '<button type="button" class="save-btn" data-save="' + esc(job.id) + '" data-label="' + esc(job.title) + '" aria-pressed="' + (isSaved(job.id) ? 'true' : 'false') + '" aria-label="' + (isSaved(job.id) ? 'Remove ' : 'Save ') + esc(job.title) + (isSaved(job.id) ? ' from saved jobs' : ' to saved jobs') + '">' +
            '<i data-lucide="bookmark"></i>' +
          '</button>' +
        '</div>' +
        '<ul class="job-meta">' +
          '<li><i data-lucide="map-pin"></i>' + esc(job.type === 'Overseas' ? job.country : job.location) + '</li>' +
          '<li><i data-lucide="briefcase"></i>' + esc(job.type) + '</li>' +
          '<li><i data-lucide="clock"></i>' + esc(job.experience) + '</li>' +
        '</ul>' +
        '<div class="job-card__foot">' +
          '<div class="salary">' + money(job.salaryMin) + ' – ' + money(job.salaryMax) +
            '<small>' + (job.negotiable ? 'Negotiable · per month' : 'Per month · ' + esc(job.vacancies) + (job.vacancies > 1 ? ' vacancies' : ' vacancy')) + '</small>' +
          '</div>' +
          '<div class="job-foot-meta">' +
            '<strong>' + esc(timeAgo(job.postedAt)) + '</strong>' +
            deadlineText +
          '</div>' +
        '</div>' +
        '<a class="job-card__link" href="/job?id=' + encodeURIComponent(job.id) + '"><span>View ' + esc(job.title) + ' at ' + esc(company.name) + '</span></a>' +
      '</article>';
  }

  function jobRowHTML(job) {
    if (!job) return '';
    var company = window.JobData.getCompany(job.companyId) || { name: '' };
    return '' +
      '<div class="job-row">' +
        '<span class="jd-logo jd-logo--sm" style="--logo:' + esc(company.color) + ';--logo-ink:' + esc(company.ink || '#fff') + '" aria-hidden="true">' + esc(company.initials) + '</span>' +
        '<div class="job-row__main">' +
          '<p class="job-row__title">' + esc(job.title) + '</p>' +
          '<p class="job-row__meta">' + esc(company.name) + ' · ' + esc(job.location) + '</p>' +
        '</div>' +
        '<div class="job-row__right">' +
          '<p class="job-row__salary">' + money(job.salaryMin, { bare: true }) + '–' + money(job.salaryMax) + '</p>' +
          '<p class="job-row__time">' + esc(timeAgo(job.postedAt)) + '</p>' +
        '</div>' +
        '<button type="button" class="save-btn" data-save="' + esc(job.id) + '" data-label="' + esc(job.title) + '" aria-pressed="' + (isSaved(job.id) ? 'true' : 'false') + '" aria-label="Save ' + esc(job.title) + '">' +
          '<i data-lucide="bookmark"></i>' +
        '</button>' +
        '<a class="job-row__link" href="/job?id=' + encodeURIComponent(job.id) + '"><span>View ' + esc(job.title) + '</span></a>' +
      '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* Theme                                                               */
  /* ------------------------------------------------------------------ */
  function systemTheme() {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (err) { return 'light'; }
  }

  function currentTheme() {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }

  function applyTheme(theme, animate) {
    var root = document.documentElement;
    var isDark = theme === 'dark';
    if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('theme-anim');
      clearTimeout(applyTheme._timer);
      applyTheme._timer = setTimeout(function () { root.classList.remove('theme-anim'); }, 320);
    }
    root.classList.toggle('dark', isDark);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#080d19' : '#ffffff');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      var hint = btn.querySelector('[data-theme-hint]');
      if (hint) hint.textContent = isDark ? 'Light theme' : 'Dark theme';
    });
  }

  function setTheme(theme) {
    write(K.theme, theme);
    applyTheme(theme, true);
  }

  function toggleTheme() {
    setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
  }

  /* ------------------------------------------------------------------ */
  /* Overlays: drawer, mobile menu, filter sheet                         */
  /* ------------------------------------------------------------------ */
  var lastFocus = null;

  function anyOverlayOpen() {
    return !!document.querySelector('.drawer.is-open, .mobile-menu.is-open, .filters-panel.is-open, .scrim.is-open');
  }

  function lockScroll() {
    document.body.classList.add('no-scroll');
  }

  function unlockScroll() {
    if (!anyOverlayOpen()) document.body.classList.remove('no-scroll');
  }

  function openDrawer() {
    var drawer = document.getElementById('saved-drawer');
    var scrim = document.getElementById('scrim');
    if (!drawer) return;
    lastFocus = document.activeElement;
    renderSavedDrawer();
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (scrim) { scrim.classList.add('is-open'); scrim.hidden = false; }
    lockScroll();
    var focusable = drawer.querySelector('button, a[href], input, select');
    if (focusable) focusable.focus({ preventScroll: true });
  }

  function closeOverlays() {
    var drawer = document.getElementById('saved-drawer');
    var menu = document.getElementById('mobile-menu');
    var scrim = document.getElementById('scrim');
    var closed = false;

    if (drawer && drawer.classList.contains('is-open')) {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      closed = true;
    }
    if (menu && menu.classList.contains('is-open')) {
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
      var menuBtn = document.getElementById('menu-open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      closed = true;
    }
    document.querySelectorAll('.filters-panel.is-open').forEach(function (panel) {
      panel.classList.remove('is-open');
      closed = true;
    });

    if (scrim) {
      scrim.classList.remove('is-open');
      if (!anyOverlayOpen()) scrim.hidden = true;
    }
    unlockScroll();
    if (closed && lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus({ preventScroll: true });
    }
  }

  function openMenu() {
    var menu = document.getElementById('mobile-menu');
    var btn = document.getElementById('menu-open');
    var scrim = document.getElementById('scrim');
    if (!menu) return;
    lastFocus = document.activeElement;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    if (scrim) { scrim.hidden = false; scrim.classList.add('is-open'); }
    lockScroll();
    var first = menu.querySelector('a, button');
    if (first) first.focus({ preventScroll: true });
  }

  /* Focus trap for open overlays */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var active = document.querySelector('.drawer.is-open, .mobile-menu.is-open, .filters-panel.is-open');
    if (!active) return;
    var items = active.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    var list = Array.prototype.filter.call(items, function (el) { return el.offsetParent !== null; });
    if (!list.length) return;
    var first = list[0];
    var last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ------------------------------------------------------------------ */
  /* Global event wiring                                                 */
  /* ------------------------------------------------------------------ */
  document.addEventListener('click', function (e) {
    var saveBtn = e.target.closest('[data-save]');
    if (saveBtn) {
      e.preventDefault();
      var id = saveBtn.getAttribute('data-save');
      var added = toggleSaved(id);
      saveBtn.classList.remove('is-popping');
      void saveBtn.offsetWidth;
      saveBtn.classList.add('is-popping');
      if (added) {
        saveBtn.setAttribute('aria-pressed', 'true');
        saveBtn.setAttribute('title', 'Saved');
      }
      return;
    }

    if (e.target.closest('[data-open-drawer]')) {
      e.preventDefault();
      openDrawer();
      return;
    }

    var unsave = e.target.closest('[data-unsave]');
    if (unsave) {
      e.preventDefault();
      removeSaved(unsave.getAttribute('data-unsave'));
      toast('Removed from saved jobs');
      return;
    }

    if (e.target.closest('[data-clear-saved]')) {
      e.preventDefault();
      clearSaved();
      toast('Saved jobs cleared');
      return;
    }

    if (e.target.closest('[data-close-drawer]') || e.target.closest('[data-close-overlays]')) {
      closeOverlays();
      return;
    }

    var themeBtn = e.target.closest('[data-theme-toggle]');
    if (themeBtn) {
      e.preventDefault();
      toggleTheme();
      return;
    }

    if (e.target.closest('#menu-open')) {
      e.preventDefault();
      if (document.getElementById('mobile-menu').classList.contains('is-open')) closeOverlays();
      else openMenu();
      return;
    }

    if (e.target.closest('#menu-close')) {
      e.preventDefault();
      closeOverlays();
      return;
    }

    if (e.target.closest('[data-to-top]')) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }

    if (e.target.closest('[data-clear-profile]')) {
      e.preventDefault();
      clearProfile();
      toast('Saved details cleared from this browser');
      document.dispatchEvent(new CustomEvent('profile:cleared'));
      return;
    }

    if (e.target.closest('[data-copy]')) {
      e.preventDefault();
      var value = e.target.closest('[data-copy]').getAttribute('data-copy');
      try {
        navigator.clipboard.writeText(value);
        toast('Copied ' + value);
      } catch (err) {
        toast('Copy failed — long-press to copy', 'warn');
      }
      return;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeOverlays();
  });

  /* Header shadow on scroll + mobile CTA visibility */
  function onScroll() {
    var header = document.getElementById('site-header');
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    var cta = document.getElementById('mobile-cta');
    if (cta) cta.classList.toggle('is-visible', window.scrollY > 320);
  }

  /* Marquee: duplicate content so the loop is seamless */
  function buildMarquee() {
    document.querySelectorAll('[data-marquee]').forEach(function (track) {
      var group = track.querySelector('.marquee__group');
      if (!group || track.dataset.cloned === 'true') return;
      var clone = group.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
      track.dataset.cloned = 'true';
    });
  }

  /* First-visit WhatsApp tooltip */
  function bubbleHint() {
    var bubble = document.getElementById('wa-bubble');
    if (!bubble) return;
    if (read(K.bubble, false)) return;
    setTimeout(function () {
      bubble.classList.add('is-tipped');
      setTimeout(function () {
        bubble.classList.remove('is-tipped');
        write(K.bubble, true);
      }, 4800);
    }, 4000);
  }

  /* Reveal on scroll */
  function initReveal() {
    var nodes = document.querySelectorAll('[data-reveal]');
    document.documentElement.classList.add('js');
    if (!nodes.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      nodes.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    nodes.forEach(function (el) { io.observe(el); });
  }

  /* Footer year */
  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* Keep the announcement marquee's “new roles” claim honest */
  function initNewCount() {
    var nodes = document.querySelectorAll('[data-new-count]');
    if (!nodes.length || !window.JobData) return;
    var weekAgo = Date.now() - 7 * DAY;
    var count = window.JobData.jobs.filter(function (job) {
      return new Date(job.postedAt).getTime() >= weekAgo;
    }).length;
    nodes.forEach(function (el) { el.textContent = String(count); });
  }

  /* Set static WhatsApp links declared in markup */
  function initWaLinks() {
    document.querySelectorAll('[data-wa]').forEach(function (link) {
      var key = link.getAttribute('data-wa');
      var message = (CFG.waMessages && CFG.waMessages[key]) || CFG.waMessages.help || 'Hi';
      link.setAttribute('href', waLink(message));
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener');
    });
  }

  /* Fill owner details from CONFIG so nothing is duplicated in the HTML */
  function initConfigText() {
    var values = {
      'wa-display': CFG.whatsappDisplay,
      phone: CFG.phone,
      email: CFG.email,
      address: CFG.address,
      hours: CFG.hours,
      'closed-note': CFG.closedNote,
      'fraud-notice': CFG.fraudNotice,
      'brand-name': CFG.brandName
    };

    document.querySelectorAll('[data-cfg]').forEach(function (el) {
      var value = values[el.getAttribute('data-cfg')];
      if (value) el.textContent = value;
    });

    document.querySelectorAll('[data-cfg-href]').forEach(function (el) {
      var kind = el.getAttribute('data-cfg-href');
      if (kind === 'phone' && CFG.phone) el.setAttribute('href', 'tel:' + String(CFG.phone).replace(/[^\d+]/g, ''));
      if (kind === 'email' && CFG.email) el.setAttribute('href', 'mailto:' + CFG.email);
      if (kind === 'address' && CFG.address) {
        el.setAttribute('href', 'https://maps.google.com/?q=' + encodeURIComponent(CFG.address));
      }
    });

    /* Brand wordmark: split the two-word name so the second word keeps its accent */
    var name = CFG.brandName || '';
    var parts = name.trim().split(/\s+/);
    var tail = parts.length > 1 ? parts.pop() : '';
    var head = parts.join(' ');
    document.querySelectorAll('[data-brand-word]').forEach(function (el) {
      el.innerHTML = esc(head || name) + (tail ? ' <em>' + esc(tail) + '</em>' : '');
    });

    /* WhatsApp display number, wherever it is written out */
    document.querySelectorAll('[data-cfg="wa-number"]').forEach(function (el) {
      el.textContent = CFG.whatsappDisplay || String(CFG.whatsappNumber || '');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(read(K.theme, null) || systemTheme(), false);
    buildMarquee();
    initReveal();
    initYear();
    initNewCount();
    initWaLinks();
    initConfigText();
    bubbleHint();
    syncSaved();
    onScroll();
    if (window.lucide) window.lucide.createIcons();
  });

  window.addEventListener('scroll', onScroll, { passive: true });

  /* System theme changes apply only when the visitor has not chosen a theme */
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (read(K.theme, null)) return;
      applyTheme(e.matches ? 'dark' : 'light', true);
    });
  } catch (err) {}

  /* ------------------------------------------------------------------ */
  /* Public API                                                          */
  /* ------------------------------------------------------------------ */
  window.Store = {
    /* storage */
    read: read,
    write: write,
    drop: drop,
    /* format */
    esc: esc,
    money: money,
    groupBD: groupBD,
    salaryRange: salaryRange,
    salaryShort: salaryShort,
    timeAgo: timeAgo,
    daysLeft: daysLeft,
    isExpired: isExpired,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    /* whatsapp */
    refId: refId,
    waLink: waLink,
    whatsappText: whatsappText,
    openWhatsApp: openWhatsApp,
    /* cards */
    jobCardHTML: jobCardHTML,
    jobRowHTML: jobRowHTML,
    typeBadge: typeBadge,
    /* saved jobs */
    savedJobs: savedJobs,
    isSaved: isSaved,
    toggleSaved: toggleSaved,
    removeSaved: removeSaved,
    clearSaved: clearSaved,
    syncSaved: syncSaved,
    renderSavedDrawer: renderSavedDrawer,
    /* profile */
    getProfile: getProfile,
    setProfile: setProfile,
    clearProfile: clearProfile,
    savedApplicants: savedApplicants,
    rememberApplicant: rememberApplicant,
    forgetApplicant: forgetApplicant,
    /* history */
    addHistory: addHistory,
    history: history,
    addRecent: addRecent,
    recentJobs: recentJobs,
    /* ui */
    toast: toast,
    openDrawer: openDrawer,
    closeOverlays: closeOverlays,
    openMenu: openMenu,
    currentTheme: currentTheme,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    systemTheme: systemTheme
  };
})();
