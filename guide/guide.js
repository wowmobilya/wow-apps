'use strict';
(() => {
  const $ = selector=>document.querySelector(selector);
  const root=document.documentElement;
  const names={
    management:'واو للإدارة|WOW Management|WOW Yönetim|WOW Gestion|WOW Управление',
    chat:'واو شات|WOW CHAT|WOW Sohbet|WOW Chat|WOW Чат',
    accounting:'واو المحاسبة|WOW Accounting|WOW Muhasebe|WOW Comptabilité|WOW Бухгалтерия',
    showroom:'واو المعرض|WOW Showroom|WOW Galeri|WOW Showroom|WOW Салон'
  };
  const compact={management:'الإدارة|Management|Yönetim|Gestion|Управление',chat:'شات|Chat|Sohbet|Chat|Чат',
    accounting:'المحاسبة|Accounting|Muhasebe|Comptabilité|Учёт',showroom:'المعرض|Showroom|Galeri|Showroom|Салон'};
  const roles={
    owner:'لصاحب الشركة|For company owners|Şirket sahibi|Propriétaire|Для владельца',
    worker:'للعامل|For employees|Çalışanlar|Salariés|Для сотрудников',
    team:'للفريق|For the team|Ekip|Pour l’équipe|Для команды'
  };
  const paths={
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
  const app=Object.hasOwn(guides,key)?key:'chat';
  const topics=guides[app];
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
  function navigation() {
    root.lang=lang; root.dir=lang==='ar'?'rtl':'ltr';root.dataset.current=app;
    const download=(source&&app!=='management'?'https://markrobot.wowfurniture.com.tr/wow/':'/')+'?lang='+lang+'#'+app;
    document.querySelectorAll('.center').forEach(a=>a.href=download);
    const name=text(names[app]);
    set('.back span','التنزيل|Download|İndir|Télécharger|Скачать');
    $('.back').setAttribute('aria-label',$('.back span').textContent+' · '+name);
    $('#locale').value=lang;
    $('#locale').setAttribute('aria-label',text('اللغة|Language|Dil|Langue|Язык'));
    $('.suite').setAttribute('aria-label',text('التطبيقات|Applications|Uygulamalar|Applications|Приложения'));
    document.querySelectorAll('.suite a').forEach(a=>{
      const id=a.dataset.app;
      a.href=href(id);
      if(id===app)a.setAttribute('aria-current','page');
      a.setAttribute('aria-label',text(names[id]));
      a.querySelector('.long').textContent=text(names[id]);
      a.querySelector('.short').textContent=text(compact[id]);
    });
    $('#icon').src=app==='chat'?'/wow/chat.webp':'/'+app+'/icon-512.png';
    $('#title').textContent=name;
    set('#category','دليل الاستخدام|User guide|Kullanım kılavuzu|Mode d’emploi|Руководство');
    $('#topics').setAttribute('aria-label',$('#category').textContent+' · '+name);
    $('#topics').replaceChildren(...topics.map(topic=>{
      const a=document.createElement('a');
      a.href=href(app,topic.id);a.append(icon(topic.icon),topic.rows[language][0]);
      return a;
    }));
    $('#pdf').href=app==='chat' && lang==='ar'?'chat/WOW-CHAT-703-AR.pdf':app+'/WOW-'+app+'-'+lang+'.pdf';
    set('#pdf span','الدليل PDF|PDF guide|PDF kılavuzu|Guide PDF|Руководство PDF');
    set('#share span','نسخ رابط الشرح|Copy link|Bağlantıyı kopyala|Copier le lien|Скопировать ссылку');
    $('#address').setAttribute('aria-label',$('#share span').textContent);
    set('#play span','شاهد فتح الظرف|Watch the reveal|Zarfı izle|Voir l’ouverture|Смотреть видео');
    set('#try label','جرّب زيادة الرصيد من 18 نقطة|Try adding to 18 points|18 puana eklemeyi dene|Ajoutez des points à 18|Добавьте к 18 баллам');
    set('figcaption','لقطة توضيحية ببيانات تجريبية|Sample screen in Arabic|Arapça örnek ekran|Exemple d’écran en arabe|Пример экрана на арабском');
  }
  function calculate(){
    const extra=Number($('#gain').value),balance=18+extra;
    const award=(Math.floor(balance/10)-1)*100;
    const fmt=n=>n.toLocaleString(lang);
    const result='+'+fmt(extra)+'  ·  '+fmt(balance)+' '+text('نقطة|points|puan|points|балл.')+'  ·  '+fmt(award)+' '+text('دولار إضافي|USD earned|USD ödül|USD gagnés|долл. награды');
    $('#total').textContent=result;$('#gain').setAttribute('aria-valuetext',result);
  }
  function stopMovie(){
    movie.pause();movie.hidden=true;zoom.hidden=false;
    if(movie.hasAttribute('src')){movie.removeAttribute('src');movie.load();}
  }
  function display(focus=false){
    ++revision;
    stopMovie();
    const found=topics.findIndex(t=>t.id===location.hash.slice(1));
    current=found<0?0:found;
    const topic=topics[current];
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
    zoom.href=screen.src=app+'/'+topic.id+'.png';
    zoom.setAttribute('aria-label',text('تكبير الصورة|Open image|Görseli aç|Agrandir|Увеличить')+' · '+title);
    movie.setAttribute('aria-label',heading);
    for(const [i,a] of [...$('#topics').children].entries()){
      if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    }
    const next=topics[(current+1)%topics.length];
    $('#next').href=href(app,next.id);
    $('#next span').textContent=text('التالي|Next|Sonraki|Suite|Далее')+' · '+next.rows[language][0];
    $('main').hidden=false;
    if(focus){
      question.focus({preventScroll:true});
      if($('aside').getBoundingClientRect().bottom<0||question.getBoundingClientRect().bottom>innerHeight)
        $('main').scrollIntoView({block:'start'});
    }
    const panel=$('.copy');
    panel.classList.remove('enter');
    void panel.offsetWidth;
    panel.classList.add('enter');
  }
  $('#share').onclick=async()=>{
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
    const at=++revision;
    if(!movie.getAttribute('src'))movie.src='chat/WOW-FURNITURE-100.mp4';
    else movie.currentTime=0;
    movie.poster=screen.src;
    movie.hidden=false;zoom.hidden=true;
    movie.scrollIntoView({block:'nearest'});
    try{await movie.play()}catch{
      if(at!==revision)return;
      stopMovie();
      const link=document.createElement('a');
      link.href='chat/WOW-FURNITURE-100.mp4';link.textContent='MP4';
      $('#status').replaceChildren(link);
    }
  };
  $('#gain').oninput=calculate;
  $('#locale').onchange=e=>{
    lang=e.target.value;language=guideLanguages.indexOf(lang);
    try{localStorage.setItem('wow-download-lang',lang)}catch{}
    history.replaceState(null,'',href(app,topics[current].id));
    navigation();display();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)movie.pause()});
  window.addEventListener('pagehide',()=>movie.pause());
  window.addEventListener('hashchange',()=>{
    const code=new URL(location.href).searchParams.get('lang');
    if(guideLanguages.includes(code)&&lang!==code){
      lang=code;language=guideLanguages.indexOf(code);navigation();
    }
    display(true);
  });
  navigation();display();
  history.replaceState(null,'',href(app,topics[current].id));
})();
