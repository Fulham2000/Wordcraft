(function(){
const R=$('studio'),D=$('dock'),H=data.history,W=data.words,F='wordcraft-heavy-favorites-v1',K='wordcraft-springs-v1'
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const P={look:0,len:10,dir:0,motion:true,auto:false,sound:false,voice:false,haptic:true,size:0,charts:[],...read(K,{})}
let fav=read(F,[]),page='home',pane=0,group=0,g,tick,delay,msg,ctx,offset=0
const icons={
 home:'M3 10L12 3 21 10V21H15V14H9V21H3Z',heart:'M12 21C9 18 2 14 2 8A5 5 0 0 1 12 7A5 5 0 0 1 22 8Q22 13 12 21Z',cup:'M6 3H18V9A6 6 0 0 1 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V20M7 21H17',chart:'M4 20V12M12 20V4M20 20V8',gear:'M3 7H8M12 7H21M3 17H13M17 17H21M12 7A2 2 0 1 1 8 7A2 2 0 1 1 12 7M17 17A2 2 0 1 1 13 17A2 2 0 1 1 17 17',play:'M6 3L21 12 6 21Z',back:'M20 12H4M11 5L4 12 11 19',arrow:'M4 12H20M13 5L20 12 13 19',sound:'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 4Q26 12 19 20'}
const icon=(k,on=false)=>`<svg class="icon" viewBox="0 0 24 24" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const nav=[['home','Home'],['heart','Heartbeat'],['cup','Loot'],['chart','Brain Check'],['gear','Optionen']]
const games={
 daily:['Daily Five','Fünf Karten aus Fehlern, Wiederholungen und neuen Ausdrücken'],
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
const bar=(n,max)=>`<div class="track"><i style="width:${Math.min(100,n*100/Math.max(1,max))}%"></i></div>`
const btn=(a,t,c='chip')=>`<button class="${c}" data-a="${a}">${t}</button>`
const line=(a,t,s='',end=icon('arrow'))=>btn(a,`<span><strong>${E(t)}</strong><small>${E(s)}</small></span>${end}`,'line')
const tile=(a,k,t,s)=>btn(a,`${typeof k==='string'?icon(k):`<i class="shape s${k%5}"></i>`}<span><b>${E(t)}</b><small>${E(s)}</small></span>`,'block')
const tabs=(list,a,n)=>`<div class="tabs">${list.map((x,i)=>btn(a+':'+i,x,i===n?'on':'')).join('')}</div>`
const title=t=>`<div class="row"><h1>${t}</h1>${btn('home','Home')}</div>`
const note=t=>`<p class="note">${E(t)}</p>`
function toast(t){clearTimeout(msg);$('toast').textContent=t;msg=setTimeout(()=>$('toast').textContent='',2900)}
function persist(){try{localStorage.setItem(K,JSON.stringify(P));localStorage.setItem(F,JSON.stringify(fav));save();if(!storageOK)throw Error()}catch{toast('Speicher voll. Bitte Lernstand sichern.')}}
function style(){document.body.dataset.look=P.look;document.body.classList.toggle('still',!P.motion);document.body.style.fontSize=[16,18,20][P.size]+'px'}
function home(){
return `<section class="row" style="background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 10px;flex-wrap:wrap;gap:8px"><svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><circle cx="23" cy="16" r="14" fill="#ff6738"/><path fill="#11857c" d="M1 29H39Q20 49 1 29"/><path fill="#163a37" d="M9 31Q16 22 13 12Q8 14 4 22Q2 14 10 10Q5 9 0 13Q3 5 12 7Q11 3 6 1Q14 0 16 7Q22 1 29 6Q22 6 18 10Q27 10 27 19Q22 13 16 13Q19 22 14 31Z"/></svg><div style="flex:1;min-width:105px"><h1 style="font-size:1.13em">${g?'Weiter?':'Quick Spin'}</h1><small style="font-size:.75em">${g?g.n+' von '+g.ids.length+' Karten':+P.len+' Karten · dein Mix'}</small></div>${btn(g?'resume':'start:mix',g?'Fortsetzen':'Starten','chip on')}</section>
<button class="strip full" data-a="cup">Tagesziel ${bar(day(),data.goal)}${day()} / ${+data.goal}</button>
<div class="grid power">${tile('games','play','Playground','Mini-Games')}${tile('charts','cup','Charts','Bestleistungen')}</div>
${line('start:daily','Daily Five','5 Karten · Fehler, Wiederholung, Neues','<i class="shape s1"></i>')}
<div class="row"><h2>Deine Themen</h2>${btn('words','Alle '+W.length)}</div>
${tabs(groups,'group',group)}<div class="grid">${cats.map((c,i)=>{const a=W.filter(w=>w.cat===c);return !group||section(c)===group?tile('cat:'+i,i,c,a.filter(w=>w.ok||w.bad).length+' / '+a.length+' geübt'):''}).join('')}</div>
<h2>Mehr üben</h2>${line('start:errors','Second Chance','Zuletzt falsch beantwortet')}${line('start:due','Smart Repetition','Heute fällige Wiederholungen')}<a class="line" href="classic.html?view=tests">Harvard & The League ${icon('arrow')}</a>`
}
const savedWords=()=>fav.map(f=>W.find(w=>key(w)===key(f))||{...f,ephemeral:true})
function heart(){return title('Heartbeat')+note('Heavy · Deine Lieblingswörter')+(fav.length?btn('start:fav','Favoriten üben','primary')+fav.map((w,i)=>line('del:'+i,w.en,w.de,icon('heart',true))).join(''):note('Tippe auf das Herz einer Fragekarte, um sie hier zu sammeln.'))}
function loot(){
let best=0,n=0;H.forEach(a=>{n=a.ok?n+1:0;best=Math.max(best,n)})
return title('Loot')+`<div class="panel"><div class="kicker">Heute richtig</div><div class="big">${day()} / ${+data.goal}</div>${bar(day(),data.goal)}${note('Beste Serie · '+best+' richtige Antworten')}</div><h2>Tagesmedaillen</h2>`+[[30,'Bronze'],[50,'Silber'],[100,'Platin'],[500,'Kryptonite']].map(([m,t],i)=>`<div class="line"><i class="shape s${i}"></i><b>${t}</b>${bar(day(),m)}${day()>=m?'✓':m}</div>`).join('')+line('charts','Charts','Deine Runden mit Datum')
}
function brain(){
let wrong=[...W].filter(w=>w.bad).sort((a,b)=>b.bad-a.bad).slice(0,8)
return title('Brain Check')+`<div class="panel"><div class="kicker">Trefferquote</div><div class="big">${H.length?Math.round((hits()+(P.dialogHits||0))*100/H.length)+' %':'–'}</div>${hits()} von ${H.length} Antworten richtig</div><h2>Lernstatus</h2>`+['Neu','In Arbeit','Sicher','Gemeistert'].map((l,i)=>{let n=W.filter(w=>wordStatus(w)===i).length;return `<div class="line">${l}${bar(n,W.length)}${n}</div>`}).join('')+line('start:due','Heute fällig',W.filter(due).length+' Karten')+line('start:fresh','Noch nie gefragt')+`<h2>Kryptonite</h2>`+(wrong.length?wrong.map(w=>line('start:errors',w.en,w.de,+w.bad+' ×')).join(''):note('Noch keine Fehler.'))+`<a class="line" href="classic.html?view=statistik">Alle Statistiken ${icon('arrow')}</a>`
}
function options(){
const choose=(k,t,items)=>`<h2>${t}</h2>`+tabs(items,'opt:'+k,P[k])
const toggle=(k,t)=>`<label class="line">${t}<input type="checkbox" data-k="${k}" ${P[k]?'checked':''}></label>`
return title('Optionen')+tabs(['Look','Lernen','Töne','App'],'pane',pane)+[
choose('look','Farbwelt',['Palm Springs','Bauhaus','Nachts'])+choose('size','Schrift',['Normal','Groß','XL'])+toggle('motion','Animationen'),
choose('dir','Abfragerichtung',['EN → DE','DE → EN','Mix'])+'<h2>Rundenlänge</h2>'+tabs([5,10,20,30],'len',[5,10,20,30].indexOf(P.len))+toggle('auto','Bei Treffern automatisch weiter')+`<label class="line">Tagesziel<input id="goalNew" type="number" min="1" max="5000" value="${+data.goal}" style="width:100px"></label>`,
toggle('voice','Englisch vorlesen')+toggle('sound','Antworttöne')+toggle('haptic','Vibration, wenn unterstützt')+line('sample','Stimme testen','Keep it up!',icon('sound')),
'<h2>Wordcraft · Palm Springs</h2>'+note('Lernstand und Favoriten werden auf diesem Gerät gespeichert.')+line('words','Wortschatz',W.length+' Karten')+line('backup','Sicherung herunterladen','Wörter, Lernstand, Favoriten und Charts')+'<label class="line">Sicherung laden<input hidden type="file" id="importNew" accept=".json">'+icon('arrow')+'</label><a class="line" href="classic.html">Wordcraft Classic '+icon('arrow')+'</a>'
][pane]
}
function charts(){return title('Charts')+note('Die besten 15 Runden pro Spiel. Bei Gleichstand zählt die kürzere Zeit.')+(P.charts.length?[...new Set(P.charts.map(r=>r.name))].map(name=>'<h2>'+E(name)+'</h2>'+P.charts.filter(r=>r.name===name).map((r,i)=>`<div class="line"><b>${i+1}. ${+r.score} / ${+r.n}</b><p>${E(r.date).split('-').reverse().join('.')} · ${+r.time} s</p></div>`).join('')).join(''):note('Schließe eine Runde ab, um deinen ersten Eintrag zu sehen.'))+btn('games','Zum Playground','primary')}
function show(p,stay=false){
clearTimeout(delay);clearInterval(tick);window.speechSynthesis?.cancel();page=p;style()
R.className='';D.hidden=false
D.innerHTML=nav.map(([a,t])=>btn(a,icon(a)+t,p===a?'on':'')).join('')
R.innerHTML=`<header>${btn('home','<i class="mark"></i>Wordcraft','logo')}${btn('cup',(hits()*10).toLocaleString('de')+' XP','xp')}</header>`+({home,heart,cup:loot,chart:brain,gear:options,charts,games:()=>title('Playground')+Object.entries(games).map(([m,[t,s]],i)=>line('start:'+m,t,s,`<i class="shape s${i}"></i>`)).join(''),words:()=>title('Wortschatz')+`<div class="row" style="margin:15px 0"><input placeholder="Englisch oder Deutsch" class="full" id="find">${btn('add','+ Neu')}</div><div id="results"></div>`,add:()=>title('Neue Karte')+`<form id="newWord" class="panel"><input class="full" required placeholder="Englisch" name="en"><input class="full" required placeholder="Deutsch" name="de"><input class="full" placeholder="Kategorie" name="cat"><button class="primary">Speichern</button></form>`})[p]()
if(p==='words')listWords()
if(p==='home'||p==='gear')R.querySelectorAll('.tabs .on').forEach(el=>{el.parentElement.scrollLeft=Math.max(0,el.offsetLeft-el.parentElement.offsetLeft-50)})
if(!stay)window.scrollTo(0,0)
}
function listWords(){let s=$('find').value.trim().toLowerCase(),a=W.filter(w=>(w.en+' '+w.de).toLowerCase().includes(s));$('results').innerHTML=note(a.length+' Treffer')+a.slice(0,offset+30).map(w=>line('fav:'+W.indexOf(w),w.en,w.de,icon('heart',liked(w)))).join('')+(a.length>offset+30?btn('more','Mehr anzeigen','primary'):'')}
const due=w=>w.reviewDue&&w.reviewDue<=today(),ago=n=>shiftDate(today(),-n)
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
function begin(m,cat){
let pool=cat!==undefined?W.filter(w=>w.cat===cats[cat]):candidates(m)
if(m==='talk')pool=dialogs.map(([en,de,wrong],i)=>({en,de,wrong,id:'dialog-'+i,cat:'Talk Back'}))
if(!pool.length)return toast('Noch keine passenden Karten. Übe zuerst eine andere Runde.')
let amount=({daily:5,bonus:1,death:pool.length,rush:pool.length})[m]||P.len
let ids=(m==='daily'?pool:shuffle(pool)).slice(0,amount)
let name=cat!==undefined?cats[cat]:games[m]?.[0]||({fav:'Heartbeat',due:'Smart Repetition',errors:'Second Chance'})[m]
previous=[m,cat];g={name,m,cat,ids,i:0,n:0,correct:0,combo:0,begin:Date.now(),end:m==='rush'?Date.now()+60000:0,id:uid()}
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
let k=['mix','death'].includes(m)?shuffle(['classic','flip','fake'])[0]:['fake','listen','gap','talk','spell','recall','flip'].includes(m)?m:P.dir===1||P.dir===2&&Math.random()<.5?'flip':'classic'
let flip=['flip','gap','spell'].includes(k)
let ans=flip?w.en:w.de,prompt=flip?w.de:w.en
let other=x=>x.en.toLowerCase()!==w.en.toLowerCase()&&x.de.toLowerCase()!==w.de.toLowerCase()
let decoy=shuffle(W.filter(x=>x.cat===w.cat&&other(x)))[0]||W.find(other)
let bad=flip?decoy.en:w.wrong&&w.wrong.toLowerCase()!==w.de.toLowerCase()?w.wrong:decoy.de
if(k==='gap'){let n=w.ex.toLowerCase().indexOf(w.en.toLowerCase());prompt=w.ex.slice(0,n)+' ___ '+w.ex.slice(n+w.en.length)}
if(k==='spell'){let match=w.en.match(/[a-z]{3,}/i);prompt=w.de+' · '+w.en.replace(match[0],match[0][0]+' _'.repeat(match[0].length-1))}
if(k==='fake'){prompt='Welches Paar ist falsch?';ans=w.en+' — '+bad;bad=w.en+' — '+w.de}
g.q={w,k,prompt,ans,options:shuffle([ans,bad]),at:Date.now()}
draw()
if(k==='listen'||P.voice&&['classic','talk'].includes(k))say(w.en)
}
function draw(){
clearInterval(tick);clearTimeout(delay);if(g.end&&Date.now()>=g.end)return finish()
page='quiz';D.hidden=true;R.className='quiz'
let {w,k,prompt,options,ok,reveal,text}=g.q
let done=ok!==undefined
let label={classic:'Englisch → Deutsch',flip:'Deutsch → Englisch',spell:'Englisch eintippen',gap:'Fill the Gap',fake:'Spot the Fake',listen:'Hören',recall:'Selbst übersetzen',talk:'Talk Back'}[k]
R.innerHTML=`<header>${btn('back',icon('back'),'')}<b>${E(g.name)}</b><strong id="counter">${g.i+1} / ${g.ids.length}</strong></header><div class="row">${bar(g.n,g.ids.length)}<b>× ${g.combo}</b></div>
<section class="question"><div class="row"><div class="kicker">${label}</div>${k==='talk'?'':btn('heartQ',icon('heart',liked(w)),'round')}</div>
<h1 class="${prompt.length>29?'long':''}">${done?E(w.en):k==='listen'&&!text?btn('speak',icon('sound')+' Anhören') :E(prompt)}</h1>
<div class="row"><small>${E(w.cat)}</small>${k==='listen'&&!text&&!done?btn('text','Als Text'):done||!['spell','gap','flip'].includes(k)?btn('speak',icon('sound'),'round'):''}</div></section>`+
(done?`<div class="panel feedback" role="status"><b><i class="${ok?'win':'miss'}"></i>${ok?'Richtig!':'Lösung'}</b><h2>${E(w.de)}</h2>${w.ex?note(w.ex):''}</div>`+btn('next',g.i===g.ids.length-1||!ok&&g.m==='death'?'Ergebnis':'Weiter '+icon('arrow'),'primary'):k==='recall'?reveal?`<div class="panel">${E(w.de)}</div><div class="grid">${btn('fail','Noch üben','primary')}${btn('pass','Gewusst','primary')}</div>`:btn('reveal','Lösung aufdecken','primary'):k==='spell'?'<form id="spell"><input class="full" name="solution" required placeholder="Ganzes englisches Wort" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="primary">Prüfen</button></form>':options.map((s,i)=>btn('pick:'+i,`<i>${'AB'[i]}</i>${E(s)}`,'choice')).join(''))
R.querySelector('header button').ariaLabel='Zurück'
R.querySelector('[data-a=heartQ]')?.setAttribute('aria-label','Favorit')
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
H.push({id:w.id,ok,date:today(),sessionId:g.id,sessionTarget:g.ids.length,mode:k==='flip'?'de-en':'en-de',ms:Date.now()-at})
noteTrainingHour(ok);medalForAnswer(ok,today());persist()
}
sound(ok);draw()
}
function nextNew(){if(!g||g.q.ok===undefined)return;clearTimeout(delay);g.i++;if(g.m==='death'&&!g.q.ok)return finish();ask()}
function finish(){
clearInterval(tick);clearTimeout(delay);window.speechSynthesis?.cancel()
let n=g.n,r={name:g.name,score:g.correct,date:today(),time:Math.min(g.end?60:Infinity,Math.round((Date.now()-g.begin)/100)/10),n}
if(n){P.charts=[...P.charts,r].sort((a,b)=>b.score-a.score||a.time-b.time).filter((x,i,a)=>a.slice(0,i).filter(y=>y.name===x.name).length<15);noteCompletedTest();persist()}
g=null;page='result';D.hidden=false;R.className=''
R.innerHTML=title('Ergebnis')+`<div class="panel feedback"><div class="kicker">${E(r.name)}</div><div class="big">${r.score} / ${n}</div>${bar(r.score,n)}${note(r.time+' Sekunden · '+(n-r.score)+' Fehler')}</div>`+btn('again','Noch einmal','primary')+line('charts','Charts')+line('games','Playground')
window.scrollTo(0,0)
}
function toggle(w){fav=liked(w)?fav.filter(x=>key(x)!==key(w)):[{en:w.en,de:w.de,cat:w.cat},...fav];persist()}
document.addEventListener('click',ev=>{
let b=ev.target.closest('[data-a]');if(!b)return
let [a,s,v]=b.dataset.a.split(':'),i=+s
if(nav.some(([k])=>a===k)||['charts','games','words','add'].includes(a)){offset=0;show(a);return}
switch(a){
case 'group':group=i;show('home',true);break
case 'pane':pane=i;show('gear');break
case 'opt':P[s]=+v;persist();show('gear',true);break
case 'len':P.len=[5,10,20,30][i];persist();show('gear',true);break
case 'sample':say('Keep it up!');break
case 'more':offset+=30;listWords();break
case 'del':fav.splice(i,1);persist();show('heart',true);break
case 'fav':toggle(W[i]);listWords();break
case 'heartQ':toggle(g.q.w);b.innerHTML=icon('heart',liked(g.q.w));break
case 'back':if(g.end){clearInterval(tick);clearTimeout(delay);g=null;show('games');break}show('home');break
case 'resume':draw();break
case 'again':begin(...previous);break
case 'cat':begin('classic',i);break
case 'start':begin(s);break
case 'speak':say(g.q.w.en);break
case 'text':g.q.text=true;draw();break
case 'pick':mark(g.q.options[i]===g.q.ans);break
case 'pass':case 'fail':mark(a==='pass');break
case 'reveal':g.q.reveal=true;draw();break
case 'next':nextNew();break
case 'backup':{let link=document.createElement('a');link.download='Wordcraft-'+today()+'.json';link.href=URL.createObjectURL(new Blob([JSON.stringify({data,fav,prefs:P})],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);break}
}
})
R.oninput=e=>{if(e.target.id==='find'){offset=0;listWords()}}
R.onchange=async e=>{
let el=e.target
if(el.dataset.k)P[el.dataset.k]=el.checked
if(el.id==='goalNew'){data.goal=Math.max(1,Math.min(5000,Math.round(+el.value)||100));el.value=data.goal}
if(el.id==='importNew'){try{
let x=JSON.parse(await el.files[0].text())
if(!Array.isArray(x.data.words)||!x.data.words.length||!x.data.words.every(w=>typeof w.en==='string'&&typeof w.de==='string')||!Array.isArray(x.data.history)||!Array.isArray(x.fav)||!Array.isArray(x.prefs.charts))throw Error()
if(confirm('Lokalen Lernstand mit dieser Sicherung ersetzen?')){localStorage.setItem('vokabel-v1',JSON.stringify(x.data));localStorage.setItem(K,JSON.stringify(x.prefs));localStorage.setItem(F,JSON.stringify(x.fav));location.reload()}
}catch{toast('Sicherung konnte nicht geladen werden.')}return}
persist();style()
}
R.onsubmit=e=>{
e.preventDefault();let form=new FormData(e.target)
if(e.target.id==='spell'){const norm=s=>s.trim().toLowerCase().replaceAll('’',"'");mark(norm(form.get('solution'))===norm(g.q.ans));return}
let en=form.get('en').trim(),de=form.get('de').trim(),cat=form.get('cat').trim()||'Eigene Wörter'
if(!en||!de||W.some(w=>key(w)===key({en,de})))return toast('Bitte ein neues vollständiges Wortpaar eingeben.')
W.unshift(make(en,de,cat));if(!cats.includes(cat))cats.push(cat);persist();show('words')
}
window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()})
show('home')
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>toast('Offline-Modus nicht verfügbar.'))
})()