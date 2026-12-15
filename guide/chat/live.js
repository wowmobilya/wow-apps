'use strict';
WowGuide.register('chat', ctx=>{
  const {id,s,state,t,lang,el,button,glyph,icon,toast,go,popup,close,refresh,shortcut,onLeave}=ctx;
  if(id==='devices')return WowGuide.devices({...ctx,s:state('management')});

  const block=(cls,...children)=>el('div',{class:cls},...children);
  const card=(...args)=>block('card',...args),stack=(...args)=>block('stack',...args);
  const msg=value=>el('p',{class:'muted small'},value);
  const count=n=>n.toLocaleString(lang);
  const dollar=n=>ctx.money(n,'USD');
  const people=[
    t('سامر حسن|Samer Hassan|Samer Hassan|Samer Hassan|Самер Хасан'),
    t('يوسف علي|Yusuf Ali|Yusuf Ali|Youssef Ali|Юсуф Али'),
    t('عمر نور|Omar Nour|Ömer Nur|Omar Nour|Омар Нур'),
    t('أحمد خالد|Ahmed Khaled|Ahmed Halid|Ahmed Khaled|Ахмед Халед')
  ];
  const avatar=i=>el('span',{class:'avatar tone'+i,'aria-hidden':true},people[i].split(' ').map(x=>x[0]).join(''));
  const person=(i,detail)=>block('person',avatar(i),block('identity',el('strong',{},people[i]),detail&&msg(detail)));
  const all=t('الكل|All|Tümü|Toutes|Все');
  const none=t('لا توجد نتائج|No results|Sonuç yok|Aucun résultat|Нет результатов');
  const cancel=t('إلغاء|Cancel|İptal|Annuler|Отмена');
  const send=t('إرسال|Send|Gönder|Envoyer|Отправить');
  const video=t('مكالمة فيديو|Video call|Görüntülü arama|Appel vidéo|Видеозвонок');
  const voice=t('مكالمة صوتية|Voice call|Sesli arama|Appel audio|Аудиозвонок');
  const photo=t('صورة|Photo|Fotoğraf|Photo|Фото');
  const audio=t('رسالة صوتية|Voice message|Sesli mesaj|Message vocal|Голосовое сообщение');
  const boarding=t('الترتيب|Ranking|Sıralama|Classement|Рейтинг');
  const profile=t('ملفي ومكافآتي|My rewards|Ödüllerim|Mes récompenses|Мои награды');
  const points=t('نقطة|pts|puan|pts|балл.');
  const initial=[
    t('متى نحمّل الأريكة؟|When do we load the sofa?|Kanepeyi ne zaman yükleyeceğiz?|On charge le canapé quand ?|Когда грузим диван?'),
    t('تم تجهيز الطلب|The order is ready|Sipariş hazır|Commande prête|Заказ готов'),
    t('أرسلت الفاتورة|Invoice sent|Faturayı gönderdim|Facture envoyée|Счёт отправлен')
  ];
  const preset=t('بكرا الساعة ١٠ صباحًا|Tomorrow at 10 am.|Yarın sabah saat 10’da.|Demain à 10 h.|Завтра в 10 утра');
  const reply=t('تمام، شكرًا لك!|Got it, thanks!|Tamam, teşekkürler!|Entendu, merci !|Хорошо, спасибо!');
  s.peer??=0;s.threads??=[[],[],[]];s.drafts??={};
  const peer=s.peer;
  function last(i){
    const entry=s.threads[i].at(-1);
    if(!entry)return initial[i];
    return entry.kind==='photo'?photo:entry.kind==='audio'?audio:entry.preset?preset:entry.text||reply;
  }
  if(id==='inbox'){
    const label=t('بحث في المحادثات|Search chats|Sohbetlerde ara|Rechercher une discussion|Поиск чатов');
    const search=el('input',{'data-guide':'find-peer',type:'search',placeholder:label,'aria-label':label,value:s.q||'',oninput:()=>{s.q=search.value;list()}});
    const clear=glyph(t('مسح البحث|Clear search|Aramayı temizle|Effacer la recherche|Очистить поиск'),()=>{
      s.q=search.value='';list();search.focus();
    },'close','soft');
    const rows=stack();
    const unread=t('غير مقروءة|Unread|Okunmamış|Non lues|Непрочитанные');
    s.unread??=[false,true,true];
    const filters=[all,unread].map((name,i)=>button(name,()=>{
      s.unreadOnly=!!i;
      if(!i)s.q=search.value='';
      list();
      if(!i)toast(t('كل المحادثات|All chats|Tüm sohbetler|Toutes les discussions|Все чаты')+' · '+count(rows.childElementCount));
    }));
    filters[0].dataset.guide='all-chats';
    function list(){
      filters.forEach((b,i)=>{b.className=!!i===!!s.unreadOnly?'active':'soft';b.setAttribute('aria-pressed',!!i===!!s.unreadOnly)});
      clear.hidden=!search.value;rows.replaceChildren();
      const q=search.value.trim().toLocaleLowerCase(lang);
      for(const i of [0,1,2]){
        if((s.unreadOnly&&!s.unread[i])||![people[i],['سامر حسن','يوسف علي','عمر نور'][i],['Samer Hassan','Yusuf Ali','Omar Nour'][i]].some(n=>n.toLocaleLowerCase(lang).includes(q)))continue;
        const row=button(person(i,last(i)),()=>{s.peer=i;s.unread[i]=false;s.q='';s.unreadOnly=false;go('conversation')},'contact');
        row.dataset.guide='open-peer';
        if(s.unread[i])row.append(el('span',{class:'unread','aria-label':unread},count(1)));
        rows.append(row);
      }
      if(!rows.children.length)rows.append(msg(none),button(all,()=>{s.q=search.value='';s.unreadOnly=false;list()},'soft'));
    }
    list();
    shortcut(t('جرّب البحث عن سامر|Find Samer|Samer’i bul|Trouver Samer|Найти Самера'),()=>{
      s.q=search.value=people[0].split(' ')[0];s.unreadOnly=false;list();search.focus();
    });
    return stack(block('search-box',search,clear),block('row',filters),rows,button(profile,()=>go('progress'),'soft','badge'));
  }
  if(id==='conversation'){
    const thread=s.threads[peer];
    const chat=block('bubbles');
    chat.setAttribute('role','log');
    chat.setAttribute('aria-label',people[peer]);
    const input=el('input',{'data-guide':'compose',type:'text',maxlength:300,dir:'auto',autocomplete:'off',
      'aria-label':t('رسالة|Message|Mesaj|Message|Сообщение'),value:s.drafts[peer]??(peer===0?preset:''),
      placeholder:t('اكتب رسالة|Message|Mesaj yaz|Message|Сообщение'),
      oninput:()=>{s.drafts[peer]=input.value;syncComposer()},onkeydown:e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit()}}});
    const sofa=()=>el('img',{src:'showroom/wow-sofa-villa.webp',alt:photo});
    let player;
    const stopAudio=()=>{player?.stop();player=undefined};
    const sampleAudio=()=>{
      // A generated three-second sound sample. No recording, autoplay or remote voice.
      const b=button('▶  0:03',()=>{
        if(player?.b===b){stopAudio();return}
        stopAudio();
        const Engine=window.AudioContext||window.webkitAudioContext;
        const failure=()=>toast(t('الصوت غير متاح في المتصفح|Audio unavailable|Ses kullanılamıyor|Audio indisponible|Аудио недоступно'));
        if(!Engine){failure();return}
        let engine;
        try{engine=new Engine()}catch{failure();return}
        const bar=el('progress',{max:3,value:0,'aria-label':audio});
        b.after(bar);b.setAttribute('aria-pressed','true');
        const stop=()=>{
          clearInterval(timer);bar.remove();b.textContent='▶  0:03';b.setAttribute('aria-pressed','false');
          engine.close().catch(()=>{});
        };
        const timer=setInterval(()=>{
          if(!b.isConnected||engine.currentTime>=3||document.hidden){stopAudio();return}
          bar.value=engine.currentTime;b.textContent='▮▮  0:0'+Math.ceil(3-engine.currentTime);
        },90);
        player={b,stop};
        engine.resume().catch(()=>{if(player?.b===b)stopAudio();failure()});
        [392,523,659,784,659,523].forEach((pitch,i)=>{
          const oscillator=engine.createOscillator(),gain=engine.createGain(),at=i*.44;
          oscillator.frequency.value=pitch;oscillator.connect(gain);gain.connect(engine.destination);
          gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.13,at+.025);
          gain.gain.exponentialRampToValueAtTime(.0001,at+.7);oscillator.start(at);oscillator.stop(at+.72);
        });
      },'soft');
      b.setAttribute('aria-label',audio);return b;
    };
    function bubble(value,mine,time){
      chat.append(block('bubble'+(mine?' mine':''),el('div',{dir:'auto'},value),el('small',{dir:'ltr'},time,mine?' ✓✓':'')));
    }
    function paint(){
      chat.replaceChildren(el('span',{class:'day'},t('اليوم|Today|Bugün|Aujourd’hui|Сегодня')));
      bubble(t('صباح الخير!|Good morning!|Günaydın!|Bonjour !|Доброе утро!'),false,'09:12');
      bubble(t('صباح النور، أنا في المعرض|Morning, I’m at the showroom.|Günaydın, mağazadayım.|Bonjour, je suis au showroom.|Доброе утро, я в салоне.'),true,'09:13');
      bubble(initial[peer],false,'09:14');
      for(const entry of thread){
        const value=entry.kind==='photo'?sofa():entry.kind==='audio'?sampleAudio():entry.preset?preset:entry.text||reply;
        bubble(value,!!entry.mine,entry.time);
      }
      if(thread.at(-1)?.mine)chat.append(block('bubble dots','•••'));
      chat.scrollTop=chat.scrollHeight;
    }
    let timer;
    const stamp=()=>new Date().toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit',hour12:false});
    function finish(){
      clearTimeout(timer);
      if(thread.at(-1)?.mine)thread.push({time:stamp()});
    }
    function add(entry){
      stopAudio();close();finish();
      thread.push({...entry,mine:true,time:stamp()});paint();
      timer=setTimeout(()=>{finish();paint()},850);
    }
    function submit(){
      const value=input.value.trim();
      if(!value){input.focus();return}
      s.drafts[peer]=input.value='';syncComposer();
      add(value===preset?{preset:true}:{text:value});
    }
    onLeave(()=>{stopAudio();finish()});
    shortcut(t('جرّب الإرسال|Try sending|Göndermeyi dene|Essayer l’envoi|Пример отправки'),()=>{
      if(!input.value.trim()){input.value=preset;s.drafts[peer]=undefined;syncComposer();input.focus();return}
      submit();
    });
    function call(isVideo){
      let muted=false,camera=isVideo;
      const status=msg('');
      const mute=button('',()=>{muted=!muted;update()},'soft');
      const cam=button('',()=>{camera=!camera;update()},'soft');
      const preview=block('call-preview',avatar(peer));
      function update(){
        mute.replaceChildren(icon('mic'),t(muted?'تشغيل الصوت|Unmute|Sesi aç|Réactiver|Включить звук':'كتم|Mute|Sessiz|Couper|Без звука'));
        cam.replaceChildren(icon('video'),t(camera?'أوقف الفيديو|Video off|Kapat|Sans vidéo|Выкл. видео':'شغّل الفيديو|Video on|Aç|Avec vidéo|Вкл. видео'));
        status.textContent=t('مكالمة تجريبية|Simulated call|Örnek arama|Appel simulé|Демо-звонок')+(muted?' · '+t('مكتوم|Muted|Sessiz|Micro coupé|Без звука'):'');
        preview.replaceChildren(camera?sofa():avatar(peer));
      }
      update();
      popup(people[peer],preview,status,block('grid2',mute,cam),button(t('إنهاء|End call|Bitir|Raccrocher|Завершить'),close,'danger','call'));
    }
    const attach=()=>popup(photo,sofa(),button(send,()=>add({kind:'photo'}),'primary','send'));
    const emojis=()=>popup(t('تعابير|Emoji|Emojiler|Émojis|Эмодзи'),block('grid3',['🙂','👍','👏','🤝','😊','🎉'].map(face=>button(face,()=>{
      input.value=(input.value+face).slice(0,300);s.drafts[peer]=input.value;syncComposer();close();input.focus();
    },'soft'))));
    const mic=()=>popup(audio,msg(t('نغمة تجريبية بدون تشغيل الميكروفون|Sample melody · Microphone off|Örnek melodi · Mikrofon kapalı|Mélodie de test · Micro inactif|Демо-мелодия · Микрофон выключен')),sampleAudio(),
      button(send,()=>add({kind:'audio'}),'primary','send'),button(cancel,close,'soft'));
    const searchLabel=t('بحث في الرسائل|Search messages|Mesajlarda ara|Rechercher des messages|Поиск сообщений');
    function find(){
      const rows=stack();
      const field=el('input',{type:'search',placeholder:searchLabel,'aria-label':searchLabel,oninput:render});
      function render(){
        const q=field.value.trim().toLocaleLowerCase(lang);
        const matches=[...chat.querySelectorAll('.bubble:not(.dots)')].filter(node=>node.textContent.toLocaleLowerCase(lang).includes(q));
        rows.replaceChildren(...matches.map(node=>button(node.firstElementChild.textContent||photo,()=>{
          close();node.scrollIntoView({block:'nearest'});node.classList.add('found');
          setTimeout(()=>node.classList.remove('found'),1600);
        },'soft')));
        if(!matches.length)rows.append(msg(none));
      }
      popup(searchLabel,field,rows);render();field.focus();
    }
    const sendButton=glyph(send,submit,'send','primary mirror','send'),voiceButton=glyph(audio,mic,'mic','primary');
    function syncComposer(){sendButton.hidden=!input.value.trim();voiceButton.hidden=!sendButton.hidden}
    syncComposer();
    const result=block('thread',block('chat-head',button(person(peer,t('متصل|Online|Çevrimiçi|En ligne|В сети')),
      ()=>popup(people[peer],person(peer),button(voice,()=>call(false),'soft','call'),button(video,()=>call(true),'soft','video')),'contact','','identity'),
      glyph(video,()=>call(true),'video'),glyph(voice,()=>call(false),'call')),chat,
      block('composer',block('row',glyph(searchLabel,find,'search'),glyph(photo,attach,'camera'),glyph(t('تعابير|Emoji|Emoji|Émojis|Эмодзи'),emojis,'smile')),
        block('row',input,sendButton,voiceButton)));
    paint();requestAnimationFrame(()=>{chat.scrollTop=chat.scrollHeight});
    return result;
  }
  if(id==='permissions'){
    const names=[t('الإشعارات|Notifications|Bildirimler|Notifications|Уведомления'),t('الكاميرا|Camera|Kamera|Caméra|Камера'),t('الميكروفون|Microphone|Mikrofon|Microphone|Микрофон')];
    s.permissions??=[null,null,null];s.selected??=[true,true,true];
    const ask=t('طلب المحدّد|Request selected|Seçilenleri iste|Demander la sélection|Запросить выбранные');
    const allow=t('سماح|Allow|İzin ver|Autoriser|Разрешить'),deny=t('رفض|Deny|Reddet|Refuser|Отклонить');
    function next(queue){
      if(!queue.length){refresh();return}
      const i=queue.shift();
      const choose=v=>{s.permissions[i]=v;s.selected[i]=false;next(queue)};
      popup(names[i],msg(t('تجربة فقط، لا تتغير إعدادات الهاتف.|Demo only. Device settings stay unchanged.|Yalnızca demo. Ayarlar değişmez.|Simulation sans modifier le téléphone.|Демо без изменения настроек телефона.')),
        button(allow,()=>choose(true),'primary','check','permission-'+i),button(deny,()=>choose(false),'soft','','permission-'+i));
    }
    return stack(card(names.map((name,i)=>el('label',{},el('input',{'data-guide':'pick-permission',type:'checkbox',checked:s.selected[i],onchange:e=>{s.selected[i]=e.target.checked}}),
      icon(['bell','camera','mic'][i]),name,s.permissions[i]!=null&&el('small',{},s.permissions[i]?allow:deny)))),
      button(ask,()=>{
        const queue=[0,1,2].filter(i=>s.selected[i]);
        if(!queue.length){toast(t('حدّد إذنًا أولًا|Select a permission|Bir izin seç|Choisissez une autorisation|Выберите разрешение'));return}
        next(queue);
      },'primary','','request'),
      button(t('لاحقًا|Later|Daha sonra|Plus tard|Позже'),()=>go('inbox'),'soft'),
      button(t('إعادة التجربة|Try again|Tekrar dene|Réessayer|Повторить'),()=>{delete s.permissions;delete s.selected;refresh()},'soft','reset'));
  }

  // Points are illustrative. Keep a high-water mark so a restored point cannot pay twice.
  s.balances??=[24,15,15,18];s.earned??=[2,1,1,1];s.history??=[];s.enabled??=true;
  const score=i=>count(s.balances[i])+' '+points;
  const rank=i=>1+s.balances.filter(n=>n>s.balances[i]).length;
  const awards=n=>Math.max(0,Math.floor(n/10));
  const reason=t('تجهيز الطلب في موعده|Order prepared on time|Sipariş zamanında hazır|Commande préparée à temps|Заказ подготовлен вовремя');
  const history=t('عرض السجل|View history|Geçmişi gör|Historique|История');
  const open=t('افتح ظرفك|Open envelope|Zarfı aç|Ouvrir l’enveloppe|Открыть конверт');
  const active=t('تفعيل المكافآت|Enable rewards|Ödülleri etkinleştir|Activer les récompenses|Включить награды');
  const log=i=>popup(history,person(i,score(i)),s.history.filter(h=>h.i===i).map(h=>card(el('strong',{},(h.delta>0?'+':'')+count(h.delta)+' '+points),msg(h.reason||reason),h.bonus>0&&el('bdi',{class:'price'},dollar(h.bonus)))),
    i===3?button(open+' · '+dollar(100),()=>go('moment'),'soft','mail'):msg(t('المكافآت المكتسبة|Earned rewards|Kazanılan ödüller|Primes gagnées|Получено наград')+' · '+dollar(s.earned[i]*100)));
  if(id==='moment'){
    const show=()=>{s.opened=true;refresh()};
    const pocket=block('pocket',block('letter',el('img',{src:'/assets/wow-furniture-logo.svg',alt:'WOW FURNITURE'}),el('strong',{},people[3])));
    const envelope=block('envelope'+(s.opened?' opened':''),block('wallet',block('liner'),
      el('img',{class:'note',src:'chat/wow-reward-100.jpg',alt:''}),pocket,block('flap')));
    return stack(block('reward',envelope,
      el('strong',{class:'sum'},dollar(100)),el('p',{},reason),button(s.opened?t('إعادة العرض|Replay|Tekrar izle|Revoir|Повторить'):open,show,'primary wide','mail','open-envelope')),
      card(block('between',msg(t('المتبقي للصرف|Pending payout|Ödenecek|Reste à payer|К выплате')),el('bdi',{class:'price'},dollar(s.earned[3]*100))),
        button(profile,()=>go('progress'),'soft','badge','profile')));
  }
  if(id==='progress'){
    const current=s.balances[3];
    const calculator=el('input',{'data-guide':'points',type:'range',min:0,max:12,step:1,value:s.extra??0,'aria-label':points,oninput:calculate});
    const total=el('strong',{class:'price'}),bar=el('progress',{max:10,'aria-label':points}),next=el('div',{'aria-live':'polite'});
    function calculate(){
      s.extra=+calculator.value;
      const n=current+s.extra,earned=Math.max(awards(n),s.earned[3]);
      total.textContent=count(n)+' '+points;
      bar.value=Math.max(0,10-(earned*10+10-n));
      next.replaceChildren(msg(t('للمكافأة التالية|To next reward|Sonraki ödüle|Avant la prochaine prime|До награды')+' · '+count(earned*10+10-n)+' '+points),
        el('bdi',{},'+'+dollar((earned-s.earned[3])*100)));
    }
    calculate();
    return stack(card(person(3,score(3)+' · #'+count(rank(3))),button(history,()=>log(3),'soft','calendar','history')),
      card(el('h3',{},t('جرّب إضافة نقاط|Try adding points|Puan eklemeyi dene|Simuler des points|Добавить баллы')),total,bar,calculator,next),
      button(boarding,()=>go('board'),'primary','people','board'));
  }
  if(id==='board'){
    const q=t('بحث بالاسم|Find a person|İsim ara|Rechercher un nom|Поиск по имени');
    const search=el('input',{type:'search',placeholder:q,'aria-label':q,oninput:show});
    const list=stack(),sort=button('',()=>{s.asc=!s.asc;show()},'soft','chart','sort');
    function show(){
      sort.replaceChildren(icon('chart'),t(s.asc?'الأقل أولًا|Lowest first|Önce en düşük|Ordre croissant|По возрастанию':'الأعلى أولًا|Highest first|Önce en yüksek|Ordre décroissant|По убыванию'));
      list.replaceChildren();
      const filtered=people.map((_,i)=>i).filter(i=>people[i].toLocaleLowerCase(lang).includes(search.value.trim().toLocaleLowerCase(lang)));
      filtered.sort((a,b)=>(s.balances[b]-s.balances[a])*(s.asc?-1:1));
      for(const i of filtered){
        const b=button(person(i,score(i)),()=>log(i),'contact','','ranking');
        b.append(el('bdi',{class:'pill'},'#'+count(rank(i))));list.append(b);
      }
      if(!filtered.length)list.append(msg(none));
    }
    show();
    return stack(search,sort,list,button(profile,()=>go('progress'),'soft','badge'));
  }
  const choose=(title,initial,fn,blank=false)=>el('label',{},title,el('select',{value:initial,onchange:e=>fn(+e.target.value)},
    blank&&el('option',{value:-1},t('بدون مساعد|No assistant|Yardımcı yok|Sans assistant|Без помощника')),people.map((name,i)=>el('option',{value:i},name))));
  const assistant=t('مساعد إدارة النقاط|Points assistant|Puan yardımcısı|Assistant aux points|Помощник по баллам');
  const result=t('تم الحفظ في المثال|Saved in demo|Demoda kaydedildi|Simulation enregistrée|Сохранено в демо');
  const confirm=t('تأكيد|Confirm|Onayla|Confirmer|Подтвердить');
  s.worker??=3;
  function adjust(sign){
    const i=s.worker;
    const label=t(sign>0?'منح نقاط|Award points|Puan ver|Ajouter des points|Начислить баллы':'خصم نقاط|Deduct points|Puan düş|Retirer des points|Списать баллы');
    const amount=el('input',{type:'number',min:1,max:1000,step:1,value:2,inputmode:'numeric','aria-label':points,oninput:calc});
    const because=t('السبب|Reason|Sebep|Motif|Причина');
    const note=el('input',{'data-guide':'reason',maxlength:70,placeholder:reason,'aria-label':because});
    const forecast=el('strong',{'aria-live':'polite'});
    const submit=button(confirm,()=>{
      if(submit.disabled||!s.enabled)return;
      const delta=+amount.value*sign;
      s.balances[i]+=delta;
      const bonus=Math.max(0,awards(s.balances[i])-s.earned[i])*100;
      s.earned[i]+=bonus/100;
      s.history.unshift({i,reason:note.value.trim(),delta,bonus});
      refresh();toast(result+(bonus?' · +'+dollar(bonus):''));
    },'primary','check','commit-points');
    function calc(){
      submit.disabled=!amount.checkValidity()||!amount.value;
      const n=s.balances[i]+sign*Number(amount.value);
      forecast.textContent=submit.disabled?'1 – 1000':count(n)+' '+points+' · +'+dollar(Math.max(0,awards(n)-s.earned[i])*100);
    }
    calc();popup(label,person(i,score(i)),el('label',{},points,amount),el('label',{},because,note),forecast,submit);
  }
  return stack(card(el('label',{},el('input',{'data-guide':'enable',type:'checkbox',checked:s.enabled,onchange:e=>{s.enabled=e.target.checked;refresh()}}),active)),
    s.enabled&&card(choose(assistant,s.pending??s.assistant??-1,v=>{s.pending=v},true),
      button(t('تحديث التفويض|Update delegation|Yetkiyi güncelle|Mettre à jour|Обновить доступ'),()=>{s.assistant=s.pending??s.assistant??-1;toast(result)},'soft','check')),
    s.enabled&&card(choose(t('العامل|Employee|Çalışan|Employé|Сотрудник'),s.worker,i=>{s.worker=i;refresh()}),
      el('strong',{class:'price'},score(s.worker)),
      block('grid2',button(t('منح|Award|Ekle|Ajouter|Дать'),()=>adjust(1),'primary','plus','adjust'),button(t('خصم|Deduct|Düş|Retirer|Снять'),()=>adjust(-1),'danger','minus','adjust')),
      button(history,()=>log(s.worker),'soft','calendar')),
    button(boarding,()=>go('board'),'soft','people'));
});
