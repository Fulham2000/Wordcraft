/* Pitchword Palm Springs – Charts. Reads existing progress without migrating it. */
(function(){
'use strict';
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d);
const num=v=>Number.isFinite(+v)&&+v>=0?+v:0;
const arr=v=>Array.isArray(v)?v:[];
const fmt=v=>Math.round(num(v)).toLocaleString('de-AT');
const pct=(x,n)=>n?Math.round(x*100/n)+' %':'–';
const date=d=>validDate(d)?d.split('-').reverse().join('.'):'Datum nicht erfasst';
const duration=ms=>Number.isFinite(ms)&&ms>=0?(ms>=60000?Math.floor(ms/60000)+' min '+Math.floor(ms/1000%60)+' s':(ms/1000).toLocaleString('de-AT',{maximumFractionDigits:2})+' s'):'–';
const seenKey=w=>JSON.stringify([w.en.trim().toLowerCase(),w.de.trim().toLowerCase()]);
const timed=h=>[h.ms,h.wcMs460].find(x=>Number.isFinite(x)&&x>=0);
const series=(map,key)=>{if(!map.has(key))map.set(key,{n:0,ok:0,date:'',ms:0,timed:0});return map.get(key)};
function collect(prefs,seen){
 const words=data.words,byId=new Map(words.map(w=>[w.id,w]));
 const history=arr(data.history).filter(h=>h&&typeof h.ok==='boolean'&&validDate(h.date));
 const days=new Map(),topics=new Map(),wordsHistory=new Map(),directions=new Map(),weeks=new Map(),months=new Map();
 let t=0,ms=0,right=0,secondN=0,secondOk=0,comeback=0;
 const previous=new Map(),recovered=new Set();
 const inc=(r,h)=>{r.n++;r.ok+=+h.ok;if(h.date>r.date)r.date=h.date;const m=timed(h);if(m!==undefined){r.ms+=m;r.timed++}};
 for(const h of history){
   right+=+h.ok;inc(series(days,h.date),h);
   const w=byId.get(h.id),topic=w?.cat||'Unbekannt';inc(series(topics,topic),h);
   if(w)inc(series(wordsHistory,w.id),h);
   if(h.mode==='en'||h.mode==='en-de')inc(series(directions,'EN → DE'),h);
   if(h.mode==='de'||h.mode==='de-en')inc(series(directions,'DE → EN'),h);
   const day=new Date(h.date+'T12:00:00');inc(series(weeks,shiftDate(h.date,-((day.getDay()+6)%7))),h);inc(series(months,h.date.slice(0,7)),h);
   const m=timed(h);if(m!==undefined){t++;ms+=m}
   if(h.wcKind460==='second'||h.game==='errors'){secondN++;secondOk+=+h.ok}
   if(h.ok&&previous.get(h.id)===false)recovered.add(h.id);
   previous.set(h.id,h.ok);
 }
 comeback=recovered.size;
 const records=arr(prefs.charts).filter(x=>x&&typeof x.name==='string'&&Number.isFinite(x.score)&&Number.isFinite(x.n)&&x.n>0&&x.score>=0&&x.score<=x.n).map(x=>x.name==='Heartbeat'?{...x,name:'Heavy'}:x);
 const fromAttempts=(store,predicate,time)=>Object.values(store||{}).filter(a=>a&&predicate(a)&&arr(a.answers).length===20&&arr(a.questions).length===20).map(a=>({
   score:a.answers.reduce((n,x,i)=>n+(a.questions[i]?.options?.[x]?.ok===true?1:0),0),
   n:20,time:time(a),date:(Number.isFinite(a.finished456)&&a.finished456>0)?today(new Date(a.finished456)):(Number.isFinite(a.finished)&&a.finished>0)?today(new Date(a.finished)):(validDate(a.date)?a.date:''),name:''
 })).filter(r=>Number.isFinite(r.time)&&r.time>=0);
 const fast=fromAttempts(data.specialAttempts,a=>a.timed456===true,a=>Number.isFinite(a.elapsed456)?a.elapsed456/1000:NaN);
 const academy=fromAttempts(data.academy?.runs,a=>a.mode==='speed'&&a.finished,a=>(a.finished-a.started)/1000);
 const rankSpeed=(a,b)=>b.score-a.score||a.time-b.time||String(b.date).localeCompare(String(a.date));
 fast.sort(rankSpeed);academy.sort(rankSpeed);
 const survival=[...records.filter(r=>r.name==='Sudden Death'||r.name==='Survival').map(r=>({...r,right:r.score})),...arr(data.wc460?.survival).filter(r=>r&&Number.isFinite(r.right)&&r.right>=0)].sort((a,b)=>b.right-a.right||String(b.date||'').localeCompare(String(a.date||'')));
 const streaks=answerStreaks(history).ranking;
 const daily=[...days].sort((a,b)=>b[1].ok-a[1].ok||b[1].n-a[1].n||b[0].localeCompare(a[0]));
 const wordRows=words.map(w=>({w,n:num(w.ok)+num(w.bad),ok:num(w.ok),bad:num(w.bad),date:wordsHistory.get(w.id)?.date||'',seen:Math.max(num(seen?.[seenKey(w)]),num(w.ok)+num(w.bad))}));
 const known=wordRows.filter(r=>wordStatus(r.w)===3).sort((a,b)=>b.ok/b.n-a.ok/a.n||b.ok-a.ok||a.w.en.localeCompare(b.w.en));
 const played=wordRows.filter(r=>r.seen>0).sort((a,b)=>b.seen-a.seen||a.w.en.localeCompare(b.w.en));
 const errors=wordRows.filter(r=>r.bad>0).sort((a,b)=>b.bad-a.bad||b.bad/b.n-a.bad/a.n||a.w.en.localeCompare(b.w.en));
 const topTopics=[...topics].sort((a,b)=>b[1].n-a[1].n||a[0].localeCompare(b[0]));
 const status=[0,0,0,0];for(const w of words)status[wordStatus(w)]++;
 return {words,history,days,topics,wordsHistory,directions,weeks,months,t,ms,right,secondN,secondOk,comeback,records,fast,academy,survival,streaks,daily,known,played,errors,topTopics,status};
}
const empty='Noch keine Daten vorhanden.';
const msg=(s=empty)=>'<p class="note">'+E(s)+'</p>';
const metric=(value,label)=>'<div class="chart-metric"><div class="big">'+E(value)+'</div><small>'+E(label)+'</small></div>';
const info=(label,sub,value)=>'<div class="line chart-row"><span><strong>'+E(label)+'</strong>'+(sub?'<small>'+E(sub)+'</small>':'')+'</span><b>'+E(value)+'</b></div>';
const rank=(rows,map,limit=5)=>rows.length?rows.slice(0,limit).map((r,i)=>{
 const [name,sub,value]=map(r);
 return '<div class="line chart-ranking"><span class="rank-pos">'+String(i+1).padStart(2,'0')+'</span><span class="rank-label"><strong>'+E(name)+'</strong>'+(sub?'<small>'+E(sub)+'</small>':'')+'</span><b>'+E(value)+'</b></div>';
 }).join(''):msg();
const progress=(label,n,total,detail)=>'<div class="chart-progress"><div class="row"><strong>'+E(label)+'</strong><b>'+E(detail)+'</b></div><div class="track"><i style="width:'+Math.min(100,total?100*n/total:0)+'%"></i></div></div>';
const card=(title,body,sub='')=>'<section class="panel chart-card"><h2>'+E(title)+'</h2>'+(sub?'<p class="chart-sub">'+E(sub)+'</p>':'')+body+'</section>';
const fold=(label,content)=>'<details class="chart-extra"><summary>'+E(label)+'</summary>'+content+'</details>';
const group=(label,subtitle,count,body)=>'<details class="panel chart-group"><summary><span><strong>'+E(label)+'</strong><small>'+E(subtitle)+'</small></span><span class="chart-group-right">'+count+'<svg class="chart-chevron icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></span></summary><div class="chart-group-content">'+body+'</div></details>';
const compare=(rows,limit=7)=>rows.length?rows.slice(0,limit).map(([k,r])=>progress(validDate(k)?date(k):k,r.ok,r.n,pct(r.ok,r.n)+' · '+fmt(r.n)+' Antworten')).join(''):msg();
const speedRow=r=>[r.score+' / '+r.n+' richtig',date(r.date),duration(r.time*1000)];
const wordRow=(r,value)=>[r.w.en,r.w.de+(r.date?' · '+date(r.date):''),value];
let calendarOffset=0;
function calendar(days){
 const now=new Date(),d=new Date(now.getFullYear(),now.getMonth()+calendarOffset,1,12),y=d.getFullYear(),m=d.getMonth();
 const month=d.toLocaleDateString('de-AT',{month:'long',year:'numeric'}),start=(d.getDay()+6)%7,end=new Date(y,m+1,0).getDate();
 let total=0,active=0;
 let cells=['Mo','Di','Mi','Do','Fr','Sa','So'].map(s=>'<small>'+s+'</small>').join('')+'<span></span>'.repeat(start);
 for(let i=1;i<=end;i++){
   const k=today(new Date(y,m,i,12)),r=days.get(k),n=r?.n||0;if(n){active++;total+=n}
   cells+='<button type="button" class="calendar-day level'+(n>=100?4:n>=50?3:n>=20?2:n>0?1:0)+'" data-chart-day="'+k+'" title="'+E(date(k)+': '+n+' Antworten')+'" aria-label="'+E(date(k)+': '+n+' Antworten')+'">'+i+'</button>';
 }
 return '<div class="row calendar-header"><button class="chip" data-chart-month="-1" aria-label="Vorheriger Monat">‹</button><strong>'+E(month)+'</strong><button class="chip" data-chart-month="1" aria-label="Nächster Monat" '+(calendarOffset>=0?'disabled':'')+'>›</button></div><div class="chart-calendar">'+cells+'</div><p class="note" id="chart-calendar-info">'+active+' aktive Tage · '+fmt(total)+' Antworten</p><small>Farbintensität: 0 · 1–19 · 20–49 · 50–99 · ab 100</small>';
}
window.wordcraftChartCalendar=(container,delta)=>{
 calendarOffset=Math.min(0,calendarOffset+delta);
 const days=collect({charts:[]},{}).days;
 container.innerHTML=calendar(days);
};
window.wordcraftChartDay=(key)=>{
 const r=arr(data.history).filter(h=>h?.date===key&&typeof h.ok==='boolean');
 const el=document.getElementById('chart-calendar-info');if(el)el.textContent=date(key)+' · '+r.length+' Antworten · '+r.filter(h=>h.ok).length+' richtig';
};
window.wordcraftCharts=(prefs,seen)=>{
 const s=collect(prefs,seen),n=s.history.length,k=today(),goal=Math.max(1,num(data.goal)),todayRow=s.days.get(k)||{n:0,ok:0};
 const newest=[...s.days].sort((a,b)=>b[0].localeCompare(a[0]));
 const last7=Array.from({length:7},(_,i)=>{const key=shiftDate(k,i-6);return [key,s.days.get(key)||{n:0,ok:0}]});
 const last30=Array.from({length:30},(_,i)=>s.days.get(shiftDate(k,-i))||{n:0,ok:0});
 const sum=rows=>rows.reduce((r,x)=>({ok:r.ok+x.ok,n:r.n+x.n}),{ok:0,n:0});
 const w7=sum(last7.map(x=>x[1])),w30=sum(last30);
 const perfect=arr(data.perfect30Records451).filter(r=>r&&Number.isFinite(r.ms)&&r.ms>=0).sort((a,b)=>a.ms-b.ms);
 const hourglass=s.records.filter(r=>r.name==='The Hourglass'&&Number.isInteger(r.level)&&r.level>=1&&r.level<=17);
 const hourlyLevels=[...new Set(hourglass.map(r=>r.level))].sort((a,b)=>b-a);
 const hourlyRanks=hourlyLevels.map(level=>fold('Stufe '+level+'/17 · '+String(level+6).padStart(2,'0')+':00–'+String(level+7).padStart(2,'0')+':00',rank(hourglass.filter(r=>r.level===level).sort((a,b)=>b.score-a.score||num(a.time)-num(b.time)),r=>[r.score+' / '+r.n+' richtig',date(r.date)+(r.slot?' · '+r.slot:''),duration(r.time*1000)],5))).join('');
 const mistakes=s.history.filter(h=>h.mistakeMode===true),mistakesRight=mistakes.filter(h=>h.ok).length;
 const allGames=[...new Set(s.records.map(r=>r.name))].filter(name=>name!=='The Hourglass');
 const oldRanks=allGames.map(name=>'<h3>'+E(name)+'</h3>'+rank(s.records.filter(r=>r.name===name).sort((a,b)=>b.score-a.score||num(a.time)-num(b.time)),speedRow,15)).join('');
 const leaderboard=[
   card('The Fast Lane',rank(s.fast,speedRow)+fold('Harvard Speed Challenge · Top 5',rank(s.academy,speedRow)),'Top 5 · 20 Fragen · Treffer vor Zeit'),
   card('Survival',rank(s.survival,r=>['Richtige in Folge',date(r.date),fmt(r.right)]),'Top 5 · bis zum ersten Fehler'),
   card('Winning Streak',rank(s.streaks,r=>['Richtige in Folge',date(r.to)+(r.active?' · aktuell':''),fmt(r.n)])+fold('Perfect 30 · Top 5',rank(perfect,r=>['30 / 30 richtig',date(r.date),duration(r.ms)])),'Top 5 · reguläre Antworten'),
   card('Daily Records',rank(s.daily,([key,r])=>[date(key),fmt(r.n)+' Antworten',fmt(r.ok)+' richtig']),'Top 5 · nach richtigen Antworten'),
   card('Kryptonite',rank(s.errors,r=>wordRow(r,fmt(r.bad)+' Fehler')),'Top 5 · häufigste Fehler'),
   card('Most Played',rank(s.played,r=>wordRow(r,fmt(r.seen)+'×')),'Top 5 · Einblendungen, ältere Daten mindestens Antworten'),
   card('Mastered Words',rank(s.known,r=>wordRow(r,pct(r.ok,r.n))),'Top 5 · höchste Wiederholungsstufe'),
   card('Favourite Topics',rank(s.topTopics,([name,r])=>[name,date(r.date),fmt(r.n)+'×']),'Top 5 · meistgeübte Kategorien'),
   card('The Hourglass',(hourlyRanks||msg())+'<button class="chip" data-a="start:hourglass">Jetzt spielen</button>','Top 5 je Stufe · 10 Karten · Treffer vor Zeit')
 ].join('')+fold('Weitere Spielrekorde · Top 15',oldRanks||msg());
 const names=['Ungelernt','Unsicher','Gefestigt','Beherrscht'];
 const memory=retentionSnapshot(s.history,s.words);
 const performance=[
   card('Accuracy','<div class="chart-metric-grid">'+metric(pct(s.right,n),'Trefferquote')+metric(fmt(n),'Antworten')+metric(fmt(s.right),'Richtig')+metric(fmt(n-s.right),'Falsch')+'</div>'+fold('Übersetzungsrichtung',[...s.directions].map(([label,r])=>info(label,fmt(r.n)+' Antworten',pct(r.ok,r.n))).join('')||msg())),
   card('Vocabulary Mastery',names.map((label,i)=>progress(label,s.status[i],s.words.length,fmt(s.status[i])+' · '+pct(s.status[i],s.words.length))).join('')+msg(fmt(s.words.filter(w=>w.reviewDue&&w.reviewDue<=k).length)+' Wiederholungen fällig')+'<button class="chip" data-a="start:due">Fällige Wörter üben</button>'+fold('Langzeitgedächtnis',metric(pct(memory.right,memory.n),'Richtig nach mindestens 7 Tagen')+msg(fmt(memory.n)+' geprüfte Wörter'))),
   card('Never Asked',metric(fmt(s.status[0]),'Noch nie beantwortete Vokabeln')+progress('Anteil',s.status[0],s.words.length,pct(s.status[0],s.words.length))+'<button class="chip" data-a="start:fresh">Neue Wörter üben</button>'),
   card('Learning Curve',compare([...last7].reverse())+fold('Wochen & Monate','<h3>Wochen</h3>'+compare([...s.weeks].sort((a,b)=>b[0].localeCompare(a[0])),8)+'<h3>Monate</h3>'+compare([...s.months].sort((a,b)=>b[0].localeCompare(a[0])),12)),'Letzte sieben Tage · Trefferquote'),
   card('Topic Performance',s.topTopics.length?[...s.topTopics].sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n).map(([label,r])=>progress(label,r.ok,r.n,pct(r.ok,r.n)+' · '+fmt(r.n)+' Antworten')).join(''):msg(),'Schwächste Kategorien zuerst'),
   card('Second Chance',metric(pct(s.secondOk,s.secondN),'Trefferquote · Fehlertraining')+info('Richtige Wiederholungen','',fmt(s.secondOk)+' / '+fmt(s.secondN))+info('Comeback-Wörter','Nach einem dokumentierten Fehler wieder richtig',fmt(s.comeback))+fold('Mistake Mode',metric(pct(mistakesRight,mistakes.length),'Trefferquote in gemischten Runden')+info('Richtige Antworten','',fmt(mistakesRight)+' / '+fmt(mistakes.length))),'Explizit als Fehlertraining erfasste Antworten'),
   card('Reaction Time',metric(duration(s.t?s.ms/s.t:NaN),'Ø Antwortzeit')+msg(fmt(s.t)+' gemessene von '+fmt(n)+' Antworten. Einschließlich möglicher Pausen.'))
 ].join('');
 const hours=Array.from({length:24},(_,i)=>num(data.trainingHourTotals?.[i]?.[0]));
 const totalHours=hours.reduce((a,b)=>a+b,0),hourLabel=i=>String(i).padStart(2,'0')+':00–'+String(i+1).padStart(2,'0')+':00';
 const targetDays=[...s.days.values()].filter(r=>r.ok>=goal).length;
 const activeDays=s.days.size;
 const activity=[
   card('Learning Calendar','<div id="chart-calendar-body">'+calendar(s.days)+'</div>'),
   card('Prime Time',totalHours?hours.map((x,i)=>progress(hourLabel(i),x,totalHours,pct(x,totalHours)+' · '+fmt(x))).join(''):msg(),'Anteil der erfassten Antworten je Stunde'),
   card('Learning Balance',s.topTopics.length?s.topTopics.map(([label,r])=>progress(label,r.n,n,pct(r.n,n)+' · '+fmt(r.n))).join(''):msg(),'Verteilung der Antworten auf Kategorien'),
   card('Daily Madness',metric(fmt(todayRow.ok)+' / '+fmt(goal),'Heute richtig')+progress('Tagesziel',todayRow.ok,goal,pct(todayRow.ok,goal))+info('Ziel erreicht','Gemessen am aktuellen Tagesziel',fmt(targetDays)+' / '+fmt(activeDays)+' Lerntage')+info('Letzte 7 Tage',fmt(w7.n)+' Antworten',fmt(w7.ok)+' richtig')+info('Letzte 30 Tage',fmt(w30.n)+' Antworten',fmt(w30.ok)+' richtig')+fold('Medaillen', [30,50,100,500].map((threshold,i)=>info(['Bronze','Silber','Platin','Kryptonite'][i],'Tage mit mindestens '+threshold+' richtigen Antworten',fmt([...s.days.values()].filter(r=>r.ok>=threshold).length))).join('')+arr(data.streakMedals?.items).slice().reverse().map(r=>info('Rekordserie '+fmt(r.n),date(r.day),'')).join(''))),
   card('Training Time',metric(duration(s.t?s.ms:NaN),'Summe gemessener Antwortzeiten')+info('Ø je gemessenem Lerntag','',duration(s.t?s.ms/Math.max(1,[...s.days.values()].filter(d=>d.timed).length):NaN))+msg(fmt(s.t)+' zeitlich erfasste Antworten. Nicht die gesamte App-Nutzungszeit.'))
 ].join('');
 return (n?'':'<div class="panel chart-empty"><strong>Noch keine Daten</strong><p class="note">Nach deiner ersten Runde erscheinen hier Trefferquote, Lerntage und Rekorde.</p><button class="primary" data-a="start:daily">Erste Runde starten</button></div>')+'<div class="chart-overview panel"><div class="chart-metric-grid">'+metric(fmt(n),'Antworten')+metric(pct(s.right,n),'Trefferquote')+metric(fmt(activeDays),'Lerntage')+metric(fmt(s.status[3]),'Beherrscht')+'</div></div>'+group('The Leaderboards','Persönliche Bestleistungen',9,leaderboard)+group('Performance','Dein Lernfortschritt',7,performance)+group('Activity','Dein Lernverhalten',5,activity)+'<p class="note">Reguläre Vokabelantworten und gespeicherte Spielrekorde. Fehlende ältere Messwerte werden nicht geschätzt.</p>';
};
})();
