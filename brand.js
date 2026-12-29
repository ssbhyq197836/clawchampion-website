(() => {
  const one = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const lang = one('#languages');
  const nav = one('#nav');
  const menu = one('.menu-btn');
  const setMenu = open => {
    menu.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('opened',open);
    if(open) lang.open=false;
  };
  menu.addEventListener('click',()=>setMenu(!nav.classList.contains('opened')));
  document.addEventListener('click',e=>{
    if (!lang.contains(e.target)) lang.open=false;
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape') return;
    if(lang.open) {lang.open=false;lang.querySelector('summary').focus()}
    if(nav.classList.contains('opened')) {setMenu(false);menu.focus()}
  });
  lang.addEventListener('toggle',()=>{
    if(!lang.open)return;
    setMenu(false);
    const panel=one('.options');
    panel.style.removeProperty('translate');
    const r=panel.getBoundingClientRect();
    const dx=Math.min(0,innerWidth-12-r.right)+Math.max(0,12-r.left);
    panel.style.translate=dx+'px';
  });
  const video=one('#trailer');
  function modal(sel,id) {
    const dialog=one(id);
    if (!dialog || !dialog.showModal) return;
    all(sel).forEach(button=>button.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey)return;
      e.preventDefault();
      dialog.showModal();
      if(id==='#film') video.play().catch(()=>{video.controls=true});
    }));
    dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    dialog.addEventListener('close',()=>{if(id==='#film')video.pause()});
  }
  modal('[data-film]','#film');
  modal('[data-install]','#stores');
  all('[data-pet]').forEach((button,n)=>button.addEventListener('click',()=>{
    all('.pet-story').forEach((story,i)=>story.hidden=i!==n);
    all('.pet').forEach((figure,i)=>figure.hidden=i!==n);
    all('[data-pet]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
  }));
  const dock=one('.dock'),hero=one('.hero'),end=one('#download');
  const inlineBadges=one('.hf-download .badges');
  const header=inlineBadges && one('header');
  const links=all('nav a');
  const targets=links.map(a=>document.getElementById(a.hash.slice(1)));
  function refresh(){
    // A short screen can open above the badges. Keep a dock until the badges enter view.
    const box=inlineBadges && inlineBadges.getBoundingClientRect();
    const badgesInView=box && box.bottom>(header?.getBoundingClientRect().bottom || 0) && box.top<innerHeight;
    const hideDock=!!((hero && hero.getBoundingClientRect().bottom>85) ||
      badgesInView || end.getBoundingClientRect().top<innerHeight-8);
    if(dock.hidden!==hideDock) dock.hidden=hideDock;
    if(!hero) return;
    let active=0;
    targets.forEach((el,i)=>{if(el&&el.getBoundingClientRect().top<=150)active=i});
    links.forEach((a,i)=>a.classList.toggle('active',i===active));
  }
  let scheduled=false;
  function onMove(){if(!scheduled){scheduled=true;requestAnimationFrame(()=>{refresh();scheduled=false})}}
  ['scroll','resize','pageshow','load'].forEach(name=>window.addEventListener(name,onMove,{passive:true}));
  if(inlineBadges){
    document.fonts?.ready.then(onMove);
    if('ResizeObserver' in window){
      const layout=new ResizeObserver(onMove);
      layout.observe(inlineBadges);
      layout.observe(document.body);
    }
  }
  refresh();
  const chat=one('#chat');
  if (hero && ['www.clawchampion.com','clawchampion.com'].includes(location.hostname) && window.chatbase){
    chat.hidden=false;
    chat.addEventListener('click',()=>{window.chatbase('open');window.chatbase('show')});
  }
  // Fit headings across scripts. Each translated line has its own natural length.
  if(hero){
    function fit(){
      const heading=one('.hero h1'),words=[...heading.children];
      heading.style.removeProperty('--fit');
      const size=parseFloat(getComputedStyle(heading).fontSize);
      const ratio=heading.clientWidth/Math.max(...words.map(t=>t.scrollWidth));
      if (ratio<1) heading.style.setProperty('--fit',(size*ratio*.99)+'px');
    }
    if(document.fonts)document.fonts.ready.then(fit);
    window.addEventListener('resize',fit);
    fit();
  }
})();
document.querySelectorAll('[data-speed]').forEach(button=>button.addEventListener('click',()=>{
  const clip=document.querySelector('.study video');
  clip.defaultPlaybackRate=clip.playbackRate=Number(button.dataset.speed);
  if(clip.ended) clip.currentTime=0;
  clip.play().catch(()=>{clip.controls=true});
}));
document.querySelector('.study video')?.addEventListener('ratechange',e=>{
  document.querySelectorAll('[data-speed]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.speed)===e.target.playbackRate)));
});
