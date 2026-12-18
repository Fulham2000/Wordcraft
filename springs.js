(function(){
const R=$('studio'),D=$('dock'),H=data.history,W=data.words,F='wordcraft-heavy-favorites-v1',K='wordcraft-springs-v1'
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const stored=read(K,{})
const P={look:0,len:10,dir:0,motion:true,auto:false,sound:false,voice:false,haptic:true,size:0,snow:false,mascot:'original',mistake:false,charts:[],...stored}
// The previous Bauhaus and Night themes have been retired. Do not silently select a new theme for old preferences.
if(stored.themeEdition!==2){P.look=0;P.themeEdition=2}
if(![0,1,2].includes(P.look))P.look=0
if(![0,1,2].includes(P.size))P.size=0
if(![5,10,20,30].includes(P.len))P.len=10
if(![0,1,2].includes(P.dir))P.dir=0
if(!Array.isArray(P.charts))P.charts=[]
P.mistake=P.mistake===true
const themeNames=['Palm Springs','Denver','Miami'];
const mascots=[
 {id:'original',name:'Original',src:'/mascot-original-transparent.png'},
 {id:'rebel',name:'Rebel',src:'/mascot-rebel-transparent.png'}
];
if(!mascots.some(m=>m.id===P.mascot))P.mascot='original';
function mascotImage(id){
 const m=mascots.find(m=>m.id===id)||mascots[0];
 return `<span class="mascot-frame mascot-${m.id}"><img src="${m.src}" width="46" height="46" alt="" decoding="async"></span>`;
}
const SEEN='wordcraft-presentations-v1';let seen=read(SEEN,{});if(!seen||typeof seen!=='object'||Array.isArray(seen))seen={};
let fav=read(F,[]),page='home',pane=0,group=0,g,tick,delay,msg,ctx,offset=0,wordFilter='all',wordSearch='',wordReturn='home'
if(!Array.isArray(fav))fav=[]
fav=fav.filter(w=>w&&typeof w.en==='string'&&typeof w.de==='string')
const icons={
 home:'M3 10L12 3 21 10V21H15V14H9V21H3Z',words:'M3 4H9Q12 4 12 7V21Q10 18 3 18ZM21 4H15Q12 4 12 7V21Q14 18 21 18Z',heart:'M12 21C9 18 2 14 2 8A5 5 0 0 1 12 7A5 5 0 0 1 22 8Q22 13 12 21Z',cup:'M6 3H18V9A6 6 0 0 1 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V20M7 21H17',chart:'M4 20V12M12 20V4M20 20V8',gear:'M3 7H8M12 7H21M3 17H13M17 17H21M12 7A2 2 0 1 1 8 7A2 2 0 1 1 12 7M17 17A2 2 0 1 1 13 17A2 2 0 1 1 17 17',play:'M6 3L21 12 6 21Z',back:'M20 12H4M11 5L4 12 11 19',arrow:'M4 12H20M13 5L20 12 13 19',sound:'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 4Q26 12 19 20'}
const icon=(k,on=false)=>`<svg class="icon" viewBox="0 0 24 24" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const nav=[['home','Home'],['games','Play','play'],['cup','Loot'],['chart','Charts'],['gear','Optionen']]
const games={
 daily:['Daily Five','Fünf Karten aus Fehlern, Wiederholungen und neuen Ausdrücken'],
 hourglass:['The Hourglass','10 Karten · jede Stunde schwieriger'],
 listen:['Say What?','Hören und die Bedeutung erkennen'],
 flip:['Flip It','Vom Deutschen ins Englische'],
 talk:['Talk Back','Eine passende Antwort im Dialog finden'],
 gap:['Fill the Gap','Das fehlende Wort im Satz ergänzen'],
 rush:['Quick & Dirty','60 Sekunden · jeder Treffer zählt'],
 fake:['Spot the Fake','Das falsche Übersetzungspaar finden'],
 flash:['Flashback','Deine Karten von vor 7, 14 oder 30 Tagen'],
 spell:['Spellbound','Die fehlenden Buchstaben eintippen'],
 recall:['No Clues','Selbst übersetzen und aufdecken'],
 death:['Sudden Death','Gemischte Fragen bis zum ersten Fehler'],
 rusty:['Rusty Words','Richtig gelernt, seit mindestens 14 Tagen nicht geübt'],
 fresh:['Fresh Blood','Noch nie beantwortete Karten'],
 close:['Close Call','Zuletzt richtig, aber über 8 Sekunden gebraucht'],
 bonus:['One More Thing','Eine Bonusfrage'],classic:['Classic','Englisch → Deutsch'],mix:['Mix','Abwechslungsreiche Aufgaben']
}

const cats=[...new Set(W.map(w=>w.cat))],groups=['Alle','Alltag','Reisen','Beruf & Presse','Kultur']
const section=c=>/Flug|Bahn|Reis|Transport/.test(c)?2:/Business|Beruf|News|Zeitung|Nachrichten|Politics/.test(c)?3:/Film|Redewendung/.test(c)?4:1
const key=w=>w.en.trim().toLowerCase()+'|'+w.de.trim().toLowerCase(),liked=w=>fav.some(f=>key(f)===key(w))
const hits=()=>H.filter(a=>a.ok).length,day=()=>H.filter(a=>a.date===today()&&a.ok).length
const bar=(n,max)=>`<div class="track" role="progressbar" aria-valuenow="${Math.min(n,max)}" aria-valuemin="0" aria-valuemax="${Math.max(1,max)}"><i style="width:${Math.min(100,n*100/Math.max(1,max))}%"></i></div>`
const btn=(a,t,c='chip')=>`<button class="${c}" data-a="${a}">${t}</button>`
const line=(a,t,s='',end=icon('arrow'))=>btn(a,`<span><strong>${E(t)}</strong><small>${E(s)}</small></span>${end}`,'line')
const tile=(a,k,t,s)=>btn(a,`${typeof k==='string'?icon(k):`<i class="shape s${k%5}"></i>`}<span><b>${E(t)}</b><small>${E(s)}</small></span>`,'block')
const tabs=(list,a,n)=>`<div class="tabs">${list.map((x,i)=>`<button data-a="${a}:${i}" class="${i===n?'on':''}" aria-pressed="${i===n}">${E(x)}</button>`).join('')}</div>`
const title=(t,to='home',label='Home')=>`<div class="row page-title"><h1>${t}</h1>${btn(to,label)}</div>`
const note=t=>`<p class="note">${E(t)}</p>`
// Turniere (wordcraft-cups.js): Antworten zählen wie in den anderen Spielen für Lernstand, Tagesziel und XP
function record(w,ok,ms,game,sessionId,target){
 if(!w||w.ephemeral)return
 w.ok=(w.ok||0)+Number(ok);w.bad=(w.bad||0)+Number(!ok);w.last=ok;advanceReview(w,ok,today())
 data.queue=data.queue.filter(id=>id!==w.id);data.extra=data.extra.filter(id=>id!==w.id);if(!ok)data.extra.push(w.id)
 H.push({id:w.id,ok,date:today(),sessionId,sessionTarget:target,mode:'en-de',game,ms})
 noteTrainingHour(ok);medalForAnswer(ok,today());sound(ok);persist()
}
const cups=window.wordcraftCups?window.wordcraftCups({words:()=>W,btn,note,icon,toast,show,record,difficulty:w=>vocabularyDifficulty(w),page:()=>page,mascotSrc:()=>(mascots.find(m=>m.id===P.mascot)||mascots[0]).src}):null
function toast(t){clearTimeout(msg);$('toast').textContent=t;msg=setTimeout(()=>$('toast').textContent='',2900)}
function persist(){try{localStorage.setItem(K,JSON.stringify(P));localStorage.setItem(F,JSON.stringify(fav));localStorage.setItem(SEEN,JSON.stringify(seen));save();if(!storageOK)throw Error()}catch{toast('Speicher voll. Bitte Lernstand sichern.')}}
function style(){
document.body.dataset.look=P.look;
document.title='Wordcraft · '+themeNames[P.look];
document.body.classList.toggle('still',!P.motion);
document.body.style.fontSize=([16,18,20][P.size]||16)+'px';
const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',['#F4F1EA','#E8F1F8','#FFF1EE'][P.look]);
const snow=$('snowfall');if(snow){const enabled=P.look===1&&P.snow&&P.motion;snow.hidden=!enabled;if(enabled&&!snow.children?.length){snow.innerHTML=Array.from({length:28},(_,i)=>`<i style="--x:${(i*37+11)%100}%;--d:${3+i%5}px;--t:${8+i%8}s;--delay:-${(i*7)%17}s;--drift:${(i%2?1:-1)*(12+i%5*7)}px"></i>`).join('')}}
}
// Keep the first six cards in the same order, including within a topic filter.
function homeTopics(){
 const entries=cats.map((cat,i)=>({cat,i})).filter(({cat})=>!group||section(cat)===group);
 const render=({cat,i})=>{const a=W.filter(w=>w.cat===cat);return tile('cat:'+i,i,cat,a.filter(w=>w.ok||w.bad).length+' / '+a.length+' geübt')};
 const visible=entries.slice(0,6),extra=entries.slice(6);
 return '<div class="grid topic-grid">'+visible.map(render).join('')+'</div>'+
 (extra.length?`<details class="sneaky-topics"><summary class="sneaky-card">
 <span class="sneaky-peek" aria-hidden="true"><img src="/mascot-rebel-transparent.png" width="56" height="56" alt="" decoding="async"></span>
 <span class="sneaky-copy"><span class="sneaky-kicker">Sneaky, Sneaky</span>
 <strong class="sneaky-closed">+${extra.length} weitere ${extra.length===1?'Kategorie':'Kategorien'}</strong>
 <strong class="sneaky-open">Kategorien einklappen</strong>
 <span class="sneaky-caption sneaky-closed">Lass mich raus!</span><span class="sneaky-caption sneaky-open">Zurück ins Versteck!</span></span>
 </summary><div class="grid topic-grid topic-grid-extra">${extra.map(render).join('')}</div></details>`:'');
}
function home(){
return `<section class="quick-spin"><div class="quick-spin-copy"><h1>${g?'Weiter?':'Quick Spin'}</h1><small>${g?g.n+' von '+g.ids.length+' Karten':+P.len+' Karten · '+(P.mistake?'Mistake Mode':'dein Mix')}</small></div>${btn(g?'resume':'start:mix',g?'Fortsetzen':'Starten','chip on')}</section>
<button class="strip full goal-strip" data-a="cup"><span>Tagesziel</span>${bar(day(),data.goal)}<strong>${day()} / ${+data.goal}</strong></button>
<div class="grid power">${tile('games','play','Playground','Mini-Games')}${tile('charts','cup','Charts','Statistik & Rekorde')}</div>
${line('start:daily','Daily Five','5 Karten · Fehler, Wiederholung, Neues','<i class="shape s1"></i>')}
<div class="row"><h2>Deine Themen</h2>${btn('words:all','Alle '+W.length)}</div>
${tabs(groups,'group',group)}${homeTopics()}
<h2>Mehr üben</h2>${line('words:heavy','Heavy',fav.length+' Lieblingswörter',icon('heart'))}${line('start:errors','Second Chance','Zuletzt falsch beantwortet')}${line('start:due','Smart Repetition','Heute fällige Wiederholungen')}<a class="line" href="classic.html?view=tests">Harvard & The League ${icon('arrow')}</a>`
}
const savedWords=()=>fav.map(f=>W.find(w=>key(w)===key(f))||{...f,ephemeral:true})
function loot(){
let best=0,n=0;H.forEach(a=>{n=a.ok?n+1:0;best=Math.max(best,n)})
return title('Loot')+`<div class="panel"><div class="kicker">Heute richtig</div><div class="big">${day()} / ${+data.goal}</div>${bar(day(),data.goal)}${note('Beste Serie · '+best+' richtige Antworten')}</div><h2>Tagesmedaillen</h2>`+[[30,'Bronze'],[50,'Silber'],[100,'Platin'],[500,'Kryptonite']].map(([m,t],i)=>`<div class="line"><i class="shape s${i}"></i><b>${t}</b>${bar(day(),m)}${day()>=m?'✓':m}</div>`).join('')+line('charts','Charts','Deine Runden mit Datum')+(cups?cups.vitrine():'')
}
function options(){
const choose=(k,t,items)=>`<h2>${t}</h2>`+tabs(items,'opt:'+k,P[k])
const toggle=(k,t)=>`<label class="line">${t}<input type="checkbox" data-k="${k}" ${P[k]?'checked':''}></label>`
return title('Optionen','words:all','Wörter')+tabs(['Look','Maskottchen','Lernen','Töne','App'],'pane',pane)+[
choose('look','Farbwelt',themeNames)+(P.look===1?toggle('snow','Schneefall')+(P.snow&&!P.motion?note('Schneefall benötigt aktivierte Animationen.'): ''): '')+choose('size','Schrift',['Normal','Groß','XL'])+toggle('motion','Animationen'),
mascotOptions(),
choose('dir','Abfragerichtung',['EN → DE','DE → EN','Mix'])+'<h2>Rundenlänge</h2>'+tabs([5,10,20,30],'len',[5,10,20,30].indexOf(P.len))+toggle('auto','Bei Treffern automatisch weiter')+toggle('mistake','Mistake Mode')+note('Bevorzugt falsch beantwortete und noch unsichere Wörter in Quick Spin, Classic, Flip It und Themenrunden.')+`<label class="line">Tagesziel<input id="goalNew" type="number" min="1" max="5000" value="${+data.goal}" style="width:100px"></label>`,
toggle('voice','Englisch vorlesen')+toggle('sound','Antworttöne')+toggle('haptic','Vibration, wenn unterstützt')+line('sample','Stimme testen','Keep it up!',icon('sound')),
'<h2>Wordcraft · '+E(themeNames[P.look])+'</h2>'+note('Lernstand und Favoriten werden auf diesem Gerät gespeichert.')+line('backup','Sicherung herunterladen','Wörter, Lernstand, Favoriten und Charts')+line('import','Sicherung laden')+'<input hidden type="file" id="importNew" accept=".json"><a class="line" href="classic.html">Wordcraft Classic '+icon('arrow')+'</a>'
][pane]
}
function mascotOptions(){
 return '<h2>Maskottchen</h2>'+note('Nur für das kleine Bild links oben auf Home.')+
 '<div class="panel mascot-preview"><div class="logo">'+mascotImage(P.mascot)+'Wordcraft</div></div>'+
 mascots.map(m=>`<button class="line mascot-select" data-a="mascot:${m.id}" aria-pressed="${P.mascot===m.id}">${mascotImage(m.id)}<strong>${E(m.name)}</strong>${P.mascot===m.id?'<span class="mascot-active">Aktiv</span>':icon('arrow')}</button>`).join('');
}
function charts(){return title('Charts')+window.wordcraftCharts(P,seen)}
function playground(){
 return title('Playground')+(cups?'<h2 class="cupSection">Turniere</h2>'+cups.cards()+'<h2>Spiele zum Üben</h2>':'')+Object.entries(games).map(([m,[t,s]],i)=>m==='hourglass'?
 `<button class="line" data-a="start:hourglass"><span><strong>${E(t)}</strong><small id="hourglass-slot">${E(hourglassPreview())}</small></span><i class="shape s${i%5}"></i></button>`:
 line('start:'+m,t,s,`<i class="shape s${i%5}"></i>`)).join('');
}
function show(p,stay=false){
clearTimeout(delay);clearInterval(tick);window.speechSynthesis?.cancel();page=p;style()
R.className='page-'+p;D.hidden=false
D.innerHTML=nav.map(([a,t,k=a])=>{const active=p===a||a==='games'&&p==='tour'||a==='chart'&&p==='charts'||a==='gear'&&['words','add'].includes(p);return `<button class="${active?'on':''}" data-a="${a}"${active?' aria-current="page"':''}>${icon(k)}<span>${E(t)}</span></button>`}).join('')
R.innerHTML=`<header>${btn('home',(p==='home'?mascotImage(P.mascot):'')+'Wordcraft','logo')}${btn('cup',(hits()*10+(cups?.xp()||0)).toLocaleString('de')+' XP','xp')}</header>`+({home,cup:loot,chart:charts,gear:options,charts,games:playground,tour:()=>cups?cups.view():playground(),words:wordsPage,add:()=>title('Neue Karte','words:all','Wörter')+`<form id="newWord" class="panel"><input class="full" required aria-label="Englisch" placeholder="Englisch" name="en"><input class="full" required aria-label="Deutsch" placeholder="Deutsch" name="de"><input class="full" aria-label="Kategorie" placeholder="Kategorie" name="cat"><button class="primary">Speichern</button></form>`})[p]()
if(p==='words')listWords()
if(p==='tour'&&cups?.playing()){D.hidden=true;R.classList.add('cup-playing')}
if(p==='games')tick=setInterval(()=>{const el=$('hourglass-slot');if(el)el.textContent=hourglassPreview()},15000)
if(p==='home'||p==='gear')R.querySelectorAll('.tabs .on').forEach(el=>{el.parentElement.scrollLeft=Math.max(0,el.offsetLeft-el.parentElement.offsetLeft-50)})
if(!stay)window.scrollTo(0,0)
if(p==='tour')cups?.drawn()
}
function wordsPage(){
 const heavy=wordFilter==='heavy';
 return title('Wortschatz',wordReturn,wordReturn==='gear'?'Optionen':'Home')+`<div class="word-tools"><div class="tabs word-tabs"><button data-a="wordtab:all" class="${heavy?'':'on'}" aria-pressed="${!heavy}">Alle · ${W.length}</button><button data-a="wordtab:heavy" class="${heavy?'on':''}" aria-pressed="${heavy}">${icon('heart',heavy)}<span id="heavy-count">Heavy · ${fav.length}</span></button></div><div class="row word-search"><input placeholder="Englisch oder Deutsch" class="full" id="find" type="search" aria-label="Wortschatz durchsuchen" value="${E(wordSearch)}">${btn('add','+ Neu')}</div></div><div id="results"></div>`;
}
function listWords(){
 const find=$('find');if(!find)return;wordSearch=find.value;const term=wordSearch.trim().toLowerCase(),heavy=wordFilter==='heavy';
 const source=heavy?savedWords():W;
 const rows=source.map((w,i)=>({w,i})).filter(({w})=>(w.en+' '+w.de).toLowerCase().includes(term));
 const count=$('heavy-count');if(count)count.textContent='Heavy · '+fav.length;
 const action=heavy?'favSaved':'fav';
 const row=({w,i})=>`<article class="line word-row"><div class="word-copy"><strong lang="en">${E(w.en)}</strong><small>${E(w.de)}</small></div><button class="round word-fav${liked(w)?' is-saved':''}" data-a="${action}:${i}" aria-pressed="${liked(w)}" aria-label="${E((liked(w)?'Aus Heavy entfernen: ':'In Heavy speichern: ')+w.en)}">${icon('heart',liked(w))}</button></article>`;
 $('results').innerHTML=(heavy&&fav.length?btn('start:fav','Alle Favoriten üben','primary word-practice'):'')+note(rows.length+' Treffer')+(heavy&&!fav.length?note('Tippe auf das Herz einer Fragekarte oder einer Vokabel, um sie hier zu sammeln.'):'')+rows.slice(0,offset+30).map(row).join('')+(rows.length>offset+30?btn('more','Mehr anzeigen','primary'):'');
}
const due=w=>w.reviewDue&&w.reviewDue<=today(),ago=n=>shiftDate(today(),-n)
// The clock uses the device's local time; a round keeps its starting level.
const clockLabel=h=>String(h).padStart(2,'0')+':00'
function hourglassSlot(date=new Date()){
 const hour=date.getHours(),level=Math.max(1,hour-6)
 return {hour,level,label:hour<7?'00:00–07:00':clockLabel(hour)+'–'+clockLabel(hour+1)}
}
function hourglassPreview(){const s=hourglassSlot();return '10 Karten · jede Stunde schwerer · Stufe '+s.level+'/17 · '+s.label}
// Initial difficulty is an estimate from the collection and expression structure;
// real learning history gradually outweighs that estimate.
function vocabularyDifficulty(w){
 const t=w.en.trim().toLowerCase().replace(/^to\s+/,'');
 const words=t.split(/[\s-]+/).filter(Boolean).length;
 let prior=.32;
 if(w.objects435||/Everyday Objects|Directions|Alltag|Kleidung/i.test(w.cat))prior=.14;
 else if(/Reisen|Flug|Bahn|Transport/i.test(w.cat))prior=.24;
 else if(/Business|Wall Street|Politics|Zeitung|Nachrichten|Newspaper|Presse|Kernwortschatz|Interview|Krankenhaus/i.test(w.cat))prior=.48;
 else if(/Redewendung|Signature|British Touch|Conversation|Film|Culture/i.test(w.cat))prior=.44;
 if(w.core23)prior=Math.max(prior,.51);
 if(w.shortIdioms430)prior=Math.max(prior,.51);
 if(w.newspaperEnglish)prior=Math.max(prior,w.newspaperPart>1?.49:.38);
 // Structure contributes less than topic and learned difficulty.
 prior=Math.min(.82,prior+Math.min(.18,Math.max(0,words-1)*.035)+Math.min(.07,Math.max(0,t.replace(/\s/g,'').length-6)*.006));
 const good=Math.max(0,Number(w.ok)||0),bad=Math.max(0,Number(w.bad)||0);
 return (prior*6+bad)/(6+good+bad)+(w.last===false?.07:0)-Math.min(5,Math.max(0,Number(w.reviewLevel)||0))*.012;
}
function hourglassPool(pool,level,count=10){
 const ranked=pool.map(w=>({w,score:vocabularyDifficulty(w)})).sort((a,b)=>a.score-b.score||a.w.en.localeCompare(b.w.en)||a.w.de.localeCompare(b.w.de));
 const lo=Math.floor(ranked.length*(level-1)/17),hi=Math.floor(ranked.length*level/17);
 // For small personal collections use the nearest band, without duplicating cards.
 const wanted=Math.min(count,ranked.length),width=Math.max(hi-lo,wanted);
 const start=Math.max(0,Math.min(ranked.length-width,Math.round((lo+hi-width)/2)));
 return ranked.slice(start,start+width).map(x=>x.w)
}
function mistakeMix(pool,amount){
 const count=Math.min(amount,pool.length),quota=Math.ceil(count*.7);
 const recent=shuffle(pool.filter(w=>w.last===false));
 const unresolved=shuffle(pool.filter(w=>w.last!==false&&Number(w.bad)>0&&(Number(w.reviewLevel)||0)<3));
 const priority=[...recent,...unresolved].slice(0,quota),chosen=new Set(priority);
 return shuffle([...priority,...shuffle(pool.filter(w=>!chosen.has(w))).slice(0,count-priority.length)])
}
function candidates(m){
let last=new Map(H.map(a=>[a.id,a])),cutoff=ago(14)
if(m==='fav')return savedWords()
if(m==='daily')return [...new Set([w=>w.last===false,due,w=>!w.ok&&!w.bad].flatMap(fn=>shuffle(W.filter(fn)).slice(0,2)).concat(shuffle(W)))]
if(m==='flash'){let days=[7,14,30].map(ago),ids=new Set(H.filter(a=>days.includes(a.date)).map(a=>a.id));return W.filter(w=>ids.has(w.id))}
let fn={errors:w=>w.last===false,due,fresh:w=>!w.ok&&!w.bad,close:w=>last.get(w.id)?.ok&&last.get(w.id).ms>8000,rusty:w=>w.last&&last.get(w.id)?.date<=cutoff,gap:w=>w.ex&&w.en.length>=3&&w.ex.toLowerCase().includes(w.en.toLowerCase()),spell:w=>/[a-z]{3}/i.test(w.en)}[m]
return W.filter(fn||(()=>true))
}
const dialogs=[['How’s it going?','Pretty good, thanks.','At the station.'],['Would you like a receipt?','Yes, please.','By train.'],['I’m sorry I’m late.','No worries.','It costs ten pounds.'],['Could you give me a hand?','Sure. What do you need?','Twice a week.'],['When does the train leave?','At half past six.','On platform four.'],['Do you mind if I sit here?','Not at all. Go ahead.','In two hours.'],['How do you spell it?','B-A-K-E-R.','It’s delicious.'],['Where are you heading?','To the airport.','Tomorrow morning.'],['Can I take a message?','Please ask her to call me.','I paid in cash.'],['What does he do for a living?','He’s a teacher.','He’s asleep.']]
let previous
function begin(m,cat,origin=page){
let pool=cat!==undefined?W.filter(w=>w.cat===cats[cat]):candidates(m)
if(m==='talk')pool=dialogs.map(([en,de,wrong],i)=>({en,de,wrong,id:'dialog-'+i,cat:'Talk Back'}))
if(!pool.length)return toast('Noch keine passenden Karten. Übe zuerst eine andere Runde.')
const slot=m==='hourglass'?hourglassSlot():null;
let amount=({daily:5,bonus:1,death:pool.length,rush:pool.length,hourglass:10})[m]||P.len
if(slot)pool=hourglassPool(pool,slot.level,amount);
const focus=P.mistake&&(cat!==undefined||['mix','classic','flip'].includes(m));
let ids=(m==='daily'?pool:focus?mistakeMix(pool,amount):shuffle(pool)).slice(0,amount)
let name=cat!==undefined?cats[cat]:games[m]?.[0]||({fav:'Heavy',due:'Smart Repetition',errors:'Second Chance'})[m]
previous=[m,cat,origin];g={name,m,cat,origin,originFilter:wordFilter,ids,i:0,n:0,correct:0,combo:0,begin:Date.now(),end:m==='rush'?Date.now()+60000:0,id:uid(),slot,focus}
ask()
}
function sound(ok){
if(P.haptic)navigator.vibrate?.(ok?12:35)
if(!P.sound)return
try{ctx??=new AudioContext();ctx.resume();let a=ctx.createOscillator(),v=ctx.createGain();a.connect(v);v.connect(ctx.destination);a.frequency.value=ok?520:220;a.frequency.setValueAtTime(ok?780:165,ctx.currentTime+.09);v.gain.value=.05;v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.26);a.start();a.stop(ctx.currentTime+.28)}catch{}
}
function say(s){try{let u=new SpeechSynthesisUtterance(s);configureEnglishVoice(u);u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast('Keine Stimme verfügbar. Nutze die Textansicht.')};speechSynthesis.cancel();speechSynthesis.speak(u)}catch{toast('Sprachausgabe nicht verfügbar.')}}
function ask(){
if(g.i>=g.ids.length||g.end&&Date.now()>=g.end)return finish()
let w=g.ids[g.i],m=g.m
let k=m==='hourglass'?'classic':['mix','death'].includes(m)?shuffle(['classic','flip','fake'])[0]:['fake','listen','gap','talk','spell','recall','flip'].includes(m)?m:P.dir===1||P.dir===2&&Math.random()<.5?'flip':'classic'
let flip=['flip','gap','spell'].includes(k)
let ans=flip?w.en:w.de,prompt=flip?w.de:w.en
// Distinct options: reject shared alternative translations and identical spellings.
const normAnswer=s=>String(s??'').trim().toLowerCase().replaceAll('’',"'").replace(/[.!?]+$/,'');
const alternatives=s=>String(s??'').split(/[;/]/).map(normAnswer).filter(Boolean);
const overlaps=(a,b)=>{const p=alternatives(a),q=alternatives(b);return !p.length||!q.length||p.some(x=>q.includes(x))};
let other=x=>!overlaps(x.en,w.en)&&!overlaps(x.de,w.de);
let decoy=shuffle(W.filter(x=>x.cat===w.cat&&other(x)))[0]||W.find(other);
let bad=!flip&&w.wrong&&!overlaps(w.wrong,w.de)?w.wrong:decoy?.[flip?'en':'de'];
if(!bad&&!['spell','recall'].includes(k)){k='recall';flip=false;ans=w.de;prompt=w.en}
if(k==='gap'){let n=w.ex.toLowerCase().indexOf(w.en.toLowerCase());prompt=w.ex.slice(0,n)+' ___ '+w.ex.slice(n+w.en.length)}
if(k==='spell'){let match=w.en.match(/[a-z]{3,}/i);prompt=w.de+' · '+w.en.replace(match[0],match[0][0]+' _'.repeat(match[0].length-1))}
if(k==='fake'){prompt='Welches Paar ist falsch?';ans=w.en+' — '+bad;bad=w.en+' — '+w.de}
g.q={w,k,prompt,ans,options:shuffle([ans,bad]),at:Date.now()}
if(k!=='talk'&&!w.ephemeral){const sk=JSON.stringify([w.en.trim().toLowerCase(),w.de.trim().toLowerCase()]);seen[sk]=Math.max(Number(w.ok||0)+Number(w.bad||0),Number(seen[sk])||0)+1;try{localStorage.setItem(SEEN,JSON.stringify(seen))}catch{}}
draw()
if(k==='listen'||P.voice&&['classic','talk'].includes(k))say(w.en)
}
function draw(){
clearInterval(tick);clearTimeout(delay);if(g.end&&Date.now()>=g.end)return finish()
page='quiz';D.hidden=true;R.className='quiz'
let {w,k,prompt,options,ok,reveal,text}=g.q
let done=ok!==undefined
let label={classic:'Englisch → Deutsch',flip:'Deutsch → Englisch',spell:'Englisch eintippen',gap:'Fill the Gap',fake:'Spot the Fake',listen:'Hören',recall:'Selbst übersetzen',talk:'Talk Back'}[k]
R.innerHTML=`<header>${btn('back',icon('back'),'')}<b>${E(g.name)}${g.slot?`<small class="game-level">Stufe ${g.slot.level}/17 · ${E(g.slot.label)}</small>`:g.focus?'<small class="game-level">Mistake Mode</small>':''}</b><strong id="counter">${g.i+1} / ${g.ids.length}</strong></header><div class="row">${bar(g.n,g.ids.length)}<b>× ${g.combo}</b></div>
<section class="question"><div class="row"><div class="kicker">${label}</div>${k==='talk'?'':btn('heartQ',icon('heart',liked(w)),'round')}</div>
<h1 class="${prompt.length>29?'long':''}">${done?E(w.en):k==='listen'&&!text?btn('speak',icon('sound')+' Anhören') :E(prompt)}</h1>
<div class="row"><small>${E(w.cat)}</small>${k==='listen'&&!text&&!done?btn('text','Als Text'):done||!['spell','gap','flip'].includes(k)?btn('speak',icon('sound'),'round'):''}</div></section>`+
(done?`<div class="panel feedback" role="status"><b><i class="${ok?'win':'miss'}"></i>${ok?'Richtig!':'Lösung'}</b><h2>${E(w.de)}</h2>${w.ex?note(w.ex):''}</div>`+btn('next',g.i===g.ids.length-1||!ok&&g.m==='death'?'Ergebnis':'Weiter '+icon('arrow'),'primary'):k==='recall'?reveal?`<div class="panel">${E(w.de)}</div><div class="grid">${btn('fail','Noch üben','primary')}${btn('pass','Gewusst','primary')}</div>`:btn('reveal','Lösung aufdecken','primary'):k==='spell'?'<form id="spell"><input class="full" name="solution" required aria-label="Ganzes englisches Wort" placeholder="Ganzes englisches Wort" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="primary">Prüfen</button></form>':options.map((s,i)=>btn('pick:'+i,`<i>${'AB'[i]}</i>${E(s)}`,'choice')).join(''))
R.querySelector('header button').ariaLabel='Zurück'
R.querySelector('[data-a=heartQ]')?.setAttribute('aria-label',liked(w)?'Aus Heavy entfernen':'In Heavy speichern')
R.querySelector('[data-a=heartQ]')?.setAttribute('aria-pressed',String(liked(w)))
R.querySelector('[data-a=speak]')?.setAttribute('aria-label','Anhören')
if(g.end){let timer=()=>{let t=Math.ceil((g.end-Date.now())/1000);if(t<=0)return finish();$('counter').textContent=t+' s'};tick=setInterval(timer,200);timer()}
if(done&&(g?.end||P.auto&&ok))delay=setTimeout(nextNew,g?.end?550:1200)
window.scrollTo(0,0)
}
function mark(ok){
if(!g||g.q.ok!==undefined)return
if(g.end&&Date.now()>=g.end)return finish()
let {w,at,k}=g.q;g.q.ok=ok;g.n++;g.correct+=Number(ok);g.combo=ok?g.combo+1:0
if(k==='talk'){P.dialogHits=(P.dialogHits||0)+Number(ok);persist()}
if(k!=='talk'&&!w.ephemeral){
w.ok=(w.ok||0)+Number(ok);w.bad=(w.bad||0)+Number(!ok);w.last=ok;advanceReview(w,ok,today())
data.queue=data.queue.filter(id=>id!==w.id);data.extra=data.extra.filter(id=>id!==w.id);if(!ok)data.extra.push(w.id)
H.push({id:w.id,ok,date:today(),sessionId:g.id,sessionTarget:g.ids.length,mode:k==='flip'?'de-en':'en-de',game:g.m,ms:Date.now()-at,...(g.slot?{hourglassLevel:g.slot.level,hourglassHour:g.slot.hour}:{}),...(g.focus?{mistakeMode:true}:{})})
noteTrainingHour(ok);medalForAnswer(ok,today());persist()
}
sound(ok);draw()
}
function nextNew(){if(!g||g.q.ok===undefined)return;clearTimeout(delay);g.i++;if(g.m==='death'&&!g.q.ok)return finish();ask()}
function finish(){
clearInterval(tick);clearTimeout(delay);window.speechSynthesis?.cancel()
let n=g.n,origin=g.origin,originFilter=g.originFilter,r={name:g.name,score:g.correct,date:today(),time:Math.min(g.end?60:Infinity,Math.round((Date.now()-g.begin)/100)/10),n,...(g.slot?{level:g.slot.level,hour:g.slot.hour,slot:g.slot.label}: {})}
if(n){
 const recordKey=x=>x.name==='The Hourglass'?x.name+':'+x.level:x.name;
 P.charts=[...P.charts,r].sort((a,b)=>b.score-a.score||a.time-b.time).filter((x,i,a)=>a.slice(0,i).filter(y=>recordKey(y)===recordKey(x)).length<(x.name==='The Hourglass'?5:15));
 noteCompletedTest();persist()
}
g=null;page='result';D.hidden=false;R.className=''
const [target,label]=returnTarget(origin,originFilter);
R.innerHTML=title('Ergebnis',target,label)+`<div class="panel feedback"><div class="kicker">${E(r.name)}</div>${r.level?note('Stufe '+r.level+'/17 · '+r.slot):''}<div class="big">${r.score} / ${n}</div>${bar(r.score,n)}${note(r.time+' Sekunden · '+(n-r.score)+' Fehler')}</div>`+btn('again','Noch einmal','primary')+((target==='charts'||target==='chart')?'':line('charts','Charts'))+line(target,label,'Zurück zur Übersicht',icon('arrow'))
window.scrollTo(0,0)
}
function returnTarget(origin,filter){return ({home:['home','Home'],words:[filter==='heavy'?'words:heavy':'words:all',filter==='heavy'?'Heavy':'Wörter'],games:['games','Playground'],chart:['chart','Charts'],charts:['charts','Charts'],cup:['cup','Loot'],gear:['gear','Optionen']})[origin]||['home','Home']}
function toggle(w){fav=liked(w)?fav.filter(x=>key(x)!==key(w)):[{en:w.en,de:w.de,cat:w.cat},...fav];persist()}
document.addEventListener('click',ev=>{
let month=ev.target.closest('[data-chart-month]');if(month){window.wordcraftChartCalendar($('chart-calendar-body'),+month.dataset.chartMonth);return}
let dayButton=ev.target.closest('[data-chart-day]');if(dayButton){window.wordcraftChartDay(dayButton.dataset.chartDay);return}
let b=ev.target.closest('[data-a]');if(!b)return
let [a,s,v]=b.dataset.a.split(':'),i=+s
if(a==='words'){if(page==='gear')wordReturn='gear';else if(!['words','add','result'].includes(page))wordReturn='home';offset=0;wordFilter=s==='heavy'?'heavy':'all';wordSearch='';show('words');return}
if(nav.some(([k])=>a===k)||['charts','games','add'].includes(a)){offset=0;show(a);return}
switch(a){
case 'group':group=i;show('home',true);break
case 'pane':pane=i;show('gear');break
case 'mascot':if(mascots.some(m=>m.id===s)){P.mascot=s;persist();show('gear',true)}break
case 'opt':P[s]=+v;persist();show('gear',true);break
case 'len':P.len=[5,10,20,30][i];persist();show('gear',true);break
case 'sample':say('Keep it up!');break
case 'more':offset+=30;listWords();break
case 'wordtab':wordFilter=s==='heavy'?'heavy':'all';offset=0;show('words',true);break
case 'fav':if(W[i])toggle(W[i]);listWords();break
case 'favSaved':if(fav[i])toggle(fav[i]);listWords();break
case 'heartQ':if(g?.q){toggle(g.q.w);const on=liked(g.q.w);b.innerHTML=icon('heart',on);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Aus Heavy entfernen':'In Heavy speichern')}break
case 'back':{const origin=g?.origin||'home';if(g?.end){clearInterval(tick);clearTimeout(delay);g=null}else if(g){g.pausedAt=Date.now();if(origin==='words')wordFilter=g.originFilter}show(['home','words','games','chart','charts','cup','gear'].includes(origin)?origin:'home');break}
case 'resume':if(g){if(g.pausedAt){const paused=Date.now()-g.pausedAt;g.begin+=paused;g.q.at+=paused;delete g.pausedAt}draw()}break
case 'again':begin(...previous);break
case 'cat':begin('classic',i);break
case 'start':begin(s);break
case 'tour':case 'tourgo':case 'tourskip':case 'tourquit':case 'tourpick':case 'tourshare':cups?.click(a,s,b);break
case 'speak':say(g.q.w.en);break
case 'text':g.q.text=true;draw();break
case 'pick':mark(g.q.options[i]===g.q.ans);break
case 'pass':case 'fail':mark(a==='pass');break
case 'reveal':g.q.reveal=true;draw();break
case 'next':nextNew();break
case 'import':$('importNew')?.click();break
case 'backup':persist();window.wordcraftBackup.download();break
}
})
R.oninput=e=>{if(e.target.id==='find'){offset=0;listWords()}}
R.onchange=async e=>{
let el=e.target
if(el.dataset.k)P[el.dataset.k]=el.checked
if(el.id==='goalNew'){data.goal=Math.max(1,Math.min(5000,Math.round(+el.value)||100));el.value=data.goal}
if(el.id==='importNew'){try{
const x=window.wordcraftBackup.parse(JSON.parse(await el.files[0].text()));
if(confirm('Lokalen Lernstand mit dieser Sicherung ersetzen?')){window.wordcraftBackup.restore(x);location.reload()}
}catch{toast('Sicherung konnte nicht geladen werden.')}finally{el.value=''}return}

persist();style();if(el.dataset.k==='motion'&&P.look===1)show('gear',true)
}
R.onsubmit=e=>{
e.preventDefault();let form=new FormData(e.target)
if(e.target.id==='spell'){const norm=s=>s.trim().toLowerCase().replaceAll('’',"'");mark(norm(form.get('solution'))===norm(g.q.ans));return}
let en=form.get('en').trim(),de=form.get('de').trim(),cat=form.get('cat').trim()||'Eigene Wörter'
if(!en||!de||W.some(w=>key(w)===key({en,de})))return toast('Bitte ein neues vollständiges Wortpaar eingeben.')
W.unshift(make(en,de,cat));if(!cats.includes(cat))cats.push(cat);wordFilter='all';wordSearch='';offset=0;persist();show('words')
}
window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()})
show('home')
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>toast('Offline-Modus nicht verfügbar.'))
})()
