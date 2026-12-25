(() => {
 'use strict';
 const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q));
 const hero=$('#hero-motion'),toggle=$('.motion-toggle'),film=$('#film'),clip=$('#trailer');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let intent=!reduce.matches&&!navigator.connection?.saveData, visible=true;
 function paint(){
   toggle.hidden=false;
   toggle.classList.toggle('off',!intent);
   toggle.setAttribute('aria-label',intent?toggle.dataset.pause:toggle.dataset.resume);
 }
 function update(){
   if(!intent||!visible||document.hidden||film.open){hero.pause();return}
   if(!hero.getAttribute('src'))hero.src=hero.dataset.path;
   hero.play().catch(e=>{if(e.name!=='AbortError'){intent=false;paint()}});
 }
 hero.muted=true;
 hero.addEventListener('playing',()=>{hero.classList.add('running');paint()});
 hero.addEventListener('error',()=>{hero.classList.remove('running');toggle.hidden=true});
 toggle.addEventListener('click',()=>{intent=!intent;paint();update()});
 document.addEventListener('visibilitychange',update);
 reduce.addEventListener?.('change',()=>{intent=!reduce.matches;paint();update()});
 new MutationObserver(update).observe(film,{attributes:true,attributeFilter:['open']});
 if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(hero);
 const art=$('.art img');
 const init=()=>{paint();update()};
 if(art.complete)init();else art.addEventListener('load',init,{once:true});
 const tabs=$$('[data-club]'), panels=$$('[data-panel]');
 const club=$('#arcade');
 const names=tabs.map(t=>t.dataset.club);
 function activate(key,scroll){
   const selected=names.indexOf(key);
   if(selected===-1)return;
   tabs.forEach((tab,i)=>{
     tab.setAttribute('aria-selected',String(selected===i));
     tab.tabIndex=selected===i?0:-1;
     panels[i].hidden=selected!==i;
   });
   if(scroll)club.scrollIntoView({block:'start',behavior:'instant'});
 }
 function route(){
   const key=location.hash.slice(1);
   if(names.includes(key))activate(key,true);
   else if(key==='arcade')activate('machines',false);
   else if(key==='demo')activate('machines',true);
 }
 tabs.forEach((b,i)=>{
   b.addEventListener('click',()=>{
     const k=b.dataset.club;activate(k,false);
     try{history.replaceState(null,'','#'+k)}catch{location.hash=k}
     if(b.getBoundingClientRect().top<75)club.scrollIntoView({block:'start'});
   });
   b.addEventListener('keydown',e=>{
     let n=i,dir=document.documentElement.dir==='rtl'?-1:1;
     if(e.key==='ArrowLeft')n-=dir;else if(e.key==='ArrowRight')n+=dir;
     else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;
     e.preventDefault();
     let next=tabs[(n+tabs.length)%tabs.length];next.focus({preventScroll:true});next.click();
   });
 });
 addEventListener('hashchange',route);
 document.addEventListener('DOMContentLoaded',()=>{
   route();
   if(names.includes(location.hash.slice(1)))document.fonts?.ready.then(route);
 },{once:true});
 $('#languages').addEventListener('toggle',()=>{
   const hash=location.hash;
   $$('.options [data-page]').forEach(a=>{a.hash=names.includes(hash.slice(1))?hash:''});
 });
 const voice=$$('.voice-options button');
 const movies={'en':'assets/champion-film.mp4','zh-Hant':'assets/champion-film-tw.mp4'};
 function captions(which) {
   const preferred=which==='en'?'zh-Hant':'en';
   for(const tag of clip.querySelectorAll('track')){
     const active=tag.srclang===preferred;
     tag.default=active;
     tag.track.mode=active?'showing':'disabled';
   }
 }
 captions(voice.find(b=>b.getAttribute('aria-pressed')==='true').dataset.sound);
 let cue=0,version=0;
 voice.forEach(b=>b.addEventListener('click',()=>{
   if(b.getAttribute('aria-pressed')==='true')return;
   const which=b.dataset.sound,now=++version;
   if(clip.readyState>=1)cue=clip.ended?0:clip.currentTime;
   const resume=!clip.paused||clip.ended;
   const speed=clip.playbackRate;
   voice.forEach(v=>v.setAttribute('aria-pressed',String(v===b)));
   $$('[data-film]').forEach(a=>a.href=movies[which]);
   clip.pause();
   clip.addEventListener('loadedmetadata',()=>{
    if(now!==version)return;
    captions(which);
    clip.currentTime=Math.min(cue,Math.max(0,clip.duration-.15));
    clip.playbackRate=speed;
   },{once:true});
   clip.src=movies[which];clip.preload='auto';clip.load();captions(which);
   if(resume)clip.play().catch(()=>{});
 }));
})();
