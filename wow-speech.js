/* The visible lesson is the source of truth for each spoken prompt. */
(() => {
  'use strict';
  const root=document.documentElement;
  const translate=words=>words.split('|')[['ar','en','tr','fr','ru'].indexOf(root.lang)] || words.split('|')[0];
  let muted=false, volume=0.85;
  try {
    muted=localStorage.getItem('wow-voice-off')==='1';
    const value=Number(localStorage.getItem('wow-voice-level'));
    if (value>0 && value<=1) volume=value;
  } catch {}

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
    let index=0, target, activeKey, watch, pending=false;
    function soundUI(){
      const description=translate('واو ربوت • شرح الخطوات بالصوت|WOW ROBOT • Spoken instructions|WOW ROBOT • Sesli adımlar|WOW ROBOT • Guide vocal|WOW ROBOT • Озвучивание шагов');
      label(toggle,description);
      toggle.querySelector('span').textContent=get('strong').textContent=root.lang==='ar'?'واو ربوت':'WOW ROBOT';
      box.setAttribute('aria-label',description);
      toggle.dataset.muted=String(muted);
      toggle.querySelector('i').innerHTML=svg(muted?'silent':'sound');
      label(mute,muted?translate('تشغيل الصوت|Enable sound|Sesi aç|Activer le son|Включить звук'):translate('كتم الصوت|Mute|Sesi kapat|Couper le son|Выключить звук'),muted?'silent':'sound');
      slider.setAttribute('aria-label',translate('مستوى الصوت|Volume|Ses düzeyi|Volume|Громкость'));
      slider.value=muted?0:Math.round(volume*100);
      label(replay,pending?translate('إيقاف الصوت|Stop audio|Sesi durdur|Arrêter le son|Остановить звук'):translate('إعادة شرح الخطوة|Replay this step|Adımı tekrarla|Répéter cette étape|Повторить этот шаг'),pending?'pause':'replay');
      label(get('.wt-close'),translate('إغلاق الشرح|Close guide|Anlatımı kapat|Fermer le guide|Закрыть подсказку'),'close');
      label(previous,translate('السابق|Previous|Önceki|Précédent|Назад'),'previous');
    }
    function state(value,duration=0){
      pending=value==='playing' || value==='loading';
      root.dataset.wtSpeaking=String(value==='playing');
      root.dataset.wtLoading=String(value==='loading');
      if (muted || value==='error') delete root.dataset.wtCue;
      else root.dataset.wtCue=pending?'wait':'done';
      box.dataset.speaking=root.dataset.wtSpeaking;
      replay.setAttribute('aria-busy',String(value==='loading'));
      caption.hidden=value!=='error';
      if (!caption.hidden) caption.textContent=translate('تعذّر تشغيل الصوت. جرّب زرّ الإعادة.|Audio unavailable. Tap replay.|Ses açılamadı. Tekrar deneyin.|Son indisponible. Réessayez.|Нет звука. Нажмите повтор.');
      track.hidden=value!=='playing';
      track.firstChild.style.transform='scaleX(0)';
      soundUI();
      document.dispatchEvent(new CustomEvent('wow:speaking',{detail:{
        state:value==='error'?'idle':value,duration,target,text:get('#wtTip').textContent
      }}));
    }
    const player=window.WowNarration?.create(state,(progress,action)=>{
      if (action && root.dataset.wtCue==='wait') root.dataset.wtCue='tap';
      track.firstChild.style.transform='scaleX('+progress+')';
    });
    function silence(){
      player?.stop();
      if (pending || !caption.hidden) state('idle');
    }
    function setVolume(value) {
      muted=!value;
      if (muted) {
        silence();
        delete root.dataset.wtCue;
      }
      else volume=value;
      try {
        localStorage.setItem('wow-voice-off',muted?'1':'0');
        localStorage.setItem('wow-voice-level',String(volume));
      } catch {}
      player?.gain(muted?0:volume);
      soundUI();
    }
    function speak() {
      const text=get('#wtTip').textContent;
      silence();
      if (muted || !text || box.hidden || document.hidden || document.querySelector('dialog[open]')) return;
      if (!player) return state('error');
      player.gain(volume);
      player.play(root.lang,text);
    }
    function unmark(){
      if (target) {
        target.classList.remove('wt-target');
        if (!guide && target.getAttribute('aria-describedby')==='wtTip') target.removeAttribute('aria-describedby');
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
      if (play) speak();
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
      delete root.dataset.wtCue;
      document.dispatchEvent(new Event('wow:tutor-close'));
      if (restore) toggle.focus({preventScroll:true});
    }
    toggle.onclick=()=>{
      if (!box.hidden) return close(true);
      box.hidden=false;
      document.body.classList.add('wt-open');
      toggle.setAttribute('aria-expanded','true');
      index=0;
      render(null,true);
      if (window.ResizeObserver) {
        watch=new ResizeObserver(fit);
        watch.observe(box);
      }
      document.dispatchEvent(new Event('wow:tutor-open'));
      get('.wt-close').focus({preventScroll:true});
    };
    mute.onclick=()=>{
      const enable=muted;
      setVolume(enable?volume:0);
      if (enable) speak();
    };
    slider.oninput=()=>{
      const wasMuted=muted;
      setVolume(slider.valueAsNumber/100);
      if (wasMuted && !muted) speak();
    };
    replay.onclick=()=>{
      if (pending) return silence();
      if (muted) setVolume(volume);
      speak();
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
      if (!event.defaultPrevented && !box.hidden && event.key==='Escape' && !document.querySelector('dialog[open]')) {
        event.preventDefault();close(true);
      }
    });
    new MutationObserver(changes=>{
      if (changes.some(m=>m.attributeName==='lang')) {
        silence();
        soundUI();
        if (!guide && !box.hidden) render(activeKey,true);
      }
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
