'use strict';

function createCoach({panel,sheet,el,icon,pause,close,state}){
  const viewport=panel.parentElement;
  const bar=el('div',{class:'lesson',hidden:true});
  const count=el('bdi',{class:'lesson-count',dir:'ltr'});
  const words=el('span',{id:'lessonTip','aria-live':'polite','aria-atomic':'true'});
  const prompt=el('button',{class:'lesson-message',type:'button'},count,words);
  const hide=el('button',{class:'lesson-hide',type:'button'},icon('close'));
  const toggle=document.querySelector('#coachToggle');
  bar.append(prompt,hide);
  viewport.prepend(bar);
  // Position the fingertip relative to the actual control, never to a screenshot.
  const finger=el('div',{class:'lesson-hand','aria-hidden':true,hidden:true});
  const hand=icon('check');
  hand.querySelector('path').setAttribute('d','M7 13V4a2 2 0 0 1 4 0v6-2a1.8 1.8 0 0 1 3.6 0v2a1.8 1.8 0 0 1 3.6 0v1a1.8 1.8 0 0 1 3.6.4v3c0 3-1.4 5.5-3 7.6H10l-7-8a2 2 0 0 1 2.8-2.8L7 13Z');
  finger.append(hand);panel.append(finger);
  let follow=false;
  let context,steps=[],index=0,active,target,enabled=true,frame=0,positionFrame=0,force=false;
  const dismiss={key:'dismiss',copy:'أغلق هذه النافذة لمتابعة الشرح.|Close this panel to resume.|Devam etmek için pencereyi kapatın.|Fermez pour continuer le guide.|Закройте окно, чтобы продолжить.'};
  const onSheet=new Set(['dismiss','permission-0','permission-1','permission-2','confirm-request','confirm-policy','commit-points','reason','request-renewal','save-access','report-item','payments','pdf','save-invoice']);
  function visible(node){
    return node && !node.closest('[hidden],[inert]') && !node.disabled && node.getClientRects().length;
  }
  function find(key){
    const inside=onSheet.has(key)||key==='add-item'&&context.id==='catalog';
    const node=(inside?sheet:panel.querySelector('#screen')).querySelector('[data-guide="'+key+'"]');
    return visible(node)?node:null;
  }
  function fit(node){
    const scroll=node.closest('.sim-sheet,#screen');
    if(!scroll)return;
    const box=node.getBoundingClientRect(),port=scroll.getBoundingClientRect();
    const min=port.top+(scroll.querySelector('.sheet-title')?.offsetHeight||0)+7;
    const max=port.bottom-14;
    if(box.top<min||box.bottom>max)scroll.scrollTop+=(box.top+box.bottom-min-max)/2;
  }
  function position(){
    positionFrame=0;
    if(!enabled||!visible(target)){finger.hidden=true;return}
    const box=target.getBoundingClientRect(),base=panel.getBoundingClientRect();
    const port=target.closest('.sim-sheet,#screen'),bounds=port.getBoundingClientRect();
    const rtl=context.lang==='ar';
    const x=(rtl?box.left+Math.min(13,box.width*.3):box.right-Math.min(13,box.width*.3))-base.left;
    const y=box.bottom-Math.min(6,box.height*.22);
    const top=bounds.top+(target.closest('.sheet-title')?0:port.querySelector('.sheet-title')?.offsetHeight||0);
    finger.hidden=y<top||y>bounds.bottom+1;
    if(finger.hidden||!base.width||!base.height)return;
    const size=finger.offsetWidth;
    const margin=Math.ceil(size*.93);
    // Keep the pointer inside the panel even between a resize and the next frame.
    finger.style.left=100*Math.min(base.width-margin,Math.max(margin*.6,x))/base.width+'%';
    finger.style.top=100*Math.min(base.height-size,y-base.top)/base.height+'%';
  }
  function reposition(){if(!positionFrame)positionFrame=requestAnimationFrame(position)}
  // On a short screen the next target may be below the visible part of the phone.
  // Follow explicit actions only. Opening a page or browsing text never moves it.
  function reveal(){
    if(!visible(target))return;
    const view=window.visualViewport,offset=view?.offsetTop||0;
    const header=document.querySelector('header'),style=getComputedStyle(header);
    const overlap=style.position==='sticky'?header.offsetHeight+parseFloat(style.top):0;
    const top=Math.max(offset,overlap)+6,end=offset+(view?.height||innerHeight);
    const phone=panel.closest('#media').getBoundingClientRect();
    // When the whole phone fits, keep the same view throughout the lesson.
    if(phone.height<=end-top-6){
      if(phone.top<top-1||phone.bottom>end-5){
        window.scrollBy({top:phone.top-top-(end-6-top-phone.height)/2,behavior:'instant'});
      }
      return;
    }
    const bottom=end-20;
    const box=target.getBoundingClientRect(),hint=bar.getBoundingClientRect();
    const start=box.bottom-hint.top<bottom-top?hint.top:box.top;
    if(box.bottom>bottom||start<top){
      window.scrollBy({top:box.bottom>bottom?box.bottom-bottom:start-top,behavior:'instant'});
    }
  }
  function unmark(){
    target?.classList.remove('lesson-target');
    target?.removeAttribute('aria-describedby');
    target=null;finger.hidden=true;
  }
  function remaining(id){
    // Count choices when the user makes them, including the permissions they chose.
    const planned=new Set();
    if(id==='permissions'){
      panel.querySelectorAll('#screen input').forEach((n,i)=>{if(n.checked)planned.add('permission-'+i)});
    }
    if(id==='devices'){
      const team=state('management'),member=team.workers[team.selected];
      if(!member.approved){
        if(!member.request)planned.add('simulate');
        planned.add('device-request');planned.add('confirm-request');
      }
      planned.add('sign-in');
    }
    if(id==='subscription'&&find('renew'))planned.add('request-renewal');
    if(id==='invoice' && (sheet.hidden||find('save-invoice')))planned.add('save-invoice');
    return steps.filter((s,i)=>i>index&&(!s.optional||planned.has(s.key))).length;
  }
  function render(){
    frame=0;
    if(!context||!enabled||panel.hidden||!panel.getClientRects().length){
      bar.hidden=true;unmark();return;
    }
    bar.hidden=false;
    const {t,id,lang}=context;
    const prev=active;
    // Return to the prerequisite if a dialog was closed or the form became invalid.
    const stepIndex=key=>steps.findIndex(s=>s.key===key);
    if(index<steps.length&&sheet.hidden){
      if(id==='permissions' && !panel.querySelector('#screen input:checked'))index=0;
      if(id==='manage'&&!panel.querySelector('#screen input:checked'))index=0;
      if(id==='payment'&&steps[index].key!=='back-to-bills'){
        const amount=find('amount'),rate=find('rate');
        if(amount && (!amount.value||amount.getAttribute('aria-invalid')==='true'))index=stepIndex('amount');
        else if(rate&&!rate.checked&&index>stepIndex('rate'))index=stepIndex('rate');
      }
      if(id==='invoice'&&find('buyer')?.value==='0')index=stepIndex('buyer');
      if(id==='cart'||id==='invoice'){
        if(find('sample'))index=0;
      }
      if((id==='catalog'||id==='sale')&&find('clear-search')&&!find('add-item'))index=0;
      if(id==='access'&&steps[index].key==='save-access')index=0;
      if(id==='conversation'&&steps[index].key==='send'&&!find('send'))index=stepIndex('compose');
    }
    const skip=entry=>{
      const n=find(entry.key);
      if(!n)return entry.optional;
      if(entry.key==='enable'||entry.key==='rate')return n.checked;
      if(entry.key==='buyer')return n.value!=='0';
      if(entry.key==='pick-permission')return !!panel.querySelector('#screen input:checked');
      return false;
    };
    // An unrelated menu temporarily makes the screen inert; keep the current step.
    const blocked=!sheet.hidden && steps[index]?.optional&&!onSheet.has(steps[index].key);
    if(!blocked)while(index<steps.length&&skip(steps[index]))index++;
    active=steps[index];
    let node=active&&find(active.key);
    if(!node&&active){
      if(!sheet.hidden){active=dismiss;node=find('dismiss')}
      else{
        let back=index-1;
        while(back>=0 && (!find(steps[back].key)||skip(steps[back])))back--;
        if(back>=0){index=back;active=steps[index];node=find(active.key)}
      }
    }
    const changed=active!==prev||node!==target;
    const done=index>=steps.length;
    const copy=done?t('أحسنت! اضغط لإعادة الشرح.|Done! Tap to try again.|Tamamlandı! Tekrar deneyin.|Bravo ! Touchez pour recommencer.|Готово! Нажмите для повтора.'):
      t((node?active:dismiss).copy);
    if(words.textContent!==copy)words.textContent=copy;
    const fmt=n=>n.toLocaleString(lang);
    const number=steps.slice(0,index).filter(s=>!s.optional||s.used).length+1;
    const total=number+remaining(id);
    count.textContent=done?'✓':fmt(number)+' / '+fmt(total);
    bar.dataset.done=String(done);
    bar.style.setProperty('--completed',Math.min(100,100*(done?1:number/Math.max(1,total)))+'%');
    if(changed){
      unmark();target=node;
      if(node){
        node.classList.add('lesson-target');
        node.setAttribute('aria-describedby','lessonTip');
      }
    }
    if(target && (changed||force))fit(target);
    force=false;
    position();
    if(follow)reveal();
    follow=false;
  }
  function update(){
    if(!frame)frame=requestAnimationFrame(render);
  }
  function setEnabled(value){
    enabled=value;
    if(!enabled){bar.hidden=true;unmark();follow=false}
    const {t}=context;
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.querySelector('span').textContent=t(enabled?'إخفاء الخطوات|Hide steps|Adımları gizle|Masquer les étapes|Скрыть шаги':'أرشدني|Guide me|Bana göster|Me guider|Подсказки');
    hide.title=t('إخفاء الشرح|Hide hints|İpuçlarını gizle|Masquer les conseils|Скрыть подсказки');
    hide.setAttribute('aria-label',hide.title);
    force=true;update();
  }
  function restart(){
    close(false);steps=guideLesson(context.id,panel);index=0;active=null;force=true;update();
  }
  function start(next){
    const same=context?.app===next.app&&context?.id===next.id;
    context=next;
    if(!same){index=0;steps=guideLesson(context.id,panel)}
    active=null;unmark();
    setEnabled(enabled);
  }
  function dismissed(){
    if(active?.key==='dismiss'&&active!==dismiss){
      index++;active=null;unmark();follow=true;
    }
  }
  function event(e){
    if(!active||!enabled||active===dismiss||panel.hidden)return;
    const node=e.target.closest('[data-guide]');
    if(!node)return;
    const compose=active.event==='compose';
    const submit=e.type==='keydown'&&e.key==='Enter'&&!e.isComposing&&node.dataset.guide==='compose'&&!node.value;
    const action=node.dataset.guide;
    const sent=submit||e.type==='click'&&action==='send'&&node.hidden;
    if((compose||active.key==='send') && sent){
      if(!panel.querySelector('.bubble.dots'))return;
      index=steps.length;
    }else{
      if(action!==active.key || !(compose?['click','input'].includes(e.type):e.type===active.event))return;
      if(active.valid&&!active.valid(node)){update();return}
      active.used=true;index++;
    }
    active=null;unmark();follow=true;update();
  }
  for(const type of ['click','input','change','keydown']){
    panel.addEventListener(type,e=>{
      if(e.type==='keydown'&&e.key!=='Enter')return;
      event(e);
      // Also recalculate after typing a new query or choosing a different currency.
      update();
    });
  }
  panel.addEventListener('scroll',reposition,true);
  panel.addEventListener('load',e=>{
    if(e.target.tagName==='IMG'){force=true;update()}
  },true);
  panel.addEventListener('animationend',e=>{
    if(e.animationName==='sheet-in'){force=true;update()}
  });
  if(window.ResizeObserver)new ResizeObserver(()=>{force=true;update()}).observe(panel);
  window.addEventListener('resize',reposition);
  document.fonts?.ready.then(update);
  hide.onclick=()=>{pause();setEnabled(false);toggle.focus({preventScroll:true})};
  toggle.onclick=()=>{pause();follow=!enabled;setEnabled(!enabled)};
  prompt.onclick=()=>{
    pause();
    if(index>=steps.length)restart();
    else{follow=true;force=true;update()}
  };
  return {start,update,restart,dismissed};
}
