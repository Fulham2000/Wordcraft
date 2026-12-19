// Kopiert die Web-App aus dem Hauptordner nach www/ (webDir für die Android-App mit Capacitor).
// Die Webversion bleibt davon unberührt. Aufruf über npm run android:sync.
// Classic, Entwickler- und Testdateien sowie der Service Worker gehören nicht in die Android-App.
import {cpSync,mkdirSync,readdirSync,rmSync,statSync} from 'node:fs';
import {join,extname,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),out=join(root,'www');
const ext=new Set(['.html','.js','.css','.png','.svg','.webmanifest','.webp','.jpg']);
const skip=new Set(['classic.html','offline-ui-425.js','sentence-practice-425.js','theme-tests-434.js','pdf-import.mjs','pdf-pairs.mjs','sw.js',
 'rudi-approved-v37-180.png','scene.svg','still.svg','apple-touch-icon.png','wordcraft-home-sharp-180.png','wordcraft-home-sharp-192.png','mascot-180.png']);
rmSync(out,{recursive:true,force:true});mkdirSync(out);
let n=0;
for(const f of readdirSync(root)){const p=join(root,f);if(statSync(p).isFile()&&ext.has(extname(f))&&!skip.has(f)){cpSync(p,join(out,f));n++}}
console.log('www/ bereit:',n,'Dateien');
