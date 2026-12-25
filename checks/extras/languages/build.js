// proof: replace every visible English text inside index.html, output a copy
const fs=require('fs'),p5=require('parse5'),ac=require('acorn'),wk=require('acorn-walk');
const [,,inp,outp,mode]=process.argv;let src=fs.readFileSync(inp,'utf8');
const dict=mode==='pseudo'?null:JSON.parse(fs.readFileSync(mode,'utf8'));
const ed=[];let miss=0,hit=0;const seen=new Set;
const KEYS=/^(Instagram|TikTok|YouTube|Facebook & X|px[,)]?|circle\(|\(prefers.*|.*">.*|Enter|Escape|Tab|Space|Home|End|Backspace|Delete|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|PageUp|PageDown|Shift|Control|Alt|Meta|INPUT|TEXTAREA|SELECT|None|Array|Object|Date|Bearer|Safari|Chrome|Android|Macintosh|Mandarin|DOMContentLoaded)$/;
const prose=s=>{s=s.trim();if(!/[A-Za-z]{2,}/.test(s)||KEYS.test(s))return false;if(/^(https?:|data:|\.\/|[\w-]+\/[\w./-]+$|#|\.)/.test(s))return false;
 if(/[{};=]|=>|\bvar\(|rgba?\(|translate[XY(]|scale\(|cubic-bezier|\d(px|svh|vh|vw|%|ms)\b|^\d/.test(s))return false;
 if(/^[a-z0-9_-]+( [a-z0-9_-]+)*$/.test(s))return false;if(/^[a-zA-Z0-9_.:\/-]+$/.test(s)&&!/^[A-Z][a-z]+[.?!…]?$/.test(s))return false;
 if(/^[MLHVCSQTAZmlhvcsqtaz0-9 .,-]+$/.test(s))return false;if(/\.(jpg|png|webp|mp3|json)$/i.test(s)||/^(AD:|[A-Z][a-z]\/)/.test(s))return false;return true};
const V={a:'á',e:'é',i:'í',o:'ö',u:'ü',n:'ñ',A:'Á',E:'É',I:'Í',O:'Ö',U:'Ü'};
const ps=t=>{const x=t.replace(/\\u[0-9a-fA-F]{4}|\\.|&\w+;|[aeiounAEIOU]/g,m=>V[m]||m);const add=Math.round(t.replace(/\\u....|&\w+;/g,'x').length*.3);return x+' '+'éñöáí'.repeat(9).slice(0,Math.max(2,add-1))};
const nrm=k=>k.replace(/\\u([0-9a-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\'/g,"'").replace(/&nbsp;/g,' ');const tr=t=>{const k=t.trim();if(!(dict&&dict[nrm(k)]!=null)&&!prose(k.replace(/\\u([0-9a-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\'/g,"'")))return null;const L=t.match(/^\s*/)[0],R=t.match(/\s*$/)[0];seen.add(k);
 if(!dict){hit++;return L+ps(k)+R}const n=k.replace(/\\u([0-9a-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\'/g,"'").replace(/&nbsp;/g,' ');const d=dict[n];if(d==null){miss++;return null}hit++;return L+d.replace(/'/g,'’')+R};
const TAG=/<\/?[a-zA-Z!][^<>]*>/g;
function seg(raw,base,isHtmlish){ // text between tags, plus aria-label / title / placeholder inside tags
 let last=0,m;const put=(a,b)=>{const t=raw.slice(a,b),r=tr(t);if(r!=null)ed.push([base+a,base+b,r])};
 if(/<[a-zA-Z\/]/.test(raw)||isHtmlish){TAG.lastIndex=0;const f=raw.indexOf('>'),o=raw.indexOf('<');if(f>=0&&(o<0||f<o)&&/["=]/.test(raw.slice(0,f)))last=f+1;
  while(m=TAG.exec(raw)){if(m.index<last)continue;put(last,m.index);last=m.index+m[0].length;const A=/(aria-label|title|placeholder|alt|data-s)="([^"$]+)"/g;let a;while(a=A.exec(m[0])){const s=m.index+a.index+a[1].length+2;put(s,s+a[2].length)}
   if(/^<style|^<svg/i.test(m[0])){const c=raw.indexOf(/^<style/i.test(m[0])?'</style':'</svg',last);if(c>0){last=c;TAG.lastIndex=c}}}
  const rest=raw.slice(last),lt=rest.search(/<[a-zA-Z!\/]/);put(last,lt<0?raw.length:last+lt)}else put(0,raw.length)}
const SK=/^(querySelector|querySelectorAll|getElementById|addEventListener|removeEventListener|closest|matches|add|remove|toggle|contains|getItem|setItem|createElement|createElementNS|setProperty|getPropertyValue|from|rpc|eq|select|channel|RegExp|matchMedia|animate|execCommand|postMessage|dispatchEvent|CustomEvent|Event|DateTimeFormat|toLocaleDateString|toLocaleString|test|startsWith|includes|indexOf)$/;
function js(code,base,mod){const ast=ac.parse(code,{ecmaVersion:2024,sourceType:mod?'module':'script',allowReturnOutsideFunction:true});
 wk.ancestor(ast,{Literal(n,_,anc){if(typeof n.value!='string')return;const p=anc[anc.length-2];if(!p)return;if(p.type=='Property'&&(p.key==n||!dict&&p.key.name==='w'))return;if(p.type=='MemberExpression')return;
  if(p.type=='BinaryExpression'&&/^[=!]==?$/.test(p.operator))return;if(p.type=='SwitchCase')return;
  if(p.type=='CallExpression'&&p.callee!==n){const c=p.callee.type=='MemberExpression'?p.callee.property.name:p.callee.name;if(SK.test(c||''))return;if(c==='setAttribute'&&n!==p.arguments[1])return}
  seg(code.slice(n.start+1,n.end-1),base+n.start+1)},
 TemplateLiteral(n){for(const q of n.quasis)seg(code.slice(q.start,q.end),base+q.start)}})}
const doc=p5.parse(src,{sourceCodeLocationInfo:true});
(function w(n){if(n.nodeName=='script'){const c=n.childNodes[0];if(c)js(src.slice(c.sourceCodeLocation.startOffset,c.sourceCodeLocation.endOffset),c.sourceCodeLocation.startOffset,(n.attrs.find(a=>a.name=='type')||{}).value=='module');return}
 if(n.nodeName=='style'||n.nodeName=='svg')return;
 if(n.nodeName=='#text'&&n.sourceCodeLocation){const s=n.sourceCodeLocation,r=tr(src.slice(s.startOffset,s.endOffset));if(r!=null)ed.push([s.startOffset,s.endOffset,r])}
 for(const a of n.attrs||[])if(/^(aria-label|placeholder|title|alt)$/.test(a.name)&&n.sourceCodeLocation){const l=n.sourceCodeLocation.attrs[a.name],raw=src.slice(l.startOffset,l.endOffset),i=raw.indexOf('"');if(i>0){const r=tr(raw.slice(i+1,-1));if(r!=null)ed.push([l.startOffset+i+1,l.endOffset-1,r])}}
 for(const c of n.childNodes||[])w(c);if(n.content)w(n.content)})(doc);
ed.sort((a,b)=>b[0]-a[0]);let lastS=Infinity;for(const [a,b,r] of ed){if(b>lastS)continue;src=src.slice(0,a)+r+src.slice(b);lastS=a}
if(!dict)src=src.replace('<html lang="en">','<html lang="en-XA">');
fs.writeFileSync(outp,src);console.log('replaced',hit,'left in English',miss,'unique',seen.size,'bytes',src.length);
if(process.argv[5])fs.writeFileSync(process.argv[5],JSON.stringify([...seen],null,0));
