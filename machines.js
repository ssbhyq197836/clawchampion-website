(() => {
  'use strict';
  const host = document.querySelector('#club-machines');
  const dlg = host?.querySelector('#mc-focus');
  if (!dlg?.showModal) return;
  const grid = host.querySelector('#mc-tiles');
  const buttons = [...grid.querySelectorAll('.mc-tile')];
  const more = host.querySelector('.mc-toggle'), caption = more.querySelector('span');
  const art = dlg.querySelector('.mc-art'), layout = dlg.querySelector('.mc-layout');
  const count = dlg.querySelector('.mc-count'), title = dlg.querySelector('#mc-title');
  const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
  const config = document.getElementById('machine-library');
  const { clips, labels } = config ? JSON.parse(config.textContent) : { clips:{}, labels:[] };
  const [playText, coverText, filmText, errorText, loadingText, watchCopy] = labels;
  const films = new Map();
  const machineNames = new Map();
  const failed = new Set();
  let current = 0, active = null, timer, touch, suppressClick = 0;
  host.classList.add('mc-ready');
  more.hidden = false;
  more.addEventListener('click', () => {
    const first = buttons.find(b => !b.offsetWidth);
    const expanded = grid.classList.toggle('mc-expanded');
    more.setAttribute('aria-expanded', String(expanded));
    caption.textContent = expanded ? caption.dataset.less : caption.dataset.more;
    if (expanded && first) {
      first.focus({preventScroll:true});
      first.scrollIntoView({block:'nearest'});
    } else if (!expanded) host.scrollIntoView({block:'start'});
  });

  // The manifest is embedded by build.py. No probes, hidden players or MP4 requests on load.
  buttons.forEach(button => {
    const slug = button.querySelector('img').getAttribute('src').match(/\/([a-z0-9-]+)\.webp$/)?.[1];
    machineNames.set(button,slug);
    if (!Object.prototype.hasOwnProperty.call(clips, slug)) return;
    const [width,height,seconds,ver] = clips[slug];
    const flag = document.createElement('span');
    flag.className = 'mc-flag';
    flag.dir = 'ltr';
    flag.setAttribute('aria-hidden','true');
    flag.textContent = '0:' + String(Math.round(seconds)).padStart(2,'0');
    button.querySelector('span').hidden = true;
    button.append(flag);
    button.title = playText;
    button.setAttribute('aria-description',playText);
    films.set(button,{slug, src:'assets/machines/'+slug+'.mp4?v='+ver, width, height, flag});
  });

  const filmIntro=host.querySelector('.mc-heading span');
  const baseIntro=filmIntro?.textContent;
  if (films.size && filmIntro && watchCopy?.intro) filmIntro.textContent=watchCopy.intro;
  const actions = document.createElement('div');
  actions.className = 'mc-media-row';
  const status = document.createElement('span');
  status.className = 'mc-status';
  status.setAttribute('role','status');
  const switcher = document.createElement('button');
  switcher.className = 'mc-switch';
  switcher.type = 'button';
  const note = document.createElement('div');
  note.className = 'mc-watch-note';
  note.textContent = watchCopy?.title || '';
  const description = dlg.querySelector('.mc-description');
  const hint = dlg.querySelector('.mc-hint');
  description.before(note);
  count.before(actions);
  actions.append(count, status, switcher);
  // Keep the lower tray and the upper display clear by placing transport outside the picture.
  const controls = document.createElement('div');
  controls.className = 'mc-transport';
  controls.dir = 'ltr';
  const icons = {
    play: 'M7 4v16l13-8z',
    pause: 'M5 4h5v16H5zM14 4h5v16h-5z',
    full: 'M3 3h7v2H5v5H3zM14 3h7v7h-2V5h-5zM3 14h2v5h5v2H3zM19 14h2v7h-7v-2h5z',
    exit: 'M3 8h5V3h2v7H3zM16 3v5h5v2h-7V3zM3 14h7v7H8v-5H3zM14 14h7v2h-5v5h-2z'
  };
  function control(name) {
    const b = document.createElement('button');
    b.className = 'mc-' + name;
    b.type = 'button';
    b.innerHTML = '<svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path/></svg>';
    controls.append(b);
    return b;
  }
  function paint(b, icon, label) {
    b.title = label;
    b.setAttribute('aria-label', label);
    b.querySelector('path').setAttribute('d', icons[icon]);
  }
  const play = control('play');
  const seek = document.createElement('input');
  seek.type = 'range';
  seek.min = '0'; seek.max = '1000'; seek.step = '1';
  const [pauseText, seekText, fullText, exitText] = watchCopy?.controls || ['Pause','Seek','Fullscreen','Exit fullscreen'];
  seek.setAttribute('aria-label', seekText);
  const time = document.createElement('span');
  time.className = 'mc-time';
  time.setAttribute('aria-hidden', 'true');
  controls.append(seek, time);
  const expand = control('expand');
  const clock = n => '0:' + String(Math.max(0,n)).padStart(2,'0');
  function progress(v) {
    if (active !== v) return;
    const seconds = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 0;
    seek.value = seconds ? String(Math.round(1000*v.currentTime/seconds)) : '0';
    seek.style.setProperty('--elapsed',Number(seek.value)/10+'%');
    time.textContent = clock(Math.floor(v.currentTime)) + ' / ' + clock(Math.round(seconds));
    seek.setAttribute('aria-valuetext',time.textContent);
  }
  function toggle() {
    const v = active;
    if (!v) return;
    if (v.paused) v.play().catch(()=>{}); else v.pause();
  }
  play.addEventListener('click',toggle);
  seek.addEventListener('input',()=>{
    if (active && Number.isFinite(active.duration)) {
      active.currentTime = Number(seek.value)*active.duration/1000;
      progress(active);
    }
  });
  const mobileStack = matchMedia('(max-width:760px) and (orientation:portrait), (max-width:519px)');
  function fit() {
    const v = active;
    if (!v || !dlg.open || v.controls) return;
    // The shell shrinks to the native ratio. Measure real translated copy, not guessed line counts.
    const limit = parseFloat(getComputedStyle(layout).maxHeight);
    const extras = mobileStack.matches && !dlg.classList.contains('mc-fill')
      ? layout.scrollHeight - v.getBoundingClientRect().height
      : controls.offsetHeight + (dlg.classList.contains('mc-fill') ? 12 : 24);
    if (Number.isFinite(limit))
      dlg.style.setProperty('--picture-limit', Math.max(100,Math.floor(limit-extras-2))+'px');
  }
  window.addEventListener('resize',fit,{passive:true});
  window.visualViewport?.addEventListener('resize',fit,{passive:true});
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(fit);
    for (const el of [title,description,hint,actions,controls,dlg.querySelector('.mc-nav')]) observer.observe(el);
  }
  function bigScreen(on) {
    dlg.classList.toggle('mc-fill',on);
    paint(expand,on?'exit':'full',on?exitText:fullText);
    fit();
  }
  expand.addEventListener('click',async()=>{
    const v = active;
    if (!v) return;
    if (dlg.classList.contains('mc-fill')) {bigScreen(false); return}
    if (v.requestFullscreen && document.fullscreenEnabled) {
      try {
        v.controls = true;
        await v.requestFullscreen();
        return;
      } catch { v.controls = false; }
    }
    if (active !== v) return;
    if (v.webkitEnterFullscreen && v.webkitSupportsFullscreen !== false) {
      try {
        v.controls = true;
        v.webkitEnterFullscreen();
        return;
      } catch { v.controls = false; }
    }
    bigScreen(true);
  });
  document.addEventListener('fullscreenchange',()=>{
    if (active && !document.fullscreenElement) {active.controls=false;fit()}
  });
  const stop = () => {
    dlg.classList.remove('mc-fill');
    dlg.style.removeProperty('--picture-limit');
    controls.remove();

    clearTimeout(timer);
    const old = active;
    active = null;
    if (old) {
      window.ccSignals?.stop(old);
      old.pause();
      old.removeAttribute('src');
      old.load();
      old.remove();
    }
    dlg.classList.remove('mc-film');
  };
  // Keep the current language and any approved inbound campaign on the guide link.
  function machineHint(button, text) {
    hint.textContent = text;
    const entry = document.getElementById('arctic-entry');
    if (!entry || !button.querySelector('img[src$="/arctic-kingdom.webp"]')) return;
    const link = document.createElement('a');
    link.className = 'mc-replay';
    link.href = entry.href;
    link.append(entry.querySelector('.replay-action').cloneNode(true));
    hint.append(document.createElement('br'),link);
  }
  function artwork() {
    const button = buttons[current];
    // Only the original cover is described by the authored V3 artwork notes.
    description.textContent = button.nextElementSibling.textContent;
    machineHint(button,button.dataset.insight);
    const img = button.querySelector('img').cloneNode();
    img.loading = 'eager';
    img.alt = '';
    art.replaceChildren(img);
    switcher.hidden = !films.has(button);
    switcher.textContent = playText;
    switcher.title = playText;
    switcher.setAttribute('data-play','');
    status.textContent = failed.has(button) ? errorText : '';
  }
  function watch() {
    const button = buttons[current], clip = films.get(button);
    if (!clip || !dlg.open) return;
    const prompts = watchCopy?.prompts || [];
    const lines = watchCopy?.bySlug?.[clip.slug] || (prompts.length ? prompts[current % prompts.length] : [filmText || '', '']);
    description.textContent = lines[0];
    machineHint(button,lines[1]);
    const vid = document.createElement('video');
    window.ccSignals?.machine(vid,clip.slug);
    active = vid;
    vid.muted = vid.defaultMuted = true;
    vid.loop = vid.playsInline = vid.autoplay = true;
    vid.setAttribute('muted','');
    vid.setAttribute('playsinline','');
    vid.setAttribute('aria-label',title.textContent+' · '+filmText);
    vid.width = clip.width;
    vid.height = clip.height;
    vid.addEventListener('click',()=>{
      if (active === vid && !vid.controls && performance.now()>suppressClick) toggle();
    });
    vid.addEventListener('webkitendfullscreen',()=>{
      if (active===vid) {vid.controls=false;fit()}
    });
    vid.addEventListener('loadedmetadata',()=>{
      if (active!==vid) return;
      dlg.style.setProperty('--mc-aspect',String(vid.videoWidth/vid.videoHeight));
      progress(vid);
      fit();
    });
    const playState=()=>{
      if(active!==vid)return;
      paint(play,vid.paused?'play':'pause',vid.paused?playText:pauseText);
    };
    vid.addEventListener('play',playState);
    vid.addEventListener('pause',playState);
    vid.addEventListener('timeupdate',()=>progress(vid));
    vid.disablePictureInPicture = true;
    vid.preload = 'none';
    dlg.classList.add('mc-film');
    dlg.style.setProperty('--mc-aspect',String(clip.width / clip.height));
    playState();
    paint(expand,'full',fullText);
    progress(vid);
    art.replaceChildren(vid,controls);
    const thumb = button.querySelector('img').cloneNode();
    thumb.alt = '';
    thumb.loading = 'eager';
    switcher.hidden = false;
    switcher.replaceChildren(thumb,coverText);
    switcher.title = coverText;
    switcher.removeAttribute('data-play');
    status.textContent = loadingText;
    fit();
    function fallback() {
      if (active !== vid || !dlg.open) return;
      window.ccSignals?.fail(vid);
      stop();
      failed.add(button);
      films.delete(button);
      if (!films.size && filmIntro) filmIntro.textContent=baseIntro;
      button.querySelector('span').hidden = false;
      button.removeAttribute('title');
      button.removeAttribute('aria-description');
      clip.flag.remove();
      artwork();
    }
    function buffering() {
      if (active !== vid) return;
      clearTimeout(timer);
      timer = setTimeout(fallback,15000);
    }
    function ready() {
      if (active !== vid) return;
      clearTimeout(timer);
      status.textContent = filmText;
    }
    vid.addEventListener('error',fallback);
    vid.addEventListener('waiting',buffering);
    vid.addEventListener('loadeddata',ready);
    vid.addEventListener('canplay',ready);
    vid.addEventListener('playing',ready);
    buffering();
    vid.src = clip.src;
    // Leave the external play button available if autoplay is restricted.
    vid.play().catch(e => {
      if (active !== vid) return;
      if (e.name === 'NotAllowedError') {
        vid.autoplay = false;
        vid.preload = 'metadata';
        vid.load();
        playState();
        ready();
      } else if (e.name !== 'AbortError') fallback();
    });
  }
  function show(n) {
    const switching=dlg.open;
    stop();
    current = (n + buttons.length) % buttons.length;
    const button = buttons[current];
    count.textContent = String(current + 1).padStart(2,'0')+' / '+buttons.length;
    title.textContent = button.getAttribute('aria-label');
    if (!dlg.open) dlg.showModal();
    window.ccSignals?.open(machineNames.get(button),switching);
    if (films.has(button)) watch();
    else artwork();
    layout.scrollTop = 0;
  }
  switcher.addEventListener('click', () => {
    if (active) { stop(); artwork(); } else watch();
    layout.scrollTop = 0;
  });
  buttons.forEach((button,i) => button.addEventListener('click', () => show(i)));
  function close() { stop(); dlg.close(); }
  dlg.querySelector('.close').addEventListener('click',close);
  dlg.addEventListener('click',e => {if (e.target === dlg) close()});
  dlg.addEventListener('cancel',e=>{if(dlg.classList.contains('mc-fill')){e.preventDefault();bigScreen(false)}else stop()});
  dlg.addEventListener('close',() => {if (!dlg.open) stop()});
  dlg.querySelector('[data-install]').addEventListener('click',close);
  window.addEventListener('pagehide',() => {if (dlg.open) close()});
  dlg.querySelectorAll('[data-skip]').forEach(b => b.addEventListener('click', () => show(current+Number(b.dataset.skip))));
  dlg.addEventListener('keydown',e => {
    if (e.target === active || e.target === seek || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      show(current + (e.key === 'ArrowRight' ? dir : -dir));
    }
  });
  // A scrub gesture should never change the current machine.
  art.addEventListener('touchstart',e => {
    const point = e.touches[0];
    touch = !controls.contains(e.target) && !active?.controls && e.touches.length === 1 ? point : null;
  }, {passive:true});
  art.addEventListener('touchcancel',() => { touch = null }, {passive:true});
  art.addEventListener('touchend',e => {
    if (!touch) return;
    const point = e.changedTouches[0], dx = touch.clientX - point.clientX, dy = touch.clientY - point.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(45,1.5*Math.abs(dy))) {suppressClick=performance.now()+380;show(current+dir*Math.sign(dx))}
  }, {passive:true});
})();
