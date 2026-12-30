(() => {
  'use strict';
  const one=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const box=one('#lib-find'), reset=one('#lib-clear'), count=one('[data-count]');
  const sections=all('.lib-section');
  // Questions & title aliases stay in memory. Never forward typed terms to a URL or tracker.
  const clean=s=>s.normalize('NFKC').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[’'‐‑–-]/g,' ').replace(/[?？]+\s*$/,'').trim().replace(/\s+/g,' ');
  const aliases=new Map();
  for(const [codes,...terms] of [["153","spongebob gary","spongebob rare card","gary odds","how rare is gary","how rare is gary in spongebob","spongebob gary odds","spongebob gary card","gary rare card","海绵宝宝小蜗","海綿寶寶小蝸","小蜗稀有卡","小蝸稀有卡","gary selten","seltene gary karte","carte rare gary","bob l’éponge gary"],["152 153 154 214","spongebob card set","spongebob pineapple arcade card set","pineapple arcade card set","spongebob card checklist","海绵宝宝集卡","海綿寶寶集卡","spongebob kartenset","collection de cartes bob l’éponge"],["152","spongebob mix series","mix spongebob cards","spongebob series 1 and 2"],["214","spongebob duplicate cards","nine cards","重复卡","重複卡","doppelte karten","cartes en double"],["215","worn cards","卡片磨损","卡片磨損","abgenutzte karten","cartes usées"],["051","2p coin pusher","2p coin pushers","2p pusher","2p pushers","2p penny pusher","uk 2p machine","2p machine uk","two pence coin pusher","英国2便士","英國2便士","2便士","2 pence münzschieber","pousse-pièces 2p"],["052","brighton penny machines","brighton pier penny pusher","penny pushers brighton pier"],["053","dutch coin pusher","coin pusher netherlands"],["057","japan coin pusher","japanese coin pusher","coin pusher in japan","日本推币机","日本推幣機","münzschieber japan","pousse-pièces japon"],["205","coin pusher near me","coin pushers near me","arcade near me","nearby coin pushers","附近机厅","附近機廳","附近遊樂場","附近电玩城","spielhalle in der nähe","salle d’arcade à proximité"],["079 089 212","purple card reader","purple card readers","purple swipe reader","purple arcade card reader","紫色读卡器","紫色讀卡機","紫色刷卡器","violetter kartenleser","lecteur violet"],["079","dave and busters purple reader","dave & busters purple card reader","dave and busters purple card reader","dave & buster’s purple card reader"],["089","timezone purple card reader","timezone nz purple reader","timezone purple reader nz"],["090","timezone time play no tickets","timezone nz red card reader no tickets"],["192","live coin pusher lag","coin pusher delay","coin pusher lag","live video delay","tap delay","tap lag","video lag","delay after tap","why is there a delay after i tap","live feed lag","live stream delay","直播延迟","直播延遲","画面延迟","畫面延遲","视频延迟","影像延遲","videoverzögerung","verzögerung beim tippen","décalage vidéo","latence vidéo"],["193","live feed frozen","coin pusher frozen video","live feed stuck","frozen stream","video froze","coin pusher video froze","画面卡住","畫面卡住","卡顿","卡頓","bild hängt","bild eingefroren","image figée"],["195","missing coin drop","tap but no coin","tapped but no coin","coin did not drop","漏币","漏幣","没看到落币","沒看到落幣","keine münze gefallen","jeton manquant"],["218","missing 19 seconds","19 seconds cut","剪掉的19秒","剪掉的 19 秒","19 sekunden","19 secondes"],["218 219 220","sky tower short","双塔剪辑","雙塔剪輯","sky tower schnitt","montage sky tower"],["207","wrong token","代币退回","代幣退回","falsche spielmarke","jeton refusé"],["208","coin return button","退币键","退幣鍵","rückgabetaste","bouton de restitution"],["209","new pence","旧便士","舊便士"],["210","brighton wristband","布莱顿腕带","布萊頓手環","brighton armband","bracelet brighton"],["211","filming at brighton pier","布莱顿拍摄","布萊頓拍攝","filmen in brighton","filmer à brighton"],["213","timezone timer","新西兰计时","紐西蘭計時","timezone spielzeit","minuteur timezone"],["216","1200 coins","1,200 coins","1200枚","1.200 münzen","1 200 pièces"],["217","castle coaster train","城堡列车","城堡列車","castle coaster bahn","train castle coaster"],["192 193 194","lag","lags","lagging","laggy","laggy coin pusher","video lagging","lagging video","stream lag","why is my game lagging","coin pusher lagging","live lag","直播卡顿","直播卡頓","推币机延迟","推幣機延遲","画面很卡","畫面很卡","卡了","latence","décalage","ça rame","verzögerung","übertragung ruckelt"],["193 194","screen frozen","frozen","the screen froze","feed froze","my screen is frozen","画面卡住了","畫面卡住了","画面不动了","畫面不動了","画面不动","畫面不動","卡住了","écran figé","l’image se bloque","bild steht still","bild friert ein"],["026 028 029 239 240 241","coin pusher tips","coin pusher tip","coin pusher tricks","coin pusher strategy","coin pusher strategies","coin pusher tips and tricks","tips for coin pushers","coin pusher timing","how to play coin pushers","推币机技巧","推幣機技巧","推币机攻略","推幣機攻略","推币技巧","推幣技巧","推币机窍门","推幣機訣竅","投币时机","投幣時機","münzschieber tipps","tipps für münzschieber","stratégie pousse-pièces","astuces pousse-pièces","conseils pour le pousse-pièces"],["001 002 026 029 221 222","how to play a coin pusher","how do you play a coin pusher","how do i play a coin pusher","how to play coin pusher","how does a coin pusher work","how do coin pushers work","推币机怎么玩","推幣機怎麼玩","推币机原理","推幣機原理","推币机新手","推幣機新手","fonctionnement du pousse-pièces","comment jouer au pousse-pièces","wie funktioniert ein münzschieber"],["183 206 224 225","are online coin pushers real","are online coin pusher games real","is clawchampion real","is it real","real or fake","real or virtual","live or recorded","is this live","手机推币机是真的吗","手機推幣機是真的嗎","推币机是真的吗","推幣機是真的嗎","真人实机","是真机吗","是真機嗎","直播还是录播","直播還是錄播","echt oder virtuell","ist clawchampion echt","direct ou enregistrement","est-ce en direct"],["184 185 186","what is gp","what are gp","gp meaning","how much gp","gp cost","what does gp mean","gp是什么","gp 是什么","gp是什麼","gp 是什麼","什么是gp","什麼是gp","每次多少gp","每次多少 gp","was sind gp","was ist gp","que sont les gp","à quoi servent les gp"],["195 196 197","no coin came out","i tapped but nothing happened","i tapped and nothing happened","tap not working","no coin after tap","按了没反应","按了沒反應","投币没反应","投幣沒反應","投币没出币","投幣沒出幣","nichts passiert","rien ne se passe"],["205","where can i find a coin pusher","coin pusher arcade near me","where to play coin pushers","penny pushers near me","附近的电玩城","附近的機廳","附近的遊樂場","附近的推币机","附近的推幣機","附近推币机","附近推幣機","spielhalle in meiner nähe","salle d’arcade près de moi"],["152 153 154 214","spongebob cards checklist","spongebob cards","pineapple arcade checklist","spongebob card list","spongebob cards list","海绵宝宝卡片","海綿寶寶卡片","海绵宝宝集卡清单","海綿寶寶集卡清單","spongebob kartenliste","liste des cartes bob l’éponge"],["024 025 167 168","coin tower","coin tower falling","why doesn’t the tower fall","why is my tower not falling","tilting tower","币塔为什么不倒","幣塔為什麼不倒","币塔不倒","幣塔不倒","münzturm","tour de pièces"],["191","can i cash out","can i withdraw gp","gp cash out","能提现吗","能提現嗎","gp可以提现吗","gp可以提現嗎","gp auszahlen","retirer des gp"],["221 222 223","how real online coin pushers work","how do online coin pushers work","online coin pusher mechanics","live coin pusher machine app","线上推币机原理","在线实体推币机的工作原理","線上推幣機原理","echte online münzschieber","fonctionnement du pousse-pièces en ligne"],["224 225 226","real vs virtual coin pushers","real vs virtual coin pusher","real or fake coin pusher","is it live or a replay","how to tell a live coin pusher app from a simulation","实体和虚拟","实机和模拟","实机对比","真機和模擬","實體和虛擬","echter oder virtueller münzschieber","réel ou virtuel"],["227 228 229","behind the scenes of a live arcade","behind the scenes","arcade tour","live arcade camera","机厅实拍","机厅幕后","电玩城幕后","機廳幕後","機廳實拍","hinter den kulissen","coulisses"],["230 231 232","how coin pusher towers are built","how are coin towers built","how to build a coin tower","coin tower building","tower building","coin stacker","币塔怎么搭","搭塔","叠币塔","超级币塔","幣塔怎麼搭","疊幣塔","超級幣塔","münzturm bauen","construire une tour de jetons"],["233 234 235","what happens after you tap insert coin","insert coin","tap to drop","after i tap","按下投币","投币之后","点了投币","按下投幣","投幣之後","münze einwerfen","insérer une pièce"],["236 237 238","types of coin pushers","coin pusher types","coin pusher machine types","推币机分类","推币机类型","机型分类","推幣機分類","推幣機類型","機型分類","arten von münzschiebern","types de pousse-pièces"],["239 240 241","coin pusher tips for beginners","beginner coin pusher tips","推币机游玩技巧","游玩技巧","新手技巧","推幣機遊玩技巧","遊玩技巧","線上推幣機 怎麼玩 推幣技巧","tipps für anfänger","conseils pour débuter"],["242 243 244","how to win at coin pushers","how to win a coin pusher","winning tricks","winning tips","coin pusher secrets","how to win","winning strategy","获胜秘籍","获胜技巧","必胜技巧","推币机秘籍","推币机获胜秘籍","獲勝祕訣","獲勝秘訣","獲勝秘籍","必勝技巧","推幣機祕訣","tricks zum gewinnen","astuces pour gagner"],["245 246 247","coin pusher players","player stories","pro players","coin pusher youtubers","coin pusher experts","大咖","玩家案例","高手案例","大咖玩家案例","推币机大咖玩家案例","玩家实战","玩家實戰","高手實戰","推幣機大咖玩家案例","arcade kanäle","joueurs de pousse-pièces"],["245","plush time wins","稻草人卡","scarecrow card"],["246","arcade matt","angry birds coin crash tower"],["247","the crane couple","pearl fishery","大小珠"],["248 249 250 251 252 253","Taiwan arcades","台湾机厅","台灣機廳","Taiwans Spielhallen","Salles de Taïwan","台灣遊樂場","Taiwan coin pusher","台灣推幣機","台湾推币机","台湾电玩城","台灣電子遊樂場","Taïwan pousse pièces","Münzschieber Taiwan"],["254 255 256 257 258 259","French arcade terms","法语街机用语","法文街機用語","Französische Begriffe","Jeux en français"],["254 255 256 257 258","French fair coin pusher","cascade à jetons","jeu de cascade","cascade foraine","cascade de pièces","pousse pièces fête foraine","pousse pièce fête foraine","推币机 法国市集","法國遊樂市集","法國推幣機","法国推币机","Kirmes Münzschieber Frankreich"],["135 248 249 250","Dragon Treasure","ドラゴントレジャー","dragon treasure coin pusher","dragon treasure arcade"],["248 249 250","寶凱龍之寶","宝凯龙之宝","WMH-688","WMH688","Paokai Dragon Treasure","龍之寶推幣機","龙之宝推币机","龍之寶","龙之宝","Paokai","寶凱","宝凯"],["249","RFID tokens","RFID tickets","龍之寶彩票","龙之宝出票","RFID 推幣機","RFID 推币机","jetons RFID","RFID Spielmarken"],["250","WMH-688 how to play","龍之寶怎麼玩","龙之宝怎么玩","Dragon Treasure button"],["251 252 253","Tom's World","Toms World","湯姆熊","汤姆熊","Tom's World Taiwan","湯姆熊代幣","汤姆熊代币","湯姆熊遊戲點數"],["251","基隆東岸湯姆熊","湯姆熊基隆東岸店","基隆東岸店","汤姆熊基隆东岸店","Keelung arcade card"],["252","湯姆熊代幣多少錢","湯姆熊代幣價格","湯姆熊換幣","汤姆熊换币","Tom's World token price","台北金萬年店","蘭城新月店"],["253","湯姆熊存票","湯姆熊存票時間","美麗華湯姆熊","湯姆熊兌換時間","汤姆熊存票","Miramar tickets"],["254","cascade ou pousse pièces","que veut dire cascade","cascade pusher","cascade meaning"],["255","plaquettes de points","plaques de points","plaques de points fête foraine","Tuileries coin pusher","杜樂麗積分牌","法国推币机积分牌"],["256 257","VDW Joker","Joker pusher","cascade JOKER","Joker coin pusher","JOKER 推幣機","JOKER 推币机"],["256","4 fentes","4 entrées de jetons","Joker four slots","四個投幣口","四个投币口"],["257","tilt joker","voyant rouge","voyant vert","Joker red light","JOKER 紅燈","JOKER 红灯"],["258","pousse pièces maison","moteur essuie glace","moteur d’essuie-glace","Wiper motor coin pusher","自製推幣機","自制推币机","Münzschieber Eigenbau"],["259","Freeplay France","La Tête dans les Nuages","soirée FreePlay","Freeplay cartes","法國暢玩夜","法国畅玩夜"]]){
    const ids=new Set(codes.split(' ').map(n=>'g'+n));
    for (const term of terms) aliases.set(clean(term),ids);
  }
  const entries=all('[data-guide-id],li[data-search]').map(el=>({
    el, id:el.dataset.guideId || el.querySelector('a')?.hash?.slice(1),
    text:clean((el.querySelector('summary') ? el.querySelector('summary span').textContent+' '+Array.from(el.querySelectorAll('.lib-answer p')).map(p=>p.textContent).join(' ')+' '+el.querySelector('.lib-foot').textContent : el.textContent)+' '+(el.dataset.search||'')), pos:el.hasAttribute('data-search')?Array.prototype.indexOf.call(el.parentNode.children,el):-1
  }));
  const chips=all('.lib-find-samples button');
  const singular={'en':'1 question','fr':'1 question','de':'1 Frage'};
  const target=one('.lib-elsewhere');
  const suggestedCount={
    en:['1 suggestion from another topic','{n} suggestions from other topics'],
    'zh-Hans':['跨主题推荐 1 题','跨主题推荐 {n} 题'],
    'zh-Hant':['跨主題推薦 1 題','跨主題推薦 {n} 題'],
    de:['1 Vorschlag aus einem anderen Thema','{n} Vorschläge aus anderen Themen'],
    fr:['1 suggestion dans une autre rubrique','{n} suggestions dans d’autres rubriques']
  };
  const library=JSON.parse(one('#lib-index')?.textContent||'[]').map(([id,title,href])=>({id,title,href,text:clean(title)}));
  function compare(hay,terms){
    return terms.every(word=>{
      if(!/^[a-z]{1,3}$/.test(word))return hay.includes(word);
      return hay.split(/[^a-z]+/).includes(word);
    });
  }
  function elsewhere(selected,terms,need){
    if(!target)return 0;
    const body=target.firstElementChild.nextElementSibling;
    body.replaceChildren();
    if(need)for (const result of library){
      if(selected ? !selected.has(result.id) : !compare(result.text,terms))continue;
      const a=document.createElement('a'),code=document.createElement('span');
      a.setAttribute('data-page','');
      a.href=result.href;
      const campaign=one('a[data-store][data-cc-campaign]')?.dataset.ccCampaign;
      if(campaign){const u=new URL(a.href);u.searchParams.set('cc_via',campaign);a.href=u.href;}
      code.textContent=result.id.slice(1);
      a.append(code,document.createTextNode(result.title));body.appendChild(a);
      if(body.childElementCount>=4)break;
    }
    target.hidden=!body.childElementCount;
    return body.childElementCount;
  }
  // A few recurring intents on the directory. Require topical clues together.
  // Keep code lookups, exact aliases and literal hits. Do not transmit the query.
  const directory=!!one('.lib-hub');
  function relatedQuestions(text){
    const q=text.replace(/[.,!?;:，。！？、：；]/g,' ').replace(/\s+/g,' ').trim();
    const has=rx=>rx.test(q);
    const ids=(...codes)=>new Set(codes.map(n=>'g'+String(n).padStart(3,'0')));
    const pusher=has(/\b(?:coin|penny|2p) pushers?\b|\bpousse pieces?\b|推[幣币銀银]仔?[機机]/);
    const live=has(/\b(?:live|stream|streaming|direct)\b|直播|即時|实时/);
    const cam=has(/\b(?:cameras?|lens|lenses|webcams?)\b|[鏡镜][頭头]|[攝摄][像影][頭头機机]/);
    if(has(/\bbrighton\b/) && (pusher||has(/\bpenny (?:falls|machines?)\b/)))return ids(52);
    if(has(/\b(?:2p|two pence)\b/) && has(/\b(?:mean\w*|stand for|two players|pence)\b/) &&
        (pusher||has(/\b(?:arcade|seaside|pier|pusher)\b/)))return ids(51);
    if((pusher||has(/\barcade\b|機廳|机厅/)) && cam && has(/\b(?:behind|mounted|positioned|tour|inside|located)\b|裝|装|在哪|位置/))return ids(227,228);
    if(has(/推板|推盤|推盘/) && has(/縮回|缩回|退|來回|来回/) && has(/投[幣币]|落[幣币]|按|撳|掟/))return ids(233);
    if((live||has(/現場|实况/)) && has(/銀仔聲|银仔声|[幣币][聲声]|[聲声]音|\b(?:sound|noise|audio|clinks?)\b/) &&
        (pusher||has(/銀仔|银仔|[幣币]|\b(?:coins?|tokens?)\b/)))return ids(226);
    if((pusher || (has(/\b(?:coins?|tokens?|jetons?)\b/) && has(/\b(?:gestes?|chute|drop\w*|tap\w*|stream|video|bouton|screen|image)\b/))) &&
        has(/\b(?:decalage|retard|latence|delay\w*|lag\w*)\b|延遲|延迟|慢半拍/))return ids(192,233);
    if(pusher && has(/\b(?:froze|frozen|freezes?|stuck|still pile)\b|卡住|唔郁|不動|不动|定格|\b(?:fige|bloque)e?\b/))return ids(193,194);
    if(pusher && has(/\b(?:simulation|simulated|fake|virtual|pre ?recorded|replays?|recordings?|videos?)\b|模[擬拟]|電腦|电脑|重播|錄影|录影/) &&
        (live||has(/\b(?:real|actual)\b|真機|真机|[網网]上/)))return ids(183,224,206);
    if(pusher &&
        has(/\b(?:phones?|smartphones?|mobile|telephones?|portable|appli|app|remote\w*)\b|手機|手机|遙控|遥控/) &&
        has(/\b(?:control\w*|commande\w*|tap\w*|drop\w*|button|jouer|piloter)\b|按|撳|投|[操遙遥]控/))return ids(182,183);
    if(/^(?:live|real|online) (?:arcade )?coin pushers?(?: games?| app)?(?: online)?$/.test(q))
      return ids(182,183,206);
    if(/^(?:推銀仔?機|推银仔?机|推銀仔|推银仔)$/.test(q))return ids(182,183,226);
  }
  function search(){
    const text=clean(box.value), terms=text.split(' ').filter(Boolean), active=!!text;
    const number=text.match(/^(?:#g?|g)?([0-9]{1,3})$/);
    const selected=number ? new Set(['g'+number[1].padStart(3,'0')]) : aliases.get(text);
    const related=directory && active && !selected ? relatedQuestions(text) : null;
    let n=0;
    for(const entry of entries) {
      const found=selected ? selected.has(entry.id) : related?.has(entry.id) || compare(entry.text,terms);
      if(found)n++;
      entry.el.hidden=!found||(!active && entry.pos>=4);
    }
    const suggested=elsewhere(selected,terms,active && !n);
    reset.hidden=!box.value;
    one('.lib-empty').hidden=!!n || !!suggested;
    const format=count.dataset.count.replace('{n}',String(n));
    count.textContent=n===1 ? singular[document.documentElement?.lang]||format : format;
    if(suggested){
      const phrase=suggestedCount[document.documentElement.lang]||suggestedCount.en;
      count.textContent=phrase[suggested===1?0:1].replace('{n}',String(suggested));
    }
    for(const s of sections){
      s.hidden=!s.querySelector('li:not([hidden])');
      s.querySelector('.lib-more').hidden=active;
    }
    for(const chip of chips) chip.setAttribute('aria-pressed',String(clean(chip.textContent)===text));
    for(const el of all('.lib-hub .lib-reel,.lib-hub #guides>h2'))el.hidden=active;
    for (const el of all('.field-picks,.field-jump,.lib-explore,.field-prelude,.field-old,.field-steps')) el.hidden=active;
    for (const el of all('.field-story')) el.hidden=active && !el.querySelector('[data-guide-id]:not([hidden])');
    const grid=one('.lib-hub .lib-grid');
    if(grid)grid.hidden=active;
  }
  function clear(){box.value='';search()}
  one('.lib-tools').hidden=false;
  const examples=one('.lib-find-samples');
  if(examples)examples.hidden=false;
  for(const b of chips)b.addEventListener('click',()=>{
    box.value=b.getAttribute('aria-pressed')==='true'?'':b.textContent;
    search();
  });
  box.addEventListener('input',search);
  box.addEventListener('keydown',e=>{if(!e.isComposing && e.key==='Escape')clear()});
  one('.lib-restore')?.addEventListener('click',()=>{clear();box.focus()});
  reset.addEventListener('click',()=>{clear();box.focus()});
  search();
  function sync(id) {
    for(const a of all('#languages .options a'))a.hash=id?'#'+id:'';
  }
  function openAnchor(){
    const id=location.hash.slice(1),el=document.getElementById(id);
    if(el?.matches('.field-story,.field-picks,.field-old')){
      if(box.value)clear();
      sync(id);
      requestAnimationFrame(()=>el.scrollIntoView({block:'start',behavior:'instant'}));
      return;
    }
    if(!el?.dataset.guideId){sync('');return;}
    if(el.hidden)clear();
    el.open=true;
    sync(id);
    requestAnimationFrame(()=>el.scrollIntoView({block:'start',behavior:'instant'}));
  }
  all('.lib-list details').forEach(el=>{
    el.addEventListener('toggle',()=>{if(el.open)sync(el.id)});
    const btn=el.querySelector('.lib-copy'), label=btn.textContent;
    btn.hidden=false;
    btn.addEventListener('click',async()=>{
      const url=location.protocol==='file:'?location.href.split('#')[0]:one('link[rel=canonical]').href;
      const address=url+'#'+el.id;
      try{
        await navigator.clipboard.writeText(address);
        btn.textContent=btn.dataset.success;
        setTimeout(()=>{btn.textContent=label},2000);
      }catch{const field=document.createElement('input');field.readOnly=true;field.value=address;field.setAttribute('aria-label',label);field.style.width='100%';btn.replaceWith(field);field.select()}
    });
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a && a.hash && a.hash===location.hash)openAnchor();
  });
  window.addEventListener('hashchange',openAnchor);
  openAnchor();
  const video=one('.lib-reel video');
  if(!video)return;
  window.ccSignals?.round?.(video,0);
  all('.lib-row').forEach(el=>{el.hidden=false});
  function play(rate){
    video.currentTime=0;
    video.playbackRate=rate;
    video.play().catch(()=>{video.controls=true});
  }
  all('[data-pace]').forEach(btn=>btn.addEventListener('click',()=>play(Number(btn.dataset.pace))));
  const reply=one('.lib-reply');
  all('[data-guess]').forEach(btn=>btn.addEventListener('click',()=>{
    all('[data-guess]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    reply.textContent=btn.dataset.guess==='1'?reply.dataset.ok:reply.dataset.other;
    play(1);
  }));
})();
