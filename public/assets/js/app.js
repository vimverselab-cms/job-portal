/* ==========================================================================
   CareerBridge BD — landing page behaviour
   Hero 3D parallax, live counters, categories, featured/urgent jobs,
   overseas cards, company rail, stories slider, FAQ, alerts form.
   ========================================================================== */
(function () {
  'use strict';

  var S = window.Store;
  var D = window.JobData;
  var CFG = window.CONFIG || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------ */
  /* Hero floating cards (3D stack)                                      */
  /* ------------------------------------------------------------------ */
  function renderHeroCards() {
    var host = $('#hero-cards');
    if (!host) return;
    var picks = D.jobs.filter(function (job) { return job.featured && !S.isExpired(job); }).slice(0, 3);
    var slots = ['one', 'two', 'three'];

    host.innerHTML = picks.map(function (job, i) {
      var company = D.getCompany(job.companyId) || { name: '', initials: '?' };
      return '' +
        '<div class="float-card float-card--' + slots[i] + '">' +
          '<div class="float-card__inner">' +
            '<div class="float-card__top">' +
              '<span class="float-card__logo" style="--logo:' + S.esc(company.color) + ';color:' + S.esc(company.ink || '#fff') + '">' + S.esc(company.initials) + '</span>' +
              '<div style="min-width:0">' +
                '<p class="float-card__title">' + S.esc(job.title) + '</p>' +
                '<p class="float-card__sub">' + S.esc(company.name) + '</p>' +
              '</div>' +
              '<span class="float-card__save" aria-hidden="true"><i data-lucide="bookmark"></i></span>' +
            '</div>' +
            '<div class="float-card__meta">' +
              '<span><i data-lucide="map-pin" style="width:11px;height:11px;display:inline;vertical-align:-1px"></i> ' + S.esc(job.type === 'Overseas' ? job.country : job.city) + '</span>' +
              '<strong>' + S.money(job.salaryMin, { bare: true }) + ' – ' + S.money(job.salaryMax) + '</strong>' +
            '</div>' +
          '</div>' +
        '</div>';
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  /* Pointer / device parallax, rAF-throttled, desktop only */
  function initParallax() {
    var stage = $('#hero-stage');
    if (!stage) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduce) return;

    var raf = null;
    var targetX = 0;
    var targetY = 0;
    var currentX = 0;
    var currentY = 0;

    function apply() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      stage.style.setProperty('--mx', currentX.toFixed(3));
      stage.style.setProperty('--my', currentY.toFixed(3));
      stage.querySelectorAll('.float-card, .hero-avatar, .hero-float-icon, .hero-photo').forEach(function (el) {
        el.style.setProperty('--mx', currentX.toFixed(3));
        el.style.setProperty('--my', currentY.toFixed(3));
      });
      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        raf = requestAnimationFrame(apply);
      } else {
        raf = null;
      }
    }

    function kick() { if (!raf) raf = requestAnimationFrame(apply); }

    if (fine) {
      stage.addEventListener('pointermove', function (e) {
        var rect = stage.getBoundingClientRect();
        targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        kick();
      });
      stage.addEventListener('pointerleave', function () {
        targetX = 0;
        targetY = 0;
        kick();
      });
    }

    /* Gentle device tilt on touch devices (no pointer hover) */
    if (!fine && window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', function (e) {
        if (e.gamma == null || e.beta == null) return;
        targetX = Math.max(-1, Math.min(1, e.gamma / 30));
        targetY = Math.max(-1, Math.min(1, (e.beta - 45) / 45));
        kick();
      }, { passive: true });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Counters — live data first, then the animated count-up              */
  /* ------------------------------------------------------------------ */
  function initCounters() {
    var live = {
      roles: D.jobs.filter(function (job) { return !S.isExpired(job); }).length,
      companies: D.companies.length,
      markets: Object.keys(D.overseasCountries()).length
    };

    $$('[data-count]').forEach(function (el) {
      var key = el.getAttribute('data-count-key');
      if (key && live[key] !== undefined) el.setAttribute('data-count', String(live[key]));
    });

    var nodes = $$('[data-count]');
    if (!nodes.length) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setValue(el, value) {
      var suffix = el.getAttribute('data-suffix') || '';
      el.textContent = S.groupBD(Math.round(value)) + suffix;
    }

    if (reduce || !('IntersectionObserver' in window)) {
      nodes.forEach(function (el) { setValue(el, Number(el.getAttribute('data-count'))); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var end = Number(el.getAttribute('data-count')) || 0;
        var start = performance.now();
        var duration = 1400;
        function step(now) {
          var t = Math.min(1, (now - start) / duration);
          var eased = 1 - Math.pow(1 - t, 3);
          setValue(el, end * eased);
          if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    }, { threshold: 0.4 });

    nodes.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------ */
  /* Categories                                                          */
  /* ------------------------------------------------------------------ */
  function renderCategories() {
    var host = $('#cat-grid');
    if (!host) return;
    host.innerHTML = D.categories.map(function (cat, i) {
      var count = D.categoryCount(cat.name);
      var feature = i === 0;
      return '' +
        '<article class="cat-card' + (feature ? ' cat-card--feature' : '') + '">' +
          '<span class="cat-card__count">' + count + '</span>' +
          '<span class="icon3d" style="--tile:' + cat.color + ';--tile-size:' + (feature ? '56px' : '46px') + '" aria-hidden="true"><i data-lucide="' + cat.icon + '"></i></span>' +
          '<h3 class="cat-card__name">' + S.esc(cat.name) + '</h3>' +
          '<p class="cat-card__blurb">' + S.esc(cat.blurb) + '</p>' +
          '<span class="cat-card__arrow">Browse ' + count + ' role' + (count === 1 ? '' : 's') + ' <i data-lucide="arrow-right"></i></span>' +
          '<a class="cat-card__link" href="/jobs?category=' + encodeURIComponent(cat.name) + '"><span>' + S.esc(cat.name) + ' jobs</span></a>' +
        '</article>';
    }).join('');
  }

  /* ------------------------------------------------------------------ */
  /* Featured + urgent lists                                             */
  /* ------------------------------------------------------------------ */
  function renderFeatured() {
    var grid = $('#featured-grid');
    if (grid) {
      var featured = D.jobs.filter(function (job) {
        return job.featured && !S.isExpired(job);
      }).slice(0, 4);
      grid.innerHTML = featured.map(S.jobCardHTML).join('');
    }

    var urgentHost = $('#urgent-list');
    if (urgentHost) {
      var urgent = D.jobs
        .filter(function (job) {
          var days = S.daysLeft(job.deadline);
          return !S.isExpired(job) && days <= 12;
        })
        .sort(function (a, b) { return S.daysLeft(a.deadline) - S.daysLeft(b.deadline); })
        .slice(0, 5);
      urgentHost.innerHTML = urgent.map(S.jobRowHTML).join('');
    }

    S.syncSaved();
  }

  /* ------------------------------------------------------------------ */
  /* Overseas country cards                                              */
  /* ------------------------------------------------------------------ */
  var COUNTRY_META = {
    'United Arab Emirates': { flag: '🇦🇪', img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80', alt: 'Construction workers in safety gear on a large building site', span: 'country-card--tall' },
    'Saudi Arabia': { flag: '🇸🇦', img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80', alt: 'Doctor in a white coat holding a patient record', span: '' },
    'Qatar': { flag: '🇶🇦', img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80', alt: 'Elegant hotel restaurant with tables set for service', span: '' },
    'Singapore': { flag: '🇸🇬', img: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80', alt: 'Resort pool terrace at dusk with palm trees', span: 'country-card--wide' },
    'Japan': { flag: '🇯🇵', img: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=900&q=80', alt: 'Technician welding precision metal components', span: '' }
  };

  function renderCountries() {
    var host = $('#country-grid');
    if (!host) return;
    var counts = D.overseasCountries();
    var order = ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Singapore', 'Japan'];

    host.innerHTML = order.filter(function (name) { return counts[name]; }).map(function (name) {
      var meta = COUNTRY_META[name] || { flag: '🌍', img: '', alt: '', span: '' };
      var list = D.jobs.filter(function (job) { return job.country === name; });
      var salaries = list.map(function (job) { return job.salaryMax; });
      var top = Math.max.apply(null, salaries);
      var demand = list.length >= 10 ? 'High demand' : list.length >= 5 ? 'Steady demand' : 'Selective hiring';
      return '' +
        '<article class="country-card ' + meta.span + '">' +
          '<img src="' + meta.img + '" alt="' + S.esc(meta.alt) + '" width="900" height="600" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-cover.svg\'">' +
          '<div class="country-card__body">' +
            '<span class="country-card__flag" aria-hidden="true">' + meta.flag + '</span>' +
            '<h3 class="country-card__name">' + S.esc(name) + '</h3>' +
            '<p class="country-card__meta"><span><strong>' + counts[name] + '</strong> role' + (counts[name] === 1 ? '' : 's') + '</span><span>' + S.esc(demand) + '</span><span>up to <strong>' + S.money(top) + '</strong></span></p>' +
          '</div>' +
          '<a class="country-card__link" href="/jobs?country=' + encodeURIComponent(name) + '"><span>Overseas jobs in ' + S.esc(name) + '</span></a>' +
        '</article>';
    }).join('');
  }

  /* ------------------------------------------------------------------ */
  /* Companies rail                                                      */
  /* ------------------------------------------------------------------ */
  function renderCompanies() {
    var rail = $('#company-rail');
    if (!rail) return;
    rail.innerHTML = D.companies.map(function (company) {
      var open = D.jobsAtCompany(company.id).filter(function (job) { return !S.isExpired(job); }).length;
      return '' +
        '<article class="company-card">' +
          '<div class="flex items-start justify-between gap-2">' +
            '<span class="jd-logo" style="--logo:' + S.esc(company.color) + ';--logo-ink:' + S.esc(company.ink || '#fff') + '" aria-hidden="true">' + S.esc(company.initials) + '</span>' +
            '<span class="badge badge--muted">' + S.esc(company.country === 'Bangladesh' ? 'Local' : 'Overseas') + '</span>' +
          '</div>' +
          '<div>' +
            '<h3 class="company-card__name">' + S.esc(company.name) + '</h3>' +
            '<p class="company-card__meta">' + S.esc(company.industry) + '</p>' +
            '<p class="company-card__meta">' + S.esc(company.location) + ' · ' + S.esc(company.size) + '</p>' +
          '</div>' +
          '<div class="company-card__open">' +
            '<span><strong>' + open + '</strong> open role' + (open === 1 ? '' : 's') + '</span>' +
            '<a class="link-arrow" href="/jobs?company=' + encodeURIComponent(company.id) + '">View <i data-lucide="arrow-right"></i></a>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  function initRail() {
    var rail = $('#company-rail');
    if (!rail) return;
    $$('[data-rail]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = btn.getAttribute('data-rail') === 'next' ? 1 : -1;
        rail.scrollBy({ left: dir * 290, behavior: 'smooth' });
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Success stories                                                     */
  /* ------------------------------------------------------------------ */
  var STORIES = [
    {
      quote: 'I had been applying for six months with no reply. CareerBridge read my CV, fixed two lines and sent me to a company that called the same week.',
      name: 'Nusrat Jahan',
      role: 'Senior Accountant · Shomoy Finance, Motijheel',
      tag: 'Placed in 24 days',
      img: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=520&q=80',
      alt: 'Portrait of a working professional in a blazer',
      avatar: 'https://i.pravatar.cc/120?img=47'
    },
    {
      quote: 'The message on WhatsApp had everything the employer needed. No back and forth, no “send CV again” — just an interview date.',
      name: 'Rakib Hasan',
      role: 'Frontend Developer · Meghna Digital, Gulshan-1',
      tag: 'Remote-friendly',
      img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=520&q=80',
      alt: 'Portrait of a smiling man in business attire',
      avatar: 'https://i.pravatar.cc/120?img=12'
    },
    {
      quote: 'They explained the housing, the overtime rate and the return ticket before I signed anything. That is why I trusted the overseas process.',
      name: 'Md. Farid Ahmed',
      role: 'Civil Foreman · Al Faris Contracting, Sharjah',
      tag: 'Overseas placement',
      img: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=520&q=80',
      alt: 'Team members reviewing plans together in an office',
      avatar: 'https://i.pravatar.cc/120?img=68'
    }
  ];

  var storyIndex = 0;

  function renderStory(index, animate) {
    var story = STORIES[index];
    if (!story) return;
    var body = $('#story-body');
    var img = $('#story-img');

    function set() {
      $('#story-quote').textContent = story.quote;
      $('#story-name').textContent = story.name;
      $('#story-role').textContent = story.role;
      $('#story-tag').textContent = story.tag;
      if (img) { img.src = story.img; img.alt = story.alt; }
      $('#story-avatar').src = story.avatar;
      $('#story-avatar').alt = story.name;
      var dots = $('#story-dots');
      if (dots) {
        dots.innerHTML = STORIES.map(function (_, i) {
          return '<button type="button" class="story__dot' + (i === index ? ' is-active' : '') + '" data-story="' + i + '" role="tab" aria-selected="' + (i === index) + '" aria-label="Story ' + (i + 1) + ': ' + S.esc(STORIES[i].name) + '"></button>';
        }).join('');
      }
      if (body) body.classList.remove('is-swapping');
    }

    if (animate && body && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      body.classList.add('is-swapping');
      setTimeout(set, 180);
    } else {
      set();
    }
  }

  function initStories() {
    if (!$('#story-quote')) return;
    renderStory(0, false);
    var prev = $('#story-prev');
    var next = $('#story-next');
    if (prev) prev.addEventListener('click', function () { storyIndex = (storyIndex - 1 + STORIES.length) % STORIES.length; renderStory(storyIndex, true); });
    if (next) next.addEventListener('click', function () { storyIndex = (storyIndex + 1) % STORIES.length; renderStory(storyIndex, true); });
    var dots = $('#story-dots');
    if (dots) {
      dots.addEventListener('click', function (e) {
        var dot = e.target.closest('[data-story]');
        if (!dot) return;
        storyIndex = Number(dot.getAttribute('data-story'));
        renderStory(storyIndex, true);
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Search + filter selects                                             */
  /* ------------------------------------------------------------------ */
  function locationOptions() {
    var set = {};
    D.jobs.forEach(function (job) {
      if (job.type === 'Overseas') set[job.country] = true;
      else if (job.type === 'Remote') set.Remote = true;
      else set[job.city] = true;
    });
    return Object.keys(set).sort();
  }

  function initHeroSearch() {
    var select = $('#hero-location');
    if (select) {
      locationOptions().forEach(function (loc) {
        var opt = document.createElement('option');
        opt.value = loc;
        opt.textContent = loc;
        select.appendChild(opt);
      });
    }

    var form = $('#hero-search');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = ($('#hero-q').value || '').trim();
      var loc = $('#hero-location').value;
      var params = new URLSearchParams();
      if (q) params.set('q', q);
      if (loc) params.set('location', loc);
      window.location.href = '/jobs' + (params.toString() ? '?' + params.toString() : '');
    });
  }

  function initAlerts() {
    var fieldSelect = $('#alerts-field');
    var footerField = $('#footer-field');
    var district = $('#alerts-district');

    [fieldSelect, footerField].forEach(function (select) {
      if (!select) return;
      D.categories.forEach(function (cat) {
        var opt = document.createElement('option');
        opt.value = cat.name;
        opt.textContent = cat.name + ' (' + D.categoryCount(cat.name) + ')';
        select.appendChild(opt);
      });
    });

    if (district) {
      locationOptions().forEach(function (loc) {
        var opt = document.createElement('option');
        opt.value = loc;
        opt.textContent = loc;
        district.appendChild(opt);
      });
    }

    function joinAlerts(field, place, source) {
      var message = [
        '🔔 JOB ALERTS — ' + CONFIG.brandName,
        '',
        'Field: ' + field,
        place ? 'Location: ' + place : null,
        'Source: ' + source,
        '',
        'Please send me new job alerts on WhatsApp. I will reply STOP to unsubscribe.'
      ];
      var res = S.openWhatsApp(message);
      S.toast(res.opened ? 'WhatsApp opened — press send to join' : 'Tap “Open WhatsApp” to finish joining');
      S.addHistory({ type: 'alerts', ref: S.refId(), field: field, at: new Date().toISOString() });
    }

    var form = $('#alerts-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var field = fieldSelect.value;
        var place = district.value;
        if (!field) { fieldSelect.focus(); S.toast('Choose a field first', 'warn'); return; }
        if (!place) { district.focus(); S.toast('Choose a district', 'warn'); return; }
        joinAlerts(field, place, 'landing CTA');
        form.reset();
      });
    }

    var footerForm = $('#footer-alerts-form');
    if (footerForm) {
      footerForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!footerField.value) { footerField.focus(); S.toast('Choose a field first', 'warn'); return; }
        joinAlerts(footerField.value, '', 'footer');
        footerForm.reset();
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* FAQ accordion                                                       */
  /* ------------------------------------------------------------------ */
  function initFaq() {
    var list = $('#faq-list');
    if (!list) return;
    list.addEventListener('click', function (e) {
      var btn = e.target.closest('.faq-btn');
      if (!btn) return;
      var item = btn.closest('.faq-item');
      var isOpen = item.classList.contains('is-open');

      list.querySelectorAll('.faq-item').forEach(function (other) {
        other.classList.remove('is-open');
        var otherBtn = other.querySelector('.faq-btn');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Sticky mobile CTA on this page (apps link)                          */
  /* ------------------------------------------------------------------ */
  function initCtas() {
    $$('[data-wa]').forEach(function (link) {
      if (link.getAttribute('href') && link.getAttribute('href') !== '#') return;
      var key = link.getAttribute('data-wa');
      var msg = (CFG.waMessages && CFG.waMessages[key]) || CFG.waMessages.help;
      link.setAttribute('href', S.waLink(msg));
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */
  function boot() {
    renderHeroCards();
    initParallax();
    initCounters();
    renderCategories();
    renderFeatured();
    renderCountries();
    renderCompanies();
    initRail();
    initStories();
    initHeroSearch();
    initAlerts();
    initFaq();
    initCtas();
    if (window.lucide) window.lucide.createIcons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
