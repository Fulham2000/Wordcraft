/* Turniere: drei Runden mit je einer Person, jede Nachricht ist eine Vokabelkarte.
   Vor jeder Runde ein kurzes Warm-up mit drei leichten Karten. Richtig = Plus (sehr schnell doppelt), falsch = Minus.
   Zu viele Minus = raus, die Show beginnt von vorn. Die Karten werden von Runde zu Runde schwerer.
   Spielstand unter wordcraft-cups-v1, Sprachniveau A2–C1 unter wordcraft-cups-level-v1; jede Antwort zählt wie in den anderen Spielen für Lernstand und XP. */
window.wordcraftCups=function(api){
const KEY='wordcraft-cups-v1'
const shows={
 mog:{name:'Match or Ghost',kick:'Dating-Show',face:'💘',topics:['The Art of Conversation','Society & Everyday English','Kurze Redewendungen'],
  stages:[['coffee','Coffee Date','Café um die Ecke',6,3],['dinner','Dinner','Kleines Bistro mit Kerzenlicht',7,3],['city','Rooftop','Drinks über der Stadt · das Finale',8,2]],
  cast:[['🎧','Jules','Sammelt Vinyl, kennt jede Indie-Band'],['🛹','Kai','Skatet zur Arbeit, Meme-Lord'],['🌱','Mila','Plant Mom mit 40 Pflanzen'],['📸','Noah','Fotografiert nur auf Film'],['🧗','Zoe','Bouldert, bevor du wach bist'],['🍜','Theo','Kennt den besten Ramen der Stadt']],
  plus:['❤️','Herz','Herzen'],minus:['🚩','Red Flag','Red Flags'],meter:'Chemie',stageWord:'Date',
  yes:['Haha, love that 😂','Okay, you’re funny 😏','Same!! 🙌','Stop it 😍','Vibe check: passed ✨','You get me 🫶'],
  no:['Uh… what? 😬','Weird flex, but ok','k.','That’s a bit of a red flag 🚩','Did you just…? 😐','Hmm. Moving on.'],
  intro:'Drei Dates bis zum Match. Dein Date schreibt dir, du erkennst, was gemeint ist.',
  prep:['Outfit-Check','Sitzt das Outfit?','Eine Red Flag wird verziehen.'],
  pass:'Second date? Yes! ❤️',passLine:(n,st,nx)=>n+' will dich wiedersehen. Als Nächstes: '+st+' mit '+nx+'.',
  lose:'Ghosted 👻',loseFace:'👻',loseLine:n=>n+' hat dich auf „gelesen“ gelassen. Die Show beginnt wieder beim Coffee Date.',
  win:'It’s a Match! 💘',winLine:'Du hast alle drei Dates gerockt.',prize:['rose','Rose','Tippe, um die Rose zu überreichen'],
  wall:'Wall of Matches',unit:['Match','Matches'],next:'Zum nächsten Date'},
 pub:{name:'London Pub Quiz',kick:'Quiz-Abend',face:'🍺',topics:['The British Touch','Redewendungen','Wörter und Wendungen'],
  stages:[['pint','Warm-up Round','The Local um die Ecke',6,3],['target','Picture Round','Volles Pub, laute Tische',7,3],['cup','Final Round','Last Orders · das Finale',8,2]],
  cast:[['🎩','Nigel','Quizmaster seit 1987'],['🧣','Poppy','Gewinnt jeden Dienstag'],['🐶','Alfie','Bringt immer seinen Hund mit'],['☂️','Imogen','Hat nie keinen Schirm dabei'],['🎯','Dev','Darts-Champion des Pubs'],['🫖','Maggie','Trinkt nur Tee, sogar im Pub']],
  plus:['🍺','Punkt','Punkte'],minus:['❌','Patzer','Patzer'],meter:'Punktestand',stageWord:'Runde',
  yes:['Spot on! 👌','Cracking answer!','Proper good, mate.','Bang on! 🎯','Lovely jubbly!','Top marks 🍻'],
  no:['Oh dear… 😬','Not quite, love.','Bit of a howler, that.','Bless you for trying.','Wrong-o!','Hmm, no. Next!'],
  intro:'Drei Runden im Pub. Deine Gegner reden echtes britisches Englisch, du weißt, was gemeint ist.',
  prep:['Warm-up Pint','Bist du bereit fürs Quiz?','Ein Patzer wird verziehen.'],
  pass:'Next round! 🍻',passLine:(n,st,nx)=>n+' ist geschlagen. Nächste Runde: '+st+' gegen '+nx+'.',
  lose:'Last orders! 🔔',loseFace:'🔔',loseLine:n=>n+' hat dich rausgequizzt. Das Quiz beginnt wieder bei der ersten Runde.',
  win:'Pub Champions! 🏆',winLine:'Du hast alle drei Runden gewonnen.',prize:['cup','Quiz-Pokal','Tippe, um den Pokal zu heben'],
  wall:'Pub-Pokale',unit:['Sieg','Siege'],next:'Zur nächsten Runde'},
 bronx:{name:'Bronx Block Party',kick:'Street-Party',face:'🎧',topics:['Directions & Orientation','Society & Everyday English','Everyday Objects & Clothing','Kurze Redewendungen'],
  stages:[['boom','Stoop','Vor dem Haus mit den Nachbarn',6,3],['city','Bodega','Sandwich, Katze, Smalltalk',7,3],['mic','Rooftop Jam','DJ und Lichterketten · das Finale',8,2]],
  cast:[['🎧','DJ Nova','Legt seit der Highschool auf'],['🏀','Marcus','Spielt jeden Abend am Court'],['🐈','Rosa','Führt die Bodega, kennt alle'],['🎨','Jay','Malt Murals an jede freie Wand'],['🛼','Tasha','Rollt die ganze Avenue runter'],['🎤','Lil Tito','Freestylt bei jeder Gelegenheit']],
  plus:['🔥','Hype','Hype'],minus:['🧊','Cringe','Cringe'],meter:'Hype',stageWord:'Station',
  yes:['Yo, that’s fire! 🔥','Facts. 💯','You’re mad smart.','Deadass! 🙌','Okay, you from the block?','Bet. 😎'],
  no:['Nah… 😬','That ain’t it.','Who sent you? 😂','Yikes. Mad cringe.','Bro… no.','Kinda sus. 🤨'],
  intro:'Drei Stationen im Block. Die Nachbarschaft redet schnelles Alltagsenglisch, du hältst mit.',
  prep:['Fresh Fit','Bist du fresh genug?','Ein Cringe-Moment wird verziehen.'],
  pass:'You’re good, fam! 🔥',passLine:(n,st,nx)=>n+' feiert dich. Weiter zur '+st+' mit '+nx+'.',
  lose:'Party’s over 🚫',loseFace:'🚫',loseLine:n=>n+' hat dich aus dem Block geschickt. Die Party beginnt wieder am Stoop.',
  win:'King of the Block! 👑',winLine:'Der ganze Block feiert dich.',prize:['mic','Goldenes Mikro','Tippe, um das Mikro hochzuhalten'],
  wall:'Goldene Mikros',unit:['Mikro','Mikros'],next:'Zur nächsten Station'},
 gen:{name:'Gen Clash',kick:'Generationen-Duell',face:'⚡',topics:['Everyday Objects & Clothing','Kurze Redewendungen','Society & Everyday English','Signature','Back to the 80s'],
  stageTopics:[['Everyday Objects & Clothing','Kurze Redewendungen'],['Society & Everyday English','Signature'],['Back to the 80s']],
  stages:[['phone','Gen Alpha','Aura, Rizz und Sigma',6,3],['star','Gen Z','No cap, it’s giving',7,3],['boom','Millennials & Boomer','Totally rad · das Finale',8,2]],
  cast:[['🧒','Mia','12, lebt auf Video-Apps'],['🎮','Ben','14, sagt alles mit Aura'],['💅','Lea','22, immer on'],['🧢','Finn','25, sagt fr fr in jedem Satz'],['📼','Karin','52, hat noch Kassetten'],['🕺','Uwe','60, findet alles totally rad']],
  stageCast:[[0,1],[2,3],[4,5]],
  plus:['⚡','Aura','Aura'],minus:['💀','Cringe','Cringe'],meter:'Aura',stageWord:'Runde',
  yes:['Slay! 💅','W rizz.','Okay, sigma 😎','No cap, correct.','Bussin. 🔥','Rad, dude!'],
  no:['L + ratio 💀','That’s so cringe.','Ok boomer. 😂','Bro is lost.','Not you trying… 😭','Major ick.'],
  intro:'Drei Generationen, drei Sprachwelten. Du verstehst alle, von Gen Alpha bis Boomer.',
  prep:['Vibe Check','Stimmt dein Vibe?','Ein Cringe-Moment wird verziehen.'],
  pass:'Generation geknackt! ⚡',passLine:(n,st,nx)=>n+' ist beeindruckt. Weiter mit '+st+': '+nx+'.',
  lose:'Total cringe 💀',loseFace:'💀',loseLine:n=>n+' hat dich abgehängt. Der Clash beginnt wieder bei Gen Alpha.',
  win:'Generation Legend! 👑',winLine:'Du sprichst jetzt jede Generation.',prize:['crown','Aura-Krone','Tippe, um die Krone aufzusetzen'],
  wall:'Aura-Kronen',unit:['Krone','Kronen'],next:'Zur nächsten Generation'},
 bot:{name:'Bot or Not',kick:'Gerichtsshow',face:'⚖️',topics:['Politics & News','Nachrichten','Newspaper English','Zeitungsenglisch · Lektüre'],
  stages:[['scale','Vorverhandlung','Erste Fragen an dich',6,3],['phone','Kreuzverhör','Die Anklage wird scharf',7,3],['gavel','Urteil','Letzte Chance · das Finale',8,2]],
  cast:[['👩‍⚖️','Richterin Byte','Glaubt keinem Chatbot'],['🕵️','Agent Prompt','Jagt Fakes seit Jahren'],['🤖','Ankläger X-9','Ein Bot, der Bots anklagt'],['🦉','Professor Owl','Stellt nur Fangfragen'],['📰','Reporterin Lu','Schreibt über jedes Urteil'],['🧑‍💻','Hackerin Pixel','Findet jeden Fake']],
  plus:['✅','Beweis','Beweise'],minus:['⚠️','Verdacht','Verdachtsmomente'],meter:'Menschlichkeit',stageWord:'Sitzung',
  yes:['Very human. 🧠','Objection overruled! ✅','That sounds human.','Noted. Convincing.','The court is impressed.','No bot would say that.'],
  no:['Beep boop? 🤖','Suspicious…','Objection sustained! ⚠️','That’s what a bot would say.','Hmm. Very robotic.','The jury looks worried.'],
  intro:'Du stehst vor Gericht: Bist du ein Bot? Beweise mit echtem Englisch aus den Nachrichten, dass du ein Mensch bist.',
  prep:['Beweisaufnahme','Hast du deine Beweise?','Ein Verdacht wird fallen gelassen.'],
  pass:'Weiter im Verfahren ⚖️',passLine:(n,st,nx)=>n+' ist überzeugt. Nächste Sitzung: '+st+' mit '+nx+'.',
  lose:'Urteil: Bot! 🤖',loseFace:'🤖',loseLine:n=>n+' hält dich für einen Bot. Das Verfahren beginnt von vorn.',
  win:'Freispruch: 100 % Mensch! 🎉',winLine:'Das Gericht erklärt dich offiziell zum Menschen.',prize:['gavel','Richterhammer','Tippe, um den Hammer fallen zu lassen'],
  wall:'Freisprüche',unit:['Freispruch','Freisprüche'],next:'Zur nächsten Sitzung'},
 roast:{name:'Roast Battle',kick:'Comedy-Show',face:'🎤',topics:['Film & Culture','Redewendungen','Signature'],
  stages:[['mic','Open Mic','Kleine Bühne, wenig Licht',6,3],['flame','Halbfinale','Der Saal wird voller',7,3],['star','Finale','Ausverkauft · das Finale',8,2]],
  cast:[['🎤','MC Rhea','Moderiert jeden Mittwoch'],['🤡','Benny','Lacht über die eigenen Witze'],['🧢','Kiki','Gewinnt mit einem Blick'],['🥸','Mr. Mustache','Verkleidet sich jede Woche'],['🦩','Flamingo Fred','Trägt nur Pink'],['😎','Dana','Seit drei Wochen unbesiegt']],
  plus:['😂','Lacher','Lacher'],minus:['🍅','Tomate','Tomaten'],meter:'Applaus',stageWord:'Auftritt',
  yes:['Oof, emotional damage! 😂','The crowd is screaming!','Savage. 🔥','You ate that.','Mic drop moment! 🎤','Okay, that was brutal 😭'],
  no:['Crickets… 🦗','Tough crowd.','That joke died.','Someone coughed. 😬','Boo! 🍅','Not your night.'],
  intro:'Drei Auftritte im Comedy-Club. Dein Gegner teilt Sprüche aus, du verstehst jede Pointe.',
  prep:['Soundcheck','Sitzt die Stimme?','Eine Tomate wird verziehen.'],
  pass:'Die Leute lieben dich! 😂',passLine:(n,st,nx)=>n+' ist raus. Als Nächstes: '+st+' gegen '+nx+'.',
  lose:'Ausgebuht 🍅',loseFace:'🍅',loseLine:n=>n+' hat dich von der Bühne gelacht. Die Show beginnt wieder beim Open Mic.',
  win:'Roast Champion! 🔥',winLine:'Der ganze Club steht für dich auf.',prize:['flame','Goldene Flamme','Tippe, um die Flamme hochzuhalten'],
  wall:'Goldene Flammen',unit:['Titel','Titel'],next:'Zum nächsten Auftritt'},
 office:{name:'Office Survivor',kick:'Büro-Show',face:'💼',topics:['Business & Wall Street','The Interview','Kernwortschatz B2/C1'],
  stages:[['coffee','Montagsmeeting','Kaffee, Kamera an, alle müde',6,3],['phone','Deadline','Alle Mails gleichzeitig',7,3],['star','Betriebsfeier','Karaoke mit der Chefin · das Finale',8,2]],
  cast:[['💼','Frau Becker','Chefin, liebt Tabellen'],['🧑‍💻','Ole','IT, löst alles mit Neustart'],['☕','Sina','Kennt den ganzen Flurfunk'],['📊','Herr Kaya','Präsentiert gern 80 Folien'],['🌱','Nele','Praktikantin, schon überall vernetzt'],['🎧','Jonas','Arbeitet nur mit Kopfhörern']],
  plus:['📈','Pluspunkt','Pluspunkte'],minus:['😩','Stresspunkt','Stresspunkte'],meter:'Karriere',stageWord:'Runde',
  yes:['Great work, team player! 👍','Love the synergy.','You nailed it.','Promotion vibes 📈','Big win for the team!','Let’s circle back… in a good way.'],
  no:['Per my last email… 😐','Let’s take this offline.','Hmm, not aligned.','That’s a no from me.','Can you loop me in next time?','Awkward silence on the call.'],
  intro:'Drei Runden Büroalltag. Deine Kollegen reden Business-Englisch, du bleibst cool.',
  prep:['Kaffeepause','Bist du wach?','Ein Stresspunkt wird verziehen.'],
  pass:'Weiter so! 📈',passLine:(n,st,nx)=>n+' ist beeindruckt. Als Nächstes: '+st+' mit '+nx+'.',
  lose:'Feierabend 🚪',loseFace:'🚪',loseLine:n=>n+' hat dich in den Feierabend geschickt. Die Woche beginnt wieder mit dem Montagsmeeting.',
  win:'Mitarbeiter des Monats! 🏅',winLine:'Dein Foto hängt jetzt im Flur.',prize:['star','Goldener Stern','Tippe, um den Stern anzustecken'],
  wall:'Goldene Sterne',unit:['Stern','Sterne'],next:'Zur nächsten Runde'}}
const keys=Object.keys(shows)
const paths={
 coffee:'M4 9H17V14A5 5 0 0 1 12 19H9A5 5 0 0 1 4 14ZM17 11H19A2 2 0 0 1 19 15H17M8 3V6M12 3V6M3 21H18',
 dinner:'M7 3V10M5 3V8A2 2 0 0 0 9 8V3M7 10V21M17 21V3C14 5 14 10 14 13H17',
 city:'M3 21H21M5 21V11H10V21M10 21V5H15V21M15 21V9H19V21M7 14H8M12 8H13M12 12H13M17 12H18',
 target:'M12 3A9 9 0 1 0 21 12M12 7A5 5 0 1 0 17 12M12 12L20 4M17 4H20V7',
 rose:'M7 4L9.5 6.5L12 3L14.5 6.5L17 4V8.5A5 5 0 0 1 7 8.5ZM12 13.5V21M12 18C10.5 16 8 15.5 6.5 16.5C8 18.5 10.5 18.5 12 18ZM12 16.5C13.5 14.5 16 14 17.5 15C16 17 13.5 17 12 16.5Z',
 mic:'M12 3A3 3 0 0 1 15 6V11A3 3 0 0 1 9 11V6A3 3 0 0 1 12 3ZM6 11A6 6 0 0 0 18 11M12 17V21M9 21H15',
 star:'M12 3L14.6 9.2L21 9.6L16 13.8L17.6 20.2L12 16.7L6.4 20.2L8 13.8L3 9.6L9.4 9.2Z',
 pint:'M6 3H17L15.5 20A1 1 0 0 1 14.5 21H8.5A1 1 0 0 1 7.5 20ZM6.5 8H16.5M17 9H19A2 2 0 0 1 19 15H16.5',
 boom:'M3 8H21V19H3ZM8 8V5H16V8M8 13.5A2.5 2.5 0 1 0 8 13.6M16 13.5A2.5 2.5 0 1 0 16 13.6M11 11H13',
 phone:'M7 2H17A1 1 0 0 1 18 3V21A1 1 0 0 1 17 22H7A1 1 0 0 1 6 21V3A1 1 0 0 1 7 2ZM11 18H13',
 crown:'M3 8L7.5 12L12 5L16.5 12L21 8L19 18H5ZM5 21H19',
 gavel:'M14.5 3.5L20.5 9.5L15.5 14.5L9.5 8.5ZM12.5 11.5L4 20M3 21H12',
 scale:'M12 3V21M7 21H17M5 7H19M5 7L2 14A3 3 0 0 0 8 14ZM19 7L16 14A3 3 0 0 0 22 14Z',
 flame:'M12 22C7.5 22 5 19 5 15.5C5 11 9 9 9 4C12 6 13 8 12.5 11C14 10 15 8.5 15 7C17.5 9.5 19 12.5 19 15.5C19 19 16.5 22 12 22Z',
 cup:'M6 3H18V9C18 18 6 18 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V21M7 21H17',
 check:'M4 12.5L9.5 18L20 6'}
const ic=k=>paths[k]?`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`:api.icon(k)
const {btn}=api

// Speicher: nur gültige Felder übernehmen, damit alte oder kaputte Stände nichts sprengen
const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0
function clean(k,s){
 const c=shows[k],o=s&&typeof s==='object'?s:{}
 let who=Array.isArray(o.who)&&o.who.length===3&&o.who.every(i=>Number.isInteger(i)&&i>=0&&i<c.cast.length)?o.who:null
 const round=who?Math.min(2,int(o.round,2)):0
 return {round,who,lv:Number.isInteger(o.lv)&&o.lv>=0&&o.lv<=3?o.lv:1,log:who&&Array.isArray(o.log)?o.log.slice(0,3).map(String):[],wins:int(o.wins,1e6),tries:int(o.tries,1e6),best:int(o.best,99),
  wall:Array.isArray(o.wall)?o.wall.filter(e=>e&&typeof e.d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.d)&&Array.isArray(e.w)).slice(-24).map(e=>({d:e.d,h:int(e.h,99),w:e.w.filter(i=>Number.isInteger(i)&&i>=0&&i<c.cast.length).slice(0,3),...(Number.isInteger(e.l)&&e.l>=0&&e.l<=3?{l:e.l}:{})})):[]}
}
let store={}
try{store=JSON.parse(localStorage.getItem(KEY))||{}}catch{store={}}
if(!store||typeof store!=='object'||Array.isArray(store))store={}
const S={};keys.forEach(k=>S[k]=clean(k,store[k]))

// Sprachniveau (5.2): vier Stufen nach dem Europäischen Referenzrahmen.
// Jede Stufe zieht aus ihrem Viertel der nach Schwierigkeit sortierten Karten; eine laufende Show behält ihre Stufe.
const LKEY='wordcraft-cups-level-v1'
const LV=[['A2','Basis','Alltag, Dinge und einfache Wendungen'],['B1','Mittel','Reisen, Gespräche und Redewendungen'],['B2','Gehoben','Nachrichten, Beruf und Idiome'],['C1','Experte','Feinheiten, Zeitung und Fachsprache']]
const LVXP=[100,125,150,200],LVFLAG=[1,0,0,-1],LVFAST=[1.3,1,1,.8]
let L={lvl:1,bonus:0}
try{const o=JSON.parse(localStorage.getItem(LKEY));if(o&&typeof o==='object'){L={lvl:Number.isInteger(o.lvl)&&o.lvl>=0&&o.lvl<=3?o.lvl:1,bonus:int(o.bonus,1e8)}}}catch{}
function saveL(){try{localStorage.setItem(LKEY,JSON.stringify(L))}catch{}}
const lvOf=k=>S[k].who?S[k].lv:L.lvl
const flagsAt=(c,i,lv)=>Math.max(1,c.stages[i][4]+LVFLAG[lv])
function levelBar(){
 const cur=LV[L.lvl]
 return `<div class="cupLevels" role="radiogroup" aria-label="Sprachniveau">${LV.map(([c,t],i)=>`<button type="button" role="radio" aria-checked="${i===L.lvl}" class="${i===L.lvl?'on':''}" data-a="tourlvl:${i}" aria-label="${c} · ${E(t)}"><b>${c}</b><small>${E(t)}</small></button>`).join('')}</div><p class="cupLevelNote"><b>${cur[0]} · ${E(cur[1])}</b> · ${E(cur[2])} · Sieg +${LVXP[L.lvl]} XP</p>`
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{api.toast('Speicher voll. Bitte Lernstand sichern.')}}

// Karten: Pitchword-Vokabeln, Schwierigkeit aus Lernstand und Struktur
const W=()=>api.words()
const byId=id=>W().find(w=>w.id===id)
const usable=w=>w&&!w.ephemeral&&typeof w.en==='string'&&typeof w.de==='string'&&w.en.trim()&&w.de.trim()&&w.en.length<=70
const norm=s=>String(s??'').trim().toLowerCase().replaceAll('’',"'").replace(/[.!?…]+$/,'')
const alts=s=>String(s??'').split(/[;/,]/).map(norm).filter(Boolean)
const overlaps=(a,b)=>{const p=alts(a),q=alts(b);return !p.length||!q.length||p.some(x=>q.includes(x))}
const deShort=w=>{const parts=(api.cleanDe?api.cleanDe(w.de):String(w.de)).split(', ');let d=parts[0];for(const x of parts.slice(1)){if((d+', '+x).length>40)break;d+=', '+x}return d}
const phrase=w=>String(w.en).replace(/[.!?…]+$/,'')
const msg=w=>{const ex=String(w.ex||'');return ex&&ex.length<=120&&!ex.includes(' — ')?ex:w.en}
const level=w=>{try{return api.difficulty(w)}catch{return .5}}
function topicsOf(k,stage){const c=shows[k];return c.stageTopics?.[stage]||c.topics}
function pool(k,stage,n,easy,lv=lvOf(k)){
 // Erst das Viertel der Stufe, darin die Runden als Drittel; zu kleine Bereiche werden auf n+6 Karten erweitert
 const tier=list=>{const s=[...new Set(list)].sort((a,b)=>level(a)-level(b)),b0=Math.floor(s.length*lv/4),bl=Math.floor(s.length*(lv+1)/4)-b0,t=easy?0:stage,need=n+6
  let a=b0+Math.floor(bl*t/3),z=b0+Math.floor(bl*(t+1)/3)
  if(z-a<need){a=Math.max(0,Math.min(a,s.length-need));z=Math.min(s.length,a+need)}
  return shuffle(s.slice(a,z))}
 const names=topicsOf(k,stage),all=W().filter(usable)
 const pref=tier(all.filter(w=>names.includes(w.cat))),rest=tier(all),out=[]
 for(let i=0;out.length<n+6&&i<pref.length+rest.length;i++){const w=out.length%5<4&&pref.length?pref.shift():rest.shift()??pref.shift();if(w&&!out.includes(w)&&!out.some(x=>overlaps(x.en,w.en)))out.push(w)}
 return out
}
function options(w,lv=0){
 const safe=x=>usable(x)&&x!==w&&!overlaps(x.de,w.de)&&!overlaps(x.en,w.en)&&norm(deShort(x))!==norm(deShort(w))&&(typeof qualitySafe465!=='function'||qualitySafe465(w,x))
 const picked=[],take=list=>{for(const x of shuffle(list)){if(picked.length>=2)break;if(safe(x)&&!picked.some(p=>overlaps(p.de,x.de)||norm(deShort(p))===norm(deShort(x))))picked.push(x)}}
 const all=W(),same=all.filter(x=>x.cat===w.cat)
 // Ab B2 ähneln die falschen Antworten der richtigen in der Länge
 if(lv>=2){const d=x=>Math.abs(deShort(x).length-deShort(w).length);take(same.filter(x=>x!==w).sort((a,b)=>d(a)-d(b)).slice(0,14))}
 take(same.slice(0,400));if(picked.length<2)take(all.slice(0,1200))
 return shuffle([w,...picked])
}

// Ansichten
let cupKey='mog',m=null,view='hub',last=null,busy=null,shareText=''
const day=()=>today()
const pretty=d=>{const [y,mo,da]=d.split('-');return da+'.'+mo+'.'+y.slice(2)}
function polaroids(k,max=6){
 const c=shows[k],w=S[k].wall.slice(-max).reverse()
 return w.length?`<div class="cupWall" data-cup="${k}">${w.map(e=>`<figure class="polaroid"><span aria-hidden="true">${e.w.map(i=>c.cast[i]?.[0]||'').join('')}</span><figcaption><b>${e.h} ${c.plus[0]}</b>${pretty(e.d)}${e.l!==undefined?' · '+LV[e.l][0]:''}</figcaption></figure>`).join('')}</div>`:''
}
const back=(a,t)=>btn(a,api.icon('back')+'<span>'+E(t)+'</span>','chip back-chip cupBack')
function hub(k){
 const c=shows[k],s=S[k],fresh=!s.who
 const path=c.stages.map(([e,t,sub],i)=>`<li class="${i<s.round?'done':i===s.round&&!fresh?'now':''}"><span class="mogStep" aria-hidden="true">${ic(i<s.round?'check':e)}</span><span><b>${E(t)}</b><small>${i<s.round?'Geschafft · '+E(s.log[i]||''):i===s.round&&!fresh?'mit '+E(c.cast[s.who[i]][1])+' '+c.cast[s.who[i]][0]:E(sub)}</small></span></li>`).join('')
 return `<div class="mogPage" data-cup="${k}">${back('games','Playground')}
 <section class="mogHero"><span class="mogHost mascot-${api.mascotId()}" aria-hidden="true"><img src="${api.mascotSrc()}" alt="" width="84" height="84"><i>${ic('mic')}</i></span><small>Turnier · ${E(c.kick)} · ${LV[lvOf(k)][0]}</small><h1 lang="en">${E(c.name)}</h1><p>${E(c.intro)}</p>
 <details class="mogRules"><summary>So funktioniert’s</summary><p>Vor jeder Runde gibt es ein kurzes Warm-up, den ${E(c.prep[0])}, mit drei leichten Vokabeln. Alle richtig: ${E(c.prep[2])}</p><p>Jede richtige Antwort bringt ${c.plus[0]} ${E(c.plus[1])}, eine sehr schnelle sogar doppelt. Jede falsche bringt ${c.minus[0]} ${E(c.minus[1])}. Auf ${LV[lvOf(k)][0]} sind in den ersten beiden Runden ${flagsAt(c,0,lvOf(k))} erlaubt, im Finale ${flagsAt(c,2,lvOf(k))}. Die Vokabeln werden von Runde zu Runde schwerer. Wer zu viele sammelt, fliegt raus, und die Show beginnt von vorn.</p></details></section>
 <ol class="mogPath">${path}</ol>
 ${s.wins?`<p class="mogWins">${c.face} ${c.unit[s.wins===1?0:1]} bisher: <b>${s.wins}</b>${s.best?' · Bestes Finale: '+s.best+' '+c.plus[0]:''}</p>`:''}
 ${btn('tourgo:'+k,`${fresh?'Show auf '+LV[L.lvl][0]+' starten':E(c.stageWord)+' '+(s.round+1)+' starten'} ${api.icon('arrow')}`,'primary cupCta')}
 ${fresh?'':btn('tourquit:'+k,'Show abbrechen','textAction')}
 ${s.wall.length?`<h2 class="cupHead">${E(c.wall)}<span>${s.wall.length}</span></h2>${polaroids(k)}`:''}</div>`
}
function optionButtons(){return `<div class="bossOpts">${m.opts.map((x,i)=>btn('tourpick:'+i,`<i aria-hidden="true">${'ABC'[i]}</i><span>${E(deShort(x))}</span>`,'choice')).join('')}</div>`}
// Fragekarte: Ausdruck groß, Nachricht mit markiertem Ausdruck darüber (5.0)
function questionCard(kick,count,w,withMsg){
 const p=phrase(w),text=withMsg?msg(w):'',at=text.toLowerCase().indexOf(p.toLowerCase())
 const bubble=text&&text.trim().toLowerCase()!==p.toLowerCase()?`<p class="mogQMsg" lang="en">${at<0?E(text):E(text.slice(0,at))+'<mark>'+E(text.slice(at,at+p.length))+'</mark>'+E(text.slice(at+p.length))}</p>`:''
 return `<section class="mogQ"><div class="mogQHead"><small>${kick}</small><small>${count}</small></div>${bubble}<p class="mogQAsk">Was bedeutet</p><h2 lang="en">${E(p)}</h2></section>`
}
function prepScreen(){
 const c=shows[m.key],[,dt]=c.stages[m.round],w=m.ids[m.j]
 return `<div class="mogPage" data-cup="${m.key}">${back('tour:'+m.key,c.name)}
 <section class="mogTop prepTop mogSlim"><span class="mogFace" aria-hidden="true">${ic('star')}</span><span class="mogWho"><small>Warm-up · ${E(dt)}</small><b>${E(c.prep[1])}</b><span>ohne Risiko</span></span></section>
 ${questionCard('Warm-up','Karte '+(m.j+1)+' / 3',w,false)}${optionButtons()}
 <p class="swResult" role="status" id="mogRes"></p>${btn('tourskip:'+m.key,'Warm-up überspringen','textAction prepSkip')}</div>`
}
function liveScreen(){
 const c=shows[m.key],[face,name,bio]=m.who,[,dt]=c.stages[m.round],w=m.ids[m.j],pct=Math.min(100,Math.round(100*m.hearts/(m.n*2)))
 return `<div class="mogPage" data-cup="${m.key}">${back('tour:'+m.key,c.name)}
 <section class="mogTop mogSlim"><span class="mogFace" id="mogFace" aria-hidden="true">${face}</span><span class="mogWho"><small>${E(dt)} · ${E(c.stageWord)} ${m.round+1}/3</small><b>${E(name)}</b><span class="mogBar"><span aria-label="${m.hearts} ${E(c.plus[2])}">${c.plus[0]} ${m.hearts}</span><span aria-label="${m.red} von ${m.flags} ${E(c.minus[2])}">${c.minus[0].repeat(m.red)}${'<i class="slot"></i>'.repeat(Math.max(0,m.flags-m.red))}</span></span></span><span class="cupLive" aria-hidden="true"><i></i>Live</span></section>
 <div class="cupMeter" role="img" aria-label="${E(c.meter)} ${pct} Prozent"><span>${E(c.meter)}</span><i style="--p:${pct}%"></i></div>
 ${questionCard(E(name)+' schreibt','Nachricht '+(m.j+1)+' / '+m.n,w,true)}${optionButtons()}
 <p class="swResult" role="status" id="mogRes"></p></div>`
}
function prepDoneScreen(){
 const c=shows[m.key],perfect=m.red===0;m.bonus=perfect?1:0
 return `<div class="mogPage" data-cup="${m.key}">${back('tour:'+m.key,c.name)}
 <section class="panel roundEnd prepEnd"><div class="kicker">${E(c.prep[0])}</div><p class="bossBig" aria-hidden="true">${perfect?'✨':'👍'}</p>
 <p class="grade">${perfect?'Perfekt vorbereitet!':'Okay, das reicht.'}</p><p class="gradeLine">${perfect?E(c.prep[2]):'Ohne Bonus, aber bereit.'} Gleich geht’s los mit ${E(m.who[1])} ${m.who[0]}.</p>
 ${btn('tourskip:'+m.key,`${E(c.stageWord)} starten ${api.icon('arrow')}`,'primary cupCta')}</section></div>`
}
function resultScreen(){
 const r=last,c=shows[r.k]
 return `<div class="mogPage" data-cup="${r.k}">${back('tour:'+r.k,c.name)}
 <section class="panel roundEnd"><div class="kicker">${E(r.dt)} · ${E(r.name)} · ${LV[r.lv][0]}</div><p class="bossBig" aria-hidden="true">${r.big}</p>
 <p class="grade" lang="en">${E(r.head)}</p><p class="gradeLine">${E(r.line)}</p>
 <p class="xpLine">${c.plus[0]} ${r.hearts} · ${c.minus[0]} ${r.red}${r.sparks?' · ✨ '+r.sparks+'× doppelt':''}</p>
 ${btn('tourgo:'+r.k,`${E(r.btn)} ${api.icon('arrow')}`,'primary cupCta')}
 <div class="endLinks">${btn('tourshare','Ergebnis teilen','textAction')}${btn('games','Playground','textAction')}${btn('home','Zur Startseite','textAction')}</div></section></div>`
}
function render(){
 if(view==='prep')return prepScreen()
 if(view==='live')return liveScreen()
 if(view==='prepdone')return prepDoneScreen()
 if(view==='result'&&last)return resultScreen()
 return hub(cupKey)
}
const go=(v,stay)=>{view=v;api.show('tour',stay)}

function start(k,skipPrep){
 cupKey=k;const c=shows[k],s=S[k]
 if(!s.who){s.who=c.stageCast?c.stageCast.map(g=>g[Math.floor(Math.random()*g.length)]):shuffle([0,1,2,3,4,5]).slice(0,3);s.round=0;s.log=[];s.tries++;s.lv=L.lvl}
 const lv=s.lv,[,,,n]=c.stages[s.round],flags=flagsAt(c,s.round,lv)
 if(!skipPrep){const ids=pool(k,s.round,3,true,lv).slice(0,3);if(ids.length<3)return api.toast('Noch zu wenige Vokabeln für dieses Turnier.');m={key:k,lv,prep:true,round:s.round,who:c.cast[s.who[s.round]],ids,j:0,n:3,flags:99,red:0,hearts:0,sparks:0,chat:[],opts:options(ids[0],lv),at:0,bonus:0,sid:uid()};save();return go('prep')}
 const bonus=m?.prep&&m.key===k&&m.j>=m.n?m.bonus:0,ids=pool(k,s.round,n,false,lv)
 if(ids.length<n)return api.toast('Noch zu wenige Vokabeln für dieses Turnier.')
 m={key:k,lv,round:s.round,who:c.cast[s.who[s.round]],ids,j:0,n,flags:flags+bonus,bonus,red:0,hearts:0,sparks:0,chat:[],opts:options(ids[0],lv),at:0,sid:uid()}
 save();go('live')
}
function advance(){
 if(m.prep&&m.j>=m.n)return go('prepdone')
 if(!m.prep&&(m.red>=m.flags||m.j>=m.n))return finish()
 go(m.prep?'prep':'live')
}
function pick(i,el){
 if(!m||busy||!['prep','live'].includes(view)||api.page()!=='tour')return
 const x=m.opts[i];if(!x)return
 const c=shows[m.key],w=m.ids[m.j],ok=x===w,fast=ok&&!m.prep&&performance.now()-m.at<[3000,2500,2000][m.round]*LVFAST[m.lv],name=m.who[1]
 const buttons=[...document.querySelectorAll('.bossOpts button')]
 buttons.forEach(b=>{b.disabled=true});el?.classList.add(ok?'yes':'no','tapHit')
 if(!ok)buttons[m.opts.indexOf(w)]?.classList.add('yes','reveal')
 if(ok){m.hearts+=fast?2:1;if(fast)m.sparks++}else m.red++
 api.record(w,ok,Math.round(performance.now()-m.at),'cup-'+m.key,m.sid,m.n)
 const res=document.getElementById('mogRes')
 if(m.prep){if(res)res.innerHTML=ok?'✓ Sitzt!':`Fast · <b lang="en">${E(w.en)}</b> = ${E(deShort(w))}`}
 else{
  const reply=ok?c.yes[(m.j+m.round)%c.yes.length]:c.no[(m.j+m.round)%c.no.length]
  m.chat.push(`<div class="mogMsg them past"><small>${E(name)}</small><b lang="en">${E(msg(w))}</b></div>`,`<div class="mogMsg me ${ok?'good':'bad'}">${E(deShort(x))}</div><div class="mogMsg them react"><b lang="en">${E(reply)}</b></div>`)
  if(res)res.innerHTML=ok?(fast?`✨ Doppelt! Zwei ${E(c.plus[2])}.`:c.plus[0]+' Passt!'):`${c.minus[0]} ${E(c.minus[1])} · <b lang="en">${E(w.en)}</b> = ${E(deShort(w))}`
 }
 document.getElementById('mogFace')?.classList.add(ok?'laugh':'hurt')
 const cur=m
 busy=setTimeout(()=>{busy=null;if(m!==cur||api.page()!=='tour')return;m.j++;if(m.j<m.ids.length)m.opts=options(m.ids[m.j],m.lv);advance()},ok?(m.prep?700:1000):1800)
}
function finish(){
 const k=m.key,c=shows[k],s=S[k],[face,name]=m.who,[,dt]=c.stages[m.round],out=m.red>=m.flags,final=m.round===2&&!out
 let head,line,btnTxt
 if(out){s.round=0;s.who=null;s.log=[];head=c.lose;line=c.loseLine(name);btnTxt='Neue Show'}
 else{s.log[m.round]=m.hearts+' '+c.plus[0];if(final){s.wins++;s.best=Math.max(s.best,m.hearts);s.wall.push({d:day(),h:m.hearts,w:[...s.who],l:m.lv});L.bonus+=LVXP[m.lv]-100;saveL();s.wall=s.wall.slice(-24);s.round=0;s.who=null;s.log=[];head=c.win;line=c.winLine+' +'+LVXP[m.lv]+' XP Bonus!';btnTxt='Neue Show'}
  else{s.round++;const nx=c.cast[s.who[s.round]];head=c.pass;line=c.passLine(name,c.stages[s.round][1],nx[1]+' '+nx[0]);btnTxt=c.next}}
 save()
 shareText=`Pitchword · ${c.name} · ${LV[m.lv][0]}\n${face} ${dt} mit ${name}: ${head}\n${c.plus[0]} ${m.hearts} · ${c.minus[0]} ${m.red}${m.sparks?' · ✨ '+m.sparks:''}`
 last={k,lv:m.lv,dt,name,head,line,btn:btnTxt,big:out?c.loseFace:final?c.face:face,hearts:m.hearts,red:m.red,sparks:m.sparks}
 m=null;go('result')
 if(final)ceremony(k,s.wins)
}
// Siegerehrung: Preis antippen, er wird gehoben, Konfetti, kurze Vibration
function ceremony(k,n){
 const c=shows[k],el=document.createElement('div')
 el.className='cupCeremony';el.dataset.cup=k;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',c.win)
 el.innerHTML=`<div class="cerCard"><small>${E(c.name)} · ${n}. ${E(c.unit[0])}</small><h2 lang="en">${E(c.win)}</h2><button class="cerPrize" aria-label="${E(c.prize[2])}">${ic(c.prize[0])}</button><p>${E(c.prize[2])}</p><button class="textAction cerClose">Weiter</button></div>`
 const close=()=>el.remove()
 el.querySelector('.cerPrize').onclick=e=>{const b=e.currentTarget;if(b.classList.contains('lifted'))return close();b.classList.add('lifted');el.querySelector('p').textContent='Gehört dir! '+c.prize[1]+' steht jetzt in deiner Vitrine. Tippe nochmal zum Weitermachen.';try{api.haptic?.()&&(api.vibrate?api.vibrate(60):navigator.vibrate?.([30,40,60]))}catch{};api.fanfare?.()
  const fx=document.createElement('div');fx.className='cerConfetti';fx.setAttribute('aria-hidden','true');fx.innerHTML=Array.from({length:26},(_,i)=>`<i style="--x:${(i*37+7)%100}%;--d:${(i%7)*.08}s;--r:${(i*47)%360}deg"></i>`).join('');el.appendChild(fx)}
 el.querySelector('.cerClose').onclick=close
 document.body.appendChild(el);setTimeout(()=>el.querySelector('.cerPrize')?.focus(),50)
}
function share(){
 if(!shareText)return
 if(api.share)return api.share(shareText,'Pitchword-Ergebnis')
 if(navigator.share)navigator.share({text:shareText}).catch(()=>{})
 else navigator.clipboard?.writeText(shareText).then(()=>api.toast('Ergebnis kopiert.'),()=>api.toast('Teilen nicht möglich.'))
}
function card(k,big){
 const c=shows[k],s=S[k],on=!!s.who
 return btn('tour:'+k,`<span class="bossFace" aria-hidden="true">${c.face}</span><span><small>Turnier · ${E(c.kick)}${s.wins?' · '+s.wins+' '+E(c.unit[s.wins===1?0:1]):''}</small><b lang="en">${E(c.name)}</b><span>${on?'Weiter mit '+E(c.stageWord)+' '+(s.round+1)+' von 3 · '+LV[s.lv][0]:'3 Runden · '+LV[L.lvl][0]+' · Sieg:&nbsp;+'+LVXP[L.lvl]+'&nbsp;XP'}</span></span>${api.icon('arrow')}`,`bossCard cupCard ${k}Card${big?'':' slim'}`).replace('<button ','<button data-cup="'+k+'" ')
}
function cards(){
 const open=keys.slice(0,3),rest=keys.slice(3),wins=keys.reduce((n,k)=>n+S[k].wins,0),live=keys.filter(k=>S[k].who).length
 return levelBar()+`<p class="cupSummary"><span><b>${wins}</b> ${wins===1?'Sieg':'Siege'}</span><span><b>${live}</b> ${live===1?'laufende Show':'laufende Shows'}</span><span><b>${keys.length}</b> Turniere</span></p><div class="cupList">${open.map(k=>card(k,1)).join('')}<details class="moreCups"><summary><span>+${rest.length} weitere Turniere</span><small>${rest.map(k=>shows[k].face).join(' ')}</small></summary>${rest.map(k=>card(k)).join('')}</details></div>`
}
function vitrine(){
 const rows=keys.filter(k=>S[k].wall.length)
 return `<h2>Turnier-Vitrine</h2>${api.note(rows.length?'Jeder Turniersieg bekommt ein Erinnerungsfoto.':'Gewinne ein Turnier im Playground, dann steht hier dein erstes Erinnerungsfoto.')}`+(rows.length?'':`<div class="cupWall empty" aria-hidden="true">${'<figure class="polaroid"><span>?</span><figcaption><b>Noch frei</b>&nbsp;</figcaption></figure>'.repeat(3)}</div>`)+rows.map(k=>`<p class="cupWallHead">${E(shows[k].wall)}</p>${polaroids(k,12)}`).join('')
}
function click(a,s,el){
 if(a==='tour'){if(shows[s])cupKey=s;clearTimeout(busy);busy=null;m=null;return go('hub')}
 if(a==='tourgo'&&shows[s])return start(s)
 if(a==='tourskip'&&shows[s])return start(s,true)
 if(a==='tourquit'&&shows[s]){if(!confirm('Show wirklich abbrechen? Du startest dann wieder bei Runde 1.'))return;Object.assign(S[s],{round:0,who:null,log:[]});save();return go('hub')}
 if(a==='tourpick')return pick(+s,el)
 if(a==='tourlvl'){const i=+s;if(!(i>=0&&i<=3)||i===L.lvl)return;L.lvl=i;saveL();if(api.haptic?.())try{api.vibrate?api.vibrate(8):navigator.vibrate?.(8)}catch{};return api.show(api.page(),true)}
 if(a==='tourshare')return share()
}
// Nach dem Zeichnen startet die Antwortzeit (für den Doppelpunkt bei schnellen Antworten)
const playing=()=>!!m&&['prep','live'].includes(view)
function drawn(){
 if(!playing())return
 // Antworten immer ganz sichtbar: falls nötig so weit scrollen, dass die letzte Option über dem unteren Rand steht
 const o=document.querySelector('.bossOpts'),r=o?.getBoundingClientRect()
 if(r&&r.bottom>innerHeight-12)window.scrollBy(0,Math.min(r.top-8,r.bottom-innerHeight+12))
 m.at=performance.now()
}
return {view:render,drawn,playing,cards,vitrine,click,xp:()=>keys.reduce((n,k)=>n+S[k].wins*100,0)+L.bonus,level:()=>LV[L.lvl][0],shows,state:S,pool,options,deShort}
}
