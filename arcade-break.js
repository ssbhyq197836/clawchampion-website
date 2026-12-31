(() => {
  'use strict';
  const video = document.getElementById('break-film');
  const play = document.getElementById('break-play');
  const status = document.getElementById('break-gif-status');
  const sizes = [...document.querySelectorAll('[data-gif-size]')];
  const buttons = [...document.querySelectorAll('[data-gif-preview]')];
  let active;
  const stop = () => {
    if (!active) return;
    const image = active.querySelector('img');
    image.onerror = null;
    image.src = image.dataset.poster;
    active.setAttribute('aria-pressed','false');
    active.setAttribute('aria-label','Play ' + active.dataset.title + ' GIF');
    active = null;
  };
  const restore = () => {
    video.controls = true;
    play.hidden = true;
  };
  video.controls = false;
  play.hidden = false;
  play.addEventListener('click', () => {
    stop();
    restore();
    video.focus({preventScroll:true});
    video.play().catch(restore);
  });
  video.addEventListener('play', () => {stop(); restore();});
  video.addEventListener('error', restore);
  video.addEventListener('ended', () => {video.controls = false; play.hidden = false;});
  buttons.forEach(button => {
    const image = button.querySelector('img');
    image.dataset.poster = image.getAttribute('src');
    button.disabled = false;
    button.addEventListener('click', () => {
      const wasActive = button === active;
      stop();
      status.textContent = '';
      if (wasActive) return;
      video.pause();
      active = button;
      button.setAttribute('aria-pressed','true');
      button.setAttribute('aria-label','Stop ' + button.dataset.title + ' GIF');
      image.onerror = () => {
        if (active !== button) return;
        stop();
        status.textContent = 'Preview unavailable. Try saving the GIF instead.';
      };
      image.src = image.dataset.poster.replace('/stills/', '/240/').replace(/\.webp$/, '.gif');
    });
  });
  sizes.forEach(button => button.addEventListener('click', () => {
    const size = button.dataset.gifSize;
    sizes.forEach(el => el.setAttribute('aria-pressed',String(el === button)));
    document.querySelectorAll('[data-gif-save]').forEach(link => {
      const name = link.closest('figure').querySelector('button').dataset.title;
      link.dataset.size = size;
      link.setAttribute('href',link.getAttribute('href').replace(/\/(240|480)\//, '/' + size + '/'));
      link.querySelector('small').textContent = link.getAttribute('data-' + size) + ' MB';
      link.setAttribute('aria-label','Save ' + name + ' GIF, ' + size + ' pixels');
    });
  }));
  document.getElementById('gif-sizes').hidden = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {stop();video.pause();}
  });
  document.addEventListener('keydown', e => {if (e.key === 'Escape') stop();});
})();
