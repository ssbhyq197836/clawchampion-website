/* Static, first-party source mapping. No network, storage or analytics event calls.
   GTM already has download_google / download_ios. Reuse its triggers after QA. */
(() => {
  'use strict';
  const entries = {
    cc26dec_fb_page_w1:         ['facebook',  'official', 'profile'],
    cc26dec_yt_profile_w1:      ['youtube',   'official', 'profile'],
    cc26dec_ig_bio_w1:          ['instagram', 'official', 'profile'],
    cc26dec_fb_person_w1:       ['facebook',  'test',     'profile'],
    cc26dec_yt_person_w1:       ['youtube',   'test',     'profile'],
    cc26dec_ig_person_w1:       ['instagram', 'test',     'profile'],
    cc26dec_ig_person_story_w1: ['instagram', 'test',     'story01'],
    cc27jan_tower_a:            ['facebook',  'official', 'tower_a'],
    cc27jan_tower_b:            ['facebook',  'official', 'tower_b'],
    cc26dec_fb_test_clip01:     ['facebook',  'test',     'clip01'],
    cc26dec_yt_test_guide01:    ['youtube',   'test',     'guide01']
  };
  const here = new URL(location.href);
  const p = here.searchParams;
  const internal = p.has('cc_via');
  const keys = ['utm_source', 'utm_medium', 'utm_campaign'];
  const campaign = p.get(internal ? 'cc_via' : 'utm_campaign');
  if (!Object.hasOwn(entries, campaign)) return;
  const [platform, account, entry] = entries[campaign];
  if (internal) {
    if (p.getAll('cc_via').length !== 1 || keys.some(k => p.has(k))) return;
  } else if (keys.some(k => p.getAll(k).length !== 1) ||
             p.get('utm_medium') !== 'social' || p.get('utm_source') !== platform) return;
  // Do not overwrite competing paid/referral or duplicated attribution fields.
  if (['gclid','gbraid','wbraid','msclkid','referrer','utm_id','utm_content','utm_term'].some(k => p.has(k))) return;

  const page = document.querySelector('article') ? 'guide' : 'home';
  const google = 'https://play.google.com/store/apps/details?id=com.clawchampion.cc';
  const apple = 'https://apps.apple.com/us/app/clawchampion-coin-pusher/id6463124814';
  const tags = new URLSearchParams({utm_source:platform,utm_medium:'social',utm_campaign:campaign});
  const play = new URL(google);
  tags.forEach((v,k) => play.searchParams.set(k,v));
  play.searchParams.set('referrer',tags.toString());

  // Scripts execute in order: organic entry, choice, metrics. For the two tests,
  // wait for the choice before forwarding static tags. Preserve all older links.
  const pilot=campaign==='cc27jan_tower_a'||campaign==='cc27jan_tower_b';
  const routes=[];
  function route(a,raw,next) {
    if (pilot) routes.push([a,raw,next]);
    else a.href=next;
  }
  // Leave the Apple destination untouched until a verified ASC campaign link is supplied.
  // Localized content and guide routes are statically authored.
  for (const a of document.querySelectorAll('a[data-page]')) {
    const raw=a.getAttribute('href');
    if (raw.startsWith('#')) continue;
    const dest=new URL(raw,here);
    if(dest.origin!==here.origin || dest.search)continue;
    dest.searchParams.set('cc_via',campaign);
    route(a,raw,dest.href);
  }
  for (const a of document.querySelectorAll('a[data-store]')) {
    const raw=a.getAttribute('href');
    if (raw!==google && raw!==apple && raw!=='https://apps.apple.com/app/id6463124814') continue;
    Object.assign(a.dataset,{ccSource:platform,ccAccount:account,ccCampaign:campaign,
      ccEntry:entry,ccSlot:page+'_'+a.dataset.position,ccStore:raw===google?'google':'apple'});
    if(raw===google)route(a,raw,play.href);
  }
  if (pilot) {
    function sync() {
      const allow=window.ccChoice==='yes'||window.ccChoice==='unset';
      for (const [a,raw,next] of routes) {
        const current=a.getAttribute('href');
        if (current===raw||current===next) a.setAttribute('href',allow?next:raw);
      }
    }
    window.addEventListener('cc-choice',sync);
    if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',sync,{once:true});
    else sync();
  }
})();
