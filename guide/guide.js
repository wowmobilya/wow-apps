'use strict';
(() => {
  const $ = selector=>document.querySelector(selector);
  const root=document.documentElement;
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
  const url=new URL(location.href);
  const source=url.searchParams.get('from')==='mark';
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
  const movie=$('#movie'),screen=$('#screen'),zoom=$('#zoom'),question=$('#question');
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
    set('#play span','شاهد فتح الظرف|Watch the reveal|Zarfı izle|Voir l’ouverture|Смотреть видео');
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
  // Coordinates refer to controls in the sample captures, never to a signed-in workspace.
  const targets={
    chat:{
      conversation:[[8,96.5,'send'],[93,4,'inbox']],inbox:[[72,18,'send'],[89,33,'conversation']],
      moment:[[22,19,'play'],[50,80,'progress']],board:[[76,24,'progress']],
      progress:[[77,46,'focus']],manage:[[65,48,'focus']],devices:[[80,82,'focus']],permissions:[[80,58,'focus']]
    },
    accounting:{
      daily:[[17,36,'invoices'],[15,64,'payment'],[45,64,'statement']],
      invoices:[[73,73,'payment']],payment:[[86,75,'focus']],statement:[[83,59,'focus']]
    },
    management:{
      home:[[17,25,'subscription'],[76,61,'access'],[26,61,'devices']],
      subscription:[[52,61,'access']],access:[[77,57,'focus']],devices:[[78,63,'focus']]
    },
    showroom:{
      catalog:[[90,4,'sale'],[61,71,'focus']],sale:[[19,67,'cart'],[20,38,'catalog']],
      cart:[[56,81,'invoice'],[26,10,'catalog'],[72,10,'invoice']],invoice:[[77,81,'focus']]
    }
  };
  const glass=$('.glass'),panel=$('#page'),places=$('#places'),tour=$('#tour');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let playing=false,timer=0,transition=0,departing,animations=[],previousUrl,press;

  const viewport=$('.app-viewport'),launcher=$('#launcher');
  const home=$('#phoneHome'),recent=$('#recentApps'),phoneBack=$('#phoneBack');
  const recentApps=new Map(),trail=[];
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

  // A larger view always stays inside the same device. Never request the visitor's camera.
  let magnified=false,offsetX=0,offsetY=0;
  const zoomLabel='تكبير الشاشة|Zoom in|Yakınlaştır|Agrandir|Увеличить';
  const resetLabel='تصغير الشاشة|Zoom out|Uzaklaştır|Réduire|Уменьшить';
  function viewLabels(){
    const label=text(magnified?resetLabel:zoomLabel);
    zoom.title=label;zoom.setAttribute('aria-label',label);
    zoom.querySelector('path').setAttribute('d','M10 17a7 7 0 1 0 0-14 7 7 0 1 0 0 14M15 15l6 6M7 10h6'+(magnified?'':'M10 7v6'));
    if(magnified)set('figcaption','اسحب لاستكشاف الصورة · انقر للتصغير|Drag to pan · Tap to zoom out|Kaydırarak incele · Dokunarak küçült|Faites glisser · Touchez pour réduire|Перетащите экран · Нажмите для сброса');
    else set('figcaption','اسحب للتنقّل · بيانات تجريبية|Swipe to explore · Arabic demo|Kaydırarak keşfet · Arapça örnek|Balayez pour explorer · Démo en arabe|Листайте экраны · Пример на арабском');
  }
  function pan(x,y){
    offsetX=Math.max(-50,Math.min(50,x));
    offsetY=Math.max(-50,Math.min(50,y));
    screen.style.transform='translate('+offsetX+'%,'+offsetY+'%) scale(2)';
  }
  function resetZoom(){
    press=null;
    magnified=false;
    viewport.classList.remove('magnified','dragging');
    screen.style.removeProperty('transform');places.hidden=false;
    viewLabels();
  }
  function magnify(x,y){
    if(magnified){resetZoom();return}
    if(glass.getAttribute('aria-busy')==='true')return;
    toggleTour(false);resumeScreen();stopMovie();endTransition();
    magnified=true;places.hidden=true;
    viewport.classList.add('magnified');
    pan(2*(50-x),2*(50-y));
    viewLabels();
  }
  zoom.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    magnify(50,50);
  };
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
    $('#captionText').textContent=topics[current].rows[language][0];
    $('#pos').hidden=false;
    glass.setAttribute('aria-label',screen.alt);
    for(const btn of [home,recent])btn.setAttribute('aria-expanded','false');
  }
  function openLauncher(mode){
    if(demonstrating){
      cancelDemo();
      screen.src=app+'/'+topics[current].id+'.png';
      screen.alt=text(names[app])+' · '+topics[current].rows[language][0];
      demoLabel();
      hotspots(topics[current]);
    }
    toggleTour(false);
    resetZoom();
    stopMovie();
    endTransition();
    panel.hidden=true;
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
      image.src=isHome?appIcon(name):name+'/'+id+'.png';
      btn.type='button';
      btn.title=text(names[name])+(isHome?'':' · '+topic.rows[language][0]);
      btn.setAttribute('aria-label',btn.title);
      btn.dataset.open=name;
      label.textContent=text(compact[name]);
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
    if(magnified){resetZoom();return}
    if(!launcher.hidden){resumeScreen();return}
    if(!movie.hidden){stopMovie();return}
    if(topics[current].id==='inbox'&&demoStep){sendButton.click();return}
    const previous=trail.pop();
    if(previous)visit(previous.app,previous.id,-1,false,true);
    else openLauncher('home');
  }
  home.onclick=()=>openLauncher('home');
  recent.onclick=()=>launcher.hidden||launcher.dataset.mode!=='recent'?openLauncher('recent'):resumeScreen();
  phoneBack.onclick=stepBack;
  document.addEventListener('visibilitychange',updateTime);
  window.addEventListener('pageshow',updateTime);
  updateTime();
  const advance=delta=>topics[(current+delta+topics.length)%topics.length];
  function toggleTour(active){
    clearTimeout(timer);
    playing=active;
    tour.setAttribute('aria-pressed',String(playing));
    tour.querySelector('span').textContent=text(playing?'إيقاف الجولة|Pause tour|Durdur|Pause|Остановить':'تشغيل الجولة|Start tour|Turu başlat|Visite guidée|Начать обзор');
    tour.querySelector('path').setAttribute('d',playing?'M7 5h3v14H7zm7 0h3v14h-3Z':'M7 4v16l13-8Z');
    tour.classList.remove('running');
    if(active){
      void tour.offsetWidth;tour.classList.add('running');
      timer=setTimeout(()=>move(1,true),5500);
    }
  }
  function endTransition(){
    for(const a of animations)a.cancel();
    animations=[];departing?.remove();departing=null;
    panel.style.removeProperty('transform');
    panel.style.removeProperty('opacity');
  }
  function slide(el,from,to,opacity){
    const frames=['translateX('+from+'%)','translateX('+to+'%)'];
    if(window.Motion?.animate) {
      const clip=Motion.animate(el,{transform:frames,opacity},{duration:.34,ease:[.19,.73,.2,1]});
      animations.push({cancel:()=>clip.stop()});
    }else if(el.animate){
      animations.push(el.animate({transform:frames,opacity},{duration:340,easing:'cubic-bezier(.19,.73,.2,1)'}));
    }
  }

  const sendButton=$('#sendDemo');
  let demoStep=0,demoEpoch=0,sampleTimer,demonstrating=false;
  function demoLabel(){
    const id=topics[current].id;
    sendButton.hidden=app!=='chat'||!['conversation','inbox'].includes(id);
    sendButton.setAttribute('aria-disabled',String(demonstrating));
    const search=demoStep?'مسح البحث|Clear search|Aramayı temizle|Effacer la recherche|Сбросить поиск':'جرّب البحث عن سامر|Find Samer|Samer’i ara|Chercher Samer|Найти Самера';
    const send=demoStep===2?'إعادة التجربة|Replay demo|Tekrar dene|Rejouer|Повторить':'جرّب إرسال الرسالة|Try sending|Göndermeyi dene|Simuler l’envoi|Попробовать отправку';
    set('#sendDemo span',id==='inbox'?search:send);
    $('#sendDemo path').setAttribute('d',id==='inbox'?paths.search:'M3 4l18 8-18 8 3-8zm3 8h15');
  }
  function cancelDemo(){
    clearTimeout(sampleTimer);
    demoEpoch++;
    panel.classList.remove('typing');
    demonstrating=false;
    demoStep=0;
    screen.classList.remove('sample-arrives');
  }
  async function sampleFrame(file,step,epoch){
    const image=new Image();
    image.src='chat/'+file+'.png';
    try{await image.decode()}catch{
      if(epoch===demoEpoch){
        demonstrating=false;panel.classList.remove('typing');demoLabel();
        set('#status','تعذّر عرض المثال. أعد المحاولة.|Could not load. Try again.|Yeniden deneyin.|Réessayez.|Попробуйте ещё раз.');
      }
      return false;
    }
    if(epoch!==demoEpoch)return false;
    demoStep=step;
    panel.classList.toggle('typing',file==='sent');
    screen.src=image.src;
    screen.classList.remove('sample-arrives');
    void screen.offsetWidth;
    screen.classList.add('sample-arrives');
    demonstrating=step===1&&topics[current].id==='conversation';
    demoLabel();
    hotspots(topics[current]);
    const description={
      sent:'وصلت الرسالة في المثال · سامر يكتب…|Demo delivered · Samer is typing…|Örnek iletildi · Samer yazıyor…|Exemple remis · Samer écrit…|Пример доставлен · Самер печатает…',
      reply:'ردّ سامر · تمّ تأكيد الموعد|Samer confirmed the time|Samer saati doğruladı|Samer a confirmé l’heure|Самер подтвердил время',
      'inbox-search':'نتيجة واحدة · سامر حسن|One result · Samer Hassan|Bir sonuç · Samer Hassan|Un résultat · Samer Hassan|Один результат · Самер Хасан'
    }[file];
    if(description){
      set('#captionText',description);
      screen.alt=text(description);
    }else{
      $('#captionText').textContent=topics[current].rows[language][0];
      screen.alt=text(names[app])+' · '+$('#captionText').textContent;
    }
    glass.setAttribute('aria-label',screen.alt);
    return true;
  }
  sendButton.onclick=async()=>{
    if(demonstrating||sendButton.hidden||glass.getAttribute('aria-busy')==='true')return;
    toggleTour(false);resumeScreen();resetZoom();endTransition();
    viewport.scrollIntoView({block:'nearest'});
    const epoch=++demoEpoch;
    demonstrating=true;demoLabel();
    if(topics[current].id==='inbox'){
      await sampleFrame(demoStep?'inbox':'inbox-search',demoStep?0:1,epoch);
      return;
    }
    if(demoStep===2){
      if(!await sampleFrame('conversation',0,epoch))return;
      demonstrating=true;demoLabel();
    }
    const reducedMotion=reduced.matches||root.dataset.wfMotion==='reduced';
    if(reducedMotion){await sampleFrame('reply',2,epoch);return}
    const send=async()=>{
      if(!await sampleFrame('sent',1,epoch)||epoch!==demoEpoch)return;
      sampleTimer=setTimeout(()=>sampleFrame('reply',2,epoch),1250);
    };
    sampleTimer=setTimeout(send,130);
  };

  function hotspots(topic){
    places.replaceChildren();
    let points=targets[app][topic.id]||[];
    if(topic.id==='conversation'&&demoStep)points=points.filter(p=>p[2]!=='send');
    if(topic.id==='inbox'&&demoStep)points=[[9,18,'send'],[89,33,'conversation']];
    for(const [x,y,action] of points){
      const btn=document.createElement('button');
      btn.type='button';
      if(action==='send'||(topic.id==='conversation'&&action==='inbox'))btn.className='control-hint';
      btn.style.left=x+'%';btn.style.top=y+'%';
      btn.title=action==='focus'?text(zoomLabel):action==='send'?sendButton.textContent:action==='play'?$('#play').textContent:topics.find(t=>t.id===action).rows[language][0];
      btn.setAttribute('aria-label',btn.title);
      btn.onclick=()=>{
        glass.focus({preventScroll:true});
        if(action==='focus'){magnify(x,y);return}
        if(action==='send'){sendButton.click();return}
        if(action==='play')$('#play').click();else visit(app,action,1);
      };
      places.append(btn);
    }
  }
  async function present(topic,direction){
    const epoch=++transition;
    endTransition();
    places.replaceChildren();
    const src=app+'/'+topic.id+'.png';
    zoom.href=src;
    const animate=direction&&!document.hidden&&!reduced.matches&&root.dataset.wfMotion!=='reduced'&&screen.naturalWidth;
    if(animate){
      departing=screen.cloneNode(false);
      departing.removeAttribute('id');departing.alt='';departing.className='departing';
      viewport.append(departing);
    }
    screen.src=src;
    glass.setAttribute('aria-busy','true');
    try{await screen.decode()}catch{
      if(epoch===transition){endTransition();glass.setAttribute('aria-busy','false');toggleTour(false);
        set('#status','تعذّر عرض الصورة. أعد تحميل الدليل.|Image unavailable. Reload the guide.|Görsel yüklenemedi. Sayfayı yenile.|Image indisponible. Rechargez le guide.|Обновите страницу, чтобы загрузить изображение.')}
      return;
    }
    if(epoch!==transition)return;
    glass.setAttribute('aria-busy','false');
    hotspots(topic);
    if(departing){
      const sign=direction*(root.dir==='rtl'?-1:1);
      slide(departing,0,-30*sign,[1,0]);
      slide(panel,sign*90,0,[.8,1]);
      setTimeout(()=>{if(epoch===transition)endTransition()},355);
    }
    if(playing)toggleTour(true);
  }
  function visit(target,id,direction=1,auto=false,back=false){
    resumeScreen();
    if(!auto)toggleTour(false);
    const dest=href(target,id);
    if(dest===location.href){resetZoom();return}
    if(!back){
      trail.push({app,id:topics[current].id});
      if(trail.length>40)trail.shift();
    }
    try{
      if(auto)history.replaceState(null,'',dest);else history.pushState(null,'',dest);
    }catch{
      toggleTour(false);
      location.assign(dest);
      return;
    }
    route(direction);
  }
  function move(by,auto=false){visit(app,advance(by).id,by,auto)}
  function route(direction){
    previousUrl=location.href;
    const url=new URL(location.href),key=url.searchParams.get('app'),code=url.searchParams.get('lang');
    const target=Object.hasOwn(guides,key)?key:'chat';
    const languageChanged=guideLanguages.includes(code)&&code!==lang;
    if(languageChanged){lang=code;language=guideLanguages.indexOf(lang)}
    if(app!==target||languageChanged){
      app=target;topics=guides[app];navigation();
    }
    display(direction);
  }
  $('#prevScreen').onclick=()=>move(-1);
  $('#nextScreen').onclick=()=>move(1);
  tour.onclick=()=>{
    if(!playing){stopMovie();toggleTour(true);move(1,true)}else toggleTour(false);
  };
  glass.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();stepBack();return}
    if(magnified&&e.key.startsWith('Arrow')){
      e.preventDefault();
      pan(offsetX+(e.key==='ArrowLeft'?15:e.key==='ArrowRight'?-15:0),offsetY+(e.key==='ArrowUp'?15:e.key==='ArrowDown'?-15:0));return;
    }
    if(!movie.hidden||!launcher.hidden||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();move((e.key==='ArrowRight'?1:-1)*(root.dir==='rtl'?-1:1));
  });
  glass.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||!movie.hidden||!launcher.hidden||!viewport.contains(e.target)||e.target.closest('button'))return;
    press=[e.clientX,e.clientY,offsetX,offsetY,false];glass.setPointerCapture(e.pointerId);
  });

  function releaseTouch(){
    press=null;
    viewport.classList.remove('dragging');
  }
  glass.addEventListener('pointermove',e=>{
    if(!magnified||!press||!e.isPrimary)return;
    const dx=e.clientX-press[0],dy=e.clientY-press[1];
    if(Math.hypot(dx,dy)>5)press[4]=true;
    if(press[4]){
      viewport.classList.add('dragging');
      pan(press[2]+100*dx/viewport.clientWidth,press[3]+100*dy/viewport.clientHeight);
    }
  });
  glass.addEventListener('pointercancel',releaseTouch);
  glass.addEventListener('lostpointercapture',releaseTouch);
  glass.addEventListener('pointerup',e=>{
    if(!press||!e.isPrimary)return;
    const dx=e.clientX-press[0],dy=e.clientY-press[1],moved=press[4];
    releaseTouch();
    if(demonstrating&&Math.hypot(dx,dy)<7)return;
    if(!moved&&Math.hypot(dx,dy)<7){
      const bounds=viewport.getBoundingClientRect();
      magnify(100*(e.clientX-bounds.x)/bounds.width,100*(e.clientY-bounds.y)/bounds.height);
    }else if(!magnified&&Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)*1.4)move((dx>0?1:-1)*(root.dir==='rtl'?1:-1));
  });
  document.addEventListener('click',e=>{
    const link=e.target.closest('.suite a,#topics a,#next');
    if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    const name=link.dataset.app||app;
    const id=link.hash.slice(1)||guides[name][0].id;
    const fromBottom=link.id==='next';
    visit(name,id,fromBottom||name!==app||topics.findIndex(t=>t.id===id)>=current?1:-1);
    if(fromBottom){question.focus({preventScroll:true});$('figure').scrollIntoView({block:'nearest'})}
  });
  function stopWhenHidden(){movie.pause();toggleTour(false);endTransition()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWhenHidden()});
  window.addEventListener('pagehide',stopWhenHidden);
  function restore(){if(previousUrl!==location.href){
    toggleTour(false);
    const last=trail.at(-1);
    if(last&&href(last.app,last.id)===location.href)trail.pop();
    else trail.length=0;
    route(-1);
  }}
  window.addEventListener('popstate',restore);
  window.addEventListener('hashchange',restore);
  reduced.addEventListener?.('change',stopWhenHidden);
  function stopMovie(){
    movie.pause();movie.hidden=true;panel.hidden=false;
    if(movie.hasAttribute('src')){movie.removeAttribute('src');movie.load();}
  }
  function display(direction=0){
    ++revision;
    cancelDemo();
    resetZoom();
    resumeScreen();
    stopMovie();
    const found=topics.findIndex(t=>t.id===location.hash.slice(1));
    current=found<0?0:found;
    const topic=topics[current];
    demoLabel();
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
    screen.alt=text(names[app])+' · '+title;
    glass.setAttribute('aria-label',screen.alt);
    $('#captionText').textContent=title;
    $('#pos').textContent=(current+1)+' / '+topics.length;
    $('#nextScreen').setAttribute('aria-label',text('التالي|Next|Sonraki|Suite|Далее')+' · '+advance(1).rows[language][0]);
    $('#prevScreen').setAttribute('aria-label',text('السابق|Previous|Önceki|Précédent|Назад')+' · '+advance(-1).rows[language][0]);
    if(!playing)toggleTour(false);
    $('#tour').title=text('شاهد الأقسام بالتتابع|View topics in order|Konuları sırayla göster|Parcourir les rubriques|Обзор разделов');
    present(topic,direction);
    explain(topic);
    movie.setAttribute('aria-label',heading);
    for(const [i,a] of [...$('#topics').children].entries()){
      if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    }
    const next=topics[(current+1)%topics.length];
    $('#next').href=href(app,next.id);
    $('#next span').textContent=text('التالي|Next|Sonraki|Suite|Далее')+' · '+next.rows[language][0];
    $('main').hidden=false;
    const content=$('.copy');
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
  $('#play').onclick=async()=>{
    toggleTour(false);resumeScreen();resetZoom();endTransition();
    const at=++revision;
    if(!movie.getAttribute('src'))movie.src='chat/WOW-FURNITURE-100.mp4';
    else movie.currentTime=0;
    movie.poster=screen.src;
    movie.hidden=false;panel.hidden=true;
    movie.scrollIntoView({block:'nearest'});
    try{await movie.play()}catch{
      if(at!==revision)return;
      stopMovie();
      const link=document.createElement('a');
      link.href='chat/WOW-FURNITURE-100.mp4';link.textContent='MP4';
      $('#status').replaceChildren(link);
    }
  };
  $('#gain').oninput=()=>{toggleTour(false);calculate()};
  function selectLanguage(next){
    lang=next;language=guideLanguages.indexOf(lang);
    try{localStorage.setItem('wow-download-lang',lang)}catch{}
    history.replaceState(null,'',href(app,topics[current].id));
    toggleTour(false);previousUrl=location.href;navigation();display();
  }
  const renderCommands=guideCommands({text,selectLanguage,onPause:stopWhenHidden,
    topics:()=>topics,current:()=>current,app:()=>app});
  navigation();display();
  history.replaceState(null,'',href(app,topics[current].id));
  previousUrl=location.href;
})();
