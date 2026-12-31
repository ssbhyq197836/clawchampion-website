/* Count interactions with the arcade. This module never reads field values or sends
   requests. The site-wide consent and delivery controls live in ccMetric. */
(() => {
  'use strict';
  // Keep these codes stable when changing the order of the machine gallery.
  const machines = [
    'sky-tower','super-circus','arctic-kingdom','rainbow-kingdom','dream-castle',
    'deep-treasure','pirate-world','spirit-beads-ii','lightning-power','journey-to-the-west',
    'spirit-beads','magician','ice-cream','gold-no1','pirate-captain',
    'egyptian-treasure','fortune-double-blast','happy-30s','versatile-clown','kick-mania',
    'stone-age','demon-city-adventure','joker-mania'
  ];
  function machineId(slug) {
    const n=machines.indexOf(slug)+1;
    return n ? 'm'+String(n).padStart(2,'0') : null;
  }
  function emit(name,item='-',slot='-') {
    if (window.ccChoice==='no') return;
    try { window.ccMetric?.(name,item,slot); } catch { /* Never interrupt the action. */ }
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest?.('button[data-pet],button[data-sound]');
    if (!b || b.disabled || b.getAttribute('aria-pressed')==='true') return;
    const pet=['rex','kong','cat'][Number(b.dataset.pet)];
    if (pet) emit('pet_select',pet);
    if (b.dataset.sound==='en' || b.dataset.sound==='zh-Hant')
      emit('audio_select',b.dataset.sound==='en'?'en':'zh');
  },true);

  const views=new WeakMap();
  function track(video,item) {
    if (!video || !item) return;
    views.set(video,{item,events:new Set(),ranges:[],started:false,last:null});
  }
  function once(video,view,name) {
    if (view.events.has(name)) return;
    view.events.add(name);
    emit(name,view.item,video.autoplay?'auto':'manual');
  }
  function fail(video) {
    if (window.ccChoice==='no') return;
    const view=views.get(video);
    if (view) once(video,view,'video_error');
  }
  function visible(video) {
    if (document.hidden || !video.isConnected || video.hidden) return false;
    if (video===document.fullscreenElement || video.webkitDisplayingFullscreen) return true;
    const box=video.getBoundingClientRect();
    return box.width>0 && box.height>0 && box.bottom>0 && box.right>0 &&
      box.left<innerWidth && box.top<innerHeight;
  }
  // Union of ranges actually played while visible. Scrubbing, audio changes and
  // hidden tabs break the interval. Rewatching the same seconds adds no coverage.
  function include(view,start,end) {
    const parts=view.ranges;
    let i=0;
    while (i<parts.length && parts[i][1]<start) ++i;
    let j=i;
    while (j<parts.length && parts[j][0]<=end) {
      start=Math.min(start,parts[j][0]);
      end=Math.max(end,parts[j][1]);
      ++j;
    }
    parts.splice(i,j-i,[start,end]);
    return parts.reduce((sum,[a,b])=>sum+b-a,0);
  }
  function sample(event) {
    if (window.ccChoice==='no') return;
    const video=event.target, view=views.get(video);
    if (!view) return;
    const type=event.type;
    if (type==='error') { fail(video); return; }
    const previous=view.last, time=video.currentTime, length=video.duration;
    view.last=null;
    if (type==='emptied') { view.started=false; return; }
    if (type==='playing') view.started=true;
    if (type==='seeking' || video.seeking) {
      // A gallery loop seeks to zero without firing ended. Don't fill missed
      // portions of the first pass from subsequent automatic passes.
      if (video.loop && time<0.25 && previous?.time>=length-0.75) views.delete(video);
      return;
    }
    const ending=type==='pause' || type==='ended';
    if (!view.started || (!ending && video.paused) || !visible(video)) return;
    once(video,view,'video_play');
    const now=performance.now();
    if (!ending) view.last={time,now,rate:video.playbackRate};
    if (!previous || !(length>0) || !Number.isFinite(length)) return;
    const advance=time-previous.time;
    if (advance<=0 || advance>(now-previous.now)/1000*Math.max(video.playbackRate,previous.rate)+0.35) return;
    const seconds=include(view,previous.time,Math.min(time,length));
    if (seconds>=3) once(video,view,'video_3s');
    if (seconds>=length*0.5) once(video,view,'video_half');
    if (seconds>=length*0.9) once(video,view,'video_90');
  }
  for (const event of ['playing','timeupdate','seeking','pause','ended','emptied','error'])
    document.addEventListener(event,sample,true);
  document.addEventListener('visibilitychange',()=>{
    for (const video of document.querySelectorAll('video')) {
      const view=views.get(video);
      if (view) view.last=null;
    }
  });
  let disabled=window.ccChoice==='no';
  window.addEventListener('cc-choice',()=>{
    const next=window.ccChoice==='no';
    if (disabled===next) return;
    disabled=next;
    for (const video of document.querySelectorAll('video')) {
      const view=views.get(video);
      if (!view) continue;
      view.ranges=[];
      view.last=null;
      view.started=!disabled && !video.paused && !video.ended && video.readyState>=2;
    }
  });
  track(document.querySelector('video#trailer'),'trailer');
  track(document.querySelector('.study video'),'guide');
  track(document.querySelector('#rex-tower'),'replay');
  track(document.querySelector('.tl-lab video#film-rise'),'tower_rise');
  track(document.querySelector('.tl-lab video#film-fall'),'tower_fall');
  track(document.querySelector('video#break-film'),'break_film');
  track(document.querySelector('#hf-viewer video, #tour-viewer video'),'guide');
  track(document.querySelector('video#film'),'arctic');
  window.ccSignals=Object.freeze({
    emit,fail,
    open(slug,switching) {
      const item=machineId(slug);
      if (item) emit('machine_open',item,switching?'switch':'open');
    },
    machine(video,slug) { track(video,machineId(slug)); },
    round(video,i) { track(video,['rex1','rex2','rex3'][i]); },
    stop(video) { views.delete(video); }
  });
})();
