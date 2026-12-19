(() => {
  'use strict';
  // Only an exact app link from our verified origin can be handed to Android.
  // Strip the fragment before drawing the page. No account API runs here.
  const origin='https://apps.wowfurniture.com.tr',path='/team/';
  let invitation='',deadline=0,started=0,expiry,render=()=>{};
  const clear=()=>{invitation='';clearTimeout(expiry);render();};
  function readLink(){
    clear();
    const href=location.href,token=href.slice((origin+path+'#').length);
    try{
      if(location.hash||location.search)history.replaceState(null,'',location.pathname);
    }catch{return;}
    if(top!==window||href!==origin+path+'#'+token||token.length!==64||!/^[0-9a-f]+$/.test(token))return;
    invitation=token;deadline=Date.now()+120000;started=performance.now();
    expiry=setTimeout(clear,120000);render();
  }
  const current=()=>!!invitation&&Date.now()<deadline&&performance.now()-started<120000;
  readLink();
  addEventListener('hashchange',readLink);
  addEventListener('pagehide',clear);
  addEventListener('pageshow',()=>{if(!current())clear();});
  document.addEventListener('visibilitychange',()=>{if(!current())clear();});

  const android=/\bAndroid\b/i.test(navigator.userAgent);
  const apps=[
    {id:'chat',pkg:'wowchat'},
    {id:'accounting',pkg:'markaccounting'},
    {id:'showroom',pkg:'markshowroom'}
  ];
  const packageName=app=>'tr.com.wowfurniture.'+app.pkg;
  const languages=['ar','en','tr','fr','ru'];
  const copy={
    language:['اللغة','Language','Dil','Langue','Язык'],
    title:['دعوة الفريق','Team invitation','Ekip daveti','Invitation à l’équipe','Приглашение в команду'],
    chat:['واو شات','WOW Chat','WOW Sohbet','WOW Chat','WOW Чат'],
    accounting:['واو المحاسبة','WOW Accounting','WOW Muhasebe','WOW Comptabilité','WOW Бухгалтерия'],
    showroom:['واو المعرض','WOW Showroom','WOW Galeri','WOW Galerie','WOW Салон'],
    open:['فتح','Open','Aç','Ouvrir','Открыть'],
    download:['تنزيل','Download','İndir','Télécharger','Скачать'],
    retry:['إعادة التحقق من التنزيل','Check download again','İndirmeyi tekrar kontrol et','Revérifier le téléchargement','Повторить проверку загрузки'],
    mobile:[
      'اضغط «فتح» بجوار تطبيقك ثم أكّد الدخول. إن لم يفتح، حدّث التطبيق أو ثبّته ثم ارجع إلى رابط الدعوة.',
      'Tap Open next to your app and confirm. If it does not open, install or update the app, then reopen your original invitation.',
      'İzin verilen uygulamalardan birini açıp daveti onaylayın. Açılmazsa uygulamayı indirip yükleyin ve ilk davet bağlantısını tekrar açın.',
      'Ouvrez une application autorisée et confirmez l’invitation. Si elle ne s’ouvre pas, téléchargez-la, installez-la et rouvrez le lien initial.',
      'Откройте одно из доступных вам приложений и подтвердите приглашение. Если оно не открывается, скачайте и установите его, затем снова откройте исходную ссылку.'
    ],
    desktop:[
      'افتح رابط الدعوة الأصلي على هاتف أندرويد، أو امسح رمز الدعوة بكاميرا الهاتف. أكّد الدخول داخل أحد التطبيقات المسموح بها.',
      'Open the original invitation on an Android phone or scan its QR code with the phone camera. Confirm inside a permitted app.',
      'İlk davet bağlantısını Android telefonda açın veya QR kodunu telefon kamerasıyla tarayın. İzin verilen bir uygulamada onaylayın.',
      'Sur un téléphone Android, ouvrez le lien initial ou scannez le code QR avec l’appareil photo. Confirmez dans une application autorisée.',
      'Откройте исходную ссылку на телефоне Android или отсканируйте QR-код камерой телефона. Подтвердите вход в разрешённом приложении.'
    ],
    missing:[
      'نزّل تطبيقك على هاتف أندرويد، ثم افتح رابط الدعوة الأصلي. إذا انتهت صلاحيته، اطلب دعوة جديدة من صاحب الشركة.',
      'Install your app on an Android phone and open the original invitation. If it has expired, ask the company owner for a new one.',
      'Uygulamanızı Android telefona yükleyin ve ilk davet bağlantısını açın. Süresi dolduysa şirket sahibinden yeni bir davet isteyin.',
      'Installez votre application sur un téléphone Android, puis ouvrez le lien initial. Si l’invitation a expiré, demandez-en une nouvelle au propriétaire.',
      'Установите приложение на телефон Android и откройте исходную ссылку. Если срок действия истёк, попросите владельца компании прислать новое приглашение.'
    ],
    privacy:[
      'الدعوة خاصة بك. لا تشاركها. أكّدها خلال دقيقتين من إصدارها، ثم افتح تطبيقاتك الأخرى المثبّتة على الهاتف نفسه خلال 10 دقائق.',
      'Keep this invitation private. Confirm within 2 minutes of issue, then open your other installed apps on the same phone within 10 minutes.',
      'Davet size özeldir. Paylaşmayın. Oluşturulduktan sonra 2 dakika içinde onaylayın. Diğer yüklü uygulamalarınızı aynı telefonda 10 dakika içinde açın.',
      'Ne partagez pas cette invitation. Confirmez-la dans les 2 minutes suivant son émission, puis ouvrez vos autres applications installées sur le même téléphone sous 10 minutes.',
      'Не пересылайте приглашение. Подтвердите его в течение 2 минут после выдачи. Затем в течение 10 минут откройте остальные установленные приложения на том же телефоне.'
    ]
  };
  let lang=navigator.language.split('-')[0];
  if(!languages.includes(lang))lang='ar';
  const t=key=>copy[key][languages.indexOf(lang)];
  function launch(app,event){
    if(!event.isTrusted||!android||document.hidden||top!==window)return;
    if(!current()){clear();return;}
    // The first # stays in the HTTPS data URI. The final #Intent is Android's
    // package selector. The browser fallback has no fragment or query.
    const target='intent://'+location.host+path+'#'+invitation+
      '#Intent;scheme=https;package='+packageName(app)+';S.browser_fallback_url='+encodeURIComponent(origin+'/#'+app.id)+';end';
    clear();
    try{location.replace(target);}catch{/* Keep only the installation instructions. */}
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const picker=document.querySelector('#language'),list=document.querySelector('#apps');
    const cards=apps.map(app=>{
      const card=document.querySelector('#app').content.firstElementChild.cloneNode(true);
      card.dataset.app=app.id;card.querySelector('h2').dataset.text=app.id;
      card.querySelector('img').src='/'+app.id+'/icon-192.png';
      card.querySelector('.open').onclick=e=>launch(app,e);
      const install=card.querySelector('a');install.href='/#'+app.id;
      list.append(card);return card;
    });
    render=()=>{
      document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
      document.title='WOW · '+t('title');picker.value=lang;picker.setAttribute('aria-label',t('language'));
      document.querySelector('#instructions').textContent=t(!current()?'missing':android?'mobile':'desktop');
      for(const el of document.querySelectorAll('[data-text]'))el.textContent=t(el.dataset.text);
      for(const card of cards){
        card.querySelector('.open').hidden=!android||!current();
        for(const el of card.querySelectorAll('button,a'))el.setAttribute('aria-label',el.textContent.trim()+' · '+t(card.dataset.app));
      }
    };
    picker.onchange=()=>{if(languages.includes(picker.value)){lang=picker.value;render();}};
    render();
  },{once:true});
})();
