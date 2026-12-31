/* GeoCenter GA4: consent-first, production-domain-only analytics. */
(function () {
  'use strict';
  const GA4_MEASUREMENT_ID = 'G-NBK3M2W9P7';
  if (!/^G-[A-Z0-9]+$/.test(GA4_MEASUREMENT_ID)) return;
  // Keep preview and temporary Pages URLs out of the production reporting.
  if (location.protocol !== 'https:' || location.port || !['www.geocenter.de', 'geocenter.de'].includes(location.hostname)) return;

  // One bootstrap, even if main.js is accidentally loaded twice.
  if (window.__gcAnalyticsInitialised) return;
  window.__gcAnalyticsInitialised = true;

  const STORAGE_KEY = 'geocenter.analytics_consent.v2';
  const LEGACY_KEY = 'geocenter.analytics_consent.v1';
  const ATTR_KEY = 'geocenter.analytics_cta.v2';
  const SEEN_KEY = 'geocenter.analytics_submitted.v2';
  const STYLE_ID = 'gc-analytics-consent-style';
  const CONSENT_ID = 'gc-analytics-consent';
  const DISABLE = 'ga-disable-' + GA4_MEASUREMENT_ID;
  const TTL = 30 * 60 * 1000;
  const FORM_ID = 'RWME19';
  const TALLY_ORIGIN = 'https://tally.so';
  const HOSTS = ['geocenter.de', 'www.geocenter.de'];
  // Only public, editorial paths and finite catalogue identifiers can become parameters.
  const PAGES = new Set([
    "/",
    "/buch-in-den-buchhandel-bringen",
    "/datenschutz",
    "/handelsvertreter-fuer-verlage",
    "/impressum-agb",
    "/kontakt",
    "/leistungen",
    "/programm",
    "/unternehmen",
    "/vertriebspartner-fuer-verlage",
    "/insights",
    "/insights/abc-analyse-buchhandel",
    "/insights/aussendienstbesuche-datenbasiert-planen",
    "/insights/bahnhofsbuchhandel",
    "/insights/buch-displays-planen",
    "/insights/buchmarkt-deutschland-zahlen-verstehen",
    "/insights/buecher-drogeriemaerkte",
    "/insights/buecher-gartencenter",
    "/insights/buecher-lebensmitteleinzelhandel",
    "/insights/coffee-table-books-buchhandel",
    "/insights/globen-buchhandel",
    "/insights/key-account-management-buchhandel",
    "/insights/kosten-externer-verlagsvertrieb",
    "/insights/kpi-verlagsvertrieb",
    "/insights/lieferfaehigkeit-vertriebserfolg",
    "/insights/novitaeten-backlist-balance",
    "/insights/puzzle-im-buchhandel",
    "/insights/radtourenbuecher-buchhandel",
    "/insights/reisefuehrer-markt-wandel",
    "/insights/remissionen-buchhandel-grundlagen",
    "/insights/remissionsquote-auswerten",
    "/insights/stationaerer-buchhandel-onlinehandel",
    "/insights/unabhaengige-buchhandlungen-vertrieb",
    "/insights/verlagsauslieferung-vertriebsvertretung",
    "/insights/verlagsvertrieb-auslagern",
    "/insights/verlagsvertrieb-deutschland",
    "/insights/vertriebsvertretung-finden",
    "/insights/vlb-metadaten-titeldaten",
    "/insights/was-ist-verlagsauslieferung",
    "/insights/weisse-flecken-verlagsvertrieb",
    "/insights/wohnmobil-stellplatzfuehrer",
  ]);
  const CATALOGS = new Map(Object.entries({
    "/26233601_GeoCenter_Vorschau-Herbst-26_WEB-Teil1.pdf": ["geocenter_novitaeten_herbst_2026", "geocenter", "pdf"],
    "/26233601_GeoCenter_Vorschau-Herbst-26_WEB-Teil2.pdf": ["geocenter_backlist_2026", "geocenter", "pdf"],
    "/assets/catalogs/pdfs/esterbauer-bikeline-hikeline-2026.pdf": ["esterbauer_2026", "esterbauer", "pdf"],
    "/assets/catalogs/pdfs/naturzeit-verlagsprogramm-2026.pdf": ["naturzeit_2026", "naturzeit", "pdf"],
    "https://www.thomas-kettler-verlag.de/wp-content/uploads/2025/11/Vorschau_2026_TKV_kl.pdf": ["thomas_kettler_2026", "thomas_kettler", "pdf"],
    "/assets/catalogs/pdfs/teneues-fruehjahr-2027.pdf": ["teneues_fruehjahr_2027", "teneues", "pdf"],
    "/assets/catalogs/pdfs/gestalten-fruehjahr-2027.pdf": ["gestalten_fruehjahr_2027", "gestalten", "pdf"],
    "/assets/catalogs/pdfs/raethgloben-katalog-2027.pdf": ["raethgloben_2027", "raethgloben", "pdf"],
    "/assets/catalogs/pdfs/iwanowski-verlagsprogramm-2027.pdf": ["iwanowski_2027", "iwanowski", "pdf"],
    "/assets/catalogs/pdfs/biber-butzemann-katalog-2026.pdf": ["biber_butzemann_2026", "biber_butzemann", "pdf"],
    "/assets/catalogs/pdfs/world-for-kids-programm-2026.pdf": ["world_for_kids_2026", "world_for_kids", "pdf"],
    "/assets/catalogs/pdfs/kleine-gestalten-fruehjahr-2027.pdf": ["kleine_gestalten_fruehjahr_2027", "kleine_gestalten", "pdf"],
    "https://online.flippingbook.com/view/326111358/": ["teampuzzle_herbst_2026", "teampuzzle", "digital"],
  }));
  const TOPICS = new Set(['rad','wohnmobil','outdoor','coffee','karten','reise','familie','geschenk','puzzle','blattschnitte']);
  const CTA_IDS = new Set(['header','menu_intro','menu_contact','navigation','footer',
    'hero','story','home_contact','service_row','service_hero','service_logistics',
    'service_sales','service_distribution','service_outsourcing','data_feature',
    'program_hero','program_topic','program_quicknav','program_advice','program_gift_advice',
    'program_map_index','program_link','about_contact','about_directory','seo_hero','seo_end',
    'insight_inline','insight_end','insight_overview','insight_link','contact_form',
    'contact_external','contact_message','contact_directory','content_link']);
  const SAFE_REFERRERS = new Set(['https://www.google.de','https://www.google.com',
    'https://www.bing.com','https://duckduckgo.com','https://www.ecosia.org','https://search.yahoo.com',
    'https://chatgpt.com','https://www.perplexity.ai','https://claude.ai','https://gemini.google.com','https://copilot.microsoft.com']);
  const readStore = (store, key) => {
    try { return window[store].getItem(key); } catch (_) { return null; }
  };
  const writeStore = (store, key, value) => {
    try { window[store].setItem(key, value); } catch (_) { /* private mode */ }
  };
  const removeStore = (store, key) => {
    try { window[store].removeItem(key); } catch (_) {}
  };
  const readJSON = (key) => {
    try { return JSON.parse(readStore('sessionStorage', key)); } catch (_) { return null; }
  };
  const normalPath = (path) => {
    const normalized = path.replace(/\/index\.html$/i, '/').replace(/\.html$/i, '').replace(/\/+$/, '') || '/';
    return PAGES.has(normalized) ? normalized : null;
  };
  const siteURL = (url) => url.protocol === 'https:' && HOSTS.includes(url.hostname) && !url.port;
  const page = normalPath(location.pathname);
  if (!page) return; // unknown routes are never exported as arbitrary dimensions
  const article = (path) => path && path.startsWith('/insights/') && PAGES.has(path) ? path.slice(10) : null;
  const safeLocation = 'https://www.geocenter.de' + (page === '/insights' ? '/insights/' : page);
  const safeReferrer = () => {
    try {
      const ref = new URL(document.referrer);
      if (siteURL(ref)) {
        const path = normalPath(ref.pathname);
        return path ? 'https://www.geocenter.de' + path : '';
      }
      return SAFE_REFERRERS.has(ref.origin) ? ref.origin + '/' : '';
    } catch (_) { return ''; }
  };
  let active = false;
  let choiceInMemory = null;
  const getConsent = () => choiceInMemory || readStore('localStorage', STORAGE_KEY) ||
    (readStore('localStorage', LEGACY_KEY) === 'rejected' ? 'rejected' : null);
  const seen = new Set();
  let recentClicks = new WeakMap();
  const clearSession = () => {
    removeStore('sessionStorage', ATTR_KEY);
    removeStore('sessionStorage', SEEN_KEY);
    seen.clear();
    recentClicks = new WeakMap();
  };
  const clearCookies = () => {
    document.cookie.split(';').forEach(part => {
      const name = part.trim().split('=')[0];
      if (/^_ga(?:_|$)/.test(name)) {
        document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax';
        document.cookie = name + '=; Max-Age=0; path=/; domain=.geocenter.de; SameSite=Lax';
      }
    });
  };
  const canTrack = () => active && !window[DISABLE] && getConsent() === 'accepted';
  const emit = (name, parameters = {}) => {
    if (!canTrack()) return false;
    window.gtag('event', name, { page_location: safeLocation, page_referrer: safeReferrer(), ...parameters, send_to: GA4_MEASUREMENT_ID });
    return true;
  };
  const ctaPosition = (link) => {
    const explicit = link.getAttribute('data-gc-cta');
    if (CTA_IDS.has(explicit)) return explicit;
    const rules = [
      ['.header-cta','header'], ['.gc-editorial-intro-aside','menu_intro'],
      ['.gc-editorial-cta','menu_contact'], ['.hero-actions','hero'], ['.story-copy','story'],
      ['.home-cta','home_contact'], ['.service-row','service_row'], ['.services-hero','service_hero'],
      ['.services-change-card','service_logistics'], ['.gc-data-link','data_feature'],
      ['.program-actions','program_hero'], ['.topic-tile','program_topic'], ['.topic-quicknav','program_quicknav'],
      ['.program-cta','program_advice'], ['.catalog-card','program_gift_advice'],
      ['.partners-program-link','program_link'], ['.about-cta','about_contact'], ['.market-partners-copy','about_directory'],
      ['.gc-seo-actions','seo_hero'], ['.gc-seo-contact','seo_end'],
      ['.insights-inline-cta','insight_inline'], ['.insights-cta','insight_end'],
      ['.gc-insights-feature-more','insight_overview'], ['.gc-insights-feature-title,.insights-card-link,.article-related','insight_link'],
      ['.contact-message','contact_form'], ['.gc-tally-contact-note','contact_external'],
      ['.contact-top','contact_message'], ['.contact-directory','contact_directory'],
      ['footer','footer'], ['header,nav,#gc-editorial-navigation','navigation']
    ];
    for (const [selector,id] of rules) if (link.closest(selector)) return id;
    return 'content_link';
  };
  const topicFor = (link) => {
    const id = link.closest('.program-section')?.id;
    return TOPICS.has(id) ? id : undefined;
  };
  const targetFor = (url) => {
    if (url.origin === TALLY_ORIGIN && url.pathname === '/r/' + FORM_ID) return 'contact_form_external';
    if (!siteURL(url)) return null;
    const dest = normalPath(url.pathname);
    if (dest === '/kontakt') {
      if (url.hash === '#kontaktformular') return 'contact_form';
      if (url.hash === '#aussendienst') return 'contact_directory';
      return 'contact';
    }
    if (dest === '/programm') {
      if (url.hash === '#aktuelles-programm') return 'program_current';
      if (url.hash === '#themen') return 'program_topics';
      const topic = url.hash.slice(1);
      if (TOPICS.has(topic)) return 'program_' + topic;
      return 'program';
    }
    if (dest === '/leistungen') {
      const service = url.hash.slice(1);
      return ['vertrieb','customer-service','verlagsbetreuung','auslieferung'].includes(service) ?
        'services_' + service.replace(/-/g, '_') : 'services';
    }
    if (dest === '/insights') return 'insights';
    return null;
  };
  const rememberContactCTA = (e, link, position, target) => {
    // Same-tab, same-origin navigation only. Never assign contacts that we cannot observe.
    if (page === '/kontakt' || !['contact','contact_form','contact_directory'].includes(target) ||
      e.type !== 'click' || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
      (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    writeStore('sessionStorage', ATTR_KEY, JSON.stringify({ page, position, time: Date.now() }));
  };
  const click = (e) => {
    if (!canTrack() || !e.isTrusted || (e.type === 'auxclick' ? e.button !== 1 : e.button !== 0)) return;
    const link = (e.target.nodeType === 1 ? e.target : e.target.parentElement)?.closest('a[href]');
    if (!link) return;
    let url;
    try { url = new URL(link.getAttribute('href'), document.baseURI); } catch (_) { return; }
    const position = ctaPosition(link);
    const currentArticle = article(page);
    let name, params;
    const catalog = CATALOGS.get(siteURL(url) ? url.pathname : url.origin + url.pathname);
    if (url.protocol === 'mailto:' || url.protocol === 'tel:') {
      // No legal/privacy contacts or fax clicks misclassified as sales actions.
      if ((['/datenschutz','/impressum-agb'].includes(page) && link.closest('main')) || /^telefax\s*:/i.test(link.textContent.trim())) return;
      name = url.protocol === 'mailto:' ? 'contact_email_click' : 'contact_phone_click';
      params = { cta_id: position };
    } else if (catalog) {
      name = 'catalog_open';
      params = { catalog_id: catalog[0], publisher_id: catalog[1], catalog_format: catalog[2],
        catalog_topic: topicFor(link) || 'general' };
    } else if (siteURL(url) && link.closest('.blatt-row') && /^\/assets\/blattschnitte\/(deutschland|europa|welt)\/[^/]+\.pdf$/i.test(url.pathname)) {
      name = 'file_download';
      params = { file_extension: 'pdf', document_type: 'map_index' };
    } else if (siteURL(url) && article(normalPath(url.pathname)) && normalPath(url.pathname) !== page) {
      name = 'insight_open';
      params = { article_id: article(normalPath(url.pathname)), cta_id: position };
    } else {
      const target = targetFor(url);
      if (page === '/kontakt' && target === 'contact') return; // self-link, no new destination
      if (!target || link.closest('.section-back')) return;
      // WOMO placeholder reloads the current programme; it is not a catalogue.
      if (page === '/programm' && target === 'program' && link.closest('.catalog-card')) return;
      // Only real CTA/intent placements; ordinary main text links to non-contact
      // offers are navigation and are already reflected in page views.
      if (position === 'content_link' && !target.startsWith('contact')) return;
      name = 'cta_click';
      params = { cta_id: link.closest('.catalog-card') && target === 'program_blattschnitte' ?
        'program_map_index' : (position === 'insight_end' && !currentArticle ? 'insight_overview' : position),
        cta_target: target };
    }
    if (currentArticle && name !== 'insight_open') params.article_id = currentArticle;
    const now = Date.now();
    if (recentClicks.has(link) && now - recentClicks.get(link) < 700) return;
    // Deduplicate the same DOM link, never distinct links sharing a label or topic.
    recentClicks.set(link, now);
    if (emit(name, params) && name === 'cta_click') rememberContactCTA(e, link, params.cta_id, params.cta_target);
  };
  const leadSource = () => {
    const attr = readJSON(ATTR_KEY);
    const valid = attr && PAGES.has(attr.page) && CTA_IDS.has(attr.position) &&
      typeof attr.time === 'number' && Date.now() >= attr.time && Date.now() - attr.time <= TTL;
    removeStore('sessionStorage', ATTR_KEY); // a new lead must have its own attribution
    if (!valid) return { lead_source_page: '/kontakt', lead_source_cta: 'direct_or_unknown' };
    const source = { lead_source_page: attr.page, lead_source_cta: attr.position };
    if (article(attr.page)) source.article_id = article(attr.page);
    return source;
  };
  const checkContactEntry = () => {
    if (page !== '/kontakt') return;
    const attr = readJSON(ATTR_KEY);
    if (!attr) return;
    // A fresh direct entry must not inherit a stale click; reload of /kontakt is allowed.
    // Cross-origin or suppressed referrers intentionally lose attribution.
    let previous = null;
    try { const ref = new URL(document.referrer); if (siteURL(ref)) previous = normalPath(ref.pathname); } catch (_) {}
    const reload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
    if (previous !== attr.page && !(reload && previous === '/kontakt')) removeStore('sessionStorage', ATTR_KEY);
  };
  const tallyMessage = async (e) => {
    if (!canTrack() || page !== '/kontakt' || e.origin !== TALLY_ORIGIN || !e.source) return;
    const frame = [...document.querySelectorAll('#kontaktformular iframe[data-tally-src]')].find(el => {
      if (el.contentWindow !== e.source) return false;
      try {
        const url = new URL(el.getAttribute('data-tally-src'), document.baseURI);
        const current = new URL(el.getAttribute('src') || url.href, document.baseURI);
        return url.origin === TALLY_ORIGIN && url.pathname === '/embed/' + FORM_ID &&
          current.origin === TALLY_ORIGIN && current.pathname === '/embed/' + FORM_ID;
      } catch (_) { return false; }
    });
    if (!frame) return;
    let message = e.data;
    try { if (typeof message === 'string') message = JSON.parse(message); } catch (_) { return; }
    if (!message || message.event !== 'Tally.FormSubmitted' || message.payload?.formId !== FORM_ID) return;
    // Only the submission ID is used for LOCAL duplicate suppression. Never inspect
    // fields, respondent ID or form name; never forward payload, ID or digest.
    const id = message.payload.id;
    if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{6,128}$/.test(id)) return;
    let digest;
    try {
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(FORM_ID + ':' + id));
      digest = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2,'0')).join('');
    } catch (_) { /* no secure crypto => document-only dedupe */ }
    if (!canTrack()) return; // consent may have changed during hashing
    const key = digest || id;
    if (seen.has(key)) return;
    const stored = readJSON(SEEN_KEY);
    const now = Date.now();
    const entries = Array.isArray(stored) ? stored.filter(row => Array.isArray(row) &&
      typeof row[0] === 'string' && /^[a-f0-9]{64}$/.test(row[0]) &&
      Number.isFinite(row[1]) && now >= row[1] && now - row[1] <= TTL).slice(-50) : [];
    if (digest && entries.some(row => row[0] === digest)) return;
    seen.add(key);
    if (digest) writeStore('sessionStorage', SEEN_KEY, JSON.stringify([...entries.slice(-49), [digest, now]]));
    emit('generate_lead', { contact_method: 'tally', ...leadSource() });
  };
  const loadGA4 = () => {
    if (active || window.__gcGaLoaded) return;
    active = true;
    window.__gcGaLoaded = true;
    window[DISABLE] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    // Explicit sanitized context for auto-events as well as our own event calls.
    // The corresponding GA4 stream's enhanced measurement must also be disabled.
    window.gtag('config', GA4_MEASUREMENT_ID, {
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: safeLocation, page_referrer: safeReferrer(), page_title: document.title
    });
    checkContactEntry();
    emit('page_view');
    if (article(page)) emit('insight_view', { article_id: article(page) });
    const s = document.createElement('script');
    s.async = true;
    s.referrerPolicy = 'no-referrer';
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_MEASUREMENT_ID);
    document.head.appendChild(s);
    document.addEventListener('click', click, true);
    document.addEventListener('auxclick', click, true);
    window.addEventListener('message', tallyMessage);
  };

  const ensureStyles = () => {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '#gc-analytics-consent{position:fixed;z-index:99999;bottom:20px;left:20px;right:20px;max-width:600px;margin:auto;padding:20px 22px;border:1px solid #e4ded5;border-radius:16px;background:#fff;color:#221f1c;box-shadow:0 18px 55px rgba(0,0,0,.2);font:15px/1.5 system-ui,sans-serif}',
      '#gc-analytics-consent strong{display:block;font-size:18px;margin-bottom:5px}',
      '#gc-analytics-consent p{margin:0 0 14px}',
      '#gc-analytics-consent .gc-consent-actions{display:flex;gap:10px;flex-wrap:wrap}',
      '#gc-analytics-consent button{border:1px solid #242424;border-radius:8px;padding:10px 15px;cursor:pointer;font:inherit;background:white;color:#222}',
      '#gc-analytics-consent button:focus-visible{outline:2px solid #242424;outline-offset:2px}',
      '#gc-analytics-consent a{color:inherit;text-decoration:underline}'
    ].join('');
    document.head.appendChild(style);
  };
  const disableTracking = () => {
    active = false;
    window[DISABLE] = true;
    clearSession();
    clearCookies();
  };
  const setConsent = (value) => {
    choiceInMemory = value;
    writeStore('localStorage', STORAGE_KEY, value);
    removeStore('localStorage', LEGACY_KEY);
    document.getElementById(CONSENT_ID)?.remove();
    if (value === 'accepted') loadGA4();
    else disableTracking();
  };
  const showBanner = () => {
    if (document.getElementById(CONSENT_ID)) return;
    ensureStyles();
    const el = document.createElement('aside');
    el.id = CONSENT_ID;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Analyse-Cookies');
    el.innerHTML = '<strong>Website-Analyse</strong><p>Mit Ihrer freiwilligen Zustimmung analysieren wir mit Google Analytics Seitenaufrufe, Klicks auf Programme und Kataloge sowie erfolgreich gesendete Kontaktformulare. Formularinhalte werden nicht an Google übermittelt. <a href="/datenschutz">Datenschutz</a></p><div class="gc-consent-actions"><button type="button" data-analytics-consent="reject">Ablehnen</button><button type="button" class="gc-accept" data-analytics-consent="accept">Zustimmen</button></div>';
    el.addEventListener('click', function (e) {
      const val = e.target.closest('button[data-analytics-consent]')?.dataset.analyticsConsent;
      if (val === 'accept') setConsent('accepted');
      if (val === 'reject') setConsent('rejected');
    });
    document.body.appendChild(el);
  };
  const addPreferencesControl = () => {
    const footer = document.querySelector('footer');
    if (!footer || footer.querySelector('[data-gc-analytics-settings]')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.gcAnalyticsSettings = '1';
    btn.textContent = 'Analyse-Einstellungen';
    btn.setAttribute('aria-label', 'Analyse-Einwilligung ändern');
    btn.style.cssText = 'background:transparent;border:0;color:inherit;text-decoration:underline;cursor:pointer;font:inherit;padding:8px';
    btn.addEventListener('click', function () {
      choiceInMemory = 'pending';
      disableTracking(); // disable synchronously before reload, no consent ping
      removeStore('localStorage', STORAGE_KEY);
      writeStore('localStorage', STORAGE_KEY, 'pending');
      removeStore('localStorage', LEGACY_KEY);
      if (readStore('localStorage', STORAGE_KEY) === 'accepted') {
        // Storage write failed: stay on the disabled document rather than re-enable on reload.
        btn.textContent = 'Analyse deaktiviert (Speichern nicht möglich)';
        return;
      }
      location.reload();
    });
    footer.appendChild(btn);
  };
  // Stop a previously accepted tab after consent is withdrawn elsewhere or after bfcache restoration.
  window.addEventListener('storage', e => {
    if (e.key === STORAGE_KEY || e.key === null) {
      if (active && readStore('localStorage', STORAGE_KEY) !== 'accepted') {
        choiceInMemory = 'pending';
        disableTracking();
        location.reload();
      }
    }
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted && active && readStore('localStorage', STORAGE_KEY) !== 'accepted') {
      choiceInMemory = 'pending';
      disableTracking();
      location.reload();
    }
  });
  const start = () => {
    const choice = getConsent();
    if (choice === 'accepted') loadGA4();
    else {
      disableTracking(); // clear any cookies from the old consent version
      if (choice !== 'rejected') showBanner();
    }
    addPreferencesControl();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
