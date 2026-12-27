(() => {
  'use strict';
  const one=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const box=one('#lib-find'), reset=one('#lib-clear'), count=one('[data-count]');
  const sections=all('.lib-section');
  const clean=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[’'‐‑–-]/g,' ').trim();
  const entries=all('[data-guide-id],li[data-search]').map(el=>({
    el, text:clean(el.textContent+' '+(el.dataset.search||'')), pos:el.hasAttribute('data-search')?Array.prototype.indexOf.call(el.parentNode.children,el):-1
  }));
  function search(){
    const terms=clean(box.value).split(/\s+/).filter(Boolean), active=terms.length>0;
    let n=0;
    for(const {el,text,pos} of entries) {
      const found=terms.every(x=>text.includes(x));
      if(found)n++;
      el.hidden=!found||(!active && pos>=4);
    }
    reset.hidden=!box.value;
    one('.lib-empty').hidden=!!n;
    count.textContent=count.dataset.count.replace('{n}',String(n));
    for(const s of sections){
      s.hidden=!s.querySelector('li:not([hidden])');
      s.querySelector('.lib-more').hidden=active;
    }
    for(const el of all('.lib-hub .lib-grid,.lib-hub .lib-reel,.lib-hub #guides>h2'))el.hidden=active;
  }
  function clear(){box.value='';search()}
  one('.lib-tools').hidden=false;
  box.addEventListener('input',search);
  box.addEventListener('keydown',e=>{if(e.key==='Escape')clear()});
  reset.addEventListener('click',()=>{clear();box.focus()});
  search();
  function sync(id) {
    for(const a of all('#languages .options a'))a.hash=id?'#'+id:'';
  }
  function openAnchor(){
    const id=location.hash.slice(1),el=document.getElementById(id);
    if(!el?.dataset.guideId)return;
    if(el.hidden)clear();
    el.open=true;
    sync(id);
    requestAnimationFrame(()=>el.scrollIntoView({block:'start',behavior:'instant'}));
  }
  all('.lib-list details').forEach(el=>{
    el.addEventListener('toggle',()=>{if(el.open)sync(el.id)});
    const btn=el.querySelector('.lib-copy'), label=btn.textContent;
    btn.hidden=false;
    btn.addEventListener('click',async()=>{
      const url=location.protocol==='file:'?location.href.split('#')[0]:one('link[rel=canonical]').href;
      const address=url+'#'+el.id;
      try{
        await navigator.clipboard.writeText(address);
        btn.textContent=btn.dataset.success;
        setTimeout(()=>{btn.textContent=label},2000);
      }catch{const field=document.createElement('input');field.readOnly=true;field.value=address;field.setAttribute('aria-label',label);field.style.width='100%';btn.replaceWith(field);field.select()}
    });
  });
  window.addEventListener('hashchange',openAnchor);
  openAnchor();
  const video=one('.lib-reel video');
  if(!video)return;
  window.ccSignals?.round?.(video,0);
  all('.lib-row').forEach(el=>{el.hidden=false});
  function play(rate){
    video.currentTime=0;
    video.playbackRate=rate;
    video.play().catch(()=>{video.controls=true});
  }
  all('[data-pace]').forEach(btn=>btn.addEventListener('click',()=>play(Number(btn.dataset.pace))));
  const reply=one('.lib-reply');
  all('[data-guess]').forEach(btn=>btn.addEventListener('click',()=>{
    all('[data-guess]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    reply.textContent=btn.dataset.guess==='1'?reply.dataset.ok:reply.dataset.other;
    play(1);
  }));
})();
