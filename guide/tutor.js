(() => {
  'use strict';
  const tutor=window.WowTutor;
  const host=document.querySelector('.preview-commands');
  if (!tutor || !host) return;
  // The first coach frame may run before the deferred speech scripts load.
  const tip=document.querySelector('#lessonTip');
  let cue={
    visible:!!tip?.textContent&&!tip.closest('[hidden],[inert]'),
    copy:tip?.textContent,number:document.querySelector('.lesson-count')?.textContent,
    target:document.querySelector('.lesson-target')
  };
  function steps(){
    const copy=cue.visible?cue.copy:tutor.translate('اختار درس من الدليل، وشغّل إشارة اليد لنتابع سوا.|Choose a lesson and turn on the pointer to follow along.|Bir ders seçin ve adımları görmek için işaretçiyi açın.|Choisissez une leçon et activez le pointeur.|Выберите урок и включите указатель.');
    return [{key:'lesson',copy,number:cue.visible?cue.number:'',sound:'lesson',target:cue.visible?cue.target:null}];
  }
  const audio=tutor.mount({host,before:host.querySelector('#tour'),guide:true,steps});
  document.addEventListener('wow:guide-step',event=>{
    cue=event.detail;
    if(!audio.open)return;
    const available=cue.visible&&!document.hidden&&!document.querySelector('dialog[open]');
    if(!available)audio.silence();
    // A control can be rebuilt without changing its lesson, e.g. while typing.
    audio.render(null,available&&cue.changed);
  });
  function interrupt(){
    if(audio.open)audio.silence();
  }
  document.addEventListener('click',event=>{
    if(!audio.open||event.target.closest('.mark-listen,.wow-tutor'))return;
    if(event.target.closest('.lesson[data-done=false] .lesson-message')){
      audio.render(null,true);
    }else if(event.target.closest('button,a,[data-guide]'))interrupt();
  },true);
  document.addEventListener('input',event=>{
    if(event.target.closest('.lesson-target'))interrupt();
  },true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()});
})();
