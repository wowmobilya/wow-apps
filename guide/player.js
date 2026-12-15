'use strict';

// The player stays mounted outside the replaceable lesson and launcher.
// All calls here are simulations. No camera, microphone, account or call API.
function createGuidePlayer({viewport,panel,launcher,icon,text,pause,onReturn}){
  const make=(tag,cls,parent)=>{
    const node=document.createElement(tag);
    node.className=cls;parent.append(node);return node;
  };
  const box=make('section','guide-player',viewport);
  box.id='guidePlayer';box.hidden=true;
  const head=make('div','player-head',box);
  const info=make('div','player-info',head);
  const name=make('strong','',info);
  const detail=make('small','',info);
  const watch=make('div','player-watch',box);
  const video=make('video','',watch);
  video.playsInline=true;video.muted=true;video.preload='none';
  const wait=make('span','player-wait',watch);wait.hidden=true;wait.setAttribute('role','status');
  const initials=make('strong','player-avatar',watch);
  const line=make('div','player-line',box);
  const clock=make('bdi','',line);clock.dir='ltr';
  const readout=make('span','',line);readout.setAttribute('role','status');
  const controls=make('div','player-actions',box);
  const paths={
    minimize:'M5 8l7 7 7-7',expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    pop:'M3 16V5h18v5M11 12h10v7H11zM4 20l4-4m-4 0h4v4',
    pause:'M8 5v14m8-14v14'
  };
  function button(parent,id,action){
    const b=make('button','player-'+id,parent);b.type='button';b.dataset.player=id;
    b.onclick=action;return b;
  }
  function label(b,key,title){
    const glyph=paths[key]?icon('play'):icon(key);
    if(paths[key])glyph.firstChild.setAttribute('d',paths[key]);
    b.replaceChildren(glyph);
    b.title=text(title);b.setAttribute('aria-label',b.title);
  }
  const fold=button(head,'minimize',()=>minimize(true));
  const pop=button(head,'external',external);
  const mute=button(controls,'mute',()=>{muted=!muted;translate()});
  const toggle=button(controls,'video',()=>{
    camera=!camera;
    if(camera)play();else{exitExternal();pauseVideo()}
    translate();
  });
  const playback=button(controls,'play',()=>video.paused?play():pauseVideo());
  const hang=button(controls,'end',stop);
  const restore=button(box,'restore',e=>{if(!moved||e.detail===0)expand()});
  const close=button(box,'close',stop);
  let requested=false;
  let current,muted,camera,started,interval,origin,motion,drag,moved=false,tick=0;
  let corner='br',generation=0,failed=false;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const moving=()=>!reduced.matches&&document.documentElement.dataset.wfMotion!=='reduced';
  const mini=()=>!box.hidden&&box.dataset.mode==='mini';
  function time(){
    const s=Math.floor((performance.now()-started)/1000);
    clock.textContent=[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  function translate(){
    if(!current)return;
    const call=!!current.name;
    box.dataset.call=String(call);
    name.textContent=text(current.name||'عرض الأريكة|Sofa preview|Kanepe tanıtımı|Aperçu du canapé|Обзор дивана');
    box.setAttribute('aria-label',name.textContent);
    detail.textContent=text(call?'مكالمة تجريبية|Simulated call|Örnek arama|Appel simulé|Демо-звонок':'فيديو تجريبي|Sample video|Örnek video|Vidéo de démonstration|Демовидео');
    initials.textContent=name.textContent.split(' ').map(w=>w[0]).join('');
    video.setAttribute('aria-label',text('عرض نموذج أريكة|Sofa model preview|Kanepe modeli|Modèle de canapé|Модель дивана'));
    video.hidden=!camera||failed;
    wait.textContent=text('تحميل الفيديو…|Loading video…|Video yükleniyor…|Chargement…|Загрузка…');
    wait.hidden=video.hidden||!requested||video.readyState>=3;
    initials.hidden=!video.hidden;
    clock.hidden=mute.hidden=toggle.hidden=!call;
    playback.hidden=!camera;
    pop.hidden=!camera||failed||!((document.pictureInPictureEnabled&&video.requestPictureInPicture)||video.webkitSupportsPresentationMode?.('picture-in-picture'));
    readout.textContent=failed&&camera?text('تعذّر تشغيل الفيديو|Video unavailable|Video açılamadı|Vidéo indisponible|Видео недоступно'):
      muted?text('مكتوم|Muted|Sessiz|Micro coupé|Без звука'):'';
    mute.setAttribute('aria-pressed',String(muted));toggle.setAttribute('aria-pressed',String(!camera));
    label(mute,'mic',muted?'تشغيل الصوت|Unmute|Sesi aç|Réactiver|Включить звук':'كتم|Mute|Sessiz|Couper|Без звука');
    label(toggle,'video',camera?'أوقف الفيديو|Video off|Videoyu kapat|Couper la vidéo|Выкл. видео':'شغّل الفيديو|Video on|Videoyu aç|Activer la vidéo|Вкл. видео');
    label(fold,'minimize','تصغير|Minimize|Küçült|Réduire|Свернуть');
    label(pop,'pop','صورة داخل صورة|Picture in picture|Resim içinde resim|Image dans l’image|Картинка в картинке');
    label(restore,'expand','استعادة|Restore|Geri yükle|Agrandir|Развернуть');
    const end=call?'إنهاء المكالمة|End call|Aramayı bitir|Raccrocher|Завершить звонок':'إغلاق الفيديو|Close video|Videoyu kapat|Fermer la vidéo|Закрыть видео';
    label(hang,call?'call':'close',end);label(close,'close',end);
    playLabel();
  }
  function playLabel(){
    label(playback,video.paused?'play':'pause',video.paused?'تشغيل|Play|Oynat|Lire|Смотреть':'إيقاف مؤقت|Pause|Duraklat|Pause|Пауза');
    box.classList.toggle('paused',video.paused&&camera);
  }
  function pauseVideo(){
    requested=false;wait.hidden=true;video.pause();
  }
  function play(){
    if(!current||!camera)return;
    requested=true;
    if(!video.hasAttribute('src')||failed){failed=false;video.src='chat/studio-sofa.mp4?v=10';translate()}
    const id=generation;
    video.play().catch(e=>{
      if(!current||id!==generation||e.name==='AbortError')return;
      requested=false;failed=e.name!=='NotAllowedError';translate();
    });
  }
  // A native loop can stall on the last sample in WebKit after a pause.
  // Replay on the same element without replacing the source or overriding a user pause.
  video.onended=()=>{
    if(!requested||!current||!camera||!video.ended||failed)return;
    video.currentTime=0;play();
  };
  video.onwaiting=()=>{wait.hidden=!requested||!current||!camera};
  video.onplaying=()=>{wait.hidden=true};
  video.onplay=playLabel;
  video.onpause=()=>{wait.hidden=true;playLabel()};
  video.onloadedmetadata=translate;
  video.onerror=()=>{if(current&&video.hasAttribute('src')){failed=true;translate()}};
  function exitExternal(){
    if(document.pictureInPictureElement===video)document.exitPictureInPicture().catch(()=>{});
    if(video.webkitPresentationMode==='picture-in-picture')video.webkitSetPresentationMode('inline');
  }
  async function external(){
    try{
      if(document.pictureInPictureElement===video||video.webkitPresentationMode==='picture-in-picture')exitExternal();
      else if(document.pictureInPictureEnabled&&video.requestPictureInPicture)await video.requestPictureInPicture();
      else video.webkitSetPresentationMode('picture-in-picture');
    }catch{minimize(true)}
  }
  // Position relative to the simulated display, never the document.
  function place(){
    tick=0;
    if(!mini()||drag)return;
    const screen=viewport.getBoundingClientRect();
    const w=box.offsetWidth,h=box.offsetHeight;
    const mark=panel.querySelector('.lesson-target');
    const r=mark?.getBoundingClientRect();
    const bar=viewport.querySelector('.lesson');
    const above=panel.querySelector('.sim-top')?.offsetHeight||0;
    const below=panel.querySelector('.sim-tabs')?.offsetHeight||0;
    const composer=panel.querySelector('.composer')?.offsetHeight||0;
    const top=(bar?.offsetHeight||0)+above+5;
    const bottom=Math.max(6,screen.height-h-below-composer-5);
    const rooms=[corner,...['br','bl','tr','tl'].filter(x=>x!==corner)];
    const positions=rooms.map(key=>({
      x:key[1]==='r'?screen.width-w-6:6,
      y:key[0]==='b'?bottom:Math.min(top,bottom)
    }));
    const fits=({x,y})=>!r||r.width===0||x+w+screen.left<r.left-8||x+screen.left>r.right+8||
      y+h+screen.top<r.top-8||y+screen.top>r.bottom+16;
    const {x,y}=positions.find(fits)||{x:positions[0].x,y:Math.max(5,bottom-h-24)};
    box.style.left=Math.round(x)+'px';box.style.top=Math.round(y)+'px';
  }
  function schedule(){
    if(!tick&&mini())tick=requestAnimationFrame(place);
  }
  function switchMode(mode){
    const from=box.getBoundingClientRect();
    motion?.cancel();drag=null;
    box.dataset.mode=mode;
    panel.inert=launcher.inert=mode==='full';
    const hint=viewport.querySelector('.lesson');
    if(hint)hint.inert=mode==='full';
    box.style.left=box.style.top='';
    if(mode==='mini'){place();onReturn()}
    if(!moving()||!box.animate||!from.width)return;
    const to=box.getBoundingClientRect();
    if(!to.width||!to.height)return;
    motion=box.animate([{transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+(from.width/to.width)+','+(from.height/to.height)+')'},{transform:'none'}],
      {duration:235,easing:'cubic-bezier(.2,.75,.23,1)'});
  }
  function minimize(focus=false){
    if(box.hidden||mini())return false;
    switchMode('mini');if(focus)restore.focus({preventScroll:true});return true;
  }
  function expand(){
    moved=false;pause();switchMode('full');fold.focus({preventScroll:true});
  }
  function stop(){
    if(!current)return;
    const focus=box.contains(document.activeElement);
    generation++;current=null;clearInterval(interval);
    exitExternal();pauseVideo();video.removeAttribute('src');video.load();
    motion?.cancel();drag=null;box.hidden=true;
    panel.inert=launcher.inert=false;viewport.querySelector('.lesson').inert=false;
    if(focus)(origin?.isConnected?origin:viewport.closest('.glass')).focus({preventScroll:true});
    origin=null;onReturn();
  }
  function start(options){
    pause();
    if(current&&current.name===options.name){
      if(options.camera&&!camera){camera=true;play();translate()}
      expand();return;
    }
    stop();origin=document.activeElement;
    current=options;muted=failed=moved=false;camera=options.camera;
    started=performance.now();time();if(options.name)interval=setInterval(time,1000);
    corner=document.dir==='rtl'?'bl':'br';box.hidden=false;translate();expand();if(camera)play();
  }
  restore.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    motion?.cancel();moved=false;
    const p=box.getBoundingClientRect();
    drag={x:e.clientX,y:e.clientY,dx:e.clientX-p.left,dy:e.clientY-p.top,id:e.pointerId};
    restore.setPointerCapture(e.pointerId);
  });
  restore.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
    moved=true;
    const r=viewport.getBoundingClientRect();
    box.style.left=Math.max(3,Math.min(r.width-box.offsetWidth-3,e.clientX-r.left-drag.dx))+'px';
    box.style.top=Math.max(3,Math.min(r.height-box.offsetHeight-3,e.clientY-r.top-drag.dy))+'px';
  });
  function release(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(moved)corner=(box.offsetTop+box.offsetHeight/2<viewport.clientHeight/2?'t':'b')+(box.offsetLeft+box.offsetWidth/2<viewport.clientWidth/2?'l':'r');
    drag=null;place();
  }
  restore.addEventListener('pointerup',release);
  restore.addEventListener('pointercancel',release);
  box.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!mini()){e.stopPropagation();minimize(true)}
  });
  new ResizeObserver(schedule).observe(viewport);
  new MutationObserver(schedule).observe(panel,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
  panel.addEventListener('scroll',schedule,true);
  window.addEventListener('pagehide',stop);
  return {start,minimize,stop,translate};
}
