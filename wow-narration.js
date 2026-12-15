/* Pre-rendered local Mark reference narration. No credentials, models or speech uploads.
   The build pins each language catalogue, which binds exact public UI text to audio.
   Dialogue & report contents never become URLs or TTS input. */
(() => {
  'use strict';
  const versions = {"ar":"90dcd795a812e98d2bddd45cab8dd54317d169f29e8d41d2a4bbf8e21f839402","en":"f38d9345d4da63676da63c4173a985d04dbb11fbed334d932450b618fbf807b0","tr":"d102613135ec72765766eb7391b1df9ca9448548ee4c60b9d4bd497d5929e953","fr":"21c7e18d7ed9aecb198e6b1818690221fe1b632c932b9068e7ea2c0080c70fc8","ru":"5cdb90a923da1532bdacfb96eb9f754c70f979c2ddc5791e77329ca5b9c6d435"};
  const loaded = new Map();
  const recent = new Map();
  const locales = ['ar','en','tr','fr','ru'];
  const digest = async data => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
    x=>x.toString(16).padStart(2,'0')).join('');
  const valid = value => {
    if (!value) throw new Error('invalid narration');
  };
  const temporary=new Set([408,429,500,502,503,504]);
  function waitForRetry(header,signal) {
    const after=header?.trim();
    const delay=!after?250:/^\d+$/.test(after)?Number(after)*1000:Math.max(0,Date.parse(after)-Date.now());
    // A long recovery window is better handled by the visible replay button.
    valid(!signal.aborted && delay<=4000);
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{
        signal.removeEventListener('abort',cancel);
        resolve();
      },delay+40+Math.random()*120);
      function cancel(){
        clearTimeout(timer);
        reject(new DOMException('Cancelled','AbortError'));
      }
      signal.addEventListener('abort',cancel,{once:true});
    });
  }
  // Only public, immutable GETs. Both attempts share the original step deadline.
  async function read(path,signal) {
    const options={signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'};
    let response;
    try {
      response=await fetch(path,options);
      if (!temporary.has(response.status)) return response;
    } catch (error) {
      if (signal.aborted || !(error instanceof TypeError)) throw error;
    }
    response?.body?.cancel().catch(()=>{});
    await waitForRetry(response?.headers.get('Retry-After'),signal);
    return fetch(path,{...options,cache:'reload'});
  }
  async function verified(path, expected, max, signal) {
    const res=await read(path,signal);
    valid(res.ok && Number(res.headers.get('content-length'))<=max);
    const data=await res.arrayBuffer();
    valid(!signal.aborted && data.byteLength<=max && await digest(data)===expected);
    return data;
  }
  async function clip(lang,text,signal){
    valid(locales.includes(lang) && typeof text==='string' && text.length>0);
    if (!loaded.has(lang)) {
      const pin=versions[lang];
      valid(/^[a-f0-9]{64}$/.test(pin));
      const json=await verified('/narration/'+lang+'.json?v='+pin.slice(0,16),pin,192*1024,signal);
      const index=JSON.parse(new TextDecoder().decode(json));
      valid(index.lang===lang && index.engine==='mark-zonos3-reference-v1' && Array.isArray(index.rows));
      loaded.set(lang,new Map(index.rows.map(row=>[row.text,row])));
    }
    const entry=loaded.get(lang).get(text);
    valid(entry && /^[a-f0-9]{64}$/.test(entry.hash) && entry.bytes>0 && entry.bytes<512000);
    if (!recent.has(entry.hash)) {
      const path='/narration/'+lang+'/'+entry.hash.slice(0,24)+'.mp3';
      const data=await verified(path,entry.hash,entry.bytes,signal);
      valid(data.byteLength===entry.bytes && !signal.aborted);
      if (recent.size>=12) recent.delete(recent.keys().next().value);
      recent.set(entry.hash,{data,duration:entry.seconds,cueMs:entry.cueMs});
    }
    return recent.get(entry.hash);
  }

  function create(onState,onProgress){
    let context,output,controller,source,media,frame,timer,level=1,objectURL;
    function stop(){
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      controller?.abort();
      controller=null;
      if (source) {
        source.onended=null;
        source.stop();
        source.disconnect();
        source=null;
      }
      if (media && objectURL) {
        media.onended=media.onerror=null;
        media.pause();
        media.removeAttribute('src');
        media.load();
        URL.revokeObjectURL(objectURL);
        objectURL=null;
      }
    }
    function gain(value) {
      level=Math.min(1,Math.max(0,value));
      if (output) output.gain.setTargetAtTime(level,context.currentTime,.012);
      if (media) media.volume=level;
    }
    function prepare(){
      // Unlock during the user's gesture, before fetching or decoding anything.
      try {
        const Ctx=window.AudioContext||window.webkitAudioContext;
        if (!Ctx) return Promise.resolve(false);
        if (!context || context.state==='closed') {
          context=new Ctx({latencyHint:'interactive'});
          output=context.createGain();
          output.gain.value=level;
          output.connect(context.destination);
        }
        return context.resume().then(()=>context.state==='running',()=>false);
      } catch {return Promise.resolve(false)}
    }
    async function play(lang,text){
      stop();
      controller=new AbortController();
      const {signal}=controller;
      const live=()=>!signal.aborted && !document.hidden && document.documentElement.lang===lang;
      function finish(state){
        if (signal.aborted) return;
        stop();
        onState(state);
      }
      const done=()=>finish('idle'), failed=()=>finish('error');
      function begin(duration,clock,cueMs=0){
        if (!live()) return done();
        clearTimeout(timer);
        timer=setTimeout(failed,(duration+6)*1000);
        onState('playing',duration);
        const reduced=document.documentElement.hasAttribute('data-still') ||
          document.documentElement.dataset.wfMotion==='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) return;
        function tick(){
          if (!live()) return done();
          // The action marker follows the recording even after a delayed start.
          const seconds=clock();
          const progress=Math.min(1,Math.max(0,seconds/duration));
          onProgress(progress,seconds*1000>=cueMs);
          if (progress<1) frame=requestAnimationFrame(tick);
        }
        tick();
      }
      timer=setTimeout(failed,12500);
      onState('loading');
      try {
        const [ready,item]=await Promise.all([prepare(),clip(lang,text,signal)]);
        if (!live()) return done();
        if (ready) {
          let decoded;
          try { decoded=await context.decodeAudioData(item.data.slice(0)) } catch {}
          if (!live()) return done();
          if (decoded && context.state==='running') {
            source=context.createBufferSource();
            source.buffer=decoded;
            source.connect(output);
            source.onended=done;
            const start=context.currentTime;
            source.start(start);
            return begin(decoded.duration,()=>context.currentTime-start,item.cueMs);
          }
        }
        // Some WebViews have an MP3 player but no AudioContext.
        media??=new Audio();
        objectURL=URL.createObjectURL(new Blob([item.data],{type:'audio/mpeg'}));
        media.src=objectURL;
        media.volume=level;
        media.onended=done;
        media.onerror=failed;
        await media.play();
        if (!live()) return done();
        begin(Number.isFinite(media.duration)?media.duration:item.duration,()=>media.currentTime,item.cueMs);
      } catch {failed()}
    }
    return {play,stop,gain};
  }
  window.WowNarration=Object.freeze({create,locales:Object.freeze(locales)});
})();
