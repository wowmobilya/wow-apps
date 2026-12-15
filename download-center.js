/* Downloads own one home entry and at most one app entry per visit. */
(() => {
  'use strict';
  const root = document.documentElement;
  const page = window.WowAppPage;
  const apps = [...document.querySelectorAll('main section[data-app]')].map(section => section.dataset.app);
  const home = apps[0];
  if (!page || !home) return;
  let returningLanguage;

  function address(app, lang = root.lang) {
    const url = new URL(location.href);
    url.searchParams.set('lang',lang);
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
