(() => {
  const markers = [...document.querySelectorAll('.fl-photo [data-mark]')];
  const details = [...document.querySelectorAll('.fl-detail')];
  function highlight(index) {
    markers.forEach((el, i) => el.setAttribute('aria-pressed', String(index === i)));
    details.forEach((el, i) => { el.hidden = index !== i; });
  }
  markers.forEach((el, i) => el.addEventListener('click', () => highlight(i)));
  if (markers.length) highlight(0);
  const questions = [...document.querySelectorAll('.fl-question details')];
  questions.forEach(q => q.addEventListener('toggle', () => {
    if (q.open) questions.forEach(other => { if (q !== other) other.open = false; });
  }));

  const dlg = document.querySelector('#hf-viewer, #tour-viewer');
  if (!dlg?.showModal) return;
  const film = dlg.querySelector('video');
  const slide = dlg.querySelector('img');
  const caption = dlg.querySelector('.hf-caption, .tour-caption');
  const filmCaption = caption.textContent;
  const title = dlg.getAttribute('aria-label');
  let start = null;
  const stop = () => {
    start = null;
    film.pause();
  };
  const seek = () => {
    if (start === null || !film.readyState || !dlg.open || film.hidden) return;
    film.currentTime = start;
    start = null;
  };
  film.addEventListener('loadedmetadata', seek);
  document.querySelectorAll('a[data-hf], a[data-visit]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.shiftKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      event.preventDefault();
      stop();
      const target = link.dataset.hf ?? link.dataset.visit;
      const photo = target === 'photo';
      dlg.classList.toggle('still', photo);
      film.hidden = photo;
      slide.hidden = !photo;
      if (photo) {
        slide.src = link.href;
        slide.alt = link.querySelector('img').alt;
        caption.textContent = link.closest('figure')?.querySelector('p')?.textContent || slide.alt;
      } else {
        caption.textContent = filmCaption;
      }
      dlg.setAttribute('aria-label', photo ? slide.alt : title);
      if (!dlg.open) dlg.showModal();
      dlg.scrollTop = 0;
      if (!photo) {
        start = Number(link.dataset.hf || 0);
        seek();
        // Stay inside this click so playback with audio also works on mobile.
        film.play().catch(() => { film.controls = true; });
      }
    });
  });
  function closeViewer() {
    stop();
    dlg.close();
  }
  dlg.querySelector('.close').addEventListener('click', closeViewer);
  dlg.addEventListener('cancel', stop);
  dlg.addEventListener('close', () => { if (!dlg.open) stop(); });
  dlg.addEventListener('click', event => { if (event.target === dlg) closeViewer(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
})();
