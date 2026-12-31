// The existing store links remain usable if the QR asset fails to load.
(() => {
  const figure = document.getElementById('how-qr');
  const image = figure?.querySelector('img');
  if (!image) return;
  const sync = () => { figure.hidden = !image.complete || !image.naturalWidth; };
  image.addEventListener('load', sync);
  image.addEventListener('error', sync);
  sync();
})();
