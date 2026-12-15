(() => {
  'use strict';
  const tutor=window.WowTutor;
  const host=document.querySelector('.preview-commands');
  if (!tutor || !host) return;
  function steps(){
    const tip=document.querySelector('#lessonTip');
    const active=tip && tip.getClientRects().length && !tip.closest('[hidden],[inert]');
    const copy=active?tip.textContent:tutor.translate('اختار درس من الدليل، وشغّل إشارة اليد لنتابع سوا.|Choose a lesson and turn on the pointer to follow along.|Bir ders seçin ve adımları görmek için işaretçiyi açın.|Choisissez une leçon et activez le pointeur.|Выберите урок и включите указатель.');
    const number=active?document.querySelector('.lesson-count')?.textContent:'';
    return [{key:'lesson',copy,number,sound:document.documentElement.lang==='ar'?'guide':'start'}];
  }
  const audio=tutor.mount({host,before:host.querySelector('#tour'),guide:true,steps});
  // Keep text in sync with the live exercise. Stop a previous cue on any action.
  const changed=()=>{
    if (!audio.open) return;
    audio.silence();
    audio.render();
  };
  const tip=document.querySelector('.lesson');
  if (tip) new MutationObserver(changed).observe(tip,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  document.addEventListener('click',event=>{
    if (audio.open && !event.target.closest('.mark-listen,.wow-tutor')) audio.close();
  },true);
})();
