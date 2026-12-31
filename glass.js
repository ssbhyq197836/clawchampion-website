(() => {
 const films = Array.from(document.querySelectorAll('#hf-viewer video, .glass-take video'));
 const detail = films.filter(v => v.closest('.glass-take'));
 let token=0;
 function stopOthers(current) {
  for (const v of films) if (v!==current && !v.paused) v.pause();
 }
 for (const v of films) v.addEventListener('play', () => {if (!v.paused) {++token; stopOthers(v)}});
 for (const v of detail) {
  const row=v.closest('.glass-take').querySelector('.glass-stops');
  // Leave native controls in place until JS can provide an unobstructed view.
  const wrap=document.createElement('div');
  wrap.className='glass-player';
  v.before(wrap);wrap.append(v);
  const go=document.createElement('button');
  go.type='button';go.className='glass-start';
  go.setAttribute('aria-label',document.querySelector('.hf-play').firstChild.textContent.trim()+' · '+v.getAttribute('aria-label'));
  const lens=document.createElement('span');
  lens.setAttribute('aria-hidden','true');
  go.append(lens);wrap.append(go);
  const showStill=()=>{v.controls=false;go.hidden=false};
  const showControls=()=>{go.hidden=true;v.controls=true};
  showStill();
  go.addEventListener('click',()=>{
   ++token;stopOthers(v);
   const fromKey=go.matches(':focus-visible');
   showControls();
   if(v.ended)v.currentTime=0;
   v.play().catch(showControls);
   if(fromKey)v.focus({preventScroll:true});
  });
  v.addEventListener('play',()=>{if (!v.paused)showControls()});
  v.addEventListener('ended',showStill);
  v.addEventListener('error',showControls);
  row.hidden=false;
  const buttons=row.querySelectorAll('button');
  const clear=()=>buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
  v.addEventListener('play',()=>{if (!v.paused)clear()});
  v.addEventListener('seeking',()=>buttons.forEach(b=>{
   if (Math.abs(v.currentTime-Number(b.dataset.frame))>0.051) b.setAttribute('aria-pressed','false');
  }));
  buttons.forEach(b=>b.addEventListener('click',()=>{
   const seq=++token;
   stopOthers(v); v.pause(); clear();
   const seek=()=>{
    if(seq!==token)return;
    showStill();
    v.currentTime=(Math.round(Number(b.dataset.frame)*30)+0.25)/30;
    b.setAttribute('aria-pressed','true');
   };
   if(v.readyState>=1) seek();
   else {
    v.addEventListener('loadedmetadata',seek,{once:true});
    v.preload='auto';v.load();
   }
  }));
 }
 function leave(){++token;stopOthers(null)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
 window.addEventListener('pagehide',leave);
 document.addEventListener('click',e=>{
  if(e.target.closest?.('a[data-hf], [data-open-stores], [data-install], [data-download]')) leave();
 },true);
 if('MutationObserver' in window) document.querySelectorAll('dialog:not(#hf-viewer)').forEach(d=>new MutationObserver(()=>{if(d.open)leave()}).observe(d,{attributes:true,attributeFilter:['open']}));
})();
