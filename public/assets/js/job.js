/* ==========================================================================
   CareerBridge BD — job detail + application
   Reads ?id=..., renders the role, tabs, deadline countdown, similar jobs,
   and the apply form that turns a short profile into one WhatsApp message.
   ========================================================================== */
(function () {
  'use strict';

  var S = window.Store;
  var D = window.JobData;
  var CFG = window.CONFIG || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var job = null;
  var company = null;
  var countdownTimer = null;
  var skills = [];

  var DISTRICTS = [
    'Dhaka', 'Gazipur', 'Narayanganj', 'Chattogram', 'Sylhet', 'Khulna', 'Rajshahi',
    'Barishal', 'Rangpur', 'Mymensingh', 'Cumilla', "Cox's Bazar", 'Bogura', 'Jashore', 'Other'
  ];

  var MAX_SKILLS = 8;

  /* ------------------------------------------------------------------ */
  /* Boot / not-found                                                    */
  /* ------------------------------------------------------------------ */
  function jobId() {
    var params = new URLSearchParams(window.location.search);
    return params.get('id') || '';
  }

  function showNotFound() {
    $('#job-content').hidden = true;
    $('#not-found').hidden = false;
    document.body.classList.remove('has-sticky-cta');
    var cta = $('#mobile-cta');
    if (cta) cta.remove();
    document.title = 'Job not found — CareerBridge BD';
    /* Keep exactly one h1 on the page: promote the empty state, demote the job title */
    var jobHeading = $('#job-title');
    if (jobHeading) jobHeading.outerHTML = '<h2 id="job-title">' + jobHeading.textContent + '</h2>';
    var heading = $('#not-found-title');
    if (heading) heading.outerHTML = '<h1 id="not-found-title">' + heading.textContent + '</h1>';
    if (window.lucide) window.lucide.createIcons();
  }

  /* ------------------------------------------------------------------ */
  /* Render helpers                                                      */
  /* ------------------------------------------------------------------ */
  function listItems(items, icon) {
    return (items || []).map(function (item) {
      return '<li><i data-lucide="' + icon + '"></i><span>' + S.esc(item) + '</span></li>';
    }).join('');
  }

  function renderHeader() {
    var banner = $('#banner-img');
    banner.src = company.cover || '/assets/img/fallback-cover.svg';
    banner.alt = company.coverAlt || 'Workplace photo';

    var logo = $('#banner-logo');
    logo.textContent = company.initials;
    logo.style.setProperty('--logo', company.color);
    logo.style.setProperty('--logo-ink', company.ink || '#fff');

    $('#banner-company').textContent = company.name;
    $('#banner-meta').textContent = company.industry + ' · ' + company.location;

    $('#crumb-job').textContent = job.title;
    document.title = job.title + ' at ' + company.name + ' — CareerBridge BD';

    $('#job-badges').innerHTML = S.typeBadge(job) +
      (job.urgent && !S.isExpired(job) ? '<span class="badge badge--urgent"><i data-lucide="flame"></i> Urgent hire</span>' : '') +
      (job.featured ? '<span class="badge badge--muted"><i data-lucide="star"></i> Featured</span>' : '');

    $('#job-title').textContent = job.title;

    $('#job-meta').innerHTML = [
      '<span><i data-lucide="map-pin"></i>' + S.esc(job.location) + '</span>',
      '<span><i data-lucide="briefcase"></i>' + S.esc(job.type) + '</span>',
      '<span><i data-lucide="clock"></i>' + S.esc(job.experience) + '</span>',
      '<span><i data-lucide="calendar-clock"></i>Posted ' + S.esc(S.timeAgo(job.postedAt)) + '</span>'
    ].join('');

    $('#job-facts').innerHTML = [
      { label: 'Vacancies', value: job.vacancies + (job.vacancies > 1 ? ' posts' : ' post'), icon: 'users' },
      { label: 'Category', value: job.category, icon: 'layout-grid' },
      { label: 'Education', value: job.education, icon: 'graduation-cap' },
      { label: 'Deadline', value: S.formatDate(job.deadline), icon: 'calendar-clock' }
    ].map(function (fact) {
      return '' +
        '<div class="fact">' +
          '<p class="fact__label"><i data-lucide="' + fact.icon + '"></i>' + S.esc(fact.label) + '</p>' +
          '<p class="fact__value">' + S.esc(fact.value) + '</p>' +
        '</div>';
    }).join('');

    if (S.isExpired(job)) {
      var banner = $('#expired-banner');
      banner.hidden = false;
      banner.innerHTML = '' +
        '<div class="expired-banner">' +
          '<i data-lucide="calendar-x"></i>' +
          '<div><strong>Applications closed on ' + S.esc(S.formatDate(job.deadline)) + '</strong>' +
          '<span>This role is no longer accepting applications. Send your CV on WhatsApp and we will consider you for similar openings.</span></div>' +
        '</div>';
      var submit = $('#apply-submit');
      if (submit) {
        submit.disabled = true;
        submit.innerHTML = '<i data-lucide="ban"></i> Applications closed';
      }
    }
  }

  function renderDetails() {
    $('#job-summary').textContent = job.summary;
    $('#job-responsibilities').innerHTML = listItems(job.responsibilities, 'arrow-right');
    $('#job-requirements').innerHTML = listItems(job.requirements, 'check');

    $('#job-skills').innerHTML = (job.skills || []).map(function (skill) {
      return '<span class="badge badge--remote" style="text-transform:none;letter-spacing:0;font-size:.7rem;padding:.35rem .6rem">' + S.esc(skill) + '</span>';
    }).join('');

    $('#job-education').textContent = job.education;

    $('#job-benefits-note').textContent = 'Salary is quoted per month in Bangladeshi taka (BDT)' +
      (job.type === 'Overseas' ? ', converted from the local currency for comparison. Final pay is made in the destination currency.' : '.');
    $('#job-benefits').innerHTML = (job.benefits || []).map(function (benefit) {
      return '<div class="benefit"><i data-lucide="check-circle-2"></i><span>' + S.esc(benefit) + '</span></div>';
    }).join('');

    $('#job-worktype').innerHTML = [
      '<li><i data-lucide="briefcase"></i><span><strong>Work type:</strong> ' + S.esc(job.type) + '</span></li>',
      '<li><i data-lucide="clock"></i><span><strong>Experience needed:</strong> ' + S.esc(job.experience) + '</span></li>',
      '<li><i data-lucide="map-pin"></i><span><strong>Location:</strong> ' + S.esc(job.location) + ', ' + S.esc(job.country) + '</span></li>',
      '<li><i data-lucide="users"></i><span><strong>Openings:</strong> ' + job.vacancies + '</span></li>'
    ].join('');

    $('#company-about').innerHTML = '' +
      '<span class="jd-logo" style="--logo:' + S.esc(company.color) + ';--logo-ink:' + S.esc(company.ink || '#fff') + '" aria-hidden="true">' + S.esc(company.initials) + '</span>' +
      '<div>' +
        '<p style="font-size:.86rem;font-weight:800;letter-spacing:-.02em">' + S.esc(company.name) + '</p>' +
        '<p class="text-muted" style="font-size:.68rem;margin-top:1px">' + S.esc(company.industry) + ' · ' + S.esc(company.size) + '</p>' +
        '<p>' + S.esc(company.about) + '</p>' +
      '</div>';

    var others = D.jobsAtCompany(company.id)
      .filter(function (other) { return other.id !== job.id && !S.isExpired(other); })
      .slice(0, 4);
    $('#company-other').innerHTML = others.length
      ? others.map(S.jobRowHTML).join('')
      : '<p class="text-muted" style="font-size:.8rem">No other open roles at ' + S.esc(company.name) + ' right now.</p>';
  }

  function renderSidebar() {
    $('#side-salary').textContent = S.salaryRange(job);
    $('#side-salary-note').textContent = job.negotiable
      ? 'Negotiable · per month, before tax'
      : 'Per month · before tax';

    $('#side-deadline').textContent = S.formatDate(job.deadline);

    $('#side-facts').innerHTML = [
      '<li><i data-lucide="briefcase"></i><span><strong>Type:</strong> ' + S.esc(job.type) + '</span></li>',
      '<li><i data-lucide="users"></i><span><strong>Vacancies:</strong> ' + job.vacancies + '</span></li>',
      '<li><i data-lucide="clock"></i><span><strong>Experience:</strong> ' + S.esc(job.experience) + '</span></li>',
      '<li><i data-lucide="graduation-cap"></i><span><strong>Education:</strong> ' + S.esc(job.education) + '</span></li>',
      '<li><i data-lucide="map-pin"></i><span><strong>Location:</strong> ' + S.esc(job.location) + '</span></li>'
    ].join('');

    $('#side-save').setAttribute('data-save', job.id);
    $('#mobile-save').setAttribute('data-save', job.id);
    $('#side-save').setAttribute('data-label', job.title);
    $('#mobile-save').setAttribute('data-label', job.title);

    if (S.isExpired(job)) {
      var applyBtn = $('#side-apply');
      applyBtn.classList.add('hidden');
    }
  }

  /* Deadline countdown */
  function tickCountdown() {
    var end = new Date(job.deadline).getTime();
    var diff = Math.max(0, end - Date.now());
    var d = Math.floor(diff / 86400000);
    var h = Math.floor((diff % 86400000) / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var s = Math.floor((diff % 60000) / 1000);

    $('#cd-d').textContent = String(d).padStart(2, '0');
    $('#cd-h').textContent = String(h).padStart(2, '0');
    $('#cd-m').textContent = String(m).padStart(2, '0');
    $('#cd-s').textContent = String(s).padStart(2, '0');

    var wrap = $('#countdown');
    wrap.classList.toggle('is-urgent', diff > 0 && diff < 3 * 86400000);

    if (diff <= 0) {
      $('#deadline-note').textContent = 'Applications closed';
      clearInterval(countdownTimer);
    } else if (d < 3) {
      $('#deadline-note').textContent = 'Less than 3 days left — apply today';
    } else {
      $('#deadline-note').textContent = 'Time left to apply';
    }
  }

  /* ------------------------------------------------------------------ */
  /* Tabs                                                               */
  /* ------------------------------------------------------------------ */
  function initTabs() {
    var tabs = $$('.tab-btn');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (other) {
          other.setAttribute('aria-selected', other === tab ? 'true' : 'false');
          var panel = document.getElementById(other.getAttribute('aria-controls'));
          if (panel) panel.hidden = other !== tab;
        });
      });
      tab.addEventListener('keydown', function (e) {
        var index = tabs.indexOf(tab);
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
        if (e.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (next) { e.preventDefault(); next.focus(); next.click(); }
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Similar + recently viewed                                          */
  /* ------------------------------------------------------------------ */
  function renderSimilar() {
    var list = D.jobs.filter(function (other) {
      return other.id !== job.id && !S.isExpired(other) &&
        (other.category === job.category || other.companyId === job.companyId);
    }).slice(0, 4);

    if (!list.length) {
      list = D.jobs.filter(function (other) { return other.id !== job.id && !S.isExpired(other); }).slice(0, 4);
    }

    $('#similar-grid').innerHTML = list.map(S.jobCardHTML).join('');
    S.syncSaved();
  }

  function renderRecently() {
    var list = S.recentJobs(job ? job.id : '');
    if (!list.length) return;
    $('#recently-section').hidden = false;
    $('#recently-list').innerHTML = list.map(function (item) {
      var comp = D.getCompany(item.companyId) || { initials: '?', color: '#2563eb' };
      return '' +
        '<a class="recently__item" href="/job?id=' + encodeURIComponent(item.id) + '">' +
          '<span class="jd-logo jd-logo--sm" style="--logo:' + S.esc(comp.color) + ';--logo-ink:' + S.esc(comp.ink || '#fff') + '" aria-hidden="true">' + S.esc(comp.initials) + '</span>' +
          '<span style="min-width:0"><span class="recently__title" style="display:block">' + S.esc(item.title) + '</span>' +
          '<span class="text-muted" style="font-size:.65rem">' + S.esc(comp.name) + '</span></span>' +
        '</a>';
    }).join('');
  }

  /* ------------------------------------------------------------------ */
  /* Apply form                                                         */
  /* ------------------------------------------------------------------ */
  function fillDistricts() {
    var select = $('#f-location');
    DISTRICTS.forEach(function (district) {
      var opt = document.createElement('option');
      opt.value = district;
      opt.textContent = district;
      select.appendChild(opt);
    });
  }

  function renderTagList() {
    var list = $('#tag-list');
    list.innerHTML = skills.map(function (skill, i) {
      return '<span class="tag">' + S.esc(skill) +
        '<button type="button" data-remove-skill="' + i + '" aria-label="Remove skill ' + S.esc(skill) + '">' +
        '<i data-lucide="x"></i></button></span>';
    }).join('');
    if (window.lucide) window.lucide.createIcons();
  }

  function addSkill(raw) {
    var value = String(raw || '').replace(/[,]/g, '').trim();
    if (!value) return;
    if (skills.length >= MAX_SKILLS) {
      S.toast('Up to ' + MAX_SKILLS + ' skills', 'warn');
      return;
    }
    var exists = skills.some(function (skill) { return skill.toLowerCase() === value.toLowerCase(); });
    if (exists) return;
    skills.push(value);
    renderTagList();
  }

  function renderSkillSuggestions() {
    var host = $('#skill-suggestions');
    if (!host) return;
    var pool = (job.skills || []).concat(['MS Excel', 'English', 'Bangla', 'Customer service']);
    var unique = [];
    pool.forEach(function (skill) {
      if (unique.indexOf(skill) === -1) unique.push(skill);
    });
    host.innerHTML = unique.slice(0, 4).map(function (skill) {
      return '<button type="button" class="chip" data-suggest-skill="' + S.esc(skill) + '" style="min-height:24px;font-size:.66rem;padding:.1rem .45rem">' + S.esc(skill) + '</button>';
    }).join(' ');
  }

  function savedApplicantCards() {
    var list = S.savedApplicants();
    var wrap = $('#saved-applicants-wrap');
    var host = $('#saved-applicants');
    if (!list.length) { wrap.hidden = true; host.innerHTML = ''; return; }

    wrap.hidden = false;
    host.innerHTML = list.map(function (applicant, index) {
      return '' +
        '<div class="pick-card" style="padding-right:2rem">' +
          '<button type="button" data-use-applicant="' + index + '" style="all:unset;cursor:pointer;display:block;width:100%;text-align:left">' +
            '<span class="pick-card__name">' + S.esc(applicant.name) + '</span>' +
            '<span class="pick-card__meta">' + S.esc(applicant.phone) + ' · ' + S.esc(applicant.location || '') + '</span>' +
            '<span class="pick-card__meta">' + S.esc(applicant.experience || '') + ' · ' + S.esc(applicant.education || '') + '</span>' +
          '</button>' +
          '<button type="button" class="pick-card__x" data-drop-applicant="' + index + '" aria-label="Remove saved details for ' + S.esc(applicant.name) + '">' +
            '<i data-lucide="x"></i>' +
          '</button>' +
        '</div>';
    }).join('');
    if (window.lucide) window.lucide.createIcons();
  }

  function prefillFromProfile() {
    var profile = S.getProfile();
    if (profile.name) $('#f-name').value = profile.name;
    if (profile.phone) $('#f-phone').value = profile.phone;
    if (profile.email) $('#f-email').value = profile.email;
    if (profile.location) $('#f-location').value = profile.location;
    if (profile.experience) $('#f-experience').value = profile.experience;
    if (profile.lastRole) $('#f-lastrole').value = profile.lastRole;
    if (profile.education) $('#f-education').value = profile.education;
    if (profile.notice) $('#f-notice').value = profile.notice;
    if (profile.expectedSalary) $('#f-salary').value = profile.expectedSalary;
    if (Array.isArray(profile.skills) && profile.skills.length) {
      skills = profile.skills.slice(0, MAX_SKILLS);
      renderTagList();
    }
    savedApplicantCards();
  }

  function readForm() {
    return {
      name: $('#f-name').value.trim(),
      phone: $('#f-phone').value.trim(),
      email: $('#f-email').value.trim(),
      location: $('#f-location').value,
      experience: $('#f-experience').value,
      lastRole: $('#f-lastrole').value.trim(),
      education: $('#f-education').value,
      notice: $('#f-notice').value,
      expectedSalary: $('#f-salary').value.trim(),
      skills: skills.slice(0, MAX_SKILLS)
    };
  }

  function showError(message) {
    var box = $('#apply-error');
    box.innerHTML = '<strong>Please check this:</strong> ' + S.esc(message);
    box.classList.add('is-visible');
    box.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  function clearError() {
    var box = $('#apply-error');
    box.textContent = '';
    box.classList.remove('is-visible');
  }

  function validPhone(value) {
    var digits = String(value).replace(/\D/g, '');
    if (digits.length === 13 && digits.indexOf('880') === 0) return true;
    if (digits.length === 11 && digits.indexOf('0') === 0) return true;
    return false;
  }

  function formatSalary(value) {
    var digits = String(value || '').replace(/[^\d]/g, '');
    if (!digits) return '';
    return S.groupBD(Number(digits));
  }

  function buildMessage(ref, data) {
    var lines = [];
    lines.push('💼 JOB APPLICATION — Ref: ' + ref);
    lines.push('Job: ' + job.title + ' [ID: ' + job.id + '] — ' + company.name);
    lines.push('');
    lines.push('👤 ' + data.name + ' · 📞 ' + data.phone + (data.email ? ' · ✉️ ' + data.email : ''));
    lines.push('📍 Location: ' + data.location);
    lines.push('🧠 Experience: ' + data.experience + (data.lastRole ? ' · Last role: ' + data.lastRole : ''));
    lines.push('🎓 Education: ' + data.education);
    if (data.skills.length) lines.push('🛠️ Skills: ' + data.skills.join(', '));
    lines.push('💰 Expected: ' + (data.expectedSalary ? (CFG.currency || '৳') + data.expectedSalary : 'Negotiable') + ' · ⏳ Notice: ' + data.notice);
    lines.push('Time: ' + S.formatDateTime());
    lines.push('(CV will follow)');
    return lines.join('\n');
  }

  function submitApplication(e) {
    e.preventDefault();
    clearError();
    var data = readForm();

    if (!data.name || data.name.length < 3) { showError('Add your full name.'); $('#f-name').focus(); return; }
    if (!validPhone(data.phone)) { showError('Add a valid Bangladeshi mobile number, for example 01712345678.'); $('#f-phone').focus(); return; }
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) { showError('That email address does not look right.'); $('#f-email').focus(); return; }
    if (!data.location) { showError('Choose the district you live in.'); $('#f-location').focus(); return; }
    if (!data.experience) { showError('Choose your total experience.'); $('#f-experience').focus(); return; }
    if (!data.education) { showError('Choose your highest education.'); $('#f-education').focus(); return; }
    if (!data.notice) { showError('Choose your notice period.'); $('#f-notice').focus(); return; }
    if (!data.skills.length) { showError('Add at least one skill — type it and press Enter.'); $('#f-skills').focus(); return; }

    var ref = S.refId();
    var message = buildMessage(ref, data);
    var result = S.openWhatsApp(message);

    if ($('#f-save').checked) {
      S.setProfile(data);
      S.rememberApplicant(data);
    } else {
      S.setProfile(data);
    }

    S.addHistory({
      type: 'application',
      ref: ref,
      jobId: job.id,
      jobTitle: job.title,
      company: company.name,
      at: new Date().toISOString()
    });

    $('#apply-form-body').hidden = true;
    $('#success-ref').textContent = ref;
    $('#success-wa').setAttribute('href', result.url);
    var success = $('#apply-success');
    success.hidden = false;
    success.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (window.lucide) window.lucide.createIcons();

    S.toast(result.opened ? 'WhatsApp opened with your application' : 'Application ready — tap Open WhatsApp', result.opened ? undefined : 'info');
  }

  function initApplyForm() {
    fillDistricts();
    prefillFromProfile();
    renderSkillSuggestions();

    $('#apply-form').addEventListener('submit', submitApplication);

    var skillInput = $('#f-skills');
    skillInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        addSkill(skillInput.value);
        skillInput.value = '';
      }
      if (e.key === 'Backspace' && !skillInput.value && skills.length) {
        skills.pop();
        renderTagList();
      }
    });
    skillInput.addEventListener('blur', function () {
      if (skillInput.value.trim()) { addSkill(skillInput.value); skillInput.value = ''; }
    });

    $('#f-salary').addEventListener('blur', function () {
      var formatted = formatSalary(this.value);
      this.value = formatted;
    });

    document.addEventListener('click', function (e) {
      var remove = e.target.closest('[data-remove-skill]');
      if (remove) {
        skills.splice(Number(remove.getAttribute('data-remove-skill')), 1);
        renderTagList();
        return;
      }

      var suggest = e.target.closest('[data-suggest-skill]');
      if (suggest) {
        addSkill(suggest.getAttribute('data-suggest-skill'));
        return;
      }

      var use = e.target.closest('[data-use-applicant]');
      if (use) {
        var list = S.savedApplicants();
        var picked = list[Number(use.getAttribute('data-use-applicant'))];
        if (!picked) return;
        $('#f-name').value = picked.name || '';
        $('#f-phone').value = picked.phone || '';
        $('#f-email').value = picked.email || '';
        $('#f-location').value = picked.location || '';
        $('#f-experience').value = picked.experience || '';
        $('#f-lastrole').value = picked.lastRole || '';
        $('#f-education').value = picked.education || '';
        $('#f-notice').value = picked.notice || '';
        $('#f-salary').value = picked.expectedSalary || '';
        skills = Array.isArray(picked.skills) ? picked.skills.slice(0, MAX_SKILLS) : [];
        renderTagList();
        S.toast('Details filled');
        $('#f-name').focus();
        return;
      }

      var drop = e.target.closest('[data-drop-applicant]');
      if (drop) {
        var next = S.savedApplicants();
        var removed = next[Number(drop.getAttribute('data-drop-applicant'))];
        if (removed) {
          S.forgetApplicant(removed.phone);
          savedApplicantCards();
          S.toast('Saved details removed');
        }
        return;
      }

      var again = e.target.closest('#success-again');
      if (again) {
        $('#apply-success').hidden = true;
        $('#apply-form-body').hidden = false;
        clearError();
        skills = [];
        renderTagList();
        savedApplicantCards();
        $('#apply').scrollIntoView({ block: 'start', behavior: 'smooth' });
        S.toast('Form cleared — edit and send again', 'info');
      }
    });

    document.addEventListener('profile:cleared', function () {
      $('#apply-form').reset();
      skills = [];
      renderTagList();
      savedApplicantCards();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Share + sticky CTA + schema                                         */
  /* ------------------------------------------------------------------ */
  function initShare() {
    $('#side-share').addEventListener('click', function () {
      var url = window.location.href;
      var shareData = {
        title: job.title + ' at ' + company.name,
        text: job.title + ' — ' + S.salaryRange(job) + ' per month. Apply through CareerBridge BD.',
        url: url
      };
      if (navigator.share) {
        navigator.share(shareData).catch(function () {});
        return;
      }
      try {
        navigator.clipboard.writeText(url);
        S.toast('Link copied — paste it anywhere');
      } catch (err) {
        S.toast('Copy this page URL to share it', 'warn');
      }
    });
  }

  function initSchema() {
    var schema = {
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: job.title,
      description: job.summary + ' Responsibilities: ' + job.responsibilities.join(' ') +
        ' Requirements: ' + job.requirements.join(' '),
      datePosted: job.postedAt,
      validThrough: job.deadline,
      employmentType: job.type === 'Overseas' ? 'FULL_TIME' : job.type.toUpperCase().replace('-', '_'),
      hiringOrganization: {
        '@type': 'Organization',
        name: company.name,
        description: company.about,
        address: { '@type': 'PostalAddress', addressLocality: company.location, addressCountry: company.country === 'Bangladesh' ? 'BD' : '' }
      },
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressLocality: job.location,
          addressCountry: job.country === 'Bangladesh' ? 'BD' : job.country
        }
      },
      baseSalary: {
        '@type': 'MonetaryAmount',
        currency: 'BDT',
        value: { '@type': 'QuantitativeValue', minValue: job.salaryMin, maxValue: job.salaryMax, unitText: 'MONTH' }
      }
    };
    var el = $('#job-schema');
    if (el) el.textContent = JSON.stringify(schema);
  }

  function initMobileCta() {
    /* Save buttons are wired by Store's delegated [data-save] handler; this only
       keeps the sticky bar's label in sync after a toggle. */
    var saveBtn = $('#mobile-save');
    if (saveBtn) saveBtn.setAttribute('title', 'Save this job');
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
        'Source: job page',
        '',
        'Please send me new job alerts on WhatsApp. I will reply STOP to unsubscribe.'
      ]);
      S.toast(res.opened ? 'WhatsApp opened — press send to join' : 'Tap Open WhatsApp to finish');
      e.target.reset();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                               */
  /* ------------------------------------------------------------------ */
  function boot() {
    job = D.getJob(jobId());
    company = job ? D.getCompany(job.companyId) : null;

    if (!job || !company) {
      showNotFound();
      return;
    }

    S.addRecent(job.id);
    renderHeader();
    renderDetails();
    renderSidebar();
    initTabs();
    tickCountdown();
    countdownTimer = setInterval(tickCountdown, 1000);
    renderSimilar();
    renderRecently();
    initApplyForm();
    initShare();
    initSchema();
    initMobileCta();
    initAlerts();

    var waAsk = $('#mobile-wa');
    if (waAsk) {
      waAsk.setAttribute('href', S.waLink('Hi, I have a question about the ' + job.title + ' role [ID: ' + job.id + '] at ' + company.name + '.'));
    }

    if (window.lucide) window.lucide.createIcons();
    S.syncSaved();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
