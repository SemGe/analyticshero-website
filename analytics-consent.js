(() => {
  'use strict';
  const id = 'G-8VJD9S8800';
  const key = 'ah-consent-v1';
  const days = 180 * 86400;
  const de = document.documentElement.lang.startsWith('de');
  const label = de ? 'Cookie-Einstellungen' : 'Cookie settings';
  const choice = () => document.cookie.split('; ').find(c => c.startsWith(key + '='))?.split('=')[1];
  const panel = document.createElement('dialog');
  panel.setAttribute('aria-labelledby', 'ah-title');
  panel.innerHTML = `
    <style>
      dialog.ah {box-sizing:border-box;position:fixed;inset:auto 0 16px;margin:0 auto;width:min(540px,94vw);max-height:85vh;overflow:auto;background:white;color:#142339;border:1px solid #cdd9e7;border-radius:16px;box-shadow:0 6px 40px #10264826;padding:22px;font:16px/1.5 system-ui;z-index:9999}
      .ah h2 {font:700 21px/1.3 system-ui;margin:0 0 8px}
      .ah p {font:inherit;color:inherit;margin:0 0 12px}
      .ah a,.ah-settings {color:#075aaa;text-decoration:underline}
      .ah-settings {cursor:pointer;font:inherit;background:none;border:0;padding:4px}
      .ah div {display:flex;gap:12px;margin-top:14px;flex-wrap:wrap}
      .ah button {cursor:pointer;flex:1 1 155px;background:#075aaa;color:white;border:0;border-radius:9px;padding:12px;font:600 16px system-ui}
      .ah button:focus-visible,.ah-settings:focus-visible {outline:3px solid #142339;outline-offset:3px}
    </style>
    <h2 id="ah-title">${de ? 'Webanalyse erlauben?' : 'Allow website analytics?'}</h2>
    <p>${de ? 'Mit Ihrer Zustimmung nutzt AnalyticsHero Google Analytics 4 und Cookies, um Seitenaufrufe und Klicks auszuwerten. Daten können in die USA gelangen. Sie können ablehnen und Ihre Wahl jederzeit im Footer ändern.' : 'With your permission, AnalyticsHero uses Google Analytics 4 and cookies to measure page views and clicks. Data may be transferred to the US. You can decline and change your choice anytime in the footer.'}</p>
    <a href="/datenschutz.html#analytics">${de ? 'Datenschutz' : 'Privacy policy (German)'}</a>
    <div><button type="button" value="no">${de ? 'Ablehnen' : 'Decline'}</button>
    <button type="button" value="yes">${de ? 'Zustimmen' : 'Accept'}</button></div>`;
  panel.className = 'ah';
  document.body.append(panel);
  const settings = document.createElement('button');
  settings.className = 'ah-settings';
  settings.type = 'button';
  settings.textContent = label;
  (document.querySelector('footer nav, footer .foot') || document.querySelector('footer') || document.body).append(settings);
  settings.onclick = () => {
    panel.close();
    panel.showModal();
  };
  let loaded = false;
  function enable() {
    if (loaded || choice() !== 'yes') return;
    loaded = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_expires: days, cookie_update: false,
      page_location: location.origin + location.pathname
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href="https://apps.shopify.com/analyticshero"]');
      if (choice() !== 'yes' || !a || !/^install\b/i.test(a.textContent.trim())) return;
      gtag('event', 'shopify_install_click', {
        send_to: id, transport_type: 'beacon',
        button_location: a.closest('header,nav') ? 'navigation' : 'content'
      });
    }, true);
  }
  function disable() {
    window['ga-disable-' + id] = true;
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      for (const domain of ['', '; Domain=analyticshero.io', '; Domain=www.analyticshero.io']) {
        document.cookie = name + '=; Max-Age=0; Path=/' + domain;
      }
    }
    if (loaded) location.reload();
  }
  panel.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    document.cookie = key + '=' + button.value + '; Max-Age=' + days + '; Path=/; Secure; SameSite=Lax';
    panel.close();
    if (button.value === 'yes' && choice() === 'yes') enable();
    else disable();
  });
  function sync() {
    if (choice() === 'yes') {
      window['ga-disable-' + id] = false;
      panel.close();
      enable();
    } else {
      disable();
      if (choice() !== 'no' && !panel.open && !/\/(datenschutz|impressum)\.html$/.test(location.pathname)) panel.show();
    }
  }
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && loaded && choice() !== 'yes') disable();
  });
  sync();
})();
