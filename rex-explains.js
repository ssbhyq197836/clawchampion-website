(() => {
  const desk = document.querySelector('.rx-desk');
  if (!desk) return;
  const film = desk.querySelector('video');
  const tools = desk.querySelector('.rx-controls');
  const note = desk.querySelector('.rx-note');
  const stops = [...tools.querySelectorAll('[data-freeze]')];
  const show = button => {
    stops.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    note.textContent = button?.dataset.note || '';
  };
  const player = desk.querySelector('.rx-player');
  function fitPlayer() {
    const rect = player.getBoundingClientRect();
    const top = document.querySelector('header')?.offsetHeight || 0;
    if (rect.height < innerHeight - top - 16 && (rect.top < top || rect.bottom > innerHeight)) {
      window.scrollBy({top:rect.top-top-8, behavior:'instant'});
    }
  }
  let pending = null;
  function freeze() {
    if (!pending || film.readyState < 1) return;
    const button = pending;
    pending = null;
    film.pause();
    film.currentTime = Number(button.dataset.freeze);
  }
  function clear() {pending = null; show(null);}
  for (const button of stops) button.addEventListener('click', () => {
    film.pause();
    pending = button;
    if (!film.readyState) film.load();
    else freeze();
  });
  film.addEventListener('loadedmetadata', freeze);
  film.addEventListener('seeked', () => {
    if (film.paused && !film.seeking) {
      const button = stops.find(b => Math.abs(film.currentTime - Number(b.dataset.freeze)) < .05);
      show(button);
      if (button && !document.hidden && button === document.activeElement) fitPlayer();
    }
  });
  film.addEventListener('play', clear);
  film.addEventListener('error', () => {
    clear();
    tools.hidden = true;
    desk.querySelector('.rx-error').hidden = false;
  });
  for (const button of tools.querySelectorAll('[data-rate]')) {
    button.addEventListener('click', () => {
      clear();
      fitPlayer();
      film.defaultPlaybackRate = film.playbackRate = Number(button.dataset.rate);
      film.currentTime = 0;
      film.play().catch(() => { film.controls = true; });
    });
  }
  const stop = () => { pending = null; film.pause(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  document.addEventListener('click', e => { if (e.target.closest('a[data-visit], [data-install]')) stop(); }, true);
  window.addEventListener('pagehide', stop);
  if (!film.error) tools.hidden = false;
  // Leave space for the time markers on small screens.
  if ('IntersectionObserver' in window) {
    const dockGuard = new IntersectionObserver(([entry]) => {
      document.body.classList.toggle('rx-watching', entry.isIntersecting);
    });
    dockGuard.observe(desk.querySelector('.rx-player'));
  }
  // Keep the visitor at the same replay when they change the article language.
  const languages = document.querySelector('#languages');
  languages?.addEventListener('toggle', () => {
    if (!languages.open) return;
    const r = desk.getBoundingClientRect();
    const current = r.top < innerHeight * 0.8 && r.bottom > 86;
    languages.querySelectorAll('a[data-page]').forEach(a => { a.hash = current ? 'replay' : ''; });
  });
})();
