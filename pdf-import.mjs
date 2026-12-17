import {parsePairs} from './pdf-pairs.mjs';
const $=id=>document.getElementById(id);
const dlg=$('pdf-import-dialog'),fileInput=$('vocab-pdf-file'),status=$('pdf-read-status'),preview=$('pdf-preview'),list=$('pdf-pair-list'),pager=$('pdf-page'),commit=$('pdf-save-pairs'),cat=$('pdf-pair-category');
const pageSize=20;let rows=[],page=0,job=0,loadingTask=null;
function reset(){
 ++job;loadingTask?.destroy().catch(()=>{});loadingTask=null;rows=[];page=0;fileInput.value='';cat.value='';status.textContent='';preview.hidden=true;
}
document.addEventListener('click',e=>{if(e.target.closest('[data-open-pdf-import]')){reset();dlg.showModal();}});
dlg.addEventListener('close',reset);
function counts(){commit.disabled=!rows.some(x=>x.selected&&x.en.trim()&&x.de.trim());commit.textContent='Übernehmen ('+rows.filter(x=>x.selected&&x.en.trim()&&x.de.trim()).length+')';}
function draw(){
 const pages=Math.ceil(rows.length/pageSize);
 pager.textContent=(page+1)+' / '+pages;
 $('pdf-prev-page').disabled=page===0;$('pdf-next-page').disabled=page+1===pages;
 list.replaceChildren();
 for(const [i,row] of rows.slice(page*pageSize,(page+1)*pageSize).entries()){
  const wrap=document.createElement('div');wrap.className='pdf-pair-row';
  const keep=document.createElement('input');keep.type='checkbox';keep.checked=row.selected;keep.setAttribute('aria-label','Karte '+(page*pageSize+i+1)+' übernehmen');
  keep.addEventListener('change',()=>{row.selected=keep.checked;counts();});wrap.append(keep);
  for(const [key,label,max] of [['en','Englisch',230],['de','Deutsch',1200]]){
   const el=document.createElement('textarea');el.rows=2;el.maxLength=max;el.value=row[key];el.setAttribute('aria-label',label+' '+(page*pageSize+i+1));
   el.addEventListener('input',()=>{row[key]=el.value;counts();});wrap.append(el);
  }
  list.append(wrap);
 }
 counts();
}
$('pdf-prev-page').onclick=()=>{page--;draw();};
$('pdf-next-page').onclick=()=>{page++;draw();};
fileInput.onchange=async()=>{
 const file=fileInput.files[0];if(!file)return;
 const token=++job;loadingTask?.destroy().catch(()=>{});loadingTask=null;
 rows=[];page=0;preview.hidden=true;status.textContent='PDF wird gelesen …';
 try{
  if(file.size>10*1024*1024)throw Error('Das PDF ist größer als 10 MB.');
  if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf')throw Error('Bitte wähle eine PDF-Datei aus.');
  const bytes=new Uint8Array(await file.arrayBuffer());if(token!==job)return;
  if(!new TextDecoder().decode(bytes.subarray(0,1024)).includes('%PDF-'))throw Error('Diese Datei ist kein lesbares PDF.');
  const pdf=await import('./vendor/pdf.min.mjs');if(token!==job)return;
  pdf.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',import.meta.url).href;
  const task=pdf.getDocument({data:bytes,isEvalSupported:false,useSystemFonts:false,disableFontFace:true});
  loadingTask=task;
  task.onPassword=()=>{if(token===job){status.textContent='Das PDF ist passwortgeschützt. Bitte wähle eine ungeschützte Kopie.';}task.destroy().catch(()=>{});};
  const doc=await task.promise;
  if(doc.numPages>100)throw Error('Bitte teile das PDF in Abschnitte mit maximal 100 Seiten.');
  const pages=[];let units=0;
  for(let n=1;n<=doc.numPages;n++){
   if(token!==job)return;
   if(n%5===1)status.textContent='Seite '+n+' von '+doc.numPages+' wird gelesen …';
   const p=await doc.getPage(n);const items=(await p.getTextContent()).items;
   units+=items.length;if(units>300000)throw Error('Das PDF enthält zu viel Text. Bitte teile es in kleinere Abschnitte.');
   pages.push({width:p.getViewport({scale:1}).width,items});p.cleanup();
  }
  if(token!==job)return;
  rows=parsePairs(pages);
  if(!rows.length)throw Error('Keine Wortpaare gefunden. Verwende ein PDF mit auswählbarem Text, Englisch und Deutsch nebeneinander oder mit „|“ getrennt. Reine Scans kann die App nicht lesen.');
  if(rows.length>1500)throw Error('Mehr als 1.500 Paare erkannt. Bitte teile das PDF in kleinere Abschnitte.');
  status.textContent=rows.length+' Paare erkannt. Prüfe oder bearbeite sie vor dem Übernehmen.';
  preview.hidden=false;draw();
 }catch(e){if(token===job&&!status.textContent.includes('passwortgeschützt'))status.textContent=e.name==='TypeError'?'PDF-Leser nicht verfügbar. Öffne die App online und versuch es noch einmal.':(e?.name==='InvalidPDFException'?'Dieses PDF lässt sich nicht lesen.':e.message||'PDF konnte nicht gelesen werden.');}
 finally{if(token===job){loadingTask?.destroy().catch(()=>{});loadingTask=null;}}
};
commit.onclick=()=>{
 try{
  const result=window.rudiPDFCommit(rows.filter(x=>x.selected),cat.value);
  const msg=result.added+' neue Karten übernommen. '+result.skipped+' doppelte oder leere Einträge übersprungen.';
  status.textContent=msg;preview.hidden=true;rows=[];fileInput.value='';
 }catch{status.textContent='Speichern nicht möglich. Deine vorhandenen Karten sind unverändert.';}
};
