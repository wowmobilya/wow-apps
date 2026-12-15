/* Each step resolves its control again when the app or device changes. */
(() => {
  'use strict';
  const tutor=window.WowTutor;
  if (!tutor) return;
  const root=document.documentElement, t=tutor.translate;
  const prompts={
    apps:'أهلًا وسهلًا فيك، معك واو ربوت. من فضلك، اختار التطبيق اللي بدّك ياه من فوق.|Welcome! I’m WOW Robot. Choose an app at the top to explore it together.|Hoş geldiniz! Ben WOW Robot. Lütfen yukarıdan bir uygulama seçin.|Bienvenue ! Je suis WOW Robot. Choisissez une application en haut de la page.|Здравствуйте! Я Вау Робот. Выберите приложение сверху.',
    preview:'خلّينا نشوف شكل التطبيق. افتح المعاينة، وفيك تنتقل منها للدرس مباشرةً.|Open the preview to see the screens. You can start a lesson there.|Ekranları görmek için önizlemeyi açın. Dersi buradan başlatabilirsiniz.|Ouvrez l’aperçu des écrans pour accéder au cours de votre choix.|Откройте снимки экранов. Оттуда можно перейти к уроку.',
    device:'هلّق اختار نوع جهازك، لحتى يطلعلك زرّ الفتح المناسب.|Select your device to see the right button.|Doğru düğmeyi görmek için cihazınızı seçin.|Sélectionnez votre appareil pour afficher le bon bouton.|Выберите устройство, чтобы увидеть нужную кнопку.',
    management:'واو للإدارة مخصّص لصاحب الشركة على أندرويد. إذا هاد جهازك، اضغط تحميل مرّة وحدة.|Management is for company owners on Android. Tap Download once on that device.|Yönetim, Android kullanan şirket sahipleri içindir. İndir’e bir kez dokunun.|Gestion s’adresse aux propriétaires sur Android. Touchez une fois Télécharger.|Управление доступно владельцу на Android. Нажмите «Скачать» один раз.',
    android:'اضغط تحميل مرّة وحدة. لمّا يخلص التنزيل، افتح الملف من التنزيلات واضغط تثبيت.|Tap Download once. When it finishes, open the file in Downloads and tap Install.|İndir’e bir kez dokunun. İndirme bitince dosyayı açıp Yükle’ye dokunun.|Touchez Télécharger une fois. Ouvrez ensuite le fichier téléchargé et touchez Installer.|Нажмите «Скачать» один раз. После загрузки откройте файл и нажмите «Установить».',
    phone:'افتح التطبيق بسفاري. من زرّ المشاركة، اختار «إضافة إلى الشاشة الرئيسية».|Open the app in Safari. Tap Share, then Add to Home Screen.|Uygulamayı Safari’de açın. Paylaş’a, ardından Ana Ekrana Ekle’ye dokunun.|Ouvrez l’application dans Safari. Touchez Partager puis Sur l’écran d’accueil.|Откройте приложение в Safari. Нажмите «Поделиться», затем «На экран “Домой”».',
    web:'اضغط هون ليفتح التطبيق بالمتصفّح. فيك تسجّل دخولك بحساب الشركة.|Open the app in your browser and sign in with your company account.|Uygulamayı tarayıcıda açın ve şirket hesabınızla giriş yapın.|Ouvrez l’application dans le navigateur et connectez-vous avec votre compte d’entreprise.|Откройте приложение в браузере и войдите в учётную запись компании.',
    help:'إذا حابب تعرف تفاصيل التثبيت، افتح هالخيار وتابع الخطوات حسب جهازك.|Open the installation instructions for your device.|Cihazınızın kurulum adımlarını buradan açın.|Consultez ici les étapes d’installation pour votre appareil.|Откройте здесь инструкции по установке для вашего устройства.',
    guide:'جرّب بإيدك من الدليل. اختار درس، واتبع الإشارة خطوة خطوة.|Open the guide. Choose a lesson and follow the pointer at your own pace.|Kılavuzu açın, bir ders seçin ve işaretçiyi takip edin.|Ouvrez le guide, choisissez une leçon et suivez le pointeur à votre rythme.|Откройте руководство, выберите урок и следуйте указателю.',
    pdf:'لحفظ نسخة عندك، اضغط عَ زرّ PDF مرّة وحدة. هيك فيك تراجع الدليل بلا إنترنت.|Tap PDF once to save a copy for offline reading.|Çevrimdışı okumak için PDF’ye bir kez dokunarak kaydedin.|Touchez PDF une fois pour enregistrer le guide hors ligne.|Нажмите PDF один раз, чтобы сохранить руководство для чтения без интернета.',
    share:'إذا حابب تبعت التطبيق لزميلك، فيك تشارك الرابط أو تفرجيه رمز المسح.|Share the app link with a teammate or show them the QR code.|Bir ekip arkadaşınızla bağlantıyı paylaşın veya QR kodunu gösterin.|Partagez le lien avec un collègue ou montrez-lui le code QR.|Поделитесь ссылкой с коллегой или покажите QR-код.',
    news:'اضغط عَ رقم الإصدار لتتعرّف عَ آخر التحديثات.|Tap the version number to see what’s new.|Yenilikler için sürüm numarasına dokunun.|Touchez le numéro de version pour voir les nouveautés.|Нажмите номер версии, чтобы узнать об изменениях.',
    home:'يعطيك العافية! بأي وقت، ضغطة عَ شعار واو بترجّعك للرئيسية.|Well done! Tap the WOW logo whenever you want to go home.|Tebrikler! Ana sayfaya dönmek için WOW logosuna dokunun.|Bravo ! Le logo WOW vous ramène à l’accueil à tout moment.|Готово! Нажмите логотип WOW, чтобы вернуться на главную.'
  };
  const section=()=>document.querySelector('section[data-app="'+root.dataset.current+'"]');
  function steps(){
    const page=section(), device=root.dataset.device, list=[];
    const add=(key,target,copy=key)=>{
      if (target && !target.closest('[hidden]') && target.getClientRects().length) list.push({key,target,copy:t(prompts[copy])});
    };
    add('apps',document.querySelector('.suite'));
    add('preview',page.querySelector('.app-preview'));
    add('device',page.querySelector('.devices'));
    add('action',page.querySelector('[data-link="'+device+'"] .cta'),page.dataset.app==='management'?'management':device);
    add('help',page.querySelector('.more [data-action=help]'));
    add('guide',page.querySelector('.team-guide'));
    add('pdf',page.querySelector('.team-pdf'));
    add('share',page.querySelector('.more .share-one'));
    add('news',page.querySelector('.version'));
    add('home',document.querySelector('header .brand'));
    return list;
  }
  const host=document.querySelector('header .commands');
  const controls=tutor.mount({host,before:host.firstChild,steps});
  document.addEventListener('click',e=>{
    if (!controls.open || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const button=e.target.closest('a,button');
    if (!button) return;
    if (button.closest('.suite')) return controls.render('preview',true);
    if (button.matches('.brand')) return controls.close();
    if (button.matches('[data-os]') && !button.closest('dialog')) return controls.render('action',true);
    const current=steps().find(step=>step.key===controls.key);
    if (button!==current?.target) return;
    if (button.matches('.team-guide,.cta:not([download])')) return controls.close();
    const modal=document.querySelector('dialog[open]');
    if (modal) {
      const from=controls.key;
      modal.addEventListener('close',()=>{
        if (controls.open && controls.key===from) controls.move(1);
      },{once:true});
    } else if (!e.defaultPrevented) controls.move(1);
  });
  addEventListener('popstate',()=>controls.close());
  addEventListener('resize',()=>{if(controls.open) controls.render(controls.key)});
})();
