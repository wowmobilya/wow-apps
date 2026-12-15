/* Remember requests, never infer a successful transfer from an anchor click. */
(() => {
  'use strict';
  const selector = 'a[download]:is(.actions .cta, .guide-actions .team-pdf, #pdf)';
  const storageKey = 'wow-recent-downloads-v1';
  const lifetime = 10 * 60 * 1000;
  const labels = {
    ar: ['طلبت تنزيل هذا الملف مؤخرًا. تحقّق من التنزيلات.', 'تنزيل مجددًا'],
    en: ['You recently requested this file. Check your downloads.', 'Download again'],
    tr: ['Bu dosyayı kısa süre önce istediniz. İndirilenleri kontrol edin.', 'Tekrar indir'],
    fr: ['Vous avez déjà demandé ce fichier. Vérifiez vos téléchargements.', 'Télécharger à nouveau'],
    ru: ['Вы недавно запросили этот файл. Проверьте загрузки.', 'Скачать ещё раз']
  };
  const requests = new Map();
  let channel, notice, retrying;

  function remember(key, time) {
    const age = Date.now() - time;
    if (typeof key !== 'string' || !Number.isSafeInteger(time) || age < 0 || age >= lifetime) return;
    if ((requests.get(key) || 0) >= time) return;
    requests.delete(key);
    requests.set(key, time);
    if (requests.size > 48) requests.delete(requests.keys().next().value);
  }

  // Storage may be unavailable in private browsing or a restricted WebView.
  const stores = [];
  for (const name of ['localStorage', 'sessionStorage']) {
    try { stores.push(window[name]); } catch {}
  }
  try {
    channel = new BroadcastChannel(storageKey);
    channel.onmessage = ({ data }) => remember(data?.key, data?.time);
  } catch {}

  function recent(key) {
    for (const store of stores) {
      try {
        const saved = JSON.parse(store.getItem(storageKey));
        if (Array.isArray(saved)) saved.forEach(([url, time]) => remember(url, time));
      } catch {}
    }
    const age = Date.now() - requests.get(key);
    return age >= 0 && age < lifetime;
  }

  function record(key) {
    const time = Date.now();
    remember(key, time);
    const items = [...requests].filter(([, at]) => time - at < lifetime);
    for (const store of stores) {
      try {
        store.setItem(storageKey, JSON.stringify(items));
        break;
      } catch {}
    }
    channel?.postMessage({ key, time });
  }

  function clear() {
    notice?.remove();
    notice = null;
  }

  function show(link, key) {
    if (notice?.isConnected && notice.dataset.file === key) return;
    clear();
    const lang = document.documentElement.lang.split('-')[0];
    const [message, action] = labels[lang] || labels.en;
    notice = document.createElement('div');
    notice.className = 'download-reminder';
    notice.dataset.file = key;
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = action;
    retry.onclick = () => {
      clear();
      if (!link.isConnected || !link.getClientRects().length || fileKey(link) !== key) return;
      link.focus({ preventScroll: true });
      retrying = link;
      try { link.click(); } finally { retrying = null; }
    };
    notice.append(status, retry);
    (link.closest('.guide-actions, .guide-files, .actions') || link).after(notice);
    status.textContent = message;
    notice.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  function fileKey(link) {
    // APK build numbers and PDF locales are in the path. Keep version queries too.
    const url = new URL(link.href);
    if (!/\.(apk|pdf)$/i.test(url.pathname)) return;
    return url.origin + url.pathname + url.search;
  }

  document.addEventListener('click', event => {
    if (notice?.contains(event.target)) return;
    const link = event.target.closest?.(selector);
    if (!link) return clear();
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || navigator.onLine === false) return;
    const key = fileKey(link);
    if (!key) return;
    if (recent(key) && link !== retrying) {
      event.preventDefault();
      show(link, key);
      return;
    }
    clear();
    record(key);
  });
  window.addEventListener('pagehide', clear);
  window.addEventListener('hashchange', clear);
  document.addEventListener('close', clear, true);
})();
