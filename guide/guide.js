'use strict';
(() => {
  const $ = selector=>document.querySelector(selector);
  const root=document.documentElement;
  // Some on-screen keyboards resize only the visual viewport. Leave pinch zoom alone.
  const visual=window.visualViewport;
  if(visual){
    const fitKeyboard=()=>{
      const typing=document.activeElement?.matches('input,textarea,select');
      if(typing&&visual.scale===1&&visual.height<innerHeight-90){
        root.style.setProperty('--keyboard-space',Math.floor(visual.height)+'px');
      }else root.style.removeProperty('--keyboard-space');
    };
    visual.addEventListener('resize',fitKeyboard);
    document.addEventListener('focusin',fitKeyboard);
    document.addEventListener('focusout',()=>requestAnimationFrame(fitKeyboard));
  }
  const names={
    management:'واو للإدارة|WOW Management|WOW Yönetim|WOW Gestion|WOW Управление',
    chat:'واو شات|WOW Chat|WOW Sohbet|WOW Chat|WOW Чат',
    accounting:'واو المحاسبة|WOW Accounting|WOW Muhasebe|WOW Comptabilité|WOW Бухгалтерия',
    showroom:'واو المعرض|WOW Showroom|WOW Mağaza|WOW Showroom|WOW Салон'
  };
  const compact={management:'الإدارة|Manage|Yönetim|Gestion|Управление',chat:'شات|Chat|Sohbet|Chat|Чат',
    accounting:'المحاسبة|Accounting|Muhasebe|Comptabilité|Бухгалтерия',showroom:'المعرض|Showroom|Mağaza|Showroom|Салон'};
  const roles={
    owner:'لصاحب الشركة|For company owners|Şirket sahibi|Propriétaire|Для владельца',
    worker:'للعامل|For employees|Çalışanlar|Salariés|Для сотрудников',
    team:'للفريق|For the team|Ekip|Pour l’équipe|Для команды'
  };
  const paths={
    chat:'M21 4H3v13h4v4l5-4h9V4ZM7 9h10m-10 4h6',
    search:'M10 17a7 7 0 1 0 0-14 7 7 0 1 0 0 14M15 15l6 6',
    mail:'M3 5h18v14H3ZM3 6l9 7 9-7',
    people:'M3 20v-2q0-4 6-4t6 4v2M9 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8M16 4a4 4 0 0 1 0 7m1 3q4 1 4 5',
    badge:'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM8 14l-1 8 5-3 5 3-1-8M10 9l1 1 3-3',
    chart:'M3 4v15q0 2 2 2h16M13 16V4M8 16v-5m10 5V8',
    phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM11 18h2',
    mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-3 0h6',
    home:'M3 10l9-8 9 8v10H3ZM10 20v-7h4v7',
    invoice:'M5 3h14v18l-3.5-2L12 21l-3.5-2L5 21ZM9 8h6m-6 4h6',
    payment:'M3 5h18v14H3ZM3 10h18M7 15h3',
    file:'M5 2h9l5 5v15H5zm9 0v6h5M9 12h6m-6 4h4',
    store:'M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM10 20v-5h4v5M5 13v7h14v-7',
    cart:'M2 4h3l3 12h11l3-9H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M19 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
    price:'M3 3h9l10 10-9 9L3 12ZM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0'
  };
  Object.assign(paths,WowGuide.paths);
  const url=new URL(location.href);
  const source=url.searchParams.get('from')==='mark';
  // Only unwind a known same-tab trip from Downloads. A shared lesson can have
  // an unrelated site behind it, and a reload must keep its original entry.
  function enteredFromDownloads(){
    if(source||history.length<2)return false;
    if(history.state?.wowGuideFromDownloads)return true;
    try{
      const marker=sessionStorage.getItem('wow-guide-from');
      sessionStorage.removeItem('wow-guide-from');
      const entry=JSON.parse(marker);
      return entry?.to===url.href&&entry.at<=Date.now()&&Date.now()-entry.at<30000;
    }catch{return false}
  }
  const fromDownloads=enteredFromDownloads();
  const key=url.searchParams.get('app');
  let app=Object.hasOwn(guides,key)?key:'chat';
  let topics=guides[app];
  let pref;
  try{
    pref=localStorage.getItem('wow-download-lang');
    if(sessionStorage.getItem('wow-pause')==='1')root.dataset.wfMotion='reduced';
  }catch{}
  let lang=[url.searchParams.get('lang'),pref,navigator.language?.slice(0,2),'ar'].find(x=>guideLanguages.includes(x));
  let language=guideLanguages.indexOf(lang),current,revision=0;
  const text=values=>values.split('|')[language];
  const set=(selector,values)=>$(selector).textContent=text(values);
  const question=$('#question');
  const href=(target,hash='')=>{
    const dest=new URL('./',location.href);
    dest.searchParams.set('app',target);
    dest.searchParams.set('lang',lang);
    if(source)dest.searchParams.set('from','mark');
    dest.hash=hash;
    return dest.href;
  };
  function icon(name) {
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    path.setAttribute('d',paths[name]);svg.append(path);return svg;
  }
  const appIcon=name=>name==='chat'?'/wow/chat.webp':'/'+name+'/icon-192.png';
  // Keep one set of links and inputs; compact screens open the same controls in a sheet.
  const reader=$('#reader'),browse=$('#browse');
  const compactLayout=matchMedia('(max-width:970px), (max-height:600px)');
  const singlePane=matchMedia('(max-width:719px), (max-height:600px)');
  const compactHeader=matchMedia('(max-width:820px)');
  const slots=['aside','.copy','.pager','.brand','.share','[data-action=motion]'].map(selector=>{
    const node=$(selector),anchor=document.createComment(selector);
    node.before(anchor);
    return {node,anchor};
  });
  function layout(){
    const compact=compactLayout.matches;
    if(reader.open)reader.close();
    browse.hidden=!compact;
    slots.forEach(({node,anchor},i)=>{
      const inside=i===0?compact:i<3?singlePane.matches:compactHeader.matches;
      if(inside)(i<3?reader:$('.reader-tools')).append(node);
      else anchor.after(node);
    });
    live.coach.update();
  }
  for(const mq of [compactLayout,singlePane,compactHeader])mq.addEventListener('change',layout);
  browse.onclick=()=>{
    toggleTour(false);
    reader.showModal();
    reader.scrollTop=0;
  };
  $('#reader .dismiss').onclick=()=>reader.close();
  reader.addEventListener('click',e=>{
    if(e.target===reader){
      const r=reader.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)reader.close();
    }
    if(e.target.closest('.share,#sendDemo,#play,#next,#topics a'))reader.close();
  },true);
  function navigation() {
    root.lang=lang; root.dir=lang==='ar'?'rtl':'ltr';root.dataset.current=app;
    const download=(source&&app!=='management'?'https://markrobot.wowfurniture.com.tr/wow/':'/')+'?lang='+lang+'#'+app;
    document.querySelectorAll('.center').forEach(a=>a.href=download);
    const name=text(names[app]);
    set('.back span','تنزيل التطبيق|Get the app|Uygulamayı indir|Télécharger l’application|Скачать приложение');
    $('.back').title=$('.back span').textContent;
    $('.back').setAttribute('aria-label',$('.back span').textContent+' · '+name);
    renderCommands();
    $('.suite').setAttribute('aria-label',text('التطبيقات|Applications|Uygulamalar|Applications|Приложения'));
    document.querySelectorAll('.suite a').forEach(a=>{
      const id=a.dataset.app;
      a.href=href(id);
      a.removeAttribute("aria-current");
      if(id===app)a.setAttribute('aria-current','page');
      a.setAttribute('aria-label',text(names[id]));
      a.querySelector('.long').textContent=text(names[id]);
      a.querySelector('.short').textContent=text(compact[id]);
    });
    $('#icon').src=appIcon(app);
    phoneLabels();
    set('#browse span','الدليل|Guide|Rehber|Guide|Гид');
    browse.title=browse.querySelector('span').textContent;
    browse.setAttribute('aria-label',browse.title);
    set('#readerTitle','دليل الاستخدام|User guide|Kullanım kılavuzu|Guide d’utilisation|Руководство');
    const dismiss=$('#reader .dismiss');
    dismiss.title=text('إغلاق|Close|Kapat|Fermer|Закрыть');
    dismiss.setAttribute('aria-label',dismiss.title);
    $('#title').textContent=name;
    set('#category','دليل الاستخدام|User guide|Kullanım kılavuzu|Mode d’emploi|Руководство');
    $('#topics').setAttribute('aria-label',$('#category').textContent+' · '+name);
    $('#topics').replaceChildren(...topics.map(topic=>{
      const a=document.createElement('a');
      a.href=href(app,topic.id);
      const full=topic.rows[language][0];
      a.setAttribute('aria-label',full);a.title=full;
      a.append(icon(topic.icon),full);
      return a;
    }));
    $('#pdf').href=app+'/WOW-'+app+'-'+lang+'.pdf';
    set('#pdf span','تنزيل PDF|Download PDF|PDF indir|Télécharger PDF|Скачать PDF');
    set('#share span','نسخ رابط الشرح|Copy link|Bağlantıyı kopyala|Copier le lien|Скопировать ссылку');
    $('#address').setAttribute('aria-label',$('#share span').textContent);
    set('#play span','شاهد فتح الظرف|Watch the reveal|Zarfı aç|Voir l’ouverture|Открыть конверт');
    set('#try label','جرّب زيادة الرصيد من 18 نقطة|Try adding to 18 points|18 puana eklemeyi dene|Ajoutez des points à 18|Добавьте к 18 баллам');
  }
  function explain(topic){
    const target=$('#answers');
    target.replaceChildren();
    if(typeof extras==='undefined')return;
    const values=extras[app][topic.id][language].split('|');
    for(const index of [0,2]){
      const entry=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('p');
      summary.textContent=values[index];body.textContent=values[index+1];
      entry.addEventListener('toggle',()=>{if(entry.open)toggleTour(false)});
      entry.append(summary,body);target.append(entry);
    }
  }
  function calculate(){
    const extra=Number($('#gain').value),balance=18+extra;
    const award=(Math.floor(balance/10)-1)*100;
    const fmt=n=>n.toLocaleString(lang);
    const result='+'+fmt(extra)+'  ·  '+fmt(balance)+' '+text('نقطة|points|puan|points|балл.')+'  ·  '+fmt(award)+' '+text('دولار إضافي|USD earned|USD ödül|USD gagnés|долл. награды');
    $('#total').textContent=result;$('#gain').setAttribute('aria-valuetext',result);
  }
  const glass=$('.glass'),panel=$('#page'),tour=$('#tour');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let playing=false,timer=0,previousUrl,press;

  const viewport=$('.app-viewport'),launcher=$('#launcher');
  const home=$('#phoneHome'),recent=$('#recentApps'),phoneBack=$('#phoneBack');
  const recentApps=new Map();
  let timeUpdate;
  function updateTime(){
    clearTimeout(timeUpdate);
    if(document.hidden)return;
    const now=new Date(),time=[now.getHours(),now.getMinutes()].map(n=>String(n).padStart(2,'0')).join(':');
    $('#phoneTime').textContent=time;
    if(!launcher.hidden&&launcher.dataset.mode==='home'){
      const clock=launcher.querySelector('.clock-face');
      const day=document.createElement('small');
      day.lang=lang;day.dir=root.dir;
      day.textContent=now.toLocaleDateString(lang,{weekday:'short',month:'short',day:'numeric'});
      clock.replaceChildren(time,day);
    }
    timeUpdate=setTimeout(updateTime,60000-(now.getTime()%60000));
  }

  function phoneLabels(){
    for(const [btn,label] of [
      [home,'الرئيسية|Home|Ana ekran|Accueil|Главный экран'],
      [recent,'التطبيقات الأخيرة|Recent apps|Son uygulamalar|Applications récentes|Недавние приложения'],
      [phoneBack,'رجوع|Back|Geri|Retour|Назад']
    ]){
      btn.title=text(label);
      btn.setAttribute('aria-label',btn.title);
    }
  }
  function resumeScreen(){
    if(launcher.hidden)return;
    launcher.hidden=true;
    launcher.replaceChildren();
    panel.hidden=false;
    live.coach.update();
    $('#captionText').textContent=topics[current].rows[language][0];
    $('#pos').hidden=false;
    glass.setAttribute('aria-label',text(names[app])+' · '+topics[current].rows[language][0]);
    for(const btn of [home,recent])btn.setAttribute('aria-expanded','false');
  }
  function openLauncher(mode){
    toggleTour(false);
    media.minimize();
    live.close(false);
    endTransition();
    panel.hidden=true;
    live.coach.update();
    const grid=document.createElement('div');
    grid.className='app-grid';
    const isHome=mode==='home';
    launcher.dataset.mode=mode;
    launcher.replaceChildren();
    if(isHome){
      const clock=document.createElement('div');
      clock.className='clock-face';clock.dir='ltr';
      launcher.append(clock);
    }
    for(const name of isHome?Object.keys(names):[...recentApps.keys()].reverse()){
      const btn=document.createElement('button'),image=new Image(),label=document.createElement('span');
      const id=isHome?guides[name][0].id:recentApps.get(name);
      const topic=guides[name].find(t=>t.id===id);
      image.alt='';image.draggable=false;
      image.src=appIcon(name);
      btn.type='button';
      btn.title=text(names[name])+(isHome?'':' · '+topic.rows[language][0]);
      btn.setAttribute('aria-label',btn.title);
      btn.dataset.open=name;
      label.textContent=isHome?text(compact[name]):btn.title;
      btn.append(image,label);
      btn.onclick=()=>{glass.focus({preventScroll:true});visit(name,id)};
      grid.append(btn);
    }
    launcher.append(grid);
    launcher.hidden=false;
    home.setAttribute('aria-expanded',String(isHome));
    recent.setAttribute('aria-expanded',String(!isHome));
    $('#pos').hidden=true;
    $('#captionText').textContent=(isHome?home:recent).title;
    glass.setAttribute('aria-label',$('#captionText').textContent);
    updateTime();
  }
  function stepBack(){
    toggleTour(false);
    if(media.minimize())return;
    if(live.close())return;
    if(!launcher.hidden){
      if(launcher.dataset.mode==='recent')openLauncher('home');
      else returnToDownloads($('.back'));
      return;
    }
    // The chat lesson starts inside a conversation. Its parent is the inbox.
    const first=app==='chat'?'inbox':topics[0].id;
    if(panel.contains(document.activeElement))glass.focus({preventScroll:true});
    if(topics[current].id!==first)visit(app,first,-1);
    else openLauncher('home');
  }
  home.onclick=()=>openLauncher('home');
  recent.onclick=()=>launcher.hidden||launcher.dataset.mode!=='recent'?openLauncher('recent'):resumeScreen();
  phoneBack.onclick=stepBack;
  document.addEventListener('visibilitychange',updateTime);
  window.addEventListener('pageshow',updateTime);
  updateTime();
  const advance=delta=>topics[(current+delta+topics.length)%topics.length];
  const tourInterval=5500;
  let tourDeadline=0,speaking=false;
  function scheduleTour(){
    clearTimeout(timer);
    if(!playing||speaking||document.hidden)return;
    const wait=Math.max(350,tourDeadline-performance.now());
    timer=setTimeout(()=>move(1,true),wait);
  }
  document.addEventListener('wow:speaking',({detail})=>{
    speaking=detail.state==='loading'||detail.state==='playing';
    if(!playing)return;
    if(detail.state==='playing'&&Number.isFinite(detail.duration)){
      const duration=Math.max(tourInterval,detail.duration*1000+350);
      tour.style.setProperty('--tour-duration',duration+'ms');
    }
    // Only the actual end of narration releases a long lesson, even if
    // decoding or playback took longer than the estimated duration.
    scheduleTour();
  });
  function toggleTour(active){
    clearTimeout(timer);
    playing=active;
    tour.setAttribute('aria-pressed',String(playing));
    tour.querySelector('span').textContent=text(playing?'إيقاف الجولة|Pause tour|Durdur|Pause|Остановить':'تشغيل الجولة|Start tour|Turu başlat|Visite guidée|Начать обзор');
    tour.querySelector('path').setAttribute('d',playing?'M7 5h3v14H7zm7 0h3v14h-3Z':'M7 4v16l13-8Z');
    tour.setAttribute('aria-label',tour.querySelector('span').textContent);
    tour.classList.remove('running');
    tour.style.removeProperty('--tour-duration');
    if(active){
      tourDeadline=performance.now()+tourInterval;
      void tour.offsetWidth;tour.classList.add('running');
      scheduleTour();
    }
  }

  const sendButton=$('#sendDemo');
  const media=createGuidePlayer({viewport,panel,launcher,icon,text,onReturn:()=>live.coach.update(),pause:()=>toggleTour(false)});
  const live=WowGuide.create({panel,media,navigate:visit,back:stepBack,icon,pause:()=>{if(playing)toggleTour(false)},
    action(label,id){
      sendButton.hidden=!label;
      sendButton.querySelector('span').textContent=label||'';
      sendButton.querySelector('path').setAttribute('d',paths[id==='inbox'?'search':'send']);
    }
  });
  sendButton.onclick=()=>{
    toggleTour(false);resumeScreen();
    media.minimize();live.shortcut();
  };
  let animation;
  function endTransition(){animation?.cancel();animation=null}
  function present(topic,direction){
    endTransition();
    live.render(app,topic.id,lang,language,text,text(names[app]),topics);
    glass.setAttribute('aria-busy','false');
    set('figcaption','جرّب الأزرار داخل الهاتف · بيانات تجريبية|Try the phone controls · Sample data|Düğmeleri deneyin · Örnek veriler|Testez les commandes · Données fictives|Нажимайте кнопки · Демо-данные');
    if(direction && !reduced.matches && root.dataset.wfMotion!=='reduced' && panel.animate){
      const dx=direction*(root.dir==='rtl'?-1:1)*18;
      animation=panel.animate([{transform:'translateX('+dx+'%)',opacity:.55},{transform:'none',opacity:1}],
        {duration:205,easing:'cubic-bezier(.18,.73,.25,1)'});
    }
  }
  // Every lesson is shareable, but a visit to the guide occupies one entry.
  let syncTimer;
  function syncUrl(dest){
    clearTimeout(syncTimer);
    const state={...history.state,wowGuideFromDownloads:fromDownloads};
    try{
      history.replaceState(state,'',dest);
    }catch{
      syncTimer=setTimeout(()=>{
        try{history.replaceState(state,'',dest);previousUrl=location.href}catch{}
      },800);
    }
  }
  function visit(target,id,direction=1,auto=false){
    resumeScreen();
    if(!auto)toggleTour(false);
    const dest=href(target,id);
    if(app===target&&id===topics[current].id){media.minimize();live.close();return}
    syncUrl(dest);
    route(direction,dest);
  }
  function move(by,auto=false){visit(app,advance(by).id,by,auto)}
  function route(direction,dest=location.href){
    previousUrl=location.href;
    const url=new URL(dest),key=url.searchParams.get('app'),code=url.searchParams.get('lang');
    const target=Object.hasOwn(guides,key)?key:'chat';
    const languageChanged=guideLanguages.includes(code)&&code!==lang;
    if(languageChanged){lang=code;language=guideLanguages.indexOf(lang)}
    if(app!==target||languageChanged){
      app=target;topics=guides[app];navigation();
    }
    display(direction,url.hash);
  }
  $('#prevScreen').onclick=()=>move(-1);
  $('#nextScreen').onclick=()=>move(1);
  tour.onclick=()=>{
    if(!playing){playing=true;move(1,true)}else toggleTour(false);
  };
  glass.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();stepBack();return}
    if(e.target!==glass||live.open()||!launcher.hidden||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();move((e.key==='ArrowRight'?1:-1)*(root.dir==='rtl'?-1:1));
  });
  glass.addEventListener('pointerdown',e=>{
    press=null;
    if(!e.isPrimary||e.target.closest('#guidePlayer')||live.open()||!launcher.hidden||!viewport.contains(e.target)||e.target.closest('button,select,label,input,textarea,a'))return;
    press=[e.clientX,e.clientY];
  });
  glass.addEventListener('pointercancel',()=>{press=null});
  glass.addEventListener('pointerup',e=>{
    if(!press||!e.isPrimary)return;
    const dx=e.clientX-press[0],dy=e.clientY-press[1];
    press=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)move((dx>0?1:-1)*(root.dir==='rtl'?1:-1));
  });
  function saveReturn(){
    if(!fromDownloads)return false;
    try{
      sessionStorage.setItem('wow-guide-return',JSON.stringify({app,lang,at:Date.now()}));
      return true;
    }catch{return false}
  }
  let returning=false;
  window.addEventListener('pageshow',()=>{returning=false});
  function returnToDownloads(link){
    if(returning)return;
    returning=true;
    if(saveReturn())history.back();
    else location.replace(link.href);
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('a.center,.suite a,#topics a,#next');
    if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    if(link.classList.contains('center'))return returnToDownloads(link);
    const name=link.dataset.app||app;
    const id=link.hash.slice(1)||guides[name][0].id;
    const fromBottom=link.id==='next';
    visit(name,id,fromBottom||name!==app||topics.findIndex(t=>t.id===id)>=current?1:-1);
    if(fromBottom)(singlePane.matches?glass:question).focus({preventScroll:true});
  });
  function stopWhenHidden(){toggleTour(false);endTransition()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWhenHidden()});
  window.addEventListener('pagehide',()=>{
    stopWhenHidden();
    if(reader.open)reader.close();
    saveReturn();
  });
  function restore(){if(previousUrl!==location.href){
    clearTimeout(syncTimer);
    toggleTour(false);
    route(-1);
  }}
  window.addEventListener('popstate',restore);
  window.addEventListener('hashchange',restore);
  reduced.addEventListener?.('change',stopWhenHidden);
  function display(direction=0,hash=location.hash){
    ++revision;
    media.minimize();
    media.translate();
    live.dispose();
    resumeScreen();
    const found=topics.findIndex(t=>t.id===hash.slice(1));
    current=found<0?0:found;
    const topic=topics[current];
    recentApps.delete(app);
    recentApps.set(app,topic.id);
    const [title,heading,one,two,three,note]=topic.rows[language];
    document.title=heading+' · '+text(names[app]);
    question.textContent=heading;
    set('#audience',roles[topic.audience]);
    $('#step').textContent=(current+1)+' / '+topics.length;
    $('#steps').replaceChildren(...[one,two,three].map(value=>{
      const li=document.createElement('li');li.textContent=value;return li;
    }));
    $('#tip').textContent=note;
    $('#status').textContent='';$('#address').hidden=true;
    $('#play').hidden=topic.id!=='moment';
    $('#try').hidden=topic.id!=='progress';calculate();
    glass.setAttribute('aria-label',text(names[app])+' · '+topics[current].rows[language][0]);
    $('#captionText').textContent=title;
    $('#pos').textContent=(current+1)+' / '+topics.length;
    $('#nextScreen').setAttribute('aria-label',text('التالي|Next|Sonraki|Suite|Далее')+' · '+advance(1).rows[language][0]);
    $('#prevScreen').setAttribute('aria-label',text('السابق|Previous|Önceki|Précédent|Назад')+' · '+advance(-1).rows[language][0]);
    // Start a fresh deadline for every screen, including a muted tour.
    toggleTour(playing);
    $('#tour').title=text('شاهد الأقسام بالتتابع|View topics in order|Konuları sırayla göster|Parcourir les rubriques|Обзор разделов');
    present(topic,direction);
    explain(topic);
    for(const [i,a] of [...$('#topics').children].entries()){
      if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    }
    const next=topics[(current+1)%topics.length];
    $('#next').href=href(app,next.id);
    $('#next span').textContent=text('التالي|Next|Sonraki|Suite|Далее')+' · '+next.rows[language][0];
    $('main').hidden=false;
    live.coach.update();
    $('.meter').style.transform='scaleX('+((current+1)/topics.length)+')';
    const content=$('.copy');
    content.scrollTop=0;
    content.classList.remove('enter');
    void content.offsetWidth;
    content.classList.add('enter');
  }
  $('#share').onclick=async()=>{
    toggleTour(false);
    const link=href(app,topics[current].id),at=revision;
    try{
      await navigator.clipboard.writeText(link);
      if(at===revision)set('#status','تم نسخ الرابط|Link copied|Bağlantı kopyalandı|Lien copié|Ссылка скопирована');
    }catch{
      if(at!==revision)return;
      const field=$('#address');field.value=link;field.hidden=false;field.focus();field.select();
      set('#status','حدّد الرابط وانسخه|Select and copy|Seçip kopyala|Sélectionnez et copiez|Выделите и скопируйте');
    }
  };
  $('#play').onclick=()=>{
    toggleTour(false);media.minimize();resumeScreen();live.close(false);
    $('#page .reward .primary')?.click();
  };
  $('#gain').oninput=()=>{toggleTour(false);calculate()};
  function selectLanguage(next){
    lang=next;language=guideLanguages.indexOf(lang);
    try{localStorage.setItem('wow-download-lang',lang)}catch{}
    syncUrl(href(app,topics[current].id));
    const mode=launcher.hidden?null:launcher.dataset.mode;
    toggleTour(false);previousUrl=location.href;navigation();display(0,'#'+topics[current].id);
    if(mode)openLauncher(mode);
  }
  $('#coachToggle').addEventListener('click',()=>media.minimize());
  const renderCommands=guideCommands({text,selectLanguage,onPause:stopWhenHidden,
    topics:()=>topics,current:()=>current,app:()=>app});
  layout();navigation();display();
  syncUrl(href(app,topics[current].id));
  previousUrl=location.href;
})();
