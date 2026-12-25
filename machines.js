(() => {
 'use strict';
 const host=document.querySelector('#club-machines'),dlg=host.querySelector('#mc-focus');
 const grid=host.querySelector('#mc-tiles'), buttons=[...grid.querySelectorAll('.mc-tile')];
 const more=host.querySelector('.mc-toggle'),caption=more.querySelector('span');
 if(!dlg.showModal)return;
 host.classList.add('mc-ready');
 more.hidden=false;
 more.addEventListener('click',()=>{
  const first=buttons.find(b=>!b.offsetWidth);
  const expanded=grid.classList.toggle('mc-expanded');
  more.setAttribute('aria-expanded',String(expanded));
  caption.textContent=expanded?caption.dataset.less:caption.dataset.more;
  if(expanded&&first) {
   first.focus({preventScroll:true});
   first.scrollIntoView({block:'nearest'});
  } else if(!expanded) {
   host.scrollIntoView({block:'start'});
  }
 });
 const dir=document.documentElement.dir==='rtl'?-1:1;
 let current=0, initialX;
 function show(n){
   current=(n+buttons.length)%buttons.length;
   const button=buttons[current];
   const img=button.querySelector('img').cloneNode();
   img.loading='eager'; img.alt='';
   dlg.querySelector('.mc-art').replaceChildren(img);
   dlg.querySelector('.mc-count').textContent=String(current+1).padStart(2,'0')+' / '+buttons.length;
   dlg.querySelector('#mc-title').textContent=button.getAttribute('aria-label');
   dlg.querySelector('.mc-hint').textContent=button.dataset.insight;
   dlg.querySelector('.mc-description').textContent=button.nextElementSibling.textContent;
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{show(i);dlg.showModal()}));
 dlg.querySelector('.close').addEventListener('click',()=>dlg.close());
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
 dlg.querySelectorAll('[data-skip]').forEach(b=>b.addEventListener('click',()=>show(current+Number(b.dataset.skip))));
 dlg.addEventListener('keydown',e=>{
   if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();show(current+(e.key==='ArrowRight'?dir:-dir));
   }
 });
 const art=dlg.querySelector('.mc-art');
 art.addEventListener('touchstart',e=>{initialX=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
 art.addEventListener('touchend',e=>{
  if(initialX==null)return;
  const diff=initialX-e.changedTouches[0].clientX;
  if(Math.abs(diff)>40)show(current+dir*Math.sign(diff));
  initialX=null;
 },{passive:true});
 dlg.querySelector('[data-install]').addEventListener('click',()=>dlg.close());
})();
