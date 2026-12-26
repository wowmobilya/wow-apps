/* Remember requests, never infer a successful transfer from an anchor click. */
(() => {
  'use strict';
  const selector = 'a[download]:is(.actions .cta, .proceed .cta, .guide-actions .team-pdf, #pdf)';
  const storageKey = 'wow-recent-downloads-v1';
  const lifetime = 10 * 60 * 1000;
  const labels = {
    ar: ['طلبت تنزيل هذا الملف مؤخرًا. تحقّق من التنزيلات.', 'تنزيل مجددًا'],
    en: ['You recently requested this file. Check your downloads.', 'Download again'],
    tr: ['Bu dosyayı kısa süre önce istediniz. İndirilenleri kontrol edin.', 'Tekrar indir'],
    fr: ['Vous avez déjà demandé ce fichier. Vérifiez vos téléchargements.', 'Télécharger à nouveau'],
    ru: ['Вы недавно запросили этот файл. Проверьте загрузки.', 'Скачать ещё раз']
  };
  const apkLabels = {
    ar: [
      'طُلب التنزيل. افتح «التنزيلات» في المتصفح، وعند اكتماله افتح ملف APK واضغط «تثبيت» أو «تحديث».',
      'الاتصال مقطوع. تحقّق من التنزيلات بعد عودة الإنترنت قبل طلب الملف مجددًا.',
      'عاد الاتصال. استأنف الملف من تنزيلات المتصفح، أو اطلبه مجددًا إذا لم يبدأ.',
      'طلب التنزيل'
    ],
    en: [
      'Download requested. In your browser’s Downloads, open the APK when it finishes and tap Install or Update.',
      'You’re offline. Check Downloads once you reconnect before requesting the file again.',
      'Back online. Resume the file in your browser’s Downloads or request it again if it never started.',
      'Request download'
    ],
    tr: [
      'İndirme istendi. İşlem bitince tarayıcının İndirilenler bölümünde APK dosyasını açıp Yükle veya Güncelle’ye dokunun.',
      'Bağlantı yok. Yeniden bağlanınca dosyayı tekrar istemeden önce İndirilenler bölümüne bakın.',
      'Bağlantı geri geldi. İndirilenler bölümünden devam edin. İndirme başlamadıysa dosyayı tekrar isteyin.',
      'İndirmeyi başlat'
    ],
    fr: [
      'Téléchargement demandé. Une fois terminé, ouvrez le fichier APK dans les téléchargements du navigateur et touchez Installer ou Mettre à jour.',
      'Vous êtes hors ligne. À la reconnexion, vérifiez les téléchargements avant de redemander le fichier.',
      'Connexion rétablie. Reprenez le téléchargement dans le navigateur ou relancez-le s’il n’a pas démarré.',
      'Demander le fichier'
    ],
    ru: [
      'Загрузка запрошена. После завершения откройте APK в загрузках браузера и нажмите «Установить» или «Обновить».',
      'Нет сети. После подключения проверьте загрузки перед повторным запросом файла.',
      'Связь восстановлена. Продолжите загрузку в браузере или запросите файл ещё раз, если загрузка не началась.',
      'Запросить файл'
    ]
  };
  const requests = new Map();
  let channel, notice, retrying, unlock;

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
    try { channel?.postMessage({ key, time }); } catch {}
  }

  function clear() {
    clearTimeout(unlock);
    notice?.observer.disconnect();
    notice?.box.remove();
    notice = null;
  }

  // The installation guide rebuilds its action when network or device changes.
  // Always resolve the visible anchor again and reject stale version links.
  function current() {
    if (!notice?.box.isConnected) return;
    const { host, link, key } = notice;
    const target = link.isConnected ? link : host.querySelector(selector);
    if (target?.matches(selector) && target.getClientRects().length && fileKey(target) === key) return target;
  }

  function render() {
    if (!notice) return;
    const { status, key, apk, retry, box } = notice;
    const lang = document.documentElement.lang.split('-')[0];
    const [recentText, again] = labels[lang] || labels.en;
    const [sent, offline, resumed, request] = apkLabels[lang] || apkLabels.en;
    const state = box.dataset.state;
    status.textContent = state === 'offline' ? offline : state === 'resumed' ? resumed :
      state === 'requested' ? sent : recentText;
    retry.textContent = state === 'resumed' && !requests.has(key) ? request : again;
    clearTimeout(unlock);
    // The native browser owns the transfer. Only a new deliberate tap can retry.
    const remaining = apk ? 1500 - (Date.now() - requests.get(key)) : 0;
    retry.disabled = state === 'offline' || remaining > 0;
    if (remaining > 0 && state !== 'offline') {
      unlock = setTimeout(() => { retry.disabled = false; }, Math.min(remaining, 1500));
    }
  }

  function show(link, key, state) {
    if (notice?.key !== key || current() !== link) {
      clear();
      const host = link.closest('.guide-actions, .guide-files, .actions, .proceed') || link;
      const box = document.createElement('div');
      box.className = 'download-reminder';
      box.dataset.file = key;
      const status = document.createElement('span');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-atomic', 'true');
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.onclick = () => {
        const target = current();
        if (!target) return clear();
        if (retry.disabled || navigator.onLine === false) return;
        target.focus({ preventScroll: true });
        retrying = target;
        try { target.click(); } finally { retrying = null; }
      };
      const observer = new MutationObserver(() => { if (!current()) clear(); });
      observer.observe(host, { attributes:true, attributeFilter:['href'], childList:true, subtree:true });
      box.append(status, retry);
      // Keep the signature notice next to the link and the receipt above the app launcher.
      const hint = link.closest('[data-link=android]')?.querySelector('.hint');
      (hint || host).after(box);
      notice = { box, key, link, host, status, retry, observer, apk:/\.apk$/i.test(new URL(key).pathname) };
    }
    notice.box.dataset.state = state;
    render();
  }

  function fileKey(link) {
    // APK build numbers and PDF locales are in the path. Keep version queries too.
    const url = new URL(link.href);
    if (!/\.(apk|pdf)$/i.test(url.pathname)) return;
    return url.origin + url.pathname + url.search;
  }

  document.addEventListener('click', event => {
    if (notice?.box.contains(event.target)) return;
    const link = event.target.closest?.(selector);
    if (!link) return clear();
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const key = fileKey(link);
    if (!key) return;
    const apk = /\.apk$/i.test(new URL(key).pathname);
    if (navigator.onLine === false) {
      if (apk) {
        event.preventDefault();
        show(link, key, 'offline');
        // The shell's transient offline hint can otherwise remain over the recovery action.
        if (!link.closest('dialog')) notice.offlineHint = document.querySelector('body > output[role=status]')?.textContent;
      }
      return;
    }
    if (event.defaultPrevented) return;
    if (recent(key) && link !== retrying) {
      event.preventDefault();
      show(link, key, 'recent');
      return;
    }
    record(key);
    if (apk) show(link, key, 'requested');
    else clear();
  });
  function connection() {
    if (!notice?.apk) return;
    const link = current();
    if (!link) return clear();
    if (navigator.onLine === false) show(link, notice.key, 'offline');
    else if (notice.box.dataset.state === 'offline') {
      const hint = document.querySelector('body > output[role=status]');
      if (notice.offlineHint && notice.offlineHint === hint?.textContent) hint.textContent = '';
      show(link, notice.key, 'resumed');
    }
  }
  window.addEventListener('offline', connection);
  window.addEventListener('online', connection);
  window.addEventListener('pageshow', connection);
  window.addEventListener('wow:language', render);
  window.addEventListener('pagehide', clear);
  window.addEventListener('hashchange', clear);
  window.addEventListener('popstate', clear);
  document.addEventListener('close', clear, true);
})();
