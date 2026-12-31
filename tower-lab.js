/* Standalone, no tracking or storage. The original tower player remains independent. */
(() => {
  const lab = document.querySelector('.tl-lab');
  if (!lab) return;
  const strip = lab.querySelector('.tl-tabs');
  const tabs = [...strip.children];
  for(const tab of tabs) tab.hash=tab.dataset.anchor;
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const films = [...lab.querySelectorAll('video')];
  lab.querySelectorAll('[data-next]').forEach(a=>{a.hash=tabs[Number(a.dataset.next)].hash;});
  const pending = new Map();
  const halt = () => {pending.clear(); films.forEach(v => v.pause());};
  let active = 0;
  const here = () => Math.max(0, tabs.findIndex(tab => tab.hash === location.hash));
  function pick(index, focus, move) {
    if (index !== active) halt();
    active = index;
    tabs.forEach((t,i) => {
      t.setAttribute('role','tab');
      t.tabIndex = i===index ? 0 : -1;
      t.setAttribute('aria-selected',String(i===index));
      panels[i].setAttribute('role','tabpanel');
      panels[i].setAttribute('aria-labelledby',t.id);
      panels[i].hidden = i!==index;
    });
    if (focus) tabs[index].focus({preventScroll:true});
    if (move) {
      try { history.replaceState(history.state,'',tabs[index].hash); } catch {}
      const r=lab.getBoundingClientRect();
      if (r.top < (document.querySelector('header')?.offsetHeight||0) - 3 || r.top > innerHeight * .32) lab.scrollIntoView({behavior:'instant',block:'start'});
    }
  }
  strip.setAttribute('role','tablist');
  tabs.forEach((t,i)=>{
    t.addEventListener('click',e=>{
      if (e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
      e.preventDefault();pick(i,true,true);
    });
    t.addEventListener('keydown',e=>{
      const target={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1,' ':i}[e.key];
      if (target!==undefined) { e.preventDefault();pick(target,true,true); }
    });
  });
  lab.querySelectorAll('[data-next]').forEach(a=>a.addEventListener('click',e=>{
    if (e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    e.preventDefault();pick(Number(a.dataset.next),true,true);
  }));
  window.addEventListener('hashchange',()=>{if(tabs.some(t=>t.hash===location.hash))pick(here(),false,false);});
  document.querySelector('.tl-shortcut')?.addEventListener('click',()=>pick(0,false,false));
  function keepVisible(el) {
    const r=el.getBoundingClientRect(), top=(document.querySelector('header')?.offsetHeight||0)+9;
    if (r.top < top || r.bottom > innerHeight-5) window.scrollBy({top:r.top-top,behavior:'instant'});
  }
  for(const p of panels.slice(0,2)) {
    const el=s=>p.querySelector(s);
    const film=el('video'), watch=el('.tl-watch'), wipe=el('.tl-wipe'), cmp=el('.tl-cmp');
    const line=el('.tl-line'), range=el('input'), stops=[...p.querySelectorAll('[data-moment]')];
    const reveal=el('.tl-why'), answer=el('.tl-answer');
    const cover=el('.tl-poster');
    let engaged=false;
    cover.hidden=false;
    film.tabIndex=-1;
    const engage=()=>{engaged=true;film.tabIndex=0;cover.hidden=true;};
    cover.addEventListener('click',()=>{el('.tl-go').click();film.focus({preventScroll:true});});
    let lastStop=-1;
    function choose(i) {
      lastStop=i;
      stops.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      line.textContent=stops[i]?.dataset.note || line.dataset.default;
    }
    function compare(on) {
      if (on) { halt(); choose(-1); line.textContent=line.dataset.drag; }
      else line.textContent=stops[lastStop]?.dataset.note || line.dataset.default;
      wipe.hidden=!on; film.hidden=on;cover.hidden=on||engaged;
      cmp.setAttribute('aria-pressed',String(on));
      cmp.querySelector('span').textContent=on?cmp.dataset.back:cmp.dataset.compare;
      if (on) { keepVisible(el('.tl-frame'));range.focus({preventScroll:true}); }
    }
    function seek(){
      if(!pending.has(film)||film.readyState<1)return;
      const pos=pending.get(film);pending.delete(film);
      film.currentTime=Number(stops[pos].dataset.moment);
    }
    film.addEventListener('loadedmetadata',seek);
    film.addEventListener('seeked',()=>{
      if (film.paused && !film.seeking && wipe.hidden) choose(stops.findIndex(b=>Math.abs(film.currentTime-Number(b.dataset.moment))<.048));
    });
    film.addEventListener('play',()=>{engage();pending.delete(film);choose(-1);});
    const error=()=>{pending.delete(film);cover.hidden=true;el('.tl-save').hidden=false;el('.tl-go').hidden=true;};
    film.addEventListener('error',error);
    if (film.error) error();
    cmp.addEventListener('click',()=>compare(wipe.hidden));
    const slide=()=>{
      wipe.style.setProperty('--split',range.value+'%');
      range.setAttribute('aria-valuetext',stops[0].querySelector('time').textContent+' · '+range.value+'% / '+stops[2].querySelector('time').textContent+' · '+(100-range.value)+'%');
    };
    range.addEventListener('input',slide);slide();
    range.addEventListener('keydown',e=>{if (e.key==='Escape') {compare(false);cmp.focus({preventScroll:true});}});
    el('.tl-go').addEventListener('click',()=>{
      halt(); engage(); compare(false); choose(-1); keepVisible(el('.tl-frame'));
      film.currentTime=0; film.playbackRate=1;
      film.play().catch(()=>{if(film.error)error();});
    });
    stops.forEach((b,i)=>b.addEventListener('click',()=>{
      halt();engage();compare(false);choose(i);
      if(film.error) {
        film.poster=b.querySelector('img').src;
      } else {
        pending.set(film,i);
        if (film.readyState<1) film.load(); else seek();
      }
      keepVisible(el('.tl-frame'));
    }));
    answer.hidden=true;reveal.hidden=false;
    reveal.setAttribute('aria-expanded','false');
    reveal.addEventListener('click',()=>{
      answer.hidden=!answer.hidden;
      reveal.setAttribute('aria-expanded',String(!answer.hidden));
      if(!answer.hidden) {film.pause();if(answer.getBoundingClientRect().bottom>innerHeight-10)keepVisible(el('.tl-solution'));}
    });
    watch.hidden=false;
  }
  document.addEventListener('play',e=>{
    if(e.target.tagName!=='VIDEO')return;
    films.forEach(v=>{if(v!==e.target)v.pause();});
    if(lab.contains(e.target) && e.target.closest('[hidden]'))e.target.pause();
  },true);
  document.addEventListener('click',e=>{if(e.target.closest('a[data-visit],[data-install]'))halt();},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
  window.addEventListener('pagehide',halt);
  if('IntersectionObserver' in window) {
    const guard=new IntersectionObserver(([ent])=>{
      document.body.classList.toggle('tl-reading',ent.isIntersecting);
      if(!ent.isIntersecting)halt();
    });
    guard.observe(lab);
  }
  const langs=document.getElementById('languages');
  langs?.addEventListener('toggle',()=>{
    if(!langs.open)return;
    const rect=lab.getBoundingClientRect();
    const visible=rect.top<innerHeight*.78 && rect.bottom>85;
    if(visible)langs.querySelectorAll('a[data-page]').forEach(a=>{a.hash=tabs[active].hash;});
  });
  lab.classList.add('tl-js');
  pick(here(),false,false);
})();
