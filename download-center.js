/* Downloads own one home entry and at most one app entry per visit. */
(() => {
  'use strict';
  const root = document.documentElement;
  const page = window.WowAppPage;
  const apps = [...document.querySelectorAll('main section[data-app]')].map(section => section.dataset.app);
  const home = apps[0];
  if (!page || !home) return;
  let returningLanguage;

  // An APK cannot inherit browser storage. Only a deliberate tap opens a package.
  const packages = new Map([
    ['management', 'wowmanagement'], ['chat', 'wowchat'],
    ['accounting', 'markaccounting'], ['showroom', 'markshowroom']
  ]);
  const copy = {
    ar: ['بعد التثبيت', 'فتح بالعربية', 'تعذّر فتح التطبيق. ثبّت أحدث نسخة ثم جرّب مجددًا.'],
    en: ['After installation', 'Open in English', 'Could not open the app. Install the latest version and try again.'],
    tr: ['Kurulumdan sonra', 'Türkçe aç', 'Uygulama açılamadı. Son sürümü yükleyip tekrar deneyin.'],
    fr: ['Après installation', 'Ouvrir en français', 'Impossible d’ouvrir l’application. Installez la dernière version et réessayez.'],
    ru: ['После установки', 'Открыть на русском', 'Не удалось открыть приложение. Установите последнюю версию и повторите попытку.']
  };
  const android = navigator.userAgentData?.platform === 'Android' || /Android/i.test(navigator.userAgent);
  const entryUrl = new URL(location.href);
  let chosen = entryUrl.searchParams.get('lang')?.toLowerCase().split(/[-_]/)[0] === root.lang;
  try { chosen ||= localStorage.getItem('wow-download-lang') === root.lang; } catch {}
  const fallback = entryUrl.searchParams.get('install');
  if (fallback) {
    entryUrl.searchParams.delete('install');
    history.replaceState(history.state, '', entryUrl);
  }
  const panels = [];
  for (const [app, pkg] of packages) {
    const panel = document.querySelector('main section[data-app="'+app+'"]');
    if (!panel) continue;
    const web = [...panel.querySelectorAll('[data-link=phone] a.cta, [data-link=web] a.cta')];
    const container = panel.querySelector('[data-link=android]');
    let open, status;
    if (android && container) {
      open = document.createElement('a');
      open.className = 'open-localized';
      open.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="3"/><path d="M10 18h4M9 10l2 2 4-4"/></svg><span></span><strong></strong>';
      container.append(open);
      if (fallback === app && root.dataset.current === app) {
        status = document.createElement('p');
        status.className = 'hint';
        status.setAttribute('role', 'status');
        container.append(status);
      }
    }
    panels.push({app, pkg, web, open, status});
  }

  function syncLanguage(event) {
    const lang = root.lang;
    if (!Object.hasOwn(copy,lang)) return;
    if (event?.detail === true) chosen = true;
    const [after, label, retry] = copy[lang];
    for (const {app, pkg, web, open, status} of panels) {
      // Leave automatic browser launches free to follow in-app preferences.
      if (chosen) for (const link of web) {
        const url = new URL(link.href);
        url.searchParams.set('lang', lang);
        link.href = url.href;
      }
      if (!open) continue;
      const back = 'https://apps.wowfurniture.com.tr/?lang='+lang+'&install='+app+'#'+app;
      open.href = 'intent://apps.wowfurniture.com.tr/open/'+app+'/?lang='+lang+
        '#Intent;scheme=https;package=tr.com.wowfurniture.'+pkg+
        ';S.browser_fallback_url='+encodeURIComponent(back)+';end';
      open.querySelector('span').textContent = after;
      open.querySelector('strong').textContent = label;
      if (status) status.textContent = retry;
    }
  }
  syncLanguage();
  addEventListener('wow:language', syncLanguage);


  function address(app, lang = root.lang) {
    const url = new URL(location.href);
    if (chosen) url.searchParams.set('lang',lang);
    else url.searchParams.delete('lang');
    url.hash = app === home ? '' : app;
    return url;
  }

  function takeReturn(restored) {
    try {
      const entry = JSON.parse(sessionStorage.getItem('wow-guide-return'));
      sessionStorage.removeItem('wow-guide-return');
      if (!restored || !entry || !Number.isFinite(entry.at) || entry.at > Date.now() || Date.now()-entry.at > 45000) return;
      if (apps.includes(entry.app) && ['ar','tr','en','fr','ru'].includes(entry.lang)) return entry;
    } catch { /* Storage may be disabled. The current URL still works. */ }
  }

  function select(app, lang = root.lang) {
    if (!apps.includes(app)) return;
    if (root.lang !== lang) page.language(lang,true);
    if (app === home && history.state?.wowApp) {
      if (returningLanguage) return;
      returningLanguage=lang;
      history.back();
      return;
    }
    const method = app !== home && !history.state?.wowApp ? 'pushState' : 'replaceState';
    history[method]({...history.state,wowApp:app !== home},'',address(app,lang));
    page.open(app);
  }
  window.wowSelectApp = select;

  // A back/forward restore can deliver popstate before or after pageshow.
  addEventListener('popstate', () => {
    if (history.state?.wowApp === false && !location.hash) {
      history.replaceState(history.state,'',address(home,returningLanguage));
      if (returningLanguage && root.lang!==returningLanguage) page.language(returningLanguage,true);
      returningLanguage=undefined;
    }
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
  },true);
  addEventListener('pageshow', event => {
    if (!event.persisted) return;
    const entry = takeReturn(true);
    if (entry) select(entry.app,entry.lang);
  });
  const returned = takeReturn(performance.getEntriesByType('navigation')[0]?.type === 'back_forward');
  const initial = returned?.app || root.dataset.current;
  if (!history.state?.wowApp) {
    const url = initial === home && !location.hash ? location.href : address(home,returned?.lang);
    history.replaceState({...history.state,wowApp:false},'',url);
  }
  if (returned || initial !== home) select(initial,returned?.lang);
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a');
    if (!link || link.target && link.target !== '_self') return;
    if (link.matches('.brand')) {
      event.preventDefault();
      select(home);
      window.scrollTo({top:0,behavior:'instant'});
    } else if (link.origin === location.origin && link.pathname === '/guide/') {
      try { sessionStorage.setItem('wow-guide-from',JSON.stringify({to:link.href,at:Date.now()})); } catch {}
      link.closest('dialog')?.close();
    }
  });
})();
