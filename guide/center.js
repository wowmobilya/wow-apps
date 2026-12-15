'use strict';
// Keep the download centre's commands, but share a guide topic rather than an installer.
function guideCommands({text,selectLanguage,onPause,topics,current,app}) {
  const $=s=>document.querySelector(s),root=document.documentElement;
  const language=$('#locale'),motion=$('[data-action=motion]'),share=$('header .share');
  const dialog=$('dialog'),body=dialog.querySelector('.inside'),close=dialog.querySelector('.dismiss');
  const label='لغة الصفحة|Page language|Sayfa dili|Langue de la page|Язык страницы';
  const shareName='مشاركة|Share|Paylaş|Partager|Поделиться';
  let qrData,epoch=0;
  const title=(el,name)=>{el.title=name;el.setAttribute('aria-label',name)};
  const meter=$('.meter');
  let pending=false;
  function progress(){
    if(pending)return;
    pending=true;
    requestAnimationFrame(()=>{
      const range=root.scrollHeight-root.clientHeight;
      const value=range>0?Math.min(1,Math.max(0,scrollY/range)):0;
      meter.style.transform='scaleX('+value+')';
      pending=false;
    });
  }
  window.addEventListener('scroll',progress,{passive:true});
  window.addEventListener('resize',progress,{passive:true});
  if(window.ResizeObserver)new ResizeObserver(progress).observe(document.body);
  progress();
  function motionLabel(){
    const paused=root.dataset.wfMotion==='reduced';
    title(motion,text(paused?'تشغيل الحركة|Resume motion|Hareketi başlat|Activer les animations|Включить анимацию':'إيقاف الحركة|Pause motion|Hareketi durdur|Désactiver les animations|Остановить анимацию'));
    motion.setAttribute('aria-pressed',String(paused));
  }
  function render(){
    const lang=root.lang,option=$('#languages').content.querySelector('[data-lang="'+lang+'"]');
    const name=text('مركز التحميل|Downloads|İndirme merkezi|Centre de téléchargement|Центр загрузок');
    $('.brand span').textContent=name;$('.brand').setAttribute('aria-label',name);
    language.querySelector('bdi').textContent=lang.toUpperCase();
    language.querySelector('img').src=option.querySelector('img').src;
    title(language,text(label)+' · '+option.querySelector('bdi').textContent);
    share.querySelector('bdi').textContent=text(shareName);
    share.querySelector('span').textContent=text('الدليل|guide|kılavuz|le guide|руководство');
    title(share,text('مشاركة الدليل|Share guide|Kılavuzu paylaş|Partager le guide|Поделиться руководством'));
    title(close,text('إغلاق|Close|Kapat|Fermer|Закрыть'));
    motionLabel();
  }
  motion.onclick=()=>{
    onPause();
    const paused=root.dataset.wfMotion!=='reduced';
    if(paused)root.dataset.wfMotion='reduced';else delete root.dataset.wfMotion;
    try{sessionStorage.setItem('wow-pause',paused?'1':'0')}catch{}
    motionLabel();
  };
  function open(template,caption){
    onPause();
    $('#caption').textContent=caption;
    body.replaceChildren($(template).content.cloneNode(true));
    dialog.showModal();
    body.scrollTop=0;
  }
  function dismiss(){
    if(dialog.open){epoch++;dialog.close()}
  }
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();
  });
  close.onclick=dismiss;
  dialog.addEventListener('close',()=>{if(!dialog.open){epoch++;body.replaceChildren()}});
  window.addEventListener('popstate',dismiss);
  window.addEventListener('pagehide',dismiss);
  language.onclick=()=>{
    open('#languages',text(label));
    for(const opt of body.querySelectorAll('[data-lang]')){
      const selected=opt.dataset.lang===root.lang;
      opt.setAttribute('aria-pressed',String(selected));
      opt.onclick=()=>{
        dismiss();
        if(root.lang!==opt.dataset.lang)selectLanguage(opt.dataset.lang);
      };
      if(selected)opt.focus({preventScroll:true});
    }
  };
  function qrImage([size,encoded]){
    const bits=atob(encoded),canvas=document.createElement('canvas');
    canvas.width=canvas.height=size*14;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#092d32';
    for(let i=0;i<size*size;i++){
      if(bits.charCodeAt(i>>3)&(1<<(i%8)))ctx.fillRect((i%size)*14,Math.floor(i/size)*14,14,14);
    }
    return canvas.toDataURL('image/png');
  }
  share.onclick=()=>{
    const name=$('#title').textContent;
    open('#send',text(shareName)+' · '+name);
    const pic=body.querySelector('.large'),choice=body.querySelector('select'),field=body.querySelector('input');
    const copy=body.querySelector('[data-action=copy-qr]'),native=body.querySelector('[data-action=native]'),save=body.querySelector('.save');
    const status=body.querySelector('[role=status]'),lang=root.lang,key=app();
    const menu=topics();
    body.querySelector('.share-label').textContent=text('قسم الدليل|Guide topic|Kılavuz konusu|Rubrique|Раздел');
    field.setAttribute('aria-label',text('رابط الشرح|Topic link|Konu bağlantısı|Lien de la rubrique|Ссылка на раздел'));
    copy.querySelector('span').textContent=text('نسخ الرابط|Copy link|Bağlantıyı kopyala|Copier le lien|Копировать');
    native.querySelector('span').textContent=text(shareName);native.hidden=!navigator.share;
    save.querySelector('span').textContent=text('حفظ الرمز|Save QR|QR kaydet|Enregistrer le QR|Сохранить QR');
    for(const item of menu)choice.add(new Option(item.rows[guideLanguages.indexOf(lang)][0],item.id));
    choice.selectedIndex=current();
    choice.onchange=async()=>{
      const token=++epoch;
      const id=choice.value;
      field.value='https://apps.wowfurniture.com.tr/guide/?app='+key+'&lang='+lang+'#'+id;
      status.textContent='';pic.hidden=save.hidden=true;
      try{
        qrData??=fetch('qr.json?v=1',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error();return r.json()});
        const codes=await qrData;
        if(token!==epoch||!dialog.open)return;
        pic.alt='QR · '+choice.selectedOptions[0].textContent;
        save.href=pic.src=qrImage(codes[key+'/'+id+'/'+lang]);
        save.download='WOW-'+key+'-'+id+'-'+lang+'.png';
        pic.hidden=save.hidden=false;
      }catch{qrData=undefined}
    };
    field.onclick=()=>field.select();
    copy.onclick=async()=>{
      const value=field.value;
      try{
        await navigator.clipboard.writeText(value);
        if(field.value===value)status.textContent=text('تم نسخ الرابط|Link copied|Bağlantı kopyalandı|Lien copié|Ссылка скопирована');
      }catch{
        field.focus();field.select();
        status.textContent=text('انسخ الرابط المحدّد|Copy the selected link|Seçili bağlantıyı kopyala|Copiez le lien sélectionné|Скопируйте выделенную ссылку');
      }
    };
    native.onclick=async()=>{
      try{await navigator.share({title:name,text:name+' · '+choice.selectedOptions[0].textContent,url:field.value})}
      catch(e){if(e.name!=='AbortError'){field.focus();field.select()}}
    };
    choice.onchange();
  };
  return render;
}
