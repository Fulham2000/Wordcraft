/* One backup format for Pitchword and Classic; legacy files are accepted too. */
(function(){
 const keys={data:'vokabel-v1',fav:'wordcraft-heavy-favorites-v1',prefs:'wordcraft-springs-v1',seen:'wordcraft-presentations-v1',cups:'wordcraft-cups-v1',cupLevel:'wordcraft-cups-level-v1'};
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 const pair=w=>obj(w)&&typeof w.en==='string'&&w.en.trim()&&typeof w.de==='string'&&w.de.trim();
 const get=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(keys[k]))??fallback}catch{return fallback}};
 function parse(input){
  if(!obj(input))throw Error('format');
  const wrapped=own(input,'data'),raw=wrapped?input.data:input;
  if(!obj(raw)||!Array.isArray(raw.words)||!raw.words.length||!Array.isArray(raw.history)||!Array.isArray(raw.queue)||!Array.isArray(raw.extra)||!Number.isInteger(raw.goal)||raw.goal<1||raw.goal>5000)throw Error('data');
  if(!raw.words.every(w=>pair(w)&&typeof w.id==='string'&&/^[a-z0-9]+$/.test(w.id)&&['cat','ex','wrong'].every(k=>typeof w[k]==='string')&&count(w.ok)&&count(w.bad)&&(w.reviewLevel===undefined||Number.isInteger(w.reviewLevel)&&w.reviewLevel>=0&&w.reviewLevel<=5)&&(w.reviewDue==null||date(w.reviewDue)))||new Set(raw.words.map(w=>w.id)).size!==raw.words.length||!raw.history.every(h=>obj(h)&&typeof h.ok==='boolean'&&date(h.date))||![...raw.queue,...raw.extra].every(id=>typeof id==='string'))throw Error('words/history');
  const data={...raw};delete data.qualityBackup465;
  const legacy=raw.qualityBackup465;
  if(legacy!==undefined&&!obj(legacy))throw Error('legacy');
  const result={data};
  const fav=wrapped&&own(input,'fav')?input.fav:legacy?.favorites;
  const seen=wrapped&&own(input,'seen')?input.seen:legacy?.presentations;
  if(fav!==undefined){if(!Array.isArray(fav)||!fav.every(pair))throw Error('favorites');result.fav=fav.map(w=>({en:w.en,de:w.de,cat:typeof w.cat==='string'?w.cat:'Heavy'}))}
  if(seen!==undefined){if(!obj(seen)||!Object.values(seen).every(count))throw Error('presentations');result.seen=seen}
  if(wrapped&&own(input,'cups')){if(!obj(input.cups))throw Error('cups');result.cups=input.cups}
  if(wrapped&&own(input,'cupLevel')&&obj(input.cupLevel))result.cupLevel=input.cupLevel
  if(wrapped&&own(input,'prefs')){
   const p=input.prefs;
   if(!obj(p)||!Array.isArray(p.charts)||!p.charts.every(r=>obj(r)&&typeof r.name==='string'&&count(r.score)&&count(r.n)&&r.n>0&&r.score<=r.n&&Number.isFinite(r.time)&&r.time>=0&&date(r.date)))throw Error('charts');
   const prefs={charts:p.charts};
   for(const [k,allowed] of Object.entries({look:[0,1,2],len:[5,10,20,30],dir:[0,1,2],size:[0,1,2],mascot:['original','rebel'],themeEdition:[2]}))if(allowed.includes(p[k]))prefs[k]=p[k];
   for(const k of ['motion','auto','sound','voice','haptic','snow','mistake'])if(typeof p[k]==='boolean')prefs[k]=p[k];
   if(count(p.dialogHits))prefs.dialogHits=p.dialogHits;
   result.prefs=prefs;
  }
  return result;
 }
 function snapshot(){return {format:2,data,fav:get('fav',[]),prefs:{charts:[],...get('prefs',{})},seen:get('seen',{}),cups:get('cups',{}),cupLevel:get('cupLevel',{lvl:1,bonus:0})}}
 function download(){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));a.href=url;a.download='Pitchword-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
 function restore(snapshot){
  const entries=Object.entries(snapshot).filter(([k])=>own(keys,k)).map(([k,v])=>[keys[k],JSON.stringify(v)]);
  const old=entries.map(([key])=>[key,localStorage.getItem(key)]);
  try{for(const [key,value] of entries)localStorage.setItem(key,value)}
  catch(e){for(const [key,value] of old)try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}catch{}throw e}
 }
 window.wordcraftBackup={parse,snapshot,download,restore};
})();
