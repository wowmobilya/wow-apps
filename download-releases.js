/* WOW Apps • Check public installer metadata only. No APK body is fetched here. */
(function () {
  'use strict';
  const origin = 'https://markrobot.wowfurniture.com.tr';
  const apps = new Map([
    ['management', ['/wow-management-updates/current.json', 'wowmanagement', '/wow-management-updates/releases/wow-management-']],
    ['chat', ['/wow-chat-updates/current.json', 'wowchat', '/wow-chat-updates/releases/wow-chat-']],
    ['accounting', ['/business-updates/accounting.json', 'markaccounting', '/business-updates/releases/mark-accounting-']],
    ['showroom', ['/business-updates/showroom.json', 'markshowroom', '/business-updates/releases/mark-showroom-']]
  ]);
  const interval = 5 * 60 * 1000;
  const recent = 45 * 1000;
  let running = false;

  function valid(meta, key, code, file) {
    if (!meta || meta.packageName !== 'tr.com.wowfurniture.' + apps.get(key)[1] ||
        !Number.isSafeInteger(code) || code <= 0 || typeof meta.versionName !== 'string' ||
        !/^\d+\.\d+\.\d+$/.test(meta.versionName) ||
        !Number.isSafeInteger(meta.size) || meta.size <= 0 || meta.size > 256 * 1024 * 1024 ||
        typeof meta.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(meta.sha256) ||
        typeof meta.notes?.ar !== 'string' || !meta.notes.ar.trim()) return false;
    return (key === 'chat' && meta.url === undefined) ||
           meta.url === file || meta.url === origin + file;
  }

  async function refresh(panel, apply, signal, tick) {
    const key = panel.dataset.app;
    const app = apps.get(key);
    if (!app || panel.dataset.feed !== app[0]) return;
    const init = {signal, credentials:'omit', redirect:'error', cache:'no-store', referrerPolicy:'no-referrer'};
    // On an unreachable distribution feed the published portal has its own snapshot.
    for (const source of [origin, location.origin]) {
      if (signal.aborted) return;
      try {
        const reply = await fetch(source + app[0] + '?release=' + tick, init);
        if (!reply.ok || Number(reply.headers.get('content-length')) > 65536) continue;
        const text = await reply.text();
        if (text.length > 65536) continue;
        const meta = JSON.parse(text);
        const code = meta?.versionCode;
        const file = app[2] + code + '.apk';
        if (!valid(meta, key, code, file)) continue;
        if (code <= Number(panel.dataset.version) || signal.aborted) return;
        // A deployment can expose the manifest before the file. Keep the working link.
        const head = await fetch(origin + file, {...init, method:'HEAD'});
        if (signal.aborted || !head.ok || Number(head.headers.get('content-length')) !== meta.size ||
            !/^application\/(vnd\.android\.package-archive|octet-stream)(?:;|$)/i.test(head.headers.get('content-type') || '')) return;
        if (code > Number(panel.dataset.version) && panel.isConnected) apply(panel, meta, origin + file);
        return;
      } catch (_) {
        if (signal.aborted) return;
      }
    }
  }

  window.WowWatchDownloads = function (panels, apply) {
    if (running || typeof apply !== 'function') return;
    running = true;
    let timer, pending, last = 0;
    const paused = () => document.hidden || navigator.onLine === false;
    function pause() {
      clearTimeout(timer);
      if (pending) {
        pending.abort();
        pending = null;
        last = 0;
      }
    }
    async function check(force) {
      if (paused()) return pause();
      if (pending) return;
      clearTimeout(timer);
      const now = Date.now();
      const age = now - last;
      if (!force && age >= 0 && age < recent) {
        timer = setTimeout(check, interval - age);
        return;
      }
      last = now;
      const job = pending = new AbortController();
      const timeout = setTimeout(() => job.abort(), 9000);
      try {
        const tick = Math.floor(now / interval);
        await Promise.all(Array.from(panels, panel => refresh(panel, apply, job.signal, tick)));
      } finally {
        clearTimeout(timeout);
        if (pending === job) {
          pending = null;
          if (!paused()) timer = setTimeout(check, interval);
        }
      }
    }
    window.addEventListener('offline', pause);
    window.addEventListener('online', () => check(true));
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', event => { if (event.persisted) check(false); });
    document.addEventListener('visibilitychange', () => check(false));
    check(true);
  };
})();
