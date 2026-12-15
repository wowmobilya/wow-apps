'use strict';
// Each visit starts with an isolated set of fixtures. No account, storage or app API.
const WowGuide = (() => {
  const apps = new Map();
  const states = new Map();
  const state = name => {
    if (!states.has(name)) states.set(name, {});
    return states.get(name);
  };
  const shortLabels={
    conversation:'دردشة|Chat|Sohbet|Chat|Чат',moment:'الظرف|Reward|Ödül|Prime|Приз',progress:'نقاطي|Points|Puan|Points|Баллы',
    board:'الترتيب|Rank|Sıra|Rang|Топ',manage:'الإدارة|Admin|Yönet|Gérer|Права',devices:'الأجهزة|Devices|Cihazlar|Appareils|Вход',
    permissions:'الأذونات|Access|İzinler|Accès|Доступ',home:'الرئيسية|Home|Ana sayfa|Accueil|Главная',subscription:'الاشتراك|Plan|Plan|Offre|Тариф',
    access:'الفريق|Team|Ekip|Équipe|Группа',daily:'التحصيل|Today|Bugün|Jour|День',invoices:'الفواتير|Invoices|Fatura|Factures|Счета',
    payment:'الدفع|Pay|Ödeme|Payer|Оплата',statement:'الكشف|Ledger|Ekstre|Relevé|Итоги',catalog:'المنتجات|Items|Ürünler|Produits|Товары',
    sale:'الأسعار|Prices|Fiyat|Tarifs|Цены',cart:'السلة|Cart|Sepet|Panier|Заказ',invoice:'فاتورة|Invoice|Fatura|Facture|Счёт'
  };
  const paths = {
    plus:'M12 5v14M5 12h14',minus:'M5 12h14',check:'M4 12l5 5L20 6',
    close:'M6 6l12 12M6 18L18 6',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
    edit:'M15 5l4 4M5 15L17 3l4 4L9 19l-6 2z',calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',send:'M3 3l19 9-19 9 3-9zM6 12h16',
    eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    back:'M14 5l-7 7 7 7',share:'M5 12l14-7M5 12l14 7M7 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M21 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M21 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    settings:'M4 6h4m4 0h8M4 12h10m4 0h2M4 18h2m4 0h10M8 4h4v4H8zM14 10h4v4h-4zM6 16h4v4H6z',
    more:'M4 6h16M4 12h16M4 18h16',bell:'M4 17l2-3V9a6 6 0 1 1 12 0v5l2 3zM10 20q2 3 4 0',
    video:'M3 6h12v12H3zM15 10l6-4v12l-6-4z',camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    call:'M5 3h4l2 5-3 3 5 5 3-3 5 2v4q-1 3-5 2Q5 17 3 7 2 4 5 3z',
    smile:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 14q4 5 8 0M9 9v1m6-1v1',
    reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',play:'M7 4v16l12-8z'
  };
  function el(tag, props={}, ...kids) {
    const node=document.createElement(tag);
    for (const [key,value] of Object.entries(props)) {
      if (value==null || key==='value') continue;
      if (/^on/.test(key) && typeof value==='function') node.addEventListener(key.slice(2),value);
      else if (typeof value==='boolean' && key in node) node[key]=value;
      else node.setAttribute(key,String(value));
    }
    for (const item of kids.flat(Infinity)) {
      if (item!=null && item!==false) node.append(item);
    }
    if (props.value!=null) node.value=props.value;
    return node;
  }

  function create({panel,navigate,back,pause,icon,action,media}) {
    const top=el('div',{class:'sim-top'}), body=el('div',{id:'screen',tabindex:'-1'});
    const tabs=el('div',{class:'sim-tabs'}), notice=el('div',{class:'sim-toast',role:'status'});
    const sheet=el('div',{class:'sim-overlay',hidden:true});
    const parts=[top,body,tabs];
    panel.replaceChildren(...parts,sheet,notice);
    let origin, timer, context, end=()=>{}, external;
    const coach=createCoach({panel,sheet,el,icon,pause,close,state});
    const toast=msg=>{
      clearTimeout(timer);notice.textContent=msg;
      timer=setTimeout(()=>notice.textContent='',2700);
    };
    function close(restore=true){
      if(sheet.hidden)return false;
      if(restore)coach.dismissed();
      sheet.hidden=true;sheet.replaceChildren();
      for(const node of parts) node.inert=false;
      if(restore && origin?.isConnected) origin.focus({preventScroll:true});
      origin=null;
      coach.update();
      return true;
    }
    const button=(label,fn,cls='',image='',guide)=>el('button',{type:'button',class:cls,onclick:fn,'data-guide':guide},image && icon(image),label);
    function glyph(label,fn,name,cls='',guide){
      const b=button('',fn,'glyph '+cls,name,guide);
      b.title=label;b.setAttribute('aria-label',label);
      return b;
    }
    function popup(title,...children){
      const dismiss=glyph(context.t('إغلاق|Close|Kapat|Fermer|Закрыть'),()=>close(),'close','','dismiss');
      if(sheet.hidden) origin=document.activeElement;
      for(const node of parts) node.inert=true;
      const card=el('div',{class:'sim-sheet',role:'dialog','aria-modal':'true','aria-label':title},
        el('div',{class:'sheet-title'},el('strong',{},title),dismiss),...children);
      sheet.replaceChildren(card);sheet.hidden=false;
      dismiss.focus({preventScroll:true});
      coach.update();
    }
    sheet.addEventListener('click',e=>{if(e.target===sheet)close()});
    sheet.addEventListener('keydown',e=>{
      if(e.key!=='Tab')return;
      const list=[...sheet.querySelectorAll('button,input,textarea,select,a[href],[tabindex="0"]')].filter(n=>!n.disabled&&n.getClientRects().length);
      const first=list[0],last=list.at(-1);
      if(document.activeElement===(e.shiftKey?first:last)){
        e.preventDefault();(e.shiftKey?last:first).focus();
      }
    });
    for(const type of ['pointerdown','focusin','input']) panel.addEventListener(type,pause);
    function reset(){media.stop();states.clear();refresh(true);coach.restart();toast(context.t('بدأت تجربة جديدة|Demo reset|Demo sıfırlandı|Démo réinitialisée|Пример сброшен'))}
    function menu(){
      const {topics,t,language,app,id}=context;
      const s=state(app);
      const recommend={
        management:s.workers?.some(w=>w.request)?'devices':(id==='access'?'subscription':'access'),
        chat:s.history?.length && id==='manage'?'board':s.opened && id==='moment'?'progress':s.unread?.includes(true)?'inbox':'conversation',
        accounting:s.receipts?.length>2?'statement':id==='daily'?'invoices':'payment',
        showroom:s.lines?.length?(id==='cart'?'invoice':'cart'):'catalog'
      }[app];
      popup(t('كل الأقسام|All sections|Tüm bölümler|Rubriques|Все разделы'),
        topics.map(topic=>{
          const active=topic.id===id;
          const entry=button(topic.rows[language][0],()=>active?close():navigate(app,topic.id),active?'active':'soft',topic.icon);
          if(!active && topic.id===recommend)entry.append(el('span',{class:'suggestion'},t('مقترح|Suggested|Öneri|Suggéré|Совет')));
          return entry;
        }),
        button(t('إعادة ضبط التجربة|Reset all demos|Tüm demoları sıfırla|Réinitialiser les démos|Сбросить все примеры'),reset,'danger','reset'));
    }
    function refresh(start=false){
      const {id,app,topics,t,language}=context;
      const {scrollTop}=body;
      const focused=sheet.hidden?document.activeElement:origin;
      const controls='button,input,select,textarea';
      const index=body.contains(focused)?[...body.querySelectorAll(controls)].indexOf(focused):-1;
      end();end=()=>{};close(false);
      const s=state(app);
      const go=(key,target=app)=>{
        if(key===id && target===app){refresh(true);return}
        navigate(target,key);
      };
      external=null;
      const content=apps.get(app)({...context,el,button,glyph,go,media,refresh:()=>refresh(),s,state,icon,menu,
        popup,close:()=>close(),toast,body,onLeave:fn=>{end=fn},shortcut:(label,fn)=>{external=fn;action(label,id)}});
      if(!external)action(null,id);
      body.replaceChildren(content);
      if(!start && index>=0){
        const candidate=body.querySelectorAll(controls)[index];
        if(candidate?.tagName===focused.tagName && candidate.type===focused.type &&
          (candidate.tagName!=='BUTTON'||candidate.textContent===focused.textContent)){
          candidate.focus({preventScroll:true});
        }
      }
      body.scrollTop=start?0:scrollTop;
      const active=topics.findIndex(item=>item.id===id);
      const group=topics.slice(Math.floor(active/4)*4,Math.floor(active/4)*4+4);
      tabs.replaceChildren(...group.map(item=>{
        const label=item.rows[language][0];
        const b=button(el('span',{},shortLabels[item.id]?t(shortLabels[item.id]):label),()=>{
          if(item.id!==id){go(item.id);return}
          body.scrollTop=0;
          const chat=body.querySelector('.bubbles');
          if(chat)chat.scrollTop=chat.scrollHeight;
        },'',item.icon);
        b.setAttribute('aria-label',label);
        if(item.id===id)b.setAttribute('aria-current','page');
        b.title=label;return b;
      }));
      coach.update();
    }
    function render(app,id,lang,language,t,name,topics){
      context={app,id,lang,language,t,topics,money:(n,currency='USD')=>new Intl.NumberFormat(lang,{style:'currency',currency,currencyDisplay:'narrowSymbol',minimumFractionDigits:0,maximumFractionDigits:2}).format(n)};
      clearTimeout(timer);notice.textContent='';
      const title=topics.find(item=>item.id===id).rows[language][0];
      const more=t('المزيد|More|Diğer|Plus|Ещё');
      top.replaceChildren(glyph(t('رجوع|Back|Geri|Retour|Назад'),()=>app==='chat'&&id==='conversation'?navigate(app,'inbox'):back(),'back','mirror'),
        el('div',{},el('strong',{},title),el('small',{},name+' · '+t('تجربة|Demo|Demo|Démo|Демо'))),glyph(more,menu,'more'));
      panel.dataset.topic=id;refresh(true);
      coach.start(context);
    }
    return {render,close,coach,open:()=>!sheet.hidden,shortcut:()=>{close(false);external?.()},dispose:()=>{end();end=()=>{};close(false)}};
  }
  return {register:(app,make)=>apps.set(app,make),create,paths};
})();
