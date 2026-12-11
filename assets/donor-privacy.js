/* CDC optional analytics. No third-party analytics requests before consent. */
(() => {
  'use strict';
  const cfg = window.CDC_CONFIG || {};
  const id = String(cfg.analyticsMeasurementId || '').trim();
  if (!/^G-[A-Z0-9]{4,15}$/.test(id)) return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  const box = document.getElementById('analyticsConsent');
  const allow = document.getElementById('analyticsAllow');
  const decline = document.getElementById('analyticsDecline');
  if (!box || !allow || !decline) return;
  const key = 'cdc_ga_consent_v1';
  let preference = '';
  try { preference = localStorage.getItem(key) || ''; } catch {}
  function save(value) {
    try { localStorage.setItem(key, value); } catch {}
    box.hidden = true;
  }
  function start() {
    // The page address must exclude query strings, enquiry IDs and fragments.
    const cleanPageUrl = location.origin + location.pathname;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, {
      page_location: cleanPageUrl,
      page_title: document.title,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(script);
  }
  allow.addEventListener('click', () => {save('yes');start()});
  decline.addEventListener('click', () => save('no'));
  if (preference === 'yes') start();
  else if (preference !== 'no') box.hidden = false;
})();
