// Prüft die Wortkarten unter src/content: Pflichtfelder, doppelte IDs/Begriffe und Anzahl je Kategorie.
// Aufruf: node scripts/check-content.mjs  (Exit 1 bei Fehlern; zu wenige Karten sind in Phase 1 nur eine Warnung)
import {readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=join(dirname(fileURLToPath(import.meta.url)),'..','src','content');
const {categories,TARGET_PER_CATEGORY}=await import(join(dir,'categories.js'));
const need=['id','cat','en','de','ex','exDe','level','register'];
let errors=0,warn=0,total=0;const ids=new Set(),terms=new Map();
for(const c of categories){
 const cards=JSON.parse(readFileSync(join(dir,c.id+'.json'),'utf8'));total+=cards.length;
 for(const k of cards){
  for(const f of need)if(k[f]===undefined||k[f]==='')console.error(`FEHLT ${c.id}: ${k.id||'?'} ohne ${f}`),errors++;
  if(k.cat!==c.id)console.error(`FALSCHE KATEGORIE ${k.id}: ${k.cat}`),errors++;
  if(ids.has(k.id))console.error(`DOPPELTE ID ${k.id}`),errors++;ids.add(k.id);
  const t=String(k.en).toLowerCase();if(terms.has(t))console.error(`DOPPELT "${k.en}" in ${terms.get(t)} und ${c.id}`),errors++;terms.set(t,c.id);
 }
 if(cards.length<TARGET_PER_CATEGORY)console.warn(`Hinweis ${c.id}: ${cards.length}/${TARGET_PER_CATEGORY} Karten`),warn++;
}
console.log(`${categories.length} Kategorien, ${total} Karten, ${errors} Fehler, ${warn} Hinweise`);
process.exit(errors?1:0);
