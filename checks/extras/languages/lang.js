/* Happy in other languages: one English master in, one page per language out.
   node lang.js list  <in.html> <units.json>                     every English text as a whole sentence
   node lang.js build <in.html> <out.html> <dict.json> [lang]    dict = {"English":"translation"}; "BLOCK::English" wins inside that block
   A text with code inside is ONE unit: "{1} left you a note". The translation may move {1}; {-1} says: left out on purpose.
   <b>, <i>, <br> stay inside the sentence; a tag with attributes shows as <b#1>. Needs acorn, acorn-walk, parse5. */
const fs=require('fs'),p5=require('parse5'),ac=require('acorn'),wk=require('acorn-walk');
const [,,MODE,inp,outp,dictF,LANG='hi']=process.argv;const PT=JSON.parse(fs.readFileSync(require('path').join(__dirname,process.env.PATCH||'patch.json'),'utf8')),MAIN=!process.env.PATCH;/* PATCH=patch-calm.json for a page that is not the main one */
const swap=(t,l)=>{for(const [a,b0,n] of l){const b=b0.replace(/%L/g,()=>LANG);const c=t.split(a).length-1;if(c!==n)throw Error('patch.json: found '+c+' instead of '+n+': '+a);t=t.split(a).join(b)}return t};
const src=swap(fs.readFileSync(inp,'utf8'),PT.pre);const D=MODE==='build'?JSON.parse(fs.readFileSync(dictF,'utf8')):null;
const SKIPJS=/^(sfwJs)$/;                       /* the safety words are in all languages already */
const units=new Map(),edits=[],miss=new Map();let blk='HTML',hits=0;
const dec=k=>k.replace(/\\u\{([0-9a-f]+)\}/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/\\u([0-9a-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\(['"`])/g,'$1').replace(/&nbsp;|\u00a0/g,' ').replace(/&amp;/g,'&').replace(/&hellip;/g,'…').replace(/&rsquo;/g,'’').replace(/&middot;/g,'·').replace(/\\?\n\s*/g,' ').replace(/ +/g,' ').trim();
const KEYS=/^(Instagram|TikTok|YouTube|Facebook & X|Enter|Escape|Tab|Space|Home|End|Backspace|Delete|Arrow\w+|PageUp|PageDown|Shift|Control|Alt|Meta|INPUT|TEXTAREA|SELECT|None|Array|Object|Date|Bearer|Safari|Chrome|Android|Macintosh|Mandarin|DOMContentLoaded|AbortError|NotAllowedError|IMG|VIDEO|IFRAME|BODY|HTML|GET|POST)$/;
/* is this something a person reads? 2 = sure, 1 = look at it, 0 = code */
const kind=(k,html)=>{const s=k.replace(/\{\d+\}/g,'').replace(/<[^>]*>/g,' ').replace(/&#?\w+;/g,' ').trim();if(!/[A-Za-z]{2,}/.test(s)&&!/^(I|a)$/.test(s))return 0;
 if(/^(https?:|data:|blob:|mailto:|\.{0,2}\/|[\w-]+\/[\w./-]*$|[#.][\w-]+|\[|\?)/.test(s))return 0;if(/[{};]|=>|\w=\S|\bvar\(|rgba?\(|hsl|translate|scale\(|rotate\(|cubic-bezier|gradient|\d(px|svh|vh|vw|%|ms|em|deg)\b|\bpx\b|\\[dswb]/.test(s))return 0;
 if(/\.(jpg|png|webp|mp3|mp4|json|html|js|woff2)$/i.test(s)||/\d/.test(s)&&/^[MLHVCSQTAZmlhvcsqtaz0-9 .,-]+$/.test(s))return 0;if(KEYS.test(s))return 1;
 if(html)return 2;if(/^[A-Z][a-z]+[.?!…:]?$/.test(s))return 2;if(/^[\w.:/-]+$/.test(s))return s.length>1&&/^[a-z]+$/.test(s)?1:0;
 if(/^[a-z0-9_-]+( [a-z0-9_-]+)*$/.test(s))return 1;return 2};
const ATTR=/^(aria-label|title|placeholder|alt|data-s|data-label|aria-description)$/;
const INL=/^(b|i|em|strong|u|span|a|br)$/i;
/* toks: {c:raw,s:start} text pieces and {e:1,s,e,os,oe} code pieces, in order. ctx says how to write the result back */
function runs(toks,ctx){const out=[],J=toks.map(t=>t.c||'').join('');let cur=[],tag=null,skip='';const items=[];/* items: {T:[pieces]} | {G:name,close,raw,s,e,attr} */
 const flush=()=>{if(cur.length){items.push({T:cur});cur=[]}};let first=true;
 for(const t of toks){if(t.stop){flush();items.push({X:1});continue}
  if(t.e){if(tag){if(tag.at){tag.at.push(t)}tag.dyn=true}else if(!skip)cur.push(t);continue}
  const r=t.c;let i=0,a=0;if(first){first=false;const f=r.indexOf('>'),o=r.indexOf('<');if(ctx.js&&(f>=0&&(o<0||f<o)&&/["=]/.test(r.slice(0,f))||!/[<>]/.test(J)&&/(^|\s)(aria-label|title|placeholder|alt|data-s)="/.test(J)))tag={s:t.s,name:'',q:''}}
  if(tag){tag.as=tag.at?0:null}
  while(i<r.length){
   if(skip){const m=r.slice(i).search(new RegExp('</'+skip,'i'));if(m<0){i=r.length;a=i;break}i+=m;const e=r.indexOf('>',i);i=e<0?r.length:e+1;a=i;skip='';items.push({X:1});continue}
   if(!tag){const m=/<(?:!--|[a-zA-Z\/!])/.exec(r.slice(i));if(!m){i=r.length;break}i+=m.index;if(i>a)cur.push({c:r.slice(a,i),s:t.s+a});flush();
    if(r.startsWith('<!--',i)){const e=r.indexOf('-->',i);i=e<0?r.length:e+3;a=i;items.push({X:1});continue}
    const n=/^<(\/?)([a-zA-Z0-9]*)/.exec(r.slice(i));tag={s:t.s+i,name:n[2].toLowerCase(),close:!!n[1],q:'',dyn:false,ats:[]};i+=n[0].length;a=i;continue}
   /* in a tag */
   const ch=r[i];
   if(tag.q){if(ch===tag.q||(tag.q==='\\"'&&r.startsWith('\\"',i))){if(tag.at){if(i>a)tag.at.push({c:r.slice(a,i),s:t.s+a});items.push({T:tag.at,attr:1});tag.at=null}i+=tag.q.length;tag.q='';a=i;continue}i++;continue}
   if(ch==='"'||ch==="'"||r.startsWith('\\"',i)){const q=ch==='\\'?'\\"':ch;const an=/([\w-]+)=$/.exec(r.slice(0,i));tag.q=q;i+=q.length;a=i;if(an&&ATTR.test(an[1]))tag.at=[];continue}
   if(ch==='>'){i++;const g={G:tag.name,close:tag.close,s:tag.s,e:t.s+i,raw:'',plain:!tag.dyn};items.push(g);if(/^(style|svg|script)$/.test(tag.name)&&!tag.close&&r[i-2]!=='/')skip=tag.name;tag=null;a=i;continue}
   i++}
  if(!skip){if(tag){if(tag.at&&r.length>a)tag.at.push({c:r.slice(a),s:t.s+a})}else if(r.length>a)cur.push({c:r.slice(a),s:t.s+a})}}
 flush();
 const txt=x=>x&&x.T&&!x.attr?x.T.map(p=>p.e?'\u0001':dec0(p.c)).join(''):'';const has=s=>/[A-Za-z]{2,}|\u0001|\b[Ia]\b/.test(s);
 /* join <b>, <i>, <br>... back into their sentence. Attribute texts sit before their tag: they stay their own unit */
 const seq=items.filter(x=>!x.attr);for(const x of items)if(x.attr)out.push([x]);
 for(let i=0;i<seq.length;){const x=seq[i];if(x.X){i++;continue}if(x.G!=null&&!(INL.test(x.G)&&!x.close&&x.G!=='br')){i++;continue}
  let j=i,grp=[];if(x.G!=null){/* starts with <b> */const c=seq[i+1],d=seq[i+2],e=seq[i+3];if(c&&c.T&&d&&d.G===x.G&&d.close&&e&&e.T&&has(txt(c))&&has(txt(e))&&/^[\s,.!?…:;’'-]/.test(txt(e))&&/[A-Za-z]/.test(txt(c)+txt(e))){grp=[x,c,d,e];j=i+4}else{i++;continue}}else{grp=[x];j=i+1}
  for(;;){const L=grp[grp.length-1],n=seq[j];if(!n||n.G==null||n.close||!INL.test(n.G))break;
   if(n.G==='br'){const c=seq[j+1];if(c&&c.T&&has(txt(L))&&has(txt(c))){grp.push(n,c);j+=2;continue}break}
   const c=seq[j+1],d=seq[j+2],e=seq[j+3];if(!(c&&c.T&&d&&d.G===n.G&&d.close&&has(txt(c))&&has(txt(L))))break;const e2=e&&e.T;
   if(/\s$/.test(txt(L))||e2&&/^[\s,.!?…:;’'-]/.test(txt(e))&&has(txt(e))){grp.push(n,c,d);j+=3;if(e2){grp.push(e);j++}else break;continue}break}
  out.push(grp);i=j}
 for(const g of out)unit(g,ctx)}
const dec0=k=>k.replace(/\\u([0-9a-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/&nbsp;/g,' ').replace(/\\n/g,' ');
function unit(g,ctx){const parts=[];let k='',n=0,tn=0;const ex=[],tg=[];for(const x of g){if(x.T)for(const p of x.T){if(p.e){ex.push(p);k+='{'+ex.length+'}'}else k+=p.c;parts.push(p)}else{const raw=ctx.src.slice(x.s,x.e);if(/^<\/?\w+ ?\/?>$/.test(raw))k+=raw.replace(' ','').replace('/>','>');else if(x.close)k+=raw;else{tg.push(x);k+='<'+x.G+'#'+tg.length+'>'}parts.push(x)}}
 const key=dec(k);const kd=kind(key,!ctx.js||ctx.html||g[0].attr);if(!kd&&!(D&&D[blk+'::'+key]!=null))return;const s0=parts[0],s1=parts[parts.length-1];const S=s0.e&&!s0.c&&s0.os!=null?s0.os:s0.s,E=s1.c!=null?s1.s+s1.c.length:s1.oe!=null?s1.oe:s1.e;
 const id=blk+'::'+key;if(!units.has(id))units.set(id,{b:blk,k:key,q:kd,n:0,at:S});units.get(id).n++;if(!D)return;
 const tr=D[id]!=null?D[id]:D[key];if(tr==null){if(kd===2)miss.set(id,(miss.get(id)||0)+1);return}if(tr===''||tr===key)return;hits++;
 const lead=(s0.c!=null?s0.c.match(/^\s*/)[0]:''),tail=(s1.c!=null&&s1!==s0||s1.c!=null?s1.c.match(/\s*$/)[0]:'');
 edits.push({s:S,e:E,f:()=>{const q0=s0.c!=null||s0.G!=null?ctx.q(S):'',q1=s1.c!=null||s1.G!=null?ctx.q(E-1):'';let o='',open=q0;/* open = the quote we are inside of */
  const say=t=>{t=t.replace(/'/g,'’');if(ctx.js&&open&&open!=='`')t=t.replace(new RegExp(open,'g'),open==='"'?'”':'’');return t};
  const bits=tr.split(/(\{-?\d+\}|\{\d+\?[^{}]*\}|<\w+#\d+>)/).filter(b=>b!==''&&!/^\{-\d+\}$/.test(b));let begun=false;if(open)o+=lead;
  const code=p=>ctx.tpl?'${'+xf(p.s,p.en)+'}':null;
  for(const b of bits){const m=/^\{(\d+)\}$/.exec(b),h=/^<\w+#(\d+)>$/.exec(b);
   const pl=/^\{(\d+)\?([^:]*):(.*)\}$/.exec(b);if(pl){const p=ex[pl[1]-1],c=`+(${xf(p.s,p.en)})>10?'${pl[2]}':'${pl[3]}'`;if(ctx.tpl)o+='${'+c+'}';else{if(open){o+=open;open='';o+='+'}else if(begun)o+='+';o+='('+c+')'}begun=true;continue}/* {1?eleven or more:three to ten} : Arabic counts like this */
   if(m){const p=ex[m[1]-1];if(!p)throw Error('no '+b+' in '+key);if(ctx.tpl)o+=code(p);else{if(open){o+=open;open='';o+='+'}else if(begun)o+='+';o+='('+xf(p.s,p.en)+')'}}
   else{const t=h?xf(tg[h[1]-1].s,tg[h[1]-1].e):say(b);if(ctx.js&&!ctx.tpl&&!open){o+=(begun?'+':'')+"'";open="'"}o+=h?t:ctx.js&&open==="'"?t.replace(/'/g,'’'):t}begun=true}
  if(q1){if(!open&&ctx.js&&!ctx.tpl){o+='+'+q1;open=q1}else if(open!==q1&&ctx.js&&!ctx.tpl){o+=open+'+'+q1;open=q1}o+=tail}else if(open&&ctx.js&&!ctx.tpl)o+=open;
  return o}})}
/* the new source of a piece, with every edit inside it (the outer edit writes its inner ones) */
let sorted=null;function xf(a,b){let o='',p=a;let lo=0,hi=sorted.length;while(lo<hi){const m=lo+hi>>1;sorted[m].s<a?lo=m+1:hi=m}for(let i=lo;i<sorted.length&&sorted[i].s<b;i++){const e=sorted[i];if(e.s<p||e.e>b||e.busy)continue;o+=src.slice(p,e.s);e.busy=1;o+=e.f();e.busy=0;p=e.e}return o+src.slice(p,b)}
const SK=/^(querySelector|querySelectorAll|getElementById|getElementsByClassName|getElementsByTagName|addEventListener|removeEventListener|closest|matches|add|remove|toggle|contains|getItem|setItem|removeItem|createElement|createElementNS|setProperty|getPropertyValue|from|rpc|eq|select|channel|RegExp|matchMedia|animate|execCommand|postMessage|dispatchEvent|CustomEvent|Event|DateTimeFormat|toLocaleDateString|toLocaleTimeString|toLocaleString|test|startsWith|endsWith|includes|indexOf|require|\$|\$\$|hasAttribute|getAttribute|removeAttribute|getContext|split|join|replaceState|pushState)$/;
function js(code,base,mod){const ast=ac.parse(code,{ecmaVersion:2024,sourceType:mod?'module':'script',allowReturnOutsideFunction:true});
 const KO=/^(FACT|FB|SL|GN|GC|job|MOOD)$/;if(D)wk.full(ast,n=>{if(n.type!=='VariableDeclarator'||!KO.test(n.id.name||'')||!n.init||n.init.type!=='ObjectExpression')return;
  for(const q of n.init.properties){const k=q.key.type==='Literal'?String(q.key.value):q.key.name,t=D[blk+'::'+k]!=null?D[blk+'::'+k]:D[k]!=null?D[k]:D[k.replace(/’/g,"'")];if(t==null||t===k)continue;edits.push({s:base+q.key.start,e:base+q.key.end,f:()=>JSON.stringify(t.replace(/'/g,'’'))})}});
 const skip=(n,anc)=>{const p=anc[anc.length-2];if(!p)return false;if(p.type==='Property'&&p.key===n)return true;if(p.type==='MemberExpression')return true;if(p.type==='BinaryExpression'&&p.operator!=='+')return true;if(p.type==='SwitchCase'&&p.test===n)return true;if(p.type==='ExpressionStatement')return true;if(p.type==='TaggedTemplateExpression')return true;
  if(p.type==='CallExpression'&&p.callee!==n||p.type==='NewExpression'&&p.callee!==n){const c=p.callee.type==='MemberExpression'?p.callee.property.name:p.callee.name;if(SK.test(c||''))return true;if(c==='setAttribute'&&(n!==p.arguments[1]||p.arguments[0].type==='Literal'&&!ATTR.test(p.arguments[0].value)))return true;if(c==='replace'&&n===p.arguments[0])return true}return false};
 const isS=n=>n.type==='Literal'&&typeof n.value==='string';const htmlish=s=>/<\/?[a-zA-Z][^<>]*>|<[a-z]+ |^[^<]*">/.test(s);
 const G=(p,o)=>({e:1,s:base+p.start,en:base+p.end,...o});
 wk.fullAncestor(ast,(n,_,anc)=>{
  if(n.type==='TemplateLiteral'){if(skip(n,anc))return;const t=[];n.quasis.forEach((q,i)=>{t.push({c:src.slice(base+q.start,base+q.end),s:base+q.start});if(n.expressions[i])t.push(G(n.expressions[i],{os:base+q.end,oe:base+n.quasis[i+1].start}))});runs(t.filter(x=>x.e||x.c),{js:1,tpl:1,src,html:htmlish(code.slice(n.start,n.end)),q:()=>'`'});return}
  if(n.type==='BinaryExpression'&&n.operator==='+'){const p=anc[anc.length-2];if(p&&p.type==='BinaryExpression'&&p.operator==='+'&&p.left===n)return;if(skip(n,anc)&&!(p&&p.type==='BinaryExpression'&&p.operator==='+'))return;
   let l=n,a=[];while(l.type==='BinaryExpression'&&l.operator==='+'){a.unshift(l.right);l=l.left}a.unshift(l);const f=a.findIndex(x=>isS(x)||x.type==='TemplateLiteral');if(f<0)return;
   const t=[];const qs=[];const os=i=>{if(i===0)return base+n.start;let p=code.lastIndexOf('+',a[i].start);/* first + left of it, past ( and comments */let q=a[i-1].end;while(code[q]!=='+'){if(code.startsWith('/*',q))q=code.indexOf('*/',q)+2;else q++}return base+q+1},oe=i=>{if(i===a.length-1)return base+n.end;let q=a[i].end;while(code[q]!=='+'){if(code.startsWith('/*',q))q=code.indexOf('*/',q)+2;else q++}return base+q};
   if(f>1)t.push({e:1,s:base+n.start,en:oe(f-1),os:base+n.start,oe:oe(f-1)});else if(f===1)t.push({...G(a[0]),os:base+n.start,oe:oe(0)});
   for(let i=f;i<a.length;i++){const x=a[i];if(isS(x)){qs.push([base+x.start,base+x.end,code[x.start]]);if(x.end-x.start>2)t.push({c:src.slice(base+x.start+1,base+x.end-1),s:base+x.start+1})}else if(x.type==='TemplateLiteral')t.push({stop:1});else t.push({...G(x),os:os(i),oe:oe(i)})}
   runs(t,{js:1,src,html:htmlish(code.slice(n.start,n.end)),q:p=>{const z=qs.find(z=>p>=z[0]&&p<z[1]);return z?z[2]:"'"}});return}
  if(isS(n)){const p=anc[anc.length-2];if(p&&p.type==='BinaryExpression'&&p.operator==='+')return;if(skip(n,anc)||n.end-n.start<4)return;const q=code[n.start];runs([{c:src.slice(base+n.start+1,base+n.end-1),s:base+n.start+1}],{js:1,src,html:htmlish(n.value),q:()=>q})}})}
/* ---------- the page: scripts one by one, everything else as one text ---------- */
const doc=p5.parse(src,{sourceCodeLocationInfo:true});const scr=[];(function w(n){if(n.nodeName==='script'&&n.sourceCodeLocation)scr.push(n);for(const c of n.childNodes||[])w(c);if(n.content)w(n.content)})(doc);
const blockAt=p=>{const L=src.lastIndexOf(' START',p);if(L<0)return'HTML';const m=/<!-- ([\w-]+)$/.exec(src.slice(Math.max(0,L-30),L));const e=m&&src.indexOf('<!-- '+m[1]+' END',L);return m&&(e<0||e>p)?m[1]:'HTML'};
function cards(h){const out=[];const K=/^(story|clip|joke|smart|gold|num|simple)$/;for(const m of h.matchAll(/<script(?![^>]*(?:json|importmap))[^>]*>([\s\S]*?)<\/script>/g)){if(!/k:'story'/.test(m[1]))continue;wk.full(ac.parse(m[1],{ecmaVersion:2024}),n=>{if(n.type!=='ObjectExpression')return;const c={};for(const p of n.properties)if(p.key&&p.value.type==='Literal')c[p.key.name||p.key.value]=p.value.value;if(K.test(c.k)&&(c.w||c.h||c.q||c.lab||c.topic))out.push({...c,_:n.start})})}return out.sort((a,b)=>a._-b._)}
let pos=src.indexOf('<body');pos=src.indexOf('>',pos)+1;const cuts=scr.map(n=>[n.sourceCodeLocation.startOffset,n.sourceCodeLocation.endOffset]).filter(c=>c[0]>=pos);cuts.push([src.length,src.length]);
for(const [a,b] of cuts){if(a>pos){let q=pos;const re=/<!-- ([\w-]+) (START|END)/g;re.lastIndex=pos;const mk=[];let m;while((m=re.exec(src))&&m.index<a)mk.push(m.index);mk.push(a);for(const z of mk){if(z>q){blk=blockAt(q+1);runs([{c:src.slice(q,z),s:q}],{src,q:()=>''})}q=z}}pos=b}
for(const n of scr){const c=n.childNodes[0];if(!c)continue;const id=(n.attrs.find(a=>a.name==='id')||{}).value||'',ty=(n.attrs.find(a=>a.name==='type')||{}).value||'';if(SKIPJS.test(id)||/json|importmap/.test(ty))continue;const l=c.sourceCodeLocation;blk=blockAt(l.startOffset);if(blk==='HTML')blk=id||(/k:'story'/.test(c.value)?'JS9':'JSx');/* JS9 = the big script with the Feed cards, wherever it stands */js(src.slice(l.startOffset,l.endOffset),l.startOffset,ty==='module')}
if(MODE==='list'){const l=[...units.values()].sort((a,b)=>a.at-b.at);fs.writeFileSync(outp,JSON.stringify(l));const u=new Set(l.filter(x=>x.q===2).map(x=>x.k)),m=new Set(l.filter(x=>x.q===1).map(x=>x.k));console.log('texts',u.size,'words',[...u].join(' ').split(/\s+/).length,'to look at',m.size)}
else{sorted=edits.sort((a,b)=>a.s-b.s||b.e-a.e);let o=xf(0,src.length);
 /* the look of the page: words in CSS */
 o=o.replace(/content:(["'])([^"'\\]*[A-Za-z]{2,}[^"'\\]*)\1/g,(m,q,t)=>{const v=D['CSS::'+t];if(v==null)console.log('CSS text without translation:',t);return 'content:'+q+(v||t)+q});
 /* dates, times and numbers */
 const LOC={hi:'hi-IN-u-hc-h23',es:'es-AR',pt:'pt-PT',br:'pt-BR',de:'de-DE',fr:'fr-FR',ar:'ar-EG-u-nu-latn-hc-h23'}[LANG],TAG={pt:'pt-PT',br:'pt-BR'}[LANG]||LANG;/* pt = Portugal, br = Brazil: our short names, TAG = the real language code */o=o.replace(/'en-(GB|US)'/g,`'${LOC}'`).replace(/toLocaleDateString\(undefined/g,`toLocaleDateString('${LOC}'`).replace(/toLocaleTimeString\(\[\]/g,`toLocaleTimeString('${LOC}'`).replace("DisplayNames(['en']",`DisplayNames(['${TAG}']`).replace(/<html lang="en"/,`<html lang="${TAG}"${LANG==='ar'?' dir="rtl"':''}`);
 if(LANG==='fr')o=o.replace(/toLocaleString\('fr-FR'\)/g,"toLocaleString('fr-FR').replace(/\\u202f/g,'\\u00a0')");/* the thin space between thousands is not in our font */
 o=swap(swap(o,PT.all||[]),PT[LANG]||[]);
 /* Hindi letters hang from one line and carry marks above and below: no tight letters, no tight lines. Rolling numbers keep their height of 1 */
 /* the weights must be the same as those of the Latin faces of the same name, or the browser uses only one of the two and Latin words fall back to the phone's own font */
 const FACES=t=>[['Schibsted Grotesk','normal','400 900'],['Literata','normal','400'],['Literata','italic','400'],['Literata','normal','600']].map(([n,s,w])=>t.replace('NAME',n).replace('STYLE',s).replace('WGT',w)).join('');
 const DEVA="@font-face{font-family:'NAME';font-style:STYLE;font-weight:WGT;font-display:swap;src:url(fonts/noto-deva.woff2) format('woff2');unicode-range:U+0900-097F, U+200C-200D, U+25CC, U+A8E0-A8FF}\n";
 if(LANG==='hi'&&MAIN){const i=o.indexOf('@font-face{');if(i<0)throw Error('no font');o=o.slice(0,i)+FACES(DEVA)+o.slice(i);
  const pre='<link rel="preload" href="fonts/sg-latin.woff2"';if(!o.includes(pre))throw Error('no preload');o=o.replace(pre,'<link rel="preload" href="fonts/noto-deva.woff2" as="font" type="font/woff2" crossorigin>\n'+pre);
  }
 /* Arabic: its own letters (Rubik), joined, so no space between letters; the page is turned around by rtl.js */
 const ARAB="@font-face{font-family:'NAME';font-style:STYLE;font-weight:WGT;font-display:swap;src:url(fonts/rubik-arab.woff2) format('woff2');unicode-range:U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF}\n";
 if(LANG==='ar'&&MAIN){const i=o.indexOf('@font-face{');if(i<0)throw Error('no font');o=o.slice(0,i)+FACES(ARAB)+o.slice(i);const pre='<link rel="preload" href="fonts/sg-latin.woff2"';if(!o.includes(pre))throw Error('no preload');o=o.replace(pre,'<link rel="preload" href="fonts/rubik-arab.woff2" as="font" type="font/woff2" crossorigin>\n'+pre)}
 if(LANG==='ar'&&!MAIN){const i=o.indexOf('<style>\n');if(i<0)throw Error('no style');o=o.slice(0,i+8)+ARAB.replace('NAME','Schibsted Grotesk').replace('STYLE','normal').replace('WGT','400 900').replace('url(','url(../')+o.slice(i+8)}
 if(LANG==='hi'||LANG==='ar'){o=o.replace(/letter-spacing:\s*-?[\d.]+(?:px|em|rem)/g,'letter-spacing:0');
  o=o.replace(/([^{};]*)\{([^{}]*)\}/g,(m,sel,body)=>{if(/\.od\b|\.big\b|nbig|\.tm b|\.fact b|\.left\b|rd-num|-x\b|:(after|before)/.test(sel)||/height:1em/.test(body))return m;
   return sel+'{'+body.replace(/(line-height:\s*|font:[^;]*?\d(?:px|em|rem|\))\/)(\d*\.?\d+)(?![\d.]|px|em|rem|%)/g,(x,p,v)=>+v>0&&+v<1.32?p+(+v<=1?1.2:LANG==='ar'?1.28:1.32):x)+'}'})}
 if(LANG==='ar'){const R=require('./rtl.js');o=R.flip(o,MAIN?R.cfg.extra:R.cfg.calm)}
 if(MAIN){/* Feed cards: a share address and what Ember learns come from the English text, so they are the same in every language */
 const A=cards(src),B=cards(o);if(A.length!==B.length||!A.length)throw Error('cards '+A.length+' '+B.length);const S0=/const shareSlug=(f=>\{[\s\S]*?return ''\});/.exec(src),slug=eval(S0[1]);
 const s={},t={};A.forEach((a,i)=>{const g=slug(a);if(!g)return;const key=c=>c.k==='story'?c.w:c.k==='clip'?c.h:c.k==='num'?c.lab:c.k==='simple'?c.topic:c.q;s[B[i].k+'|'+key(B[i])]=g;t[g]=String(a.h||a.q||a.lab||a.topic||'').replace(/\*/g,'')});
 const W=/\b(sea|ocean|salmon|whales?|turtles?|river|coral|fish|octopus|dolphins?|seals?|penguins?|beach|waves?|sail|diver?s?|songs?|music|sings?|singer|choir|band|dances?|dancing|guitar|piano|orchestra|animals?|dogs?|pup(?:py|pies|s)?|cats?|kittens?|ravens?|birds?|kangaroo|pets?|cows?|bears?|elephants?|horses?|fox(?:es)?|goats?|ducks?|pigs?|shelter|nature|trees?|forests?|gardens?|flowers?|parks?|mountains?|springs?|meadows?|people|kindness|kind|strangers?|neighbou?rs?|friends?|volunteers?|birthday|kids|elders?|clever ideas|ideas)\b/gi;
 for(const g in t){const w=[...new Set((t[g].match(W)||[]).map(x=>x.toLowerCase()))].join(' ');if(w)t[g]=w;else delete t[g]}
 o=o.replace('const shareSlug=',()=>'const shareSlug=f=>CRD.s[f.k+"|"+(f.k==="story"?f.w:f.k==="clip"?f.h:f.k==="num"?f.lab:f.k==="simple"?f.topic:f.q)]||"";const shareSlugEn=');
 const i0=o.indexOf('<script');o=o.slice(0,i0)+'<script>window.CRD='+JSON.stringify({s,t}).replace(/</g,'\\u003c')+'</script>\n'+o.slice(i0)}
 const left=o.match(/['"]~[A-Za-z]/g);if(left)console.log('~ words left:',left.length);fs.writeFileSync(outp,o);console.log('replaced',hits,'left in English',miss.size,'bytes',o.length);if(process.argv[7])fs.writeFileSync(process.argv[7],JSON.stringify([...miss.keys()]))}
