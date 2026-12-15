/* Only excerpts of the original, published WOW recordings. No device TTS.
   Entries pin the reviewed version, exact transcript, and source-time bounds.
   An omitted end means play to the end of the decoded recording. */
(() => {
  'use strict';
  const catalog = {
    ar: {path:'mark-help/ar-onboarding', bytes:421764, hash:'ee2b43308aa94a532b038187169d341fc9e83cc223d3b16ed4d3e2efc4204d03',
      intro:[[0,0.7,'أهلين.'],[1.79,5,'أوّل شي خلّينا نعرف من وين بدنا نبلّش.']],
      guide:[[18.7,24.15,'فيك ترجع لهالدليل بأي وقت، وتختار الموضوع اللي بدّك تعرف عنه أكتر.']],
      start:[[24.2,null,'خلّينا ناخدها خطوة خطوة.']]},
    en: {path:'robot-identity/en', bytes:251655, hash:'21c5ab66df021868c8915c68ea985177ba891d76a8de140644deb2bef0b92016',
      intro:[[2.27,5.03,'I am your smart assistant at WOW Furniture.']],start:[[13.6,null,"I'm ready, let's begin."]]},
    tr: {path:'robot-identity/tr', bytes:252909, hash:'c008b713a1d709b7a6bbffb706dcc52f2a4cc8ba40ac6770fb0068e3e936577f',
      intro:[[1.65,4.75,'Ben WOW Furniture’daki akıllı asistanınızım.']],start:[[14.16,null,'Hazırım, başlayalım.']]},
    fr: {path:'robot-identity/fr', bytes:237444, hash:'ed75c74a4894840b33bdd10058b99d9ab6690ab26591238f2b35d4f4b9ff78b2',
      intro:[[2.04,5.16,'Je suis votre assistant intelligent de WOW Furniture.']],start:[[13.63,null,'Je suis prêt, commençons.']]},
    ru: {path:'robot-identity/ru', bytes:283420, hash:'64a5cf3804c5d609b441fe3056ca400e455d772b4f3d5ab4cabab94ba1bc0f6d',
      intro:[[2.32,5.58,'Я ваш умный помощник в WOW Furniture.']],start:[[15.70,null,'Я готов, давайте начнём.']]}
  };
  const root=document.documentElement;
  const translate=words=>words.split('|')[Object.keys(catalog).indexOf(root.lang)] || words.split('|')[0];
  const profile=window.WFMarkVoiceProfile, audio=window.WFVoiceLoudness;
  let context, output, controller, source, frame, cached, pending=false;
  let muted=false, volume=0.85;
  try {
    muted=localStorage.getItem('wow-voice-off')==='1';
    const value=Number(localStorage.getItem('wow-voice-level'));
    if (value>0 && value<=1) volume=value;
  } catch {}

  function stop() {
    controller?.abort();
    controller=null;
    cancelAnimationFrame(frame);
    if (source) {
      source.onended=null;
      source.stop();
      source.disconnect();
      source=null;
    }
    pending=false;
  }

  async function load(item,signal) {
    if (!profile || profile.id!=='mark-original-syrian-v1' || profile.provider.voiceId!==224932 ||
        profile.provider.modelName!=='Eleven v3' || profile.generation.voice_stability!==0.5 ||
        profile.generation.voiceEffect!=='NONE' || !audio || !window.crypto?.subtle) throw Error();
    if (cached?.item===item) return cached.buffer;
    const url='https://markrobot.wowfurniture.com.tr/assets/'+item.path+'.mp3';
    const response=await fetch(url,{signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
    if (!response.ok || Number(response.headers.get('content-length'))>item.bytes) throw Error();
    const data=await response.arrayBuffer();
    if (data.byteLength!==item.bytes) throw Error();
    const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
    const hash=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
    if (hash!==item.hash || signal.aborted) throw Error();
    const buffer=await audio.prepareMarkBuffer(await context.decodeAudioData(data),{signal});
    if (!signal.aborted) cached={item,buffer};
    return buffer;
  }

  const symbols={
    close:'M6 6l12 12M18 6 6 18', replay:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
    sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 5q6 7 0 14',
    silent:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',pause:'M8 5v14M16 5v14',
    next:'M9 5l7 7-7 7', previous:'M15 5l-7 7 7 7', done:'M4 12l5 5L20 6'
  };
  function svg(icon){
    return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+symbols[icon]+'"/></svg>';
  }
  function label(button,name,icon) {
    button.title=name;
    button.setAttribute('aria-label',name);
    if (icon) button.innerHTML=svg(icon);
  }
  function mount({host, before, steps, guide=false}) {
    const toggle=document.createElement('button');
    toggle.type='button';
    toggle.className='mark-listen';
    toggle.innerHTML='<img src="/mark/mark-face.svg" width="32" height="32" alt=""><span></span><i></i>';
    toggle.setAttribute('aria-controls','wowTutor');
    toggle.setAttribute('aria-expanded','false');
    host.insertBefore(toggle,before);
    const box=document.createElement('div');
    box.id='wowTutor';
    box.hidden=true;
    box.className='wow-tutor'+(guide?' in-guide':'');
    box.setAttribute('role','region');
    box.innerHTML='<div class="wt-head"><strong></strong><button type="button" class="wt-replay"></button><button type="button" class="wt-mute"></button><input type="range" min="0" max="100" step="5"><button type="button" class="wt-close"></button></div>'+
      '<div class="wt-caption" dir="auto" role="status" hidden></div>'+
      '<div class="wt-track" hidden><i></i></div>'+
      '<div class="wt-step"><button type="button" class="wt-prev"></button><div aria-live="polite" aria-atomic="true"><bdi dir="ltr"></bdi> <span id="wtTip"></span></div><button type="button" class="wt-next"></button></div>';
    document.body.append(box);
    const get=q=>box.querySelector(q);
    const mute=get('.wt-mute'),slider=get('input'),replay=get('.wt-replay'),caption=get('.wt-caption'),track=get('.wt-track');
    const previous=get('.wt-prev'),next=get('.wt-next');
    let index=0, target, activeKey, tag='', watch;
    function soundUI(){
      const description=translate('واو ربوت • ترحيب صوتي وشرح تفاعلي|WOW ROBOT • Voice welcome and guided steps|WOW ROBOT • Sesli karşılama ve adımlar|WOW ROBOT • Accueil vocal et visite guidée|WOW ROBOT • Голосовое приветствие и обучение');
      label(toggle,description);
      toggle.querySelector('span').textContent=get('strong').textContent=root.lang==='ar'?'واو ربوت':'WOW ROBOT';
      box.setAttribute('aria-label',description);
      toggle.dataset.muted=String(muted);
      toggle.querySelector('i').innerHTML=svg(muted?'silent':'sound');
      label(mute,muted?translate('تشغيل الصوت|Enable sound|Sesi aç|Activer le son|Включить звук'):translate('كتم الصوت|Mute|Sesi kapat|Couper le son|Выключить звук'),muted?'silent':'sound');
      slider.setAttribute('aria-label',translate('مستوى الصوت|Volume|Ses düzeyi|Volume|Громкость'));
      slider.value=muted?0:Math.round(volume*100);
      label(replay,pending?translate('إيقاف الصوت|Stop audio|Sesi durdur|Arrêter le son|Остановить звук'):translate('إعادة الترحيب|Replay welcome|Karşılamayı tekrarla|Réécouter l’accueil|Повторить приветствие'),pending?'pause':'replay');
      label(get('.wt-close'),translate('إغلاق الشرح|Close guide|Anlatımı kapat|Fermer le guide|Закрыть подсказку'),'close');
      label(previous,translate('السابق|Previous|Önceki|Précédent|Назад'),'previous');
    }
    function silence(){
      stop();
      caption.hidden=track.hidden=true;
      box.removeAttribute('data-speaking');
      soundUI();
    }
    function setVolume(value) {
      muted=!value;
      if (muted) silence();
      else volume=value;
      try {
        localStorage.setItem('wow-voice-off',muted?'1':'0');
        localStorage.setItem('wow-voice-level',String(volume));
      } catch {}
      if (output) output.gain.setTargetAtTime(muted?0:volume*(audio?.markPreferences().speechVolume??1),context.currentTime,0.012);
      soundUI();
    }
    async function speak(kind) {
      silence();
      const entry=catalog[root.lang], cues=entry?.[kind];
      if (muted || !cues || box.hidden || document.hidden || audio?.markPreferences().speechEnabled===false) return;
      controller=new AbortController();
      const {signal}=controller;
      pending=true;
      soundUI();
      caption.hidden=false;
      caption.textContent=translate('لحظة من فضلك، عم نجهّز الصوت…|Preparing audio…|Ses hazırlanıyor…|Préparation du son…|Подготовка звука…');
      function fail(){
        if (signal.aborted) return;
        silence();
        caption.hidden=false;
        caption.textContent=translate('الصوت مو متاح هلق. فيك تتابع الخطوات المكتوبة.|Sound unavailable. Follow the written steps.|Ses kullanılamıyor. Yazılı adımları izleyebilirsiniz.|Son indisponible. Suivez les étapes à l’écran.|Звук недоступен. Следуйте подсказкам на экране.');
      }
      const timer=setTimeout(fail,12000);
      try {
        context??=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});
        if (!output) {
          output=context.createGain();
          output.connect(context.destination);
        }
        const [,buffer]=await Promise.all([context.resume(),load(entry,signal)]);
        if (signal.aborted) return;
        if (context.state!=='running' || muted) return fail();
        output.gain.value=volume*audio.markPreferences().speechVolume;
        let part=0;
        function playPart(){
          if (signal.aborted) return;
          if (part>=cues.length) return silence();
          const [offset,end,words]=cues[part++];
          const duration=(end??buffer.duration)-offset;
          const start=context.currentTime+0.04;
          const fade=context.createGain();
          fade.gain.setValueAtTime(0,start);
          fade.gain.linearRampToValueAtTime(1,start+0.007);
          fade.gain.setValueAtTime(1,start+duration-0.009);
          fade.gain.linearRampToValueAtTime(0,start+duration);
          source=context.createBufferSource();
          source.buffer=buffer;
          source.connect(fade).connect(output);
          source.onended=()=>{
            fade.disconnect();
            if (signal.aborted) return;
            source.disconnect();source=null;
            cancelAnimationFrame(frame);
            playPart();
          };
          source.start(start,offset,duration);
          caption.textContent=words;
          box.dataset.speaking='true';
          track.hidden=false;
          const line=track.firstChild;
          function tick(){
            const progress=Math.max(0,Math.min(1,(context.currentTime-start)/duration));
            line.style.transform='scaleX('+progress+')';
            if (progress<1 && !signal.aborted) frame=requestAnimationFrame(tick);
          }
          tick();
        }
        playPart();
      } catch {fail()} finally { clearTimeout(timer); }
    }
    function unmark(){
      if (target) {
        target.classList.remove('wt-target');
        if (target.getAttribute('aria-describedby')==='wtTip') target.removeAttribute('aria-describedby');
      }
      target=null;
    }
    function fit(){
      if (guide || !target || !target.isConnected || box.hidden || document.querySelector('dialog[open]')) return;
      const still=root.hasAttribute('data-still') || matchMedia('(prefers-reduced-motion:reduce)').matches;
      if (target.closest('header')) {
        if (scrollY>0) scrollTo({top:0,behavior:still?'instant':'smooth'});
        return;
      }
      const t=target.getBoundingClientRect();
      const top=Math.max(0,document.querySelector('header').getBoundingClientRect().bottom)+10;
      const bottom=box.getBoundingClientRect().top-12;
      if (t.top<top || t.bottom>bottom) {
        scrollBy({top:(t.top+t.bottom-top-bottom)/2,behavior:still?'instant':'smooth'});
      }
    }
    function render(key,play=false){
      if (box.hidden) return;
      const list=steps();
      if (!list.length) return close();
      if (key) index=Math.max(0,list.findIndex(step=>step.key===key));
      index=Math.min(list.length-1,Math.max(0,index));
      const step=list[index];
      activeKey=step.key;
      if (target!==step.target) {
        unmark();
        target=step.target;
        if (target && !guide) {
          target.classList.add('wt-target');
          if (!target.hasAttribute('aria-describedby')) target.setAttribute('aria-describedby','wtTip');
        }
      }
      get('#wtTip').textContent=step.copy;
      get('.wt-step bdi').textContent=step.number??(index+1)+' / '+list.length;
      previous.hidden=next.hidden=guide;
      previous.disabled=index===0;
      const last=index===list.length-1;
      label(next,last?translate('إنهاء الشرح|Finish|Bitir|Terminer|Завершить'):translate('التالي|Next|Sonraki|Suivant|Далее'),last?'done':'next');
      next.dataset.done=String(last);
      tag=step.sound||'';
      if (play) speak(tag);
      requestAnimationFrame(fit);
    }
    function close(restore=false){
      if (box.hidden) return;
      box.hidden=true;
      silence();
      watch?.disconnect();
      unmark();
      toggle.setAttribute('aria-expanded','false');
      document.body.classList.remove('wt-open');
      if (restore) toggle.focus({preventScroll:true});
    }
    toggle.onclick=()=>{
      if (!box.hidden) return close(true);
      box.hidden=false;
      document.body.classList.add('wt-open');
      toggle.setAttribute('aria-expanded','true');
      index=0;
      render(null,true);
      watch=new ResizeObserver(fit);
      watch.observe(box);
      get('.wt-close').focus({preventScroll:true});
    };
    mute.onclick=()=>{
      const enable=muted;
      setVolume(enable?volume:0);
      if (enable) speak(tag||'intro');
    };
    slider.oninput=()=>setVolume(slider.valueAsNumber/100);
    replay.onclick=()=>{
      if (pending) return silence();
      if (muted) setVolume(volume);
      speak(tag||'intro');
    };
    get('.wt-close').onclick=()=>close(true);
    function move(diff) {
      if (box.hidden || guide) return;
      if (index+diff>=steps().length) return close(true);
      index+=diff;
      render(null,true);
    }
    previous.onclick=()=>move(-1);
    next.onclick=()=>move(1);
    document.addEventListener('keydown',event=>{
      if (!box.hidden && event.key==='Escape' && !document.querySelector('dialog[open]')) {
        event.preventDefault();close(true);
      }
    });
    new MutationObserver(changes=>{
      if (changes.some(m=>m.attributeName==='lang')) {close();soundUI()}
    }).observe(root,{attributes:true,attributeFilter:['lang']});
    new MutationObserver(changes=>{
      if (box.hidden) return;
      if (changes.some(m=>m.target.matches('dialog[open]'))) silence();
    }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
    addEventListener('pagehide',()=>close());
    document.addEventListener('visibilitychange',()=>{if(document.hidden && !box.hidden) silence()});
    soundUI();
    return {get open(){return !box.hidden},get key(){return activeKey},render,close,move,silence};
  }
  window.WowTutor=Object.freeze({mount,translate});
})();
