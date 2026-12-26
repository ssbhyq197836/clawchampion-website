/* ClawChampion · single-page quiz. Only correctness and scores are counted. */
(() => {
  'use strict';
  const url = 'https://www.clawchampion.com/#quiz';
  const gold = '#ffce4a';
  const name = 'ClawChampion';
  const icon = {
    next:'M4 12h16m-7-7 7 7-7 7',save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
    again:'M3 4v6h6m-6 0a9 9 0 1 1 2 8',copy:'M9 6V3h11v13h-3M4 8h11v13H4z',
    share:'M12 16V3m-5 5 5-5 5 5M7 11H4v10h16V11h-3',
    right:'m4 12 5 5L20 6', wrong:'M6 6l12 12M6 18 18 6'
  };
  function mark(key) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','cq-ic cq-'+key); svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 24 24');
    const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',icon[key]);
    svg.append(p); return svg;
  }
  // Original scalloped medal with embossed stars, laurel branches, enamel and folded ribbons.
  function medal() {
    const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
    const star='M0 -44 13 -15 44 -13 20 8 27 40 0 23 -27 40 -20 8 -44 -13 -13 -15Z';
    const rim=repeat(48,i=>'<path transform="rotate('+i*7.5+' 250 217)" d="M250 33V48" stroke="'+(i%3?'#9d4d0c':'#fffaca')+'" stroke-width="3.6" stroke-linecap="round"/>');
    const branches=[1,-1].map(s=>'<g transform="translate(250 217) scale('+s+' 1)"><path d="M-10 124 Q-130 95 -112 -35" fill="none" stroke="#f4a51d" stroke-width="3"/>'+repeat(8,i=>'<g transform="rotate('+(-i*10.65)+')"><path d="M-118 -3q-25 -13 -15 -37 20 16 15 37m0 -1q-3 -24 19 -31 0 20 -19 31" fill="url(#cqMint)"/></g>')+'</g>').join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="780" viewBox="0 0 500 515">'+
    '<defs><linearGradient id="cqMint" x2=".75" y2="1"><stop stop-color="#fffeba"/><stop offset=".28" stop-color="#ffbd27"/><stop offset=".5" stop-color="#fff99b"/><stop offset=".81" stop-color="#ff9c03"/><stop offset="1" stop-color="#b25708"/></linearGradient>'+
    '<linearGradient id="cqFace" x2="0" y2="1"><stop stop-color="#8f4dfe"/><stop offset=".48" stop-color="#5821be"/><stop offset="1" stop-color="#260d6c"/></linearGradient>'+
    '<linearGradient id="cqBelt"><stop stop-color="#5617a4"/><stop offset=".5" stop-color="#9a51ff"/><stop offset="1" stop-color="#4b158a"/></linearGradient>'+
    '<radialGradient id="cqAura" cx=".42" cy=".33" r=".73"><stop stop-color="#ffeb69"/><stop offset="1" stop-color="#ec7b04"/></radialGradient></defs>'+
    [1,-1].map(s=>'<g transform="translate(250 0) scale('+s+' 1)"><path d="M-36 300 -128 283 -211 470 -132 452 -90 508 -18 355Z" fill="url(#cqBelt)" stroke="#301152" stroke-width="6"/><path d="M-112 297 -179 456M-99 483 -45 354" stroke="#ffc445" stroke-width="7"/><path d="M-145 325 -35 348 -65 430 -167 375Z" fill="#250950" opacity=".53"/></g>').join('')+
    '<circle cx="250" cy="226" r="194" fill="#99420d" stroke="#2c0848" stroke-width="6"/><circle cx="250" cy="217" r="192" fill="url(#cqMint)" stroke="#fff39b" stroke-width="4"/>'+rim+
    '<circle cx="250" cy="217" r="160" fill="#a65705" stroke="#b66309" stroke-width="5"/><circle cx="250" cy="214" r="156" fill="url(#cqFace)" stroke="#fff295" stroke-width="6"/>'+
    '<circle cx="250" cy="214" r="142" stroke="#d598ff" opacity=".65" fill="none" stroke-dasharray="1 10" stroke-linecap="round" stroke-width="3"/>'+branches+
    '<g fill="url(#cqMint)" stroke="#8a410d" stroke-linejoin="round" stroke-width="4"><path d="M200 140h-40q-7 69 61 69v-15q-42 0-44-39h23zm100 0h40q7 69-61 69v-15q42 0 44-39h-23z"/>'+
    '<path d="M236 212h28v42q1 18 32 20v16h-92v-16q31-2 32-20Z"/><path d="M185 127h130q-4 106-65 110-61-4-65-110Z"/><rect x="179" y="119" width="142" height="17" rx="8"/><rect x="195" y="279" width="110" height="19" rx="8"/></g>'+
    '<path d="M201 146q4 48 33 67" stroke="#ffffcb" stroke-width="8" fill="none" stroke-linecap="round"/><path d="'+star+'" transform="translate(250 179) scale(.71)" fill="#591c99" stroke="#fff4ac" stroke-width="3"/>'+
    '<path d="'+star+'" transform="translate(250 334) scale(.34)" fill="#ffdb59"/><path d="M106 89q24-4 28-34 4 30 28 34-24 6-28 35-3-29-28-35M361 301q22-3 25-28 4 25 25 28-21 5-25 28-3-23-25-28" fill="#fffdeb"/></svg>';
  }
  function el(tag,cls,text) {
    const n=document.createElement(tag);
    if(cls)n.className='cq-'+cls;
    if(text!==undefined)n.textContent=text;
    return n;
  }
  function button(label,kind,action,key) {
    const b=el('button',kind); b.type='button';
    if(key)b.append(mark(key));
    b.append(el('span','label',label)); b.addEventListener('click',action);return b;
  }
  const svgURL=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
  const escape=s=>s.replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
  function card(m,t,count,lang) {
    // A bounded single-line title. The score and web address always read left to right.
    const rtl=lang==='ar'?'rtl':'ltr';
    const type=(s,y,size,ink,dir='ltr')=>'<text x="540" y="'+y+'" direction="'+dir+'" text-anchor="middle" font-family="Arial, sans-serif" font-size="'+size+'" font-weight="bold" fill="'+ink+'">'+escape(s)+'</text>';
    const fit=(s,n)=>Math.min(n,Math.floor(872/Array.from(s).reduce((w,c)=>w+(/[\u2e80-\u9fff\uac00-\ud7af]/u.test(c)?1.08:.74),0)));
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs><radialGradient id="cqNight" cy="37%" r="75%"><stop stop-color="#7638cb"/><stop offset=".56" stop-color="#2a1152"/><stop offset="1" stop-color="#100922"/></radialGradient></defs>'+
    '<rect width="1080" height="1350" fill="url(#cqNight)"/><rect x="35" y="35" width="1010" height="1280" rx="50" fill="none" stroke="#ecc678" stroke-width="4"/><rect x="50" y="50" width="980" height="1250" rx="40" fill="none" stroke="#c48d51" stroke-width="1.5"/>'+
    type(name,161,73,'#fff')+type(t.title,230,fit(t.title,41),gold,rtl)+
    '<g transform="translate(236 255) scale(.8)">'+m+'</g>'+
    type(t.medal,957,fit(t.medal,69),'#fff',rtl)+type(t.score,1040,fit(t.score,38),'#e2d6ff',rtl)+type(count,1150,94,gold)+
    type('www.clawchampion.com/#quiz',1248,38,'#fff')+'</svg>';
  }
  function start(){
    const host=document.getElementById('club-quiz'), t=window.clubText?.quiz;
    if(!host||host.dataset.cqReady||!t||!Array.isArray(t.questions)||!t.questions.length)return;
    host.dataset.cqReady='1';
    const lang=document.documentElement.lang||'en', art=medal(), total=t.questions.length;
    let current=0,points=0,generation=0;
    const frame=el('div','frame'),badge=el('div','badge'),body=el('div','body');
    frame.append(badge,body);host.append(frame);
    function move(target,area=target){
      if(host.hidden)return;
      target.focus({preventScroll:true});
      const rect=area.getBoundingClientRect();
      const inset=window.innerWidth<=760?110:24;
      if(rect.top<90||rect.bottom>window.innerHeight-inset)area.scrollIntoView({block:'nearest',behavior:'instant'});
    }
    function paint(complete) {
      const coin=el('img','coin'); coin.alt=''; coin.width=500;coin.height=515;coin.src=svgURL(art);
      const aside=el('div','aside');
      aside.append(el('strong','title',complete?t.medal:t.title),el('p','hint',complete?t.note:t.hint));
      badge.replaceChildren(coin,aside);
      frame.classList.toggle('cq-complete',complete);
    }
    function question(first=false) {
      const idx=current, q=t.questions[idx];
      let locked=false;
      const meter=el('div','meter'), bar=el('progress','bar'), step=el('b','step',(idx+1)+' / '+total);
      step.dir='ltr';bar.max=total;bar.value=idx;bar.setAttribute('aria-label',t.title);
      meter.append(step,bar);
      const head=el('h3','question',q.q);head.id='cq-question';head.tabIndex=-1;
      const list=el('div','choices');list.setAttribute('role','group');list.setAttribute('aria-labelledby',head.id);
      const feedback=el('div','feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-atomic','true');
      const actions=el('div','actions');
      const buttons=q.options.map((option,k)=>{
        const pick=button(option,'option',()=>{
          if(locked||idx!==current)return;
          locked=true;
          const correct=k===q.a;
          if(idx===0)window.ccSignals?.emit('quiz_start');
          window.ccSignals?.emit('quiz_answer','q'+(idx+1),correct?'right':'wrong');
          if(correct)points++;
          bar.value=idx+1;
          buttons.forEach((b,i)=>{
            b.disabled=true;
            b.setAttribute('aria-pressed',String(i===k));
            if(i===q.a||i===k){
              b.classList.add(i===q.a?'cq-correct':'cq-miss');
              b.firstChild.replaceChildren(mark(i===q.a?'right':'wrong'));
            }
          });
          feedback.append(el('strong',correct?'good':'answer',correct?t.yes:t.answer+' · '+q.options[q.a]),el('span','why',q.why));
          const next=button(idx+1===total?t.claim:t.next,'primary',()=>{
            if(current!==idx)return;
            current++;
            if(current===total)finish();else question();
          },'next');
          actions.append(next);next.setAttribute('aria-describedby','cq-feedback');
          move(next,actions.parentNode);
        });
        pick.prepend(el('span','letter','ABC'[k]));return pick;
      });
      list.append(...buttons);
      feedback.id='cq-feedback';const bottom=el('div','bottom');bottom.append(feedback,actions);
      body.replaceChildren(meter,head,list,bottom);
      if(!first)move(head,body);
    }
    function finish() {
      window.ccSignals?.emit('quiz_finish','s'+points);
      const token=++generation, count=points+' / '+total;
      paint(true);
      const result=el('h3','result',t.score);result.tabIndex=-1;
      const score=el('b','number',count);score.dir='ltr';result.append(score);
      const actions=el('div','tools'), message=el('p','status');message.setAttribute('role','status');
      const fallback=el('div','fallback'), plain=el('input','url');plain.value=url;plain.readOnly=true;plain.dir='ltr';plain.setAttribute('aria-label',t.copy);
      const fileName='ClawChampion-Arcade-Quiz';
      const media=svgURL(card(art,t,count,lang));
      let png=null, ticket=null;
      const image=new Image();
      image.onload=()=>{
        if(token!==generation)return;
        try {
          const c=document.createElement('canvas');c.width=1080;c.height=1350;
          c.getContext('2d').drawImage(image,0,0,1080,1350);
          c.toBlob(blob=>{
            if(token===generation&&blob){png=blob;ticket=URL.createObjectURL(blob);}
          },'image/png');
        }catch{/* SVG download remains available. */}
      };
      image.src=media;
      const save=button(t.save,'primary',()=>{
        const a=document.createElement('a');a.download=fileName+(ticket?'.png':'.svg');a.href=ticket||media;a.rel='noopener';body.append(a);a.click();a.remove();
        window.ccSignals?.emit('badge_download',ticket?'png':'svg');
      },'save');
      const copy=async()=>{
        try {
          await navigator.clipboard.writeText(url);
          window.ccSignals?.emit('share','quiz','copy');
          if(token===generation){message.textContent=t.copied;fallback.replaceChildren();}
        } catch {
          if(token!==generation)return;
          window.ccSignals?.emit('share','quiz','fallback');
          message.textContent=t.manual;fallback.replaceChildren(plain);move(plain);plain.select();
        }
      };
      const share=button(navigator.share?t.share:t.copy,'secondary',async()=>{
        if(!navigator.share){await copy();return;}
        const data={title:name+' · '+t.title,url};
        try{
          if(png&&typeof File==='function'&&navigator.canShare){
            const files=[new File([png],fileName+'.png',{type:'image/png'})];
            if(navigator.canShare({...data,files}))data.files=files;
          }
          await navigator.share(data);
          window.ccSignals?.emit('share','quiz','native');
        }catch(e){
          if(e.name==='AbortError'){window.ccSignals?.emit('share','quiz','cancel');return;}
          if(token!==generation)return;
          if(data.files){
            try{
              delete data.files;
              await navigator.share(data);
              window.ccSignals?.emit('share','quiz','native');
              return;
            }catch(retry){
              if(retry.name==='AbortError'){window.ccSignals?.emit('share','quiz','cancel');return;}
              if(token!==generation)return;
            }
          }
          await copy();
        }
      },navigator.share?'share':'copy');
      const again=button(t.again,'again-btn',()=>{
        window.ccSignals?.emit('quiz_replay');
        ++generation;if(ticket)URL.revokeObjectURL(ticket);
        current=0;points=0;paint(false);question();
      },'again');
      actions.append(save,share);
      if(navigator.share)actions.append(button(t.copy,'secondary',copy,'copy'));
      actions.append(again);
      body.replaceChildren(result,actions,message,fallback); move(result,frame);
    }
    paint(false);question(true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
