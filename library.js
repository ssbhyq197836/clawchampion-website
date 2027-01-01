(() => {
  'use strict';
  const one=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const box=one('#lib-find'), reset=one('#lib-clear'), count=one('[data-count]');
  const sections=all('.lib-section');
  // Questions & title aliases stay in memory. Never forward typed terms to a URL or tracker.
  const clean=s=>s.normalize('NFKC').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[’'‐‑–-]/g,' ').replace(/[?？]+\s*$/,'').trim().replace(/\s+/g,' ');
  const aliases=new Map();
  for(const [codes,...terms] of [["196 197","report a machine issue"],["196 197","报修"],["196 197","報修"],["196 197","signaler une panne de machine"],["196 197","Störung am Automaten melden"],["197","怎么给客服发截图"],["197","怎麼給客服傳截圖"],["197","how to send a screenshot to support"],["197","capture d’écran pour le support"],["235","GP deducted but no coin"],["239","第一次玩推幣機先看哪裡","推币机教学第一次先看哪里"],["191","GP可以换实物吗"],["235","GP扣了没看到掉币"],["184 185","推币机掉代币GP怎么算"],["018 178","Pousse pièces la pièce est tombée mais le compteur ne bouge pas"],["239","推幣機教學 第一次先看哪裡","推幣機教學第一次先看哪裡","推幣機新手先看哪裡"],["184 185","推幣機 掉代幣 GP 怎麼算","推幣機掉代幣GP怎麼算","推幣機掉幣怎麼算 GP"],["191","GP 可以換實物嗎","GP可以換實物嗎","GP 能換實物嗎"],["235","GP 扣了 沒看到掉幣","GP扣了沒看到掉幣","GP 扣了卻沒看到投幣","GP débités mais aucune pièce visible","mes GP ont été débités mais je ne vois pas la pièce"],["027","pousse-pièces de fête foraine peut-on viser","pousse pièces fete foraine peut on viser","cascade de pièces avec goulotte orientable","peut-on viser sur un pousse-pièces"],["018 178","pousse-pièces la pièce tombe mais le compteur ne bouge pas"],["153","spongebob gary","spongebob rare card","gary odds","how rare is gary","how rare is gary in spongebob","spongebob gary odds","spongebob gary card","gary rare card","海绵宝宝小蜗","海綿寶寶小蝸","小蜗稀有卡","小蝸稀有卡","gary selten","seltene gary karte","carte rare gary","bob l’éponge gary"],["152 153 154 214","spongebob card set","spongebob pineapple arcade card set","pineapple arcade card set","spongebob card checklist","海绵宝宝集卡","海綿寶寶集卡","spongebob kartenset","collection de cartes bob l’éponge"],["152","spongebob mix series","mix spongebob cards","spongebob series 1 and 2"],["214","spongebob duplicate cards","nine cards","重复卡","重複卡","doppelte karten","cartes en double"],["215","worn cards","卡片磨损","卡片磨損","abgenutzte karten","cartes usées"],["051","2p coin pusher","2p coin pushers","2p pusher","2p pushers","2p penny pusher","uk 2p machine","2p machine uk","two pence coin pusher","英国2便士","英國2便士","2便士","2 pence münzschieber","pousse-pièces 2p"],["052","brighton penny machines","brighton pier penny pusher","penny pushers brighton pier"],["053","dutch coin pusher","coin pusher netherlands"],["057","japan coin pusher","japanese coin pusher","coin pusher in japan","日本推币机","日本推幣機","münzschieber japan","pousse-pièces japon"],["205","coin pusher near me","coin pushers near me","arcade near me","nearby coin pushers","附近机厅","附近機廳","附近遊樂場","附近电玩城","spielhalle in der nähe","salle d’arcade à proximité"],["079 089 212","purple card reader","purple card readers","purple swipe reader","purple arcade card reader","紫色读卡器","紫色讀卡機","紫色刷卡器","violetter kartenleser","lecteur violet"],["079","dave and busters purple reader","dave & busters purple card reader","dave and busters purple card reader","dave & buster’s purple card reader"],["089","timezone purple card reader","timezone nz purple reader","timezone purple reader nz"],["090","timezone time play no tickets","timezone nz red card reader no tickets"],["192","live coin pusher lag","coin pusher delay","coin pusher lag","live video delay","tap delay","tap lag","video lag","delay after tap","why is there a delay after i tap","live feed lag","live stream delay","直播延迟","直播延遲","画面延迟","畫面延遲","视频延迟","影像延遲","videoverzögerung","verzögerung beim tippen","décalage vidéo","latence vidéo"],["193","live feed frozen","coin pusher frozen video","live feed stuck","frozen stream","video froze","coin pusher video froze","画面卡住","畫面卡住","卡顿","卡頓","bild hängt","bild eingefroren","image figée"],["195","missing coin drop","tap but no coin","tapped but no coin","coin did not drop","漏币","漏幣","没看到落币","沒看到落幣","keine münze gefallen","jeton manquant"],["218","missing 19 seconds","19 seconds cut","剪掉的19秒","剪掉的 19 秒","19 sekunden","19 secondes"],["218 219 220","sky tower short","双塔剪辑","雙塔剪輯","sky tower schnitt","montage sky tower"],["207","wrong token","代币退回","代幣退回","falsche spielmarke","jeton refusé"],["208","coin return button","退币键","退幣鍵","rückgabetaste","bouton de restitution"],["209","new pence","旧便士","舊便士"],["210","brighton wristband","布莱顿腕带","布萊頓手環","brighton armband","bracelet brighton"],["211","filming at brighton pier","布莱顿拍摄","布萊頓拍攝","filmen in brighton","filmer à brighton"],["213","timezone timer","新西兰计时","紐西蘭計時","timezone spielzeit","minuteur timezone"],["216","1200 coins","1,200 coins","1200枚","1.200 münzen","1 200 pièces"],["217","castle coaster train","城堡列车","城堡列車","castle coaster bahn","train castle coaster"],["192 193 194","lag","lags","lagging","laggy","laggy coin pusher","video lagging","lagging video","stream lag","why is my game lagging","coin pusher lagging","live lag","直播卡顿","直播卡頓","推币机延迟","推幣機延遲","画面很卡","畫面很卡","卡了","latence","décalage","ça rame","verzögerung","übertragung ruckelt"],["193 194","screen frozen","frozen","the screen froze","feed froze","my screen is frozen","画面卡住了","畫面卡住了","画面不动了","畫面不動了","画面不动","畫面不動","卡住了","écran figé","l’image se bloque","bild steht still","bild friert ein"],["026 028 029 239 240 241","coin pusher tips","coin pusher tip","coin pusher tricks","coin pusher strategy","coin pusher strategies","coin pusher tips and tricks","tips for coin pushers","coin pusher timing","how to play coin pushers","推币机技巧","推幣機技巧","推币机攻略","推幣機攻略","推币技巧","推幣技巧","推币机窍门","推幣機訣竅","投币时机","投幣時機","münzschieber tipps","tipps für münzschieber","stratégie pousse-pièces","astuces pousse-pièces","conseils pour le pousse-pièces"],["001 002 026 029 221 222","how to play a coin pusher","how do you play a coin pusher","how do i play a coin pusher","how to play coin pusher","how does a coin pusher work","how do coin pushers work","推币机怎么玩","推幣機怎麼玩","推币机原理","推幣機原理","推币机新手","推幣機新手","fonctionnement du pousse-pièces","comment jouer au pousse-pièces","wie funktioniert ein münzschieber"],["183 206 224 225","are online coin pushers real","are online coin pusher games real","is clawchampion real","is it real","real or fake","real or virtual","live or recorded","is this live","手机推币机是真的吗","手機推幣機是真的嗎","推币机是真的吗","推幣機是真的嗎","真人实机","是真机吗","是真機嗎","直播还是录播","直播還是錄播","echt oder virtuell","ist clawchampion echt","direct ou enregistrement","est-ce en direct"],["184 185 186","what is gp","what are gp","gp meaning","how much gp","gp cost","what does gp mean","gp是什么","gp 是什么","gp是什麼","gp 是什麼","什么是gp","什麼是gp","每次多少gp","每次多少 gp","was sind gp","was ist gp","que sont les gp","à quoi servent les gp"],["195 196 197","no coin came out","i tapped but nothing happened","i tapped and nothing happened","tap not working","no coin after tap","按了没反应","按了沒反應","投币没反应","投幣沒反應","投币没出币","投幣沒出幣","nichts passiert","rien ne se passe"],["205","where can i find a coin pusher","coin pusher arcade near me","where to play coin pushers","penny pushers near me","附近的电玩城","附近的機廳","附近的遊樂場","附近的推币机","附近的推幣機","附近推币机","附近推幣機","spielhalle in meiner nähe","salle d’arcade près de moi"],["152 153 154 214","spongebob cards checklist","spongebob cards","pineapple arcade checklist","spongebob card list","spongebob cards list","海绵宝宝卡片","海綿寶寶卡片","海绵宝宝集卡清单","海綿寶寶集卡清單","spongebob kartenliste","liste des cartes bob l’éponge"],["024 025 167 168","coin tower","coin tower falling","why doesn’t the tower fall","why is my tower not falling","tilting tower","币塔为什么不倒","幣塔為什麼不倒","币塔不倒","幣塔不倒","münzturm","tour de pièces"],["191","can i cash out","can i withdraw gp","gp cash out","能提现吗","能提現嗎","gp可以提现吗","gp可以提現嗎","gp auszahlen","retirer des gp"],["221 222 223","how real online coin pushers work","how do online coin pushers work","online coin pusher mechanics","live coin pusher machine app","线上推币机原理","在线实体推币机的工作原理","線上推幣機原理","echte online münzschieber","fonctionnement du pousse-pièces en ligne"],["224 225 226","real vs virtual coin pushers","real vs virtual coin pusher","real or fake coin pusher","is it live or a replay","how to tell a live coin pusher app from a simulation","实体和虚拟","实机和模拟","实机对比","真機和模擬","實體和虛擬","echter oder virtueller münzschieber","réel ou virtuel"],["227 228 229","behind the scenes of a live arcade","behind the scenes","arcade tour","live arcade camera","机厅实拍","机厅幕后","电玩城幕后","機廳幕後","機廳實拍","hinter den kulissen","coulisses"],["230 231 232","how coin pusher towers are built","how are coin towers built","how to build a coin tower","coin tower building","tower building","coin stacker","币塔怎么搭","搭塔","叠币塔","超级币塔","幣塔怎麼搭","疊幣塔","超級幣塔","münzturm bauen","construire une tour de jetons"],["233 234 235","what happens after you tap insert coin","insert coin","tap to drop","after i tap","按下投币","投币之后","点了投币","按下投幣","投幣之後","münze einwerfen","insérer une pièce"],["236 237 238","types of coin pushers","coin pusher types","coin pusher machine types","推币机分类","推币机类型","机型分类","推幣機分類","推幣機類型","機型分類","arten von münzschiebern","types de pousse-pièces"],["239 240 241","coin pusher tips for beginners","beginner coin pusher tips","推币机游玩技巧","游玩技巧","新手技巧","推幣機遊玩技巧","遊玩技巧","線上推幣機 怎麼玩 推幣技巧","tipps für anfänger","conseils pour débuter"],["242 243 244","how to win at coin pushers","how to win a coin pusher","winning tricks","winning tips","coin pusher secrets","how to win","winning strategy","获胜秘籍","获胜技巧","必胜技巧","推币机秘籍","推币机获胜秘籍","獲勝祕訣","獲勝秘訣","獲勝秘籍","必勝技巧","推幣機祕訣","tricks zum gewinnen","astuces pour gagner"],["245 246 247","coin pusher players","player stories","pro players","coin pusher youtubers","coin pusher experts","大咖","玩家案例","高手案例","大咖玩家案例","推币机大咖玩家案例","玩家实战","玩家實戰","高手實戰","推幣機大咖玩家案例","arcade kanäle","joueurs de pousse-pièces"],["245","plush time wins","稻草人卡","scarecrow card"],["246","arcade matt","angry birds coin crash tower"],["247","the crane couple","pearl fishery","大小珠"],["248 249 250 251 252 253","Taiwan arcades","台湾机厅","台灣機廳","Taiwans Spielhallen","Salles de Taïwan","台灣遊樂場","Taiwan coin pusher","台灣推幣機","台湾推币机","台湾电玩城","台灣電子遊樂場","Taïwan pousse pièces","Münzschieber Taiwan"],["254 255 256 257 258 259","French arcade terms","法语街机用语","法文街機用語","Französische Begriffe","Jeux en français"],["254 255 256 257 258","French fair coin pusher","cascade à jetons","jeu de cascade","cascade foraine","cascade de pièces","pousse pièces fête foraine","pousse pièce fête foraine","推币机 法国市集","法國遊樂市集","法國推幣機","法国推币机","Kirmes Münzschieber Frankreich"],["135 248 249 250","Dragon Treasure","ドラゴントレジャー","dragon treasure coin pusher","dragon treasure arcade"],["248 249 250","寶凱龍之寶","宝凯龙之宝","WMH-688","WMH688","Paokai Dragon Treasure","龍之寶推幣機","龙之宝推币机","龍之寶","龙之宝","Paokai","寶凱","宝凯"],["249","RFID tokens","RFID tickets","龍之寶彩票","龙之宝出票","RFID 推幣機","RFID 推币机","jetons RFID","RFID Spielmarken"],["250","WMH-688 how to play","龍之寶怎麼玩","龙之宝怎么玩","Dragon Treasure button"],["251 252 253","Tom's World","Toms World","湯姆熊","汤姆熊","Tom's World Taiwan","湯姆熊代幣","汤姆熊代币","湯姆熊遊戲點數"],["251","基隆東岸湯姆熊","湯姆熊基隆東岸店","基隆東岸店","汤姆熊基隆东岸店","Keelung arcade card"],["252","湯姆熊代幣多少錢","湯姆熊代幣價格","湯姆熊換幣","汤姆熊换币","Tom's World token price","台北金萬年店","蘭城新月店"],["253","湯姆熊存票","湯姆熊存票時間","美麗華湯姆熊","湯姆熊兌換時間","汤姆熊存票","Miramar tickets"],["254","cascade ou pousse pièces","que veut dire cascade","cascade pusher","cascade meaning"],["255","plaquettes de points","plaques de points","plaques de points fête foraine","Tuileries coin pusher","杜樂麗積分牌","法国推币机积分牌"],["256 257","VDW Joker","Joker pusher","cascade JOKER","Joker coin pusher","JOKER 推幣機","JOKER 推币机"],["256","4 fentes","4 entrées de jetons","Joker four slots","四個投幣口","四个投币口"],["257","tilt joker","voyant rouge","voyant vert","Joker red light","JOKER 紅燈","JOKER 红灯"],["258","pousse pièces maison","moteur essuie glace","moteur d’essuie-glace","Wiper motor coin pusher","自製推幣機","自制推币机","Münzschieber Eigenbau"],["259","Freeplay France","La Tête dans les Nuages","soirée FreePlay","Freeplay cartes","法國暢玩夜","法国畅玩夜"],["024 043 167","why do coin towers lean on a coin pusher","为什么推币机的币塔会倾斜","為什麼推幣機的幣塔會傾斜","why does a coin tower lean"],["024 025","why won’t this coin tower fall","why is the coin tower leaning but not falling","币塔歪了为什么还不倒","幣塔歪了為什麼還不倒"],["001 002 221","coin pusher how does it work"],["182 183 206","推币机在线","how does a real coin pusher app work","手机怎么控制真实推币机"],["158 161","will both coin towers fall at once"],["157 160","why is a second tower visible after the first falls","为什么前面塔倒了后面还有一座塔"],["009","where do coins that fall down the sides go","推币机掉到两边的币去哪了"],["182 001","does the button control the pusher or just the coin","手机投币之后推板才会动吗"],["206 224","how do I know if a coin pusher app is live","推币机是直播还是录播"],["187 239","how do I pick a room in a coin pusher app"],["186","how many drops can I make with my GP","GP够玩几次"],["195 235","GP went down but no coin"],["246","怎么知道币塔是在升高还是往前移"],["230 231","币塔是机器自动叠的吗"],["182 183","play coin pusher on my phone"],["158 168 244","coin tower collapse"],["182 183","control a real coin pusher from home"],["230 231","how do they build coin towers in coin pushers"],["157 158 177","coin pusher videos"],["182 183","手機玩推幣機"],["204","推幣機遊戲下載"],["182 183","遠端操控推幣機"],["182 184 239","線上推幣機怎麼玩"],["183 224 225","線上推幣機是真的嗎"],["035 187 239","推幣機怎麼選台"],["001 026 029","推幣機玩法"],["236 237 238","推幣機種類"],["028 029 233","推幣機投幣時機"],["230 231","推幣機的幣塔怎麼疊的"],["157 158 177","推幣機倒塔影片"],["182 183","手機玩推銀仔"],["182 184 239","推幣機點玩"],["183 224 225","網上推幣機係咪真機"],["035 187 239","推幣機點揀機"],["001 026 029","推銀仔機玩法"],["026 028 035","推銀仔機攻略"],["028 029 233","推幣機幾時入銀仔"],["230 231","推幣機啲銀仔點樣疊"],["157 158 177","推幣機倒塔片"],["026 028 051","2p coin pusher tips"],["182 183","jouer au pousse-pièces à distance"],["026 028 035","astuces pour le pousse-pièces"],["026 028 035","coin pusher arcade tips"],["182","What does the drop button do in a live coin pusher game?"],["239","What's the best camera angle for a first-time coin pusher player?"],["009","Where do the coins go when they fall off the sides of a coin pusher?"],["231","How does a coin pusher build a tower from the bottom up?"],["244","Did the last coin really bring down the whole tower?"],["079","Does the Dave & Buster's unlimited play pass cover coin pushers?"],["235","推幣機扣了 GP 卻沒看到落幣，要記錄哪些資訊？"],["225","推幣機畫面有動畫，底下的代幣也都是虛擬的嗎？"],["239","新手玩線上推幣機，鏡頭要看得到哪些地方？"],["035","選推幣機時，前排塞滿代幣就值得選嗎？"],["221","新投的代幣還在後面，最前面一排怎麼就動了？"],["024 025","推幣機的幣塔歪了為什麼還不倒？"],["230","早期電玩場的幣塔是工作人員用手疊的嗎？"],["177","怎麼看推幣機倒塔短片是不是重複播放？"],["197 235","撳咗投幣掣睇唔到跌銀，點樣同客服講？"],["223","同款推銀機，點解間間房啲銀仔都排得唔同？"],["029","唔入銀仔，點睇推板來回一次要幾耐？"],["027","推銀機得一粒掣，可以點樣瞄準？"],["023","銀仔有半邊伸咗出嚟，點解仲未跌？"],["021","點解推板向前行，銀仔反而向兩邊走？"],["167","點睇座幣塔係成座移位定開始傾斜？"],["157 158","兩座幣塔邊座先冧？有冇慢鏡可以估吓？"],["183 224","How can I tell if a 2p pusher app uses a real machine?"],["087","How can I plan a quieter visit to the penny pushers at Blackpool's Coral Island?"],["026","Should I aim for the centre on a 2p machine?"],["006","What are the little pins in a penny pusher chute for?"],["028 029","When should I drop a coin on a 2p pusher as the shelf moves?"],["044","Can you tell how many goes are left from a coin hanging over the edge?"],["037","Why does my aim on a 2p machine change when I move my head?"],["104","What did the Crompton brothers in Ramsgate have to do with penny pushers?"],["106","What was the old British Wheel-a-Win coin pusher?"],["003","How can a penny fall forwards when the pusher is going backwards?"],["182","Que déclenche le bouton du pousse-pièces quand on touche l'écran?"],["063","How can I check which coin pushers are still at Clifton Hill in Niagara Falls?"],["013 236","How can I tell if a coin pusher recirculates the tokens?"],["012","Pourquoi les jetons d'un pousse-pièces se chevauchent-ils?"],["222","Les jetons peuvent-ils glisser autour d’une tour sans la renverser?"],["169","Pourquoi les jetons semblent-ils aller plus vite près de la caméra?"],["167","How can I tell a leaning coin tower from one that's sliding?"],["182 183","Can I actually drop a token into an arcade machine from my mobile?"],["205","How do I check if an arcade near me in Australia has a coin pusher?"],["072","Can I still visit PLAYit Melbourne to see its coin pusher?"],["092","Can I use my New Zealand Timezone card in an Australian arcade?"],["093","Where can I replace a lost registered Timezone Powercard in Australia?"],["225","Can an arcade game have digital animations above real moving coins?"],["013","How do coin pusher tokens get back to the top of the machine?"],["018","How does a coin pusher count a whole pile of falling tokens?"],["038","Why does a card on a coin pusher look like it's sliding backwards?"],["168","How can I tell if a wobbling coin tower has actually moved?"],["260","are coin towers hollow","are coin pusher towers hollow","is a coin tower solid","一座币塔里面，真的全是币吗","币塔是空心的吗","币塔中间有币吗","幣塔是空心的嗎","幣塔中間有幣嗎","sind Münztürme hohl","tour de pièces creuse ou pleine","Are coin pusher towers solid all the way through?","推币机里的币塔是实心的吗？","推幣機裡的幣塔是實心的嗎？","Sind Münztürme im Münzschieber innen hohl?","Les tours de pièces des pousse-pièces sont-elles pleines ou creuses ?"],["261","Why count the incoming coins and still check each slot","how does a coin stacker know a layer is full","机器已经数过币了，为什么还要检查每个槽","叠塔机怎么知道一圈币齐了","疊塔機怎麼知道一圈代幣排滿了","Wie erkennt die Maschine einen vollen Münzring","comment la machine vérifie les places du cercle","Why check every slot if the tower builder has already counted the coins?","叠塔机已经数过币了，为什么还要检查每个槽？","疊塔機已經數過代幣了，為什麼還要檢查每個槽位？","Warum prüft der Turmbauer jeden Platz, wenn die Münzen schon gezählt sind?","Pourquoi vérifier chaque emplacement si la machine a déjà compté les pièces ?"],["262","can just the top of a coin tower fall","why did only half the coin tower fall","塔脚还稳稳站着，塔的上半截能先倒吗","为什么币塔只倒了一半","為什麼幣塔只倒了一半","Warum fällt nur der obere Teil des Münzturms","seul le haut de la tour tombe","Can the top half of a coin tower topple while the base stays put?","塔脚还稳稳站着，币塔的上半截能先倒吗？","幣塔底部沒動，上半截也會先倒嗎？","Kann die obere Hälfte eines Münzturms kippen, während der Fuß stehen bleibt?","Le haut d’une tour de pièces peut-il basculer sans que la base bouge ?"],["263","Why can the top lag behind when the base shifts suddenly","why does the base of a coin tower move first","币塔底部先动","幣塔底部先動","Münzturm Spitze bewegt sich später","retard du sommet de la tour","Why does the top of a coin tower seem to lag when the base shifts suddenly?","塔脚突然挪动，为什么塔顶像慢了半拍？","幣塔底部突然移動，為什麼塔頂像慢了半拍？","Warum bewegt sich die Spitze eines Münzturms manchmal erst kurz nach dem Fuß?","Pourquoi le sommet de la tour semble-t-il bouger avec un léger retard ?"],["264","Does it really take just 12.5 seconds to build this tower","how long did the Rex coin tower take to build","12.5 秒就能叠出一座塔吗","12.5秒能叠一座币塔吗","12.5 秒就能疊出一座塔嗎","Münzturm in 12,5 Sekunden","tour de pièces en 12,5 secondes","Did the coin tower in Rex’s clip really take just 12.5 seconds to build?","Rex 视频里的币塔，12.5 秒就能叠好吗？","Rex 影片裡的幣塔，12.5 秒就能疊好嗎？","War der Münzturm in Rex’ Video wirklich in 12,5 Sekunden fertig?","La tour de pièces dans la vidéo de Rex a-t-elle vraiment été montée en 12,5 secondes ?"],["265","Does the actual coin that fell come out in the tray","do coin pushers give back the same coins","接币盘里是原来那枚币吗","接幣盤裡是原本那枚代幣嗎","dieselbe Münze im Ausgabefach","même pièce dans le bac","Does the same coin that falls off the edge come out in the tray?","线下推币机接币盘里那枚，就是刚才掉下去的吗？","實體機台接幣盤裡那枚代幣，就是剛才掉下去的那枚嗎？","Landet genau die Münze, die über die Kante fällt, im Ausgabefach?","La pièce qui tombe du plateau est-elle celle qu’on retrouve dans le bac ?"],["266","推銀機 英文","推幣機英文","推银机英文","推銀機英文","推银机 英文","推币机英文","推銀機英文怎麼說","推幣機英文怎麼說","推银机英文怎么说","推币机英文怎么说","what is a 推銀機 called in English","Münzschieber auf Englisch","pousse-pièces en anglais","What’s a 推銀機 called in English, and how can I find one in Blackpool?","推币机英文怎么说？在美国的游戏厅网站上怎么找？","推銀機英文怎麼說？去英國海邊找推幣機要搜什麼？","Wie heißt ein Münzschieber auf Englisch, und wie finde ich einen in Blackpool?","Comment dit-on « pousse-pièces » en anglais pour en trouver un à Blackpool ?"],["267","how many cards in a star trek coin pusher set at dave and busters","dave and busters star trek card set","Dave and Busters Star Trek 几张卡","Dave and Busters Star Trek 幾張卡","Star Trek Münzschieber Dave and Busters Karten","combien de cartes Star Trek Dave and Busters","How many cards make a full Star Trek coin pusher set at Dave & Buster’s?","Dave & Buster’s 的 Star Trek 推币机，集齐一套要几张卡？","Dave & Buster’s 的 Star Trek 推幣機，集齊一套要幾張卡？","Wie viele Karten gehören beim Star-Trek-Münzschieber von Dave & Buster’s zu einem kompletten Satz?","Combien de cartes faut-il pour compléter la collection du pousse-pièces Star Trek chez Dave & Buster’s ?"],["268","湯姆熊代幣可以跨店嗎","汤姆熊代币可以跨店吗","湯姆熊代幣全台通用嗎","Tom’s World tokens other branches Taiwan","Tom’s World Spielmarken andere Filialen","jetons Tom’s World autre salle","If my Tom’s World VIP card works at another branch in Taiwan, will my tokens work there too?","台湾汤姆熊的 VIP 卡能跨店，手里剩下的实体代币也通用吗？","湯姆熊的 VIP 卡能跨店，手上剩下的實體代幣也通用嗎？","Meine VIP-Karte gilt bei Tom’s World in Taiwan auch in anderen Filialen. Gilt das auch für meine Spielmarken?","Chez Tom’s World à Taïwan, si ma carte VIP fonctionne dans une autre salle, mes jetons aussi ?"],["269","Münzschieber gesucht","Münzschieber gesucht Bedeutung","what does Münzschieber gesucht mean","Münzschieber gesucht 是什么意思","Münzschieber gesucht 是什麼意思","que signifie Münzschieber gesucht","Does “Münzschieber gesucht” mean a coin pusher is confirmed for a German fair?","德国游园会公告写着「Münzschieber gesucht」，就一定能玩到推币机吗？","德國遊樂市集公告寫著「Münzschieber gesucht」，就一定玩得到推幣機嗎？","Auf der Kirmesanzeige steht „Münzschieber gesucht“. Steht der Automat damit schon fest?","L’annonce d’une fête foraine allemande dit « Münzschieber gesucht ». Le pousse-pièces est-il confirmé ?"],["270","can i redeem coin pusher cards from another arcade","does Cyber Quest accept cards from other arcades","推币机卡片可以跨店兑换吗","推幣機卡片可以跨店兌換嗎","Münzschieber Karten aus anderer Spielhalle einlösen","échanger cartes pousse-pièces autre salle","Can I redeem a coin pusher card from another arcade if the artwork matches?","别家游戏厅拿到的推币机卡片，图案一样就能在这里兑换吗？","在別家遊戲場拿到的推幣機卡片，圖案一樣就能在這裡兌換嗎？","Kann ich eine Münzschieberkarte aus einer anderen Spielhalle einlösen, wenn das Motiv gleich ist?","Puis-je échanger une carte de pousse-pièces obtenue dans une autre salle si le dessin est identique ?"],["271","Ak Chin Circle DC Superheroes hour pass","Ak Chin Circle one hour card tickets","Ak-Chin Circle 一小时卡推币机","Ak-Chin Circle 一小時卡推幣機","Ak Chin Circle Stundenkarte Münzschieber","Ak Chin Circle pass pousse-pièces","Can I play the four-player coin pusher at Ak-Chin Circle with a one-hour card and earn tickets?","Ak-Chin Circle 的一小时畅玩卡能玩四人推币机，还能积票吗？","Ak-Chin Circle 的一小時暢玩卡能玩四人推幣機，還能累積彩票嗎？","Kann ich bei Ak-Chin Circle mit der Stundenkarte am Münzschieber für vier Personen spielen und Tickets sammeln?","À Ak-Chin Circle, le pass d’une heure permet-il de jouer au pousse-pièces à quatre et de cumuler des tickets ?"],["024","coin tower leaning","币塔怎么歪了","幣塔點解會斜","warum neigt sich ein Münzturm","pourquoi ma tour de pièces penche","Warum neigt sich ein Münzturm im Münzschieber?","Pourquoi une tour de pièces se met-elle à pencher ?"],["001","why do the front coins move first","推币机是怎么工作的","推幣機是怎麼運作的","Warum bewegt sich die vordere Münzreihe","pourquoi les pièces du bord avancent","How can the front row move while my new coin is still at the back?","我投的币还在后面，前排怎么就动了？","我投的幣還在後面，前排怎麼就動了？","Warum bewegt sich die vordere Reihe, obwohl meine Münze noch hinten liegt?","Pourquoi la première rangée avance-t-elle alors que ma pièce est encore au fond ?"],["182","does the drop button move the shelf","在线推币机怎么运作","線上推幣機怎麼運作","wie funktioniert ein Online-Münzschieber","comment fonctionne un pousse-pièces en ligne","How do online coin pushers work when I tap the button?","在线推币机怎么运作？按下投币键会让推板往前走吗？","線上推幣機怎麼運作？按下投幣鍵會讓推板往前走嗎？","Wie funktioniert ein Online-Münzschieber, wenn ich auf die Taste tippe?","Sur un pousse-pièces en ligne, est-ce que mon appui fait avancer le plateau ?"],["239","what should I watch before my first drop","推币机新手先看哪里","新手點睇前排有冇郁","Münzschieber Tipps für Anfänger","pousse-pièces conseils pour débutants","How can a beginner tell if the front row really advanced?","新手怎么看出前排的币真的往前挪了？","新手怎麼看出前排的幣真的往前移了？","Wie erkenne ich als Anfänger, ob die vordere Reihe wirklich vorgerückt ist?","Quand on débute, comment savoir si la première rangée a vraiment avancé ?"],["051","2p change machine","where to get 2p coins for arcade","英国推币机换零钱","英國推幣機換零錢","Zwei Pence wechseln","où trouver des pièces de deux pence","Do I need to save up 2p coins before visiting a seaside arcade?","去英国海边玩推币机，要提前攒两便士硬币吗？","到英國海邊玩推幣機，需要先存好兩便士硬幣嗎？","Sollte ich vor dem Besuch einer britischen Spielhalle am Meer Zwei-Pence-Münzen sammeln?","Faut-il mettre de côté des pièces de deux pence avant d’aller jouer sur la côte britannique ?"],["254","ducasse pousse-pièces","ducasse et pousse-pièces","推币机 ducasse","推幣機 ducasse","Ducasse Münzschieber","What’s the difference between a ducasse and a pousse-pièces in northern France?","法国北部的活动表里，ducasse 和 pousse-pièces 分别指什么？","法國北部的活動表裡，ducasse 和 pousse-pièces 分別指什麼？","Was bedeuten „ducasse“ und „pousse-pièces“ in Nordfrankreich?","Dans le Nord, quelle différence entre une ducasse et un pousse-pièces ?"],["084","Cyber Quest tokens","do I need tokens at Cyber Quest","刷卡后还要买代币吗","刷卡後還要買代幣嗎","Cyber Quest Spielmarken","jetons Cyber Quest","If I swipe an arcade card, do I still need to buy tokens for the pusher?","刷过游戏卡，还需要另买推币机代币吗？","刷了遊戲卡，還要另外買推幣機代幣嗎？","Muss ich nach dem Einlesen der Spielkarte noch Marken für den Schieber kaufen?","Après avoir passé ma carte de jeu, dois-je encore acheter des jetons ?"],["152","Sandy Pineapple Arcade cards","two Sandy cards","海绵宝宝 Sandy 重复卡","海綿寶寶 Sandy 重複卡","Sandy doppelte Karten","cartes Sandy en double","Do two different Sandy poses fill two spots in a Pineapple Arcade set?","两张 Sandy 姿势不同，在 Pineapple Arcade 里能占两个角色位吗？","兩張 Sandy 姿勢不同，在 Pineapple Arcade 裡能占兩個角色欄位嗎？","Belegen zwei verschiedene Posen von Sandy bei Pineapple Arcade zwei Plätze im Set?","Deux cartes de Sandy dans des poses différentes occupent-elles deux cases dans Pineapple Arcade ?"],["184","does each coin that falls count as one GP","掉一枚就加一 GP 吗","掉一枚就加一 GP 嗎","Bekomme ich pro gefallener Münze einen GP","Chaque jeton tombé rapporte-t-il un GP"],["192","why does the coin drop late after I tap","按了投币为什么慢半拍","按了投幣為什麼慢半拍","Warum fällt die Münze erst nach dem Tippen verzögert","Pourquoi le jeton tombe-t-il avec un décalage après mon appui"],["193","Münzschieber Bild hängt soll ich noch mal tippen"],["206","推币机是直播还是录好的","推幣機是直播還是錄好的","Ist der Münzschieber live oder sehe ich eine Aufnahme","Le pousse-pièces est-il en direct ou enregistré"],["235","GP went down but no coin dropped what should I record","GP 扣了没掉币要记录什么","GP 扣了沒掉幣要記錄什麼","GP abgezogen aber keine Münze was soll ich notieren","GP débités sans chute de jeton que noter"]]){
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
  // A language switch follows the most recently opened answer still visible.
  // Keep only local UI state. Leave explicit topic links in control.
  const opened=new Set();
  let followAnswer=false;
  function syncAnswer(el){
    if(el){
      opened.delete(el);
      if(el.open){opened.add(el);followAnswer=true;}
    }
    if(!followAnswer)return;
    const current=Array.from(opened).reverse().find(item=>item.open && !item.closest('[hidden]'));
    sync(current?.id || '');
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
    syncAnswer();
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
    followAnswer=false;
    if(el?.matches('.field-story,.field-picks,.field-old')){
      if(box.value)clear();
      sync(id);
      requestAnimationFrame(()=>el.scrollIntoView({block:'start',behavior:'instant'}));
      return;
    }
    if(!el?.dataset.guideId){sync('');return;}
    if(el.hidden)clear();
    el.open=true;
    syncAnswer(el);
    requestAnimationFrame(()=>el.scrollIntoView({block:'start',behavior:'instant'}));
  }
  all('.lib-list details').forEach(el=>{
    el.addEventListener('toggle',()=>syncAnswer(el));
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

// Reuse the original, locally hosted Rex footage. Reading and seeking stay on this page.
(() => {
  const study = document.querySelector('.lib-study');
  if (!study) return;
  const video = study.querySelector('video');
  const steps = [...study.querySelectorAll('[data-frame]')];
  const reset = () => steps.forEach(button => button.setAttribute('aria-pressed', 'false'));
  for (const step of steps) {
    step.hidden = false;
    step.addEventListener('click', () => {
      video.pause();
      reset();
      step.setAttribute('aria-pressed', 'true');
      const seek = () => {
        if (step.getAttribute('aria-pressed') === 'true') video.currentTime = Number(step.dataset.frame);
      };
      if (video.readyState >= 1) seek();
      else {
        video.addEventListener('loadedmetadata', seek, {once:true});
        if (video.networkState !== 2) {
          video.preload = 'auto';
          video.load();
        }
      }
    });
  }
  video.addEventListener('play', reset);
  video.addEventListener('seeked', () => {
    const chosen = steps.find(button => button.getAttribute('aria-pressed') === 'true');
    if (chosen && Math.abs(video.currentTime - Number(chosen.dataset.frame)) > 0.05) reset();
  });
  const answer = study.closest('details');
  const stop = () => { if (!answer.open || answer.hidden) video.pause(); };
  answer.addEventListener('toggle', stop);
  document.querySelector('#lib-find')?.addEventListener('input', stop);
  new MutationObserver(stop).observe(answer, {attributes:true, attributeFilter:['hidden']});
})();
