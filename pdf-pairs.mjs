const clean=s=>s.replace(/[\u00AD\u200B]/g,'').replace(/\s+/g,' ').trim();
const solid=t=>t.str.trim();
function lineText(tokens){
 let out='',end=null,space=false;
 for(const t of tokens){if(!solid(t)){space=true;continue;}
  if(out&&(space||t.x-end>3)&&!out.endsWith(' ')&&!t.str.startsWith(' '))out+=' ';
  out+=t.str;end=t.x+t.w;space=false;
 }
 return clean(out);
}
function marked(text){
 const m=text.match(/^(.+?)\s*(?:\s*\|\s*|\t+|\s+[–—=]\s+|\s+-\s+)\s*(.+)$/u);
 return m?[m[1],m[2]]:null;
}
function header(a,b){
 return /^(englisch|english|vokabel|word|begriff)$/i.test(a)&&/^(deutsch|german|übersetzung|meaning|translation)$/i.test(b);
}
function clusters(page){
 const tokens=page.items.filter(t=>typeof t.str==='string'&&Number.isFinite(t.transform?.[4])&&t.str!=='').map(t=>({str:t.str,x:t.transform[4],y:t.transform[5],w:t.width||0})).sort((a,b)=>b.y-a.y||a.x-b.x);
 const lines=[];
 for(const t of tokens){let l=lines.at(-1);if(!l||Math.abs(l.y-t.y)>2){l={y:t.y,t:[]};lines.push(l);}l.t.push(t);}
 for(const l of lines)l.t.sort((a,b)=>a.x-b.x);
 const counts=[];
 for(const l of lines){const t=l.t.filter(solid);for(let i=1;i<t.length;i++){const gap=t[i].x-t[i-1].x-t[i-1].w;if(gap<11||t[i].x-t[0].x<40||t[i].x>page.width*.86)continue;
 let c=counts.find(x=>Math.abs(x.x-t[i].x)<5);if(!c){c={x:t[i].x,n:0};counts.push(c);}c.n++;
 }}
 return {lines,cut:counts.sort((a,b)=>b.n-a.n)[0],left:Math.min(...tokens.filter(solid).map(t=>t.x))};
}
export function parsePairs(pages){
 const result=[];let category='PDF-Import',last=null;
 for(const page of pages){const {lines,cut,left}=clusters(page);
  for(const l of lines){
   const full=lineText(l.t),t=l.t.filter(solid);
   if(!full)continue;
   if(/^(Redewendungen|Wörter und Wendungen)$/i.test(full)){category=full;last=null;continue;}
   if(/^(Englischvokabeln\s*·|Seite\s+\d+|\d+\s*\/\s*\d+$)/i.test(full)){continue;}
   if(/^[A-Z]$/.test(full)&&t[0].x<left+12){last=null;continue;}
   let pair=null;
   if(cut?.n>=2){
    let idx=t.findIndex(x=>Math.abs(x.x-cut.x)<6);
    if(idx>0){const prev=t[idx-1];if(t[idx].x-prev.x-prev.w>4){const x=t[idx].x;pair=[lineText(l.t.filter(v=>v.x<x-1)),lineText(l.t.filter(v=>v.x>=x-1))];}}
    if(!pair&&idx===0&&last&&t[0].x>left+40){last.de=clean(last.de+' '+full);continue;}
    if(!pair&&idx===-1&&last&&t[0].x<left+12&&t.every(v=>v.x+v.w<cut.x-5)&&/^[a-z(]/.test(full)&&full.length<60){
     last.en=clean(last.en+' '+full);continue;
    }
   }
   if(!pair)pair=marked(full);
   if(!pair){last=null;continue;}
   const [en,de]=pair.map(clean);
   if(!en||!de||en.length>230||de.length>1200||!/[A-Za-z]/.test(en)||!/[A-Za-zÄÖÜäöüß]/.test(de)||header(en,de)){last=null;continue;}
   last={en,de,cat:category,selected:true};result.push(last);
  }
 }
 return result;
}
