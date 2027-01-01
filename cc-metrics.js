/* ClawChampion public site. Counts use fixed categories only, without visitor
   keys, cross-page storage, free text, full URLs or an application identity. */
(() => {
  'use strict';
  const endpoint='https://clawchampion-web-stats.shishengbao666.workers.dev/v1/e';
  const site=new Set(['clawchampion.com','www.clawchampion.com']);
  const params=new URLSearchParams(location.search);
  if (location.protocol!=='https:' || !site.has(location.hostname) ||
      top!==self || navigator.webdriver || /bot\b|crawl|spider|headless|lighthouse|preview|facebookexternalhit/i.test(navigator.userAgent) ||
      params.has('cc_qa') || params.has('gtm_debug') || window.ccMetric) return;

  const list=s=>new Set(s.split(' '));
  const locales=list('en zh-hans zh-hant ja ko fr de es it pt-br ru tr ar th id vi');
  const lang=document.documentElement.lang.toLowerCase();
  const paths=new Map();
  for (const l of locales) {
    paths.set(l==='en'?'index':l,'home');
    for (const [name,key] of Object.entries({'arcade-passport':'passport','how-it-works':'how','inside-the-arcade':'inside','coin-tower-guide':'tower',
      'real-vs-virtual':'real','rex-challenge':'rex','arctic-kingdom':'arctic','coin-pusher-library':'guidehub','coin-pusher-mechanics':'mechanics','coin-pusher-tips':'aiming','coin-pushers-around-the-world':'worldterms','arcade-tokens-and-tickets':'venues','coin-pusher-history':'history','coin-pusher-machines':'models','coin-pusher-replays':'replays','online-coin-pusher-help':'online'}))
      paths.set(name+(l==='en'?'':'-'+l),key);
  }
  const keyFor=path=>paths.get(path.replace(/^\//,'').replace(/\.html$|\/$/,'')||'index');
  const page=lang==='en' && /^\/arcade-break(?:\.html|\/)?$/.test(location.pathname)
    ? 'break' : keyFor(location.pathname);
  if (!page || !locales.has(lang)) return;
  const campaigns=list('cc26dec_fb_page_w1 cc26dec_yt_profile_w1 cc26dec_ig_bio_w1 cc26dec_fb_person_w1 cc26dec_yt_person_w1 cc26dec_ig_person_w1 cc26dec_ig_person_story_w1 cc26dec_fb_test_clip01 cc26dec_yt_test_guide01 cc27jan_tower_a cc27jan_tower_b');
  // Only use campaign codes already validated by organic-entry.js.
  const campaign=document.querySelector('a[data-store][data-cc-campaign]')?.dataset.ccCampaign;
  let ref='';
  try { ref=new URL(document.referrer).hostname; } catch {}
  function channel() {
    if (campaigns.has(campaign)) return campaign;
    if (['utm_source','utm_campaign','cc_via','gclid','gbraid','wbraid','msclkid'].some(k=>params.has(k))) return 'tagged';
    if (!ref) return 'direct';
    if (site.has(ref)) return 'internal';
    if (/(^|\.)google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(ref)) return 'google';
    for (const [host,key] of Object.entries({'bing.com':'bing','yahoo.com':'yahoo','baidu.com':'baidu',
      'youtube.com':'youtube','youtu.be':'youtube','facebook.com':'facebook','fb.com':'facebook',
      'instagram.com':'instagram','discord.com':'discord','discord.gg':'discord','tiktok.com':'tiktok'}))
      if (ref===host || ref.endsWith('.'+host)) return key;
    return 'other';
  }
  const source=channel();
  const names=list('page_view engaged scroll_depth section_view club_select language internal_link external_link faq_open store_prompt store_click store_first store_after machine_open video_play video_3s video_half video_90 video_error audio_select pet_select quiz_start quiz_answer quiz_finish quiz_replay badge_download share map_open rex_start rex_answer rex_finish arctic_mode load_time');
  const items=list('- passport home how real inside tower rex arctic guidehub mechanics aiming worldterms venues history models replays online mobile desktop tablet 10s 30s 60s 50 90 features arcade pets guides faq download support machines quiz nearby board replay clue tips discord youtube instagram facebook whatsapp mail chat apple google trailer guide zh kong cat png svg pusher full freeze slow fast medium slowest video machine pet map');
  const slots=list('- hero bottom sticky dialog header inline machine open switch auto manual right wrong native copy cancel fallback apple google');
  const permitted=()=>['yes','unset'].includes(window.ccChoice);
  // One last-hop bucket for website referrals without a campaign. Keep all
  // registered social links, ambiguous query strings and Apple URLs untouched.
  const play='https://play.google.com/store/apps/details?id=com.clawchampion.cc';
  const tagged=new URL(play);
  const referral=new URLSearchParams({utm_source:'clawchampion.com',utm_medium:'referral',utm_campaign:'cc_web'});
  referral.forEach((v,k)=>tagged.searchParams.set(k,v));
  tagged.searchParams.set('referrer',referral.toString());
  const plainLinks=location.search?[]:[...document.querySelectorAll('a[data-store="google"]')].filter(a=>a.href===play);
  function setReferrals(){
    for (const a of plainLinks) {
      if (a.href===play || a.href===tagged.href) a.href=permitted()?tagged.href:play;
    }
  }
  setReferrals();
  for(let i=1;i<=271;i++) items.add('g'+String(i).padStart(3,'0'));
  const towerFilms=new Set(['tower_rise','tower_fall']);
  const filmEvents=list('video_play video_3s video_half video_90 video_error');
  const validItem=x=>typeof x==='string' && (items.has(x) || locales.has(x) || /^(?:m(?:0[1-9]|1[0-9]|2[0-3])|rex[123]|q(?:[1-9]|1[012])|s[0-6])$/.test(x));
  let queue=[],timer,started=false,counted=false,clicked=false,last='-',age=0,since=null;
  const seen=new Set();
  function flush() {
    clearTimeout(timer); timer=null;
    if (!permitted()) { queue=[]; return; }
    if (!queue.length) return;
    // Don't retry on ambiguous responses. This endpoint adds counts atomically.
    const events=queue.splice(0,16);
    if (events.some(row=>row.event==='page_view')) counted=true;
    const body=JSON.stringify({v:1,events});
    try {
      fetch(endpoint,{method:'POST',body,mode:'cors',credentials:'omit',referrerPolicy:'origin',
        cache:'no-store',redirect:'error',keepalive:true,headers:{'Content-Type':'text/plain;charset=UTF-8'}}).catch(()=>{});
    } catch {}
  }

  // Keep the existing GTM container as the sole Google loader. Its own rules
  // supply page_view, download_ios, download_google and click_discord.
  const ga='G-DT557BZX22';
  let loaded=false;
  function tag(){window.dataLayer.push(arguments)}
  function googleChoice() {
    const safeQuery=!location.search || (campaigns.has(campaign) &&
      [...params.keys()].every(k=>['cc_via','utm_campaign','utm_medium','utm_source'].includes(k)));
    // The legacy GTM click tags use the current URL. Never load them with
    // unknown query strings or arbitrary user-supplied fragments.
    const safeHash=!location.hash || /^#(home|features|arcade|quiz|machines|nearby|guides|pets|faq|support|download|app|clue|replay|replays|top|board|demo|visit|details|camera-check|cc-settings)$/.test(location.hash);
    const allowed=window.ccChoice==='yes' && safeQuery && safeHash;
    window['ga-disable-'+ga]=!allowed;
    if (!allowed) {
      if (loaded) tag('consent','update',{analytics_storage:'denied'});
      if (window.ccChoice==='no') {
        try {
          for (const k of ['_ga','_ga_DT557BZX22'])
            for (const d of ['', '; Domain=clawchampion.com','; Domain='+location.hostname])
              document.cookie=k+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+d;
        } catch {}
      }
      return;
    }
    if (loaded) {tag('consent','update',{analytics_storage:'granted'});return;}
    loaded=true;
    window.dataLayer=window.dataLayer||[];
    tag('consent','default',{ad_storage:'denied',ad_personalization:'denied',ad_user_data:'denied',analytics_storage:'granted'});
    tag('set',{allow_ad_personalization_signals:false,allow_google_signals:false,
      page_referrer:ref && source!=='other' && source!=='tagged' && !campaigns.has(source)?'https://'+ref+'/':'',
      page_location:location.origin+location.pathname+(safeQuery?location.search:''),
      cc_page:page,cc_lang:lang,cc_source:source});
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const g=document.createElement('script');
    g.async=true; g.referrerPolicy='origin';
    g.src='https://www.googletagmanager.com/gtm.js?id=GTM-NJ35GM2Z';
    document.head.append(g);
  }
  // Keep the stream kit's event vocabulary local to its English page.
  const breakGifs=['yes','no-way','still-standing','almost-there','leveling-up'];
  function breakOK(event,item,slot) {
    if (typeof item!=='string') return false;
    if (filmEvents.has(event)) return item==='break_film' && slot==='manual';
    if (event==='file_click') return slot==='manual' && /^(?:break_(?:mp4|obs)|gif0[1-5]_(?:240|480))$/.test(item);
    if (event==='gif_preview') return slot==='manual' && /^gif0[1-5]$/.test(item);
    switch (event) {
      case 'page_view': return ['desktop','tablet','mobile'].includes(item) && ['open','switch','-'].includes(slot);
      case 'engaged': return ['10s','30s','60s'].includes(item) && slot==='-';
      case 'scroll_depth': return ['50','90'].includes(item) && slot==='-';
      case 'load_time': return ['fast','medium','slow','slowest'].includes(item) && slot==='-';
      case 'store_prompt': return item==='-' && slot==='header';
      case 'store_click':
      case 'store_first': return ['apple','google'].includes(item) && ['sticky','dialog','bottom'].includes(slot);
      case 'store_after': return item==='video' && ['apple','google'].includes(slot);
      case 'internal_link': return ['rex','inside','how','guidehub','home'].includes(item) && slot==='-';
      case 'external_link': return ['discord','youtube','instagram','whatsapp','mail','chat'].includes(item) && slot==='-';
      default: return false;
    }
  }
  function record(event,item='-',slot='-') {
    if (!started || !permitted()) return;
    if (page==='break') {
      if (!breakOK(event,item,slot)) return;
    } else {
      if (!names.has(event) || !slots.has(slot)) return;
      if (towerFilms.has(item)) {
        if (page!=='inside' || slot!=='manual' || !filmEvents.has(event)) return;
      } else if (!validItem(item)) return;
    }
    const libraryPage='guidehub mechanics aiming worldterms venues history models replays online'.split(' ').includes(page);
    const guideNumber=/^g[0-9]{3}$/.test(item);
    if (guideNumber && (!libraryPage || !(event==='faq_open' && slot==='inline' || event==='store_after' && (slot==='apple' || slot==='google')))) return;
    if (libraryPage && event==='faq_open' && !guideNumber) return;
    queue.push({page,lang,source,event,item,slot});
    if (queue.length>=16) flush();
    else if (!timer) timer=setTimeout(flush,700);
    if (event==='machine_open') last=item;
    if (event==='video_play') last=/^m\d\d$/.test(item)?item:/^rex[123]$/.test(item)?'rex':item==='arctic'?'arctic':'video';
    if (event==='faq_open' && /^g\d{3}$/.test(item)) last=item;
    if (event==='pet_select') last='pet';
    if (event==='map_open') last='map';
    if (event==='quiz_answer' || event==='quiz_finish') last='quiz';
    if (event==='rex_answer' || event==='rex_finish') last='rex';
    if (event==='arctic_mode') last='arctic';
    if (loaded && window.ccChoice==='yes' && !window['ga-disable-'+ga] &&
        event!=='page_view' && event!=='store_click' && !(event==='external_link'&&item==='discord')) {
      try { tag('event','cc_'+event,{send_to:ga,cc_item:item,cc_slot:slot}); } catch {}
    }
  }
  window.ccMetric=record;
  function once(event,item,slot) {
    const k=event+':'+item;
    if (!seen.has(k) && started && permitted() && !document.hidden) {
      seen.add(k);record(event,item,slot);
    }
  }
  const navigation=performance.getEntriesByType?.('navigation')[0];
  function loadTime(){
    const t=navigation?.loadEventEnd;
    if (t>0) once('load_time',t<1500?'fast':t<3000?'medium':t<5000?'slow':'slowest');
  }
  function tick(){
    if (!started || !permitted() || document.hidden) return;
    if (since===null) since=performance.now();
    const active=age+performance.now()-since;
    for (const n of [10,30,60]) if (active>=n*1000) once('engaged',n+'s');
    const h=document.documentElement.scrollHeight;
    if (h>innerHeight) for (const n of [50,90]) if (100*(scrollY+innerHeight)/h>=n) once('scroll_depth',String(n));
    loadTime();
  }
  let clock;
  function activate(){
    if (!permitted() || document.hidden || document.prerendering) return;
    if (!started) {
      started=true;googleChoice();
      const slot=['reload','back_forward'].includes(navigation?.type)?'-':site.has(ref)?'switch':'open';
      if (!counted) record('page_view',innerWidth<768?'mobile':innerWidth<1024?'tablet':'desktop',slot);
    }
    tick();
    if (!clock) clock=setInterval(tick,1000);
  }
  function pause(){
    if (since!==null) { age+=performance.now()-since; since=null; }
    clearInterval(clock);clock=null;flush();
  }
  window.addEventListener('cc-choice',()=>{
    setReferrals();
    if (!permitted()) {
      // Changing a preference is not a new visit. Retain only the in-page
      // deduplication flags, never the preceding action or queued events.
      pause();googleChoice();started=false;age=0;last='-';
      if (!counted) seen.clear();
    } else if (started) googleChoice();
    else activate();
  });
  document.addEventListener('visibilitychange',()=>document.hidden?pause():activate());
  document.addEventListener('prerenderingchange',activate);
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',activate);
  window.addEventListener('load',()=>setTimeout(loadTime,0),{once:true});
  window.addEventListener('scroll',tick,{passive:true});
  activate();
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      for (const ent of entries) if(ent.isIntersecting && ent.intersectionRect.height>0) {
        const el=ent.target;
        once('section_view',el.id==='app'?'download':el.id || 'tips');
      }
    },{rootMargin:'0px 0px -12% 0px'});
    for (const el of document.querySelectorAll('#features,#arcade,#pets,#guides,#faq,#download,#support,#board,#replay,#clue,#app,.tips')) observer.observe(el);
  }
  document.addEventListener('toggle',e=>{
    if (!e.target.open || !e.target.matches?.('details:not(#languages)')) return;
    if (e.target.dataset?.guideId) {
      record('faq_open',e.target.dataset.guideId,'inline');return;
    }
    if (e.target.closest?.('.lib')) return;
    const i=[...document.querySelectorAll('details:not(#languages)')].indexOf(e.target);
    if (i>=0 && i<12) record('faq_open','q'+(i+1));
  },true);
  function onClick(e) {
    if (!started || !permitted() || !e.isTrusted || (e.type==='auxclick' && e.button!==1)) return;
    const el=e.target.closest?.('a,button');
    if (!el) return;
    const data=el.dataset;
    if (page==='break') {
      const key=data.gifSave || data.gifPreview;
      const n=breakGifs.indexOf(key)+1;
      if (n && data.gifPreview && el.matches('button[aria-pressed="false"]:enabled') && e.type==='click') {
        record('gif_preview','gif0'+n,'manual');
        return;
      }
      if (el.matches('a[download]') && el.origin===location.origin) {
        const path=el.pathname;
        if (data.breakDownload==='mp4' && path==='/assets/arcade-break/arcade-break.mp4') {
          record('file_click','break_mp4','manual');
        } else if (data.breakDownload==='obs' && path==='/assets/arcade-break/rex-obs.zip') {
          record('file_click','break_obs','manual');
        } else if (n && data.gifSave && ['240','480'].includes(data.size) &&
                   path==='/assets/arcade-break/'+data.size+'/0'+n+'-'+key+'.gif') {
          record('file_click','gif0'+n+'_'+data.size,'manual');
        }
        flush();
        return;
      }
    }
    if (data.store) {
      if (!['hero','bottom','sticky','dialog'].includes(data.position) ||
          !['apple','google'].includes(data.store) ||
          el.hostname!==(data.store==='apple'?'apps.apple.com':'play.google.com')) return;
      record('store_click',data.store,data.position);
      if (!clicked) {
        clicked=true;
        record('store_first',data.store,data.position);
        if (last!=='-') record('store_after',last,data.store);
      }
      flush();return;
    }
    if (el.hasAttribute('data-install')) {
      const slot=el.closest('#mc-focus')?'machine':el.closest('header')?'header':'inline';
      // The target listener opens the dialog after capture. Check after dispatch.
      setTimeout(()=>{if (document.getElementById('stores')?.open) record('store_prompt','-',slot)},0);
      return;
    }
    if (data.club) {record('club_select',data.club);return;}
    if (el.id==='chat') {record('external_link','chat');return;}
    if (el.hreflang) {record('language',el.hreflang.toLowerCase());flush();return;}
    if (el.hasAttribute('data-page') && el.origin===location.origin) {
      const target=keyFor(el.pathname);
      if (target && el.getAttribute('href')?.[0]!=='#') {record('internal_link',target);flush();}
      return;
    }
    const channel=el.protocol==='mailto:'?'mail':new Map([['discord.gg','discord'],['wa.me','whatsapp'],
      ['youtube.com','youtube'],['www.youtube.com','youtube'],['youtu.be','youtube'],
      ['www.instagram.com','instagram'],['www.facebook.com','facebook']]).get(el.hostname);
    if (channel) {record('external_link',channel);flush();}
  }
  for (const type of ['click','auxclick']) document.addEventListener(type,onClick,true);
})();
