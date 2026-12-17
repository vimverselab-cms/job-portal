/* ==========================================================================
   CareerBridge BD — structured data
   Built from CONFIG so the owner never edits the same value in two places.
   Runs before store.js initialises; safe to load on every page.
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.CONFIG;
  if (!CFG) return;

  var base = 'https://careerbridgebd.com/';

  var organization = {
    '@context': 'https://schema.org',
    '@type': 'EmploymentAgency',
    '@id': base + '#organization',
    name: CFG.brandName,
    description: 'A Bangladesh recruitment agency placing candidates in local and overseas roles. Applications are handled manually on WhatsApp.',
    url: base,
    logo: base + '/assets/img/favicon.svg',
    image: base + '/assets/img/favicon.svg',
    telephone: CFG.phone,
    email: CFG.email,
    priceRange: 'Free for candidates',
    slogan: CFG.brandTagline,
    address: {
      '@type': 'PostalAddress',
      streetAddress: CFG.address,
      addressLocality: 'Dhaka',
      addressCountry: 'BD'
    },
    openingHoursSpecification: [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
      opens: '09:00',
      closes: '19:00'
    }],
    contactPoint: [{
      '@type': 'ContactPoint',
      telephone: '+' + String(CFG.whatsappNumber || '').replace(/[^\d]/g, ''),
      contactType: 'recruitment support',
      areaServed: ['BD', 'AE', 'SA', 'QA', 'SG', 'JP'],
      availableLanguage: ['en', 'bn']
    }]
  };

  var socials = CFG.socials || {};
  var sameAs = Object.keys(socials)
    .map(function (key) { return socials[key]; })
    .filter(function (url) { return typeof url === 'string' && url.indexOf('http') === 0; });
  if (sameAs.length) organization.sameAs = sameAs;

  var website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: CFG.brandName,
    url: base,
    publisher: { '@id': base + '#organization' },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: base + '/jobs?q={search_term_string}' },
      'query-input': 'required name=search_term_string'
    }
  };

  /* Write JSON-LD into a placeholder prepared in the page, or create one */
  function writeSchema(id, data) {
    var holder = document.getElementById(id);
    if (!holder) {
      holder = document.createElement('script');
      holder.id = id;
      document.head.appendChild(holder);
    }
    holder.type = 'application/ld+json';
    holder.textContent = JSON.stringify(data);
  }

  function render() {
    writeSchema('org-schema', organization);
    writeSchema('site-schema', website);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
