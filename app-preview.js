/* Public Arabic sample screens. Keep these short captions in sync with guide/topics.js. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  const screens = {
    chat: {
      conversation:'المحادثة|Chat|Sohbet|Discussion|Чат',
      inbox:'البحث|Search|Arama|Recherche|Поиск',
      moment:'ظرف المكافأة|Envelope|Ödül zarfı|Enveloppe|Конверт',
      progress:'حساب النقاط|Points|Puanlar|Points|Баллы',
      board:'الترتيب|Ranking|Sıralama|Classement|Рейтинг',
      manage:'إدارة النقاط|Award points|Puan yönetimi|Attribution|Начисление',
      devices:'دخول الأجهزة|New devices|Cihazlar|Appareils|Устройства',
      permissions:'أذونات الهاتف|Permissions|İzinler|Autorisations|Разрешения'
    },
    management: {
      home:'لوحة المالك|Dashboard|Ana ekran|Accueil|Главная',
      subscription:'الاشتراك|Subscription|Abonelik|Abonnement|Подписка',
      access:'صلاحيات العامل|Employee access|Çalışan erişimi|Accès|Права сотрудника',
      devices:'أجهزة العاملين|Employee devices|Çalışan cihazları|Appareils|Устройства'
    },
    accounting: {
      daily:'التحصيل|Collections|Tahsilatlar|Recouvrement|Сбор платежей',
      invoices:'الفواتير|Invoices|Faturalar|Factures|Счета',
      payment:'الدفعات|Payments|Ödemeler|Paiements|Платежи',
      statement:'كشف الحساب|Statement|Hesap özeti|Relevé|Выписка'
    },
    showroom: {
      catalog:'المنتجات|Products|Ürünler|Produits|Товары',
      sale:'الأسعار|Pricing|Fiyatlar|Tarifs|Цены',
      cart:'السلة|Cart|Sepet|Panier|Корзина',
      invoice:'البروفورما|Pro forma|Proforma|Pro forma|Проформа'
    }
  };
  const languages = ['ar','en','tr','fr','ru'];
  const text = strings => strings.split('|')[Math.max(0,languages.indexOf(root.lang))];
  const action = 'معاينة الواجهة|Preview|Ön izleme|Aperçu|Просмотр';
  const note = 'لقطات عربية ببيانات تجريبية. الدليل بلغتك.|Arabic screens with sample data. The guide is in English.|Örnek verilerle Arapça ekranlar. Rehber Türkçe.|Écrans en arabe avec données fictives. Guide en français.|Экраны на арабском с примерами данных. Руководство на русском.';
  const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
  const dialog = document.createElement('dialog');
  dialog.className = 'app-preview-dialog';
  dialog.setAttribute('aria-labelledby','preview-heading');
  dialog.setAttribute('aria-describedby','preview-note');
  dialog.innerHTML =
    '<div class="preview-head"><h2 id="preview-heading"></h2><button type="button" class="preview-close" autofocus>'+icon('M6 6l12 12M6 18 18 6')+'</button></div>'+
    '<div class="preview-screen"></div>'+
    '<div class="preview-controls"><button type="button" class="preview-prev">'+icon('m15 6-6 6 6 6')+'</button>'+
    '<div role="status" aria-atomic="true"><strong></strong><bdi dir="ltr"></bdi></div>'+
    '<button type="button" class="preview-next">'+icon('m9 6 6 6-6 6')+'</button></div>'+
    '<div class="preview-topics"></div><p id="preview-note"></p><a class="preview-guide">'+icon('M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15M6 9h2m-2 4h2m8-4h2m-2 4h2')+'<span></span></a>';
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const stage = find('.preview-screen'), list = find('.preview-topics');
  const close = find('.preview-close'), prev = find('.preview-prev'), next = find('.preview-next');
  const guide = find('.preview-guide');
  let app, topics, position, pointer;
  function show(index) {
    position = (index + topics.length) % topics.length;
    const id = topics[position], label = text(screens[app][id]);
    [...list.children].forEach((button,i) => button.setAttribute('aria-pressed',String(i === position)));
    find('strong').textContent = label;
    find('bdi').textContent = (position+1)+' / '+topics.length;
    guide.href = '/guide/?app='+app+'&lang='+root.lang+'#'+id;
    const shot = new Image();
    shot.alt = find('h2').textContent+' · '+label;
    shot.draggable = false;
    shot.onload = () => {
      if (shot.parentNode === stage) stage.removeAttribute('aria-busy');
    };
    shot.onerror = () => {
      if (shot.parentNode !== stage) return;
      stage.removeAttribute('aria-busy');
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = text('تعذّر تحميل الصورة. أعد المحاولة|Retry loading image|Resmi yeniden yükle|Recharger l’image|Загрузить изображение ещё раз');
      retry.onclick = () => { next.focus(); show(position); };
      stage.replaceChildren(retry);
    };
    stage.setAttribute('aria-busy','true');
    stage.replaceChildren(shot);
    shot.src = '/guide/'+app+'/'+id+'.png';
  }
  function open(section) {
    app = section.dataset.app;
    topics = Object.keys(screens[app]);
    find('h2').textContent = section.querySelector('h1').textContent;
    close.setAttribute('aria-label',text('إغلاق|Close|Kapat|Fermer|Закрыть'));
    prev.setAttribute('aria-label',text('السابقة|Previous|Önceki|Précédente|Назад'));
    next.setAttribute('aria-label',text('التالية|Next|Sonraki|Suivante|Далее'));
    find('p').textContent = text(note);
    find('.preview-guide span').textContent = text('جرّبها في الدليل|Try it in the guide|Rehberde dene|Essayer dans le guide|Открыть в руководстве');
    list.replaceChildren(...topics.map((id,index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text(screens[app][id]);
      button.onclick = () => show(index);
      return button;
    }));
    show(0);
    dialog.showModal();
  }
  close.onclick = () => dialog.close();
  prev.onclick = () => show(position-1);
  next.onclick = () => show(position+1);
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    pointer = null;
    stage.replaceChildren();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  const forward = () => root.dir === 'rtl' ? -1 : 1;
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    switch (event.key) {
      case 'ArrowLeft': show(position-forward()); break;
      case 'ArrowRight': show(position+forward()); break;
      case 'Home': show(0); break;
      case 'End': show(topics.length-1); break;
      default: return;
    }
    if (list.contains(event.target)) list.children[position].focus();
    event.preventDefault();
  });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button || event.target.closest('button')) return;
    pointer = {x:event.clientX,y:event.clientY,id:event.pointerId};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('lostpointercapture', () => { pointer = null; });
  stage.addEventListener('pointerup', event => {
    if (event.pointerId !== pointer?.id) return;
    const dx = pointer.x-event.clientX, dy = pointer.y-event.clientY;
    pointer = null;
    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy)*1.35) show(position+Math.sign(dx)*forward());
  });

  const triggers = [];
  for (const section of document.querySelectorAll('main section[data-app]')) {
    const phrases = section.querySelector('.intro .phrases');
    if (!phrases || !Object.hasOwn(screens,section.dataset.app)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'app-preview';
    button.setAttribute('aria-haspopup','dialog');
    button.innerHTML = icon('M8 2h8q3 0 3 3v14q0 3-3 3H8q-3 0-3-3V5q0-3 3-3M10 5h4M10 19h4')+'<span></span>';
    button.onclick = () => open(section);
    phrases.after(button);
    triggers.push(button.lastElementChild);
  }
  function translate() { triggers.forEach(label => { label.textContent = text(action); }); }
  translate();
  new MutationObserver(() => {
    translate();
    if (dialog.open) dialog.close();
  }).observe(root,{attributes:true,attributeFilter:['lang','data-current']});
})();
