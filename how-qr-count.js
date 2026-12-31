(() => {
  'use strict';
  // Anonymous single-event delivery. No full URLs, per-device keys, cookies or retries.
  function qrAllowed() {
    try {
      return ['https://www.clawchampion.com','https://clawchampion.com'].includes(location.origin) &&
        window.self === window.top && !navigator.webdriver &&
        !/bot\b|crawl|spider|headless|lighthouse|preview|facebookexternalhit/i.test(navigator.userAgent) &&
        navigator.globalPrivacyControl !== true &&
        ![navigator.doNotTrack,window.doNotTrack,navigator.msDoNotTrack].some(v => /^(1|yes)$/i.test(v)) &&
        window.ccChoice !== 'no' && localStorage.getItem('cc_analytics_choice_v1') !== 'no';
    } catch { return false; }
  }
  function qrCount(row) {
    if (!qrAllowed() || document.visibilityState !== 'visible' || document.prerendering) return;
    try {
      fetch('https://clawchampion-web-stats.shishengbao666.workers.dev/v1/e',{
        method:'POST', body:JSON.stringify({v:1,events:[row]}), mode:'cors', credentials:'omit',
        referrerPolicy:'origin', cache:'no-store', redirect:'error', keepalive:true,
        headers:{'Content-Type':'text/plain;charset=UTF-8'}
      }).catch(()=>{});
    } catch { /* Store navigation always works independently. */ }
  }
  const dlg = document.getElementById('stores');
  const figure = document.getElementById('how-qr');
  const img = figure?.querySelector('img');
  const query = new URLSearchParams(location.search);
  if (!dlg || !img || document.documentElement.lang !== 'en' || location.pathname !== '/how-it-works' ||
      query.has('cc_qa') || query.has('gtm_debug') || !window.IntersectionObserver) return;
  // One count per dialog opening, only after the desktop code is visible and loaded.
  let counted = false, visible = false;
  function check() {
    if (!dlg.open || counted || !visible || figure.hidden || !img.complete || !img.naturalWidth ||
        document.visibilityState !== 'visible' || document.prerendering || innerWidth < 1024 ||
        !img.getClientRects().length || getComputedStyle(img).visibility !== 'visible') return;
    counted = true;
    if (['yes','unset'].includes(window.ccChoice)) {
      qrCount({page:'how',lang:'en',source:'qr',event:'qr_prompt',item:'desktop',slot:'dialog'});
    }
  }
  const eye = new IntersectionObserver(entries=>{
    const e = entries[entries.length-1];
    visible = e.isIntersecting && e.intersectionRatio >= .95;
    check();
  },{threshold:[0,.95]});
  function observe() {
    eye.disconnect();
    visible = counted = false;
    if (dlg.open) eye.observe(img);
  }
  new MutationObserver(observe).observe(dlg,{attributeFilter:['open']});
  document.addEventListener('visibilitychange',check);
  img.addEventListener('load',check);
  observe();
})();
