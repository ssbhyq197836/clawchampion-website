(() => {
  'use strict';
  const language = document.getElementById('languages');
  document.addEventListener('click', event => {
    if (language.open && !language.contains(event.target)) language.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && language.open) {
      language.open = false;
      language.querySelector('summary').focus();
    }
  });
  const get = id => document.getElementById(id);
  const film = get('film'), still = get('still'), marks = document.querySelector('.marks');
  const play = get('posterPlay'), toggle = get('toggle'), seek = get('seek');
  const state = get('status'), modes = Array.from(document.querySelectorAll('[data-mode]'));
  const labels = state.dataset;
  const format = new Intl.NumberFormat(document.documentElement.lang, {minimumFractionDigits:1,maximumFractionDigits:1,numberingSystem:'latn'});
  const timeText = value => format.format(value) + labels.unit;
  let mode = 'full', pending = null, request = 0, failed = false;
  still.src = 'assets/arctic/freeze.jpg';

  function draw() {
    const time = mode === 'freeze' ? 3 : (pending ?? film.currentTime);
    get('elapsed').textContent = timeText(time);
    seek.value = String(time);
    seek.setAttribute('aria-valuetext', timeText(time));
    const paused = film.paused || film.ended;
    toggle.setAttribute('aria-label', paused ? labels.play : labels.pause);
    get('symbol').setAttribute('d', paused ? 'M6 4v16l14-8z' : 'M5 4h5v16H5zm9 0h5v16h-5z');
  }
  function select(next) {
    mode = next;
    play.hidden = true;
    still.hidden = mode !== 'freeze';
    marks.toggleAttribute('hidden', still.hidden);
    for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    const rate = mode === 'slow' ? 0.5 : 1;
    film.defaultPlaybackRate = film.playbackRate = rate;
    get('speed').textContent = rate === 1 ? '1×' : '½×';
    state.textContent = labels[mode];
  }
  function move(t) {
    if (!film.readyState) pending = t;
    else {
      pending = null;
      film.currentTime = t;
    }
    draw();
  }
  function resume() {
    const id = ++request;
    const promise = film.play();
    if (promise) promise.catch(() => {
      if (id !== request || failed) return;
      state.textContent = labels.play;
      draw();
    });
  }
  function choose(next) {
    if (failed) return;
    window.ccSignals?.emit('arctic_mode',next);
    ++request;
    film.pause();
    select(next);
    move({full:0, freeze:3, slow:6}[next]);
    if (next !== 'freeze') resume();
  }
  function press() {
    if (failed) return;
    if (!film.paused && !film.ended) {
      ++request;
      film.pause();
    } else if (film.ended) {
      choose(mode === 'slow' ? 'slow' : 'full');
    } else {
      select(mode === 'freeze' ? 'full' : mode);
      resume();
    }
  }
  function fallback() {
    window.ccSignals?.fail(film);
    failed = true;
    ++request;
    film.controls = true;
    marks.toggleAttribute('hidden', true);
    play.hidden = still.hidden = get('buttons').hidden = get('transport').hidden = state.hidden = true;
    get('failure').hidden = false;
    get('again').hidden = true;
  }
  if (film.error) return fallback();
  film.addEventListener('error', fallback);
  film.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(film.duration)) seek.max = String(film.duration);
    if (pending !== null) move(pending);
    film.playbackRate = mode === 'slow' ? 0.5 : 1;
  });
  film.addEventListener('ended', () => {
    if (!film.ended) return;
    state.textContent = labels.play + ' · ' + labels[mode];
    draw();
  });
  for (const event of ['play','pause','timeupdate','seeked']) film.addEventListener(event, draw);
  for (const button of modes) button.addEventListener('click', () => choose(button.dataset.mode));
  seek.addEventListener('input', () => {
    const position = Number(seek.value);
    select(mode === 'slow' ? 'slow' : 'full');
    move(position);
  });
  get('again').hidden = false;
  get('again').addEventListener('click', () => choose('slow'));
  play.addEventListener('click', () => choose('full'));
  film.addEventListener('click', press);
  toggle.addEventListener('click', press);
  film.controls = false;
  play.hidden = get('buttons').hidden = get('transport').hidden = false;
  draw();
})();
