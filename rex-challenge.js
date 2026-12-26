/* Real clips from Rex Reviews 01, rounds 1, 3 and 5. No account, storage or random outcome. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const set = (id, text) => { $(id).textContent = text; };
  const [first,second,third,ui,results,social] = JSON.parse($('rex-copy').textContent);
  const questions = [first,second,third], correct = [0,1,1];
  const url = document.querySelector('link[rel="canonical"]').href;
  const movie = $('movie'), still = $('still'), menu = $('languages');
  const picks = [];
  let i=0, state='pick', slow=false, watched=false, failed=false, serial=0, timer=0;
  const media = ext => 'assets/rex-challenge/' + (i+1) + '.' + ext;
  const points = () => picks.filter((choice,n) => choice===correct[n]).length;
  const shareText = () => social[4].replace('{n}', String(points()));
  const show = id => { $(id).hidden = false; };
  function draw(){
    const q=questions[i], pick=state==='pick', watch=state==='watch', done=state==='done';
    const pending=watch&&!watched, right = picks[i]===correct[i];
    set('mode', failed ? ui[13] : pick ? ui[2] : watch ? (slow ? '½× '+ui[4] : '▶ '+ui[3]) : '↻ '+ui[8]);
    set('roundLabel', done ? ui[11] : ui[0]);
    set('num', (i+1)+'/3');
    $('num').hidden=done;
    set('total', ((pending&&right) ? points()-1 : points())+'/3');
    for(let n=0;n<3;n++) {
      $('dot'+n).className=n===i&&(pick||pending)?'active':n>=picks.length?'':picks[n]===correct[n]?'yes':'no';
    }
    const headline=done ? results[points()] : pick ? q[0] : watch ? ui[5] : (right?'✓ ':'')+q[4];
    set('question',headline);
    set('tip', done ? results[4] : pick ? q[1] : watch ? ui[6]+' · '+q[picks[i]+2] : q[5]);
    still.alt=q[0];
    movie.setAttribute('aria-label',q[0]);
    $('choices').hidden=!pick;
    $('choices').dir=i===1?'ltr':document.documentElement.dir;
    set('a',q[2]);set('b',q[3]);
    $('go').hidden=pick;
    set('next',watch?ui[7]:done?ui[12]:i===2?ui[10]:ui[9]);
    $('tools').hidden=pick||watch;
    $('again').hidden=$('slow').hidden=done;
    $('share').hidden=!done||typeof navigator.share!=='function';
    $('copyBtn').hidden=!done;
    $('copy').hidden=true;
    set('copyBtn',social[1]);
  }
  function focusQuestion(){
    $('question').focus({preventScroll:true});
  }
  function start(){
    ++serial;
    clearTimeout(timer);
    state='pick';failed=false;watched=false;
    movie.pause(); movie.hidden=true;
    movie.removeAttribute('src'); movie.load();
    still.src=media('jpg');still.hidden=false;
    draw();focusQuestion();
    if ($('board').getBoundingClientRect().top < -12) $('board').scrollIntoView({block:'start'});
  }
  function reveal(error=false){
    if(state!=='watch')return;
    if(error)window.ccSignals?.fail(movie);
    window.ccSignals?.stop(movie);
    clearTimeout(timer);
    state='answer';watched=true;failed=error;
    if(error){movie.pause();movie.hidden=true;still.hidden=false}
    draw();
  }
  function replay(half){
    window.ccSignals?.round(movie,i);
    const id=++serial;
    clearTimeout(timer);
    state='watch';slow=half;failed=false;
    movie.muted=true;
    if(!movie.hasAttribute('src') || movie.error) movie.src=media('mp4');
    movie.currentTime=0;
    movie.hidden=false;
    movie.playbackRate=half?0.5:1;
    draw();focusQuestion();
    movie.onplaying=()=>{
      if(serial!==id)return;
      clearTimeout(timer);
      still.hidden=true;
    };
    movie.onerror=()=>{if(id===serial)reveal(true)};
    movie.onended=()=>{if(id===serial)reveal()};
    timer=setTimeout(()=>{if(id===serial&&movie.readyState<2)reveal(true)},12000);
    try {
      const playing=movie.play();
      if(playing)playing.catch(()=>{if(id===serial)reveal(true)});
    } catch {reveal(true)}
  }
  function choose(answer){
    if(state!=='pick')return;
    if(i===0)window.ccSignals?.emit('rex_start');
    window.ccSignals?.emit('rex_answer','rex'+(i+1),answer===correct[i]?'right':'wrong');
    picks.push(answer);
    replay(false);
  }
  $('a').onclick=()=>choose(0);
  $('b').onclick=()=>choose(1);
  $('again').onclick=()=>replay(false);
  $('slow').onclick=()=>replay(true);
  $('next').onclick=()=>{
    if(state==='watch'){ reveal(); return }
    if(state==='done'){i=0;picks.length=0;start();return}
    if(state!=='answer')return;
    if(i<2){++i;start();return}
    movie.pause();state='done';draw();focusQuestion();
    window.ccSignals?.emit('rex_finish','s'+points());
  };
  function manualCopy(){
    window.ccSignals?.emit('share','rex','fallback');
    $('copy').value=shareText()+' '+url;
    show('copy');
    $('copy').focus();$('copy').select();
    set('copyBtn',social[3]);
  }
  $('copyBtn').onclick=async()=>{
    if(state!=='done')return;
    const id=serial;
    try{
      await navigator.clipboard.writeText(shareText()+' '+url);
      window.ccSignals?.emit('share','rex','copy');
      if(id===serial)set('copyBtn',social[2]+' ✓');
    }catch{if(id===serial)manualCopy()}
  };
  $('share').onclick=async()=>{
    if(state!=='done')return;
    const id=serial;
    try{
      await navigator.share({text:shareText(),url});
      window.ccSignals?.emit('share','rex','native');
    }catch(err){
      if(err.name==='AbortError')window.ccSignals?.emit('share','rex','cancel');
      else if(id===serial)manualCopy();
    }
  };
  document.addEventListener('click',event=>{if(!menu.contains(event.target))menu.open=false});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}
  });
  show('choices');
  draw();
})();
