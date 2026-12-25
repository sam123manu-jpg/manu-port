/* Right to left, for Arabic. flip(html) turns the CSS of a page around: left <-> right in names, four-value boxes, corners, text-align, gradients.
   What stays as it is: a rule with left:50% (it is centred), transforms, and every rule whose selector fits SCENE: pictures and games where the code puts things at x and y. Those boxes get direction:ltr in rtl.css and their texts find their own direction.
   node rtl.js <file.html> [<file.html> ...]   turns small pages around in place; a rule for .pic stays (that picture is mirrored instead) */
const fs=require('fs'),path=require('path');
const cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'rtl.json'),'utf8'));let SCENE=new RegExp(cfg.scene.join('|'));
/* cut at a letter, but not inside ( ) or quotes */
const cut=(s,c)=>{const o=[];let d=0,q='',a=0;for(let i=0;i<s.length;i++){const x=s[i];if(q){if(x===q&&s[i-1]!=='\\')q='';continue}if(x==='"'||x==="'")q=x;else if(x==='(')d++;else if(x===')')d--;else if(!d&&(c===' '?/\s/.test(x):x===c)){o.push(s.slice(a,i));a=i+1}}o.push(s.slice(a));return c===' '?o.filter(x=>x!==''):o};
const LR=t=>t.replace(/\b(left|right)\b/g,m=>m==='left'?'right':'left');
const four=v=>{const p=cut(v,' ');return p.length===4?[p[0],p[3],p[2],p[1]].join(' '):v};
const round=v=>v.split('/').map(h=>{const p=cut(h.trim(),' ');return p.length===4?[p[1],p[0],p[3],p[2]].join(' '):p.length===3?[p[1],p[0],p[1],p[2]].join(' '):p.length===2?p[1]+' '+p[0]:h.trim()}).join('/');
const grad=v=>v.replace(/(linear-gradient\()\s*(to [a-z ]+|-?[\d.]+deg)/g,(m,a,d)=>a+(d.startsWith('to')?LR(d):(360-parseFloat(d))%360+'deg')).replace(/(radial-gradient\(\s*[\d.]+% [\d.]+% at )([\d.]+)%/g,(m,a,x)=>a+(100-x)+'%');
function decl(d,mid){const i=d.indexOf(':');if(i<0)return d;const sp=d.match(/^\s*/)[0];let n=d.slice(sp.length,i).trim(),v=d.slice(i+1),im='';if(n.startsWith('--')&&!/^--(mask|fade)/.test(n))return d;const m=/\s*!important\s*$/.exec(v);if(m){im='!important';v=v.slice(0,m.index)}
 if(/^(margin-|padding-|border-|scroll-margin-|scroll-padding-)?(left|right)(-(width|color|style))?$/.test(n)||/^border-(top|bottom)-(left|right)-radius$/.test(n)){if(!(mid&&/^(margin-)?(left|right)$/.test(n)))n=LR(n)}
 else if(/^(margin|padding|inset|border-width|border-color|border-style|scroll-margin|scroll-padding)$/.test(n))v=four(v.trim());
 else if(n==='transform-origin'&&/^0(px|%)? (50%|center)$/.test(v.trim()))v='100% 50%';else if(n==='border-radius')v=round(v);else if(/^(text-align|float|clear|transform-origin|background-position|object-position)$/.test(n))v=LR(v);
 else if(/^(background|background-image|mask|-webkit-mask|mask-image|-webkit-mask-image)$/.test(n)){v=grad(v);if(/^(background|mask|-webkit-mask)$/.test(n))v=cut(v,',').map(x=>{const p=cut(x,' ');return p.some(y=>y==='left'||y==='right')?x.replace(/(^|\s)(left|right)(?=\s|$)/g,(m,a,b)=>a+(b==='left'?'right':'left')):x}).join(',')}
 else if(n==='transition'||n==='transition-property'||n==='will-change')v=v.replace(/\b(left|right)\b/g,m=>m==='left'?'right':'left');
 return sp+n+':'+v+im}
const keep=sel=>{const l=cut(sel.replace(/\/\*[\s\S]*?\*\//g,''),',').map(x=>x.trim()).filter(Boolean);return l.length&&l.every(x=>SCENE.test(x))};
function css(t){const S=[];/* comments away from the parser */t=t.replace(/\/\*[\s\S]*?\*\//g,m=>{S.push(m);return'\u0002'+(S.length-1)+'\u0003'});
 t=t.replace(/([^{};]*)\{([^{}]*)\}/g,(m,sel,b)=>{const s=sel.replace(/\u0002\d+\u0003/g,'').trim();if(/^@font-face/.test(s)||/^(from|to|[\d.]+%)([\s,]|$)/.test(s)||keep(s))return m;const D=cut(b,';'),mid=D.some(d=>/^\s*left\s*:\s*(50%|calc\(50%)/.test(d));return sel+'{'+D.map(d=>decl(d,mid)).join(';')+'}'});
 return t.replace(/\u0002(\d+)\u0003/g,(m,i)=>S[i])}
/* style="..." written in the page or in the code */
const inline=h=>h.replace(/(\sstyle=\\?")([^"$`'{}<>\\]*)(\\?")/g,(m,a,b,c)=>/left|right|(margin|padding|inset|radius)\s*:/.test(b)?a+cut(b,';').map(d=>decl(d,/left:\s*50%/.test(b))).join(';')+c:m);
/* arrows: forward points to the left. Drawn ones (svg paths) and signs in the code; the texts have theirs from tr4 */
const ARR=[['M5 12h13M13 6l6 6-6 6','M19 12H6M11 6l-6 6 6 6'],['M5 12h14M13 6l6 6-6 6','M19 12H5M11 6l-6 6 6 6'],['M19 12H5M11 18l-6-6 6-6','M5 12h14M13 6l6 6-6 6'],['M15 5l-7 7 7 7','M9 5l7 7-7 7'],['M9 5l7 7-7 7','M15 5l-7 7 7 7'],['M9 6l6 6-6 6','M15 6l-6 6 6 6'],['M7 17L17 7M9 7h8v8','M17 17L7 7M15 7H7v8'],['\\u2192','\\u2190'],['\\u2190','\\u2192'],['\u2197','\u2196']];
const arrows=h=>{const R=new RegExp(ARR.map(x=>x[0].replace(/[\\.]/g,'\\$&')).join('|'),'g'),M=new Map(ARR);return h.replace(R,m=>M.get(m))};
function flip(h,extra){let n=0;h=arrows(h);h=h.replace(/>([+\u2212-]\d[\d.,]*%?)</g,'>\u200e$1<');h=h.replace(/>(\d+\+)</g,'>$1\u200e<');/* +2.3% and 25+ keep their sign where it belongs */h=h.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g,(m,a,b,c)=>{n++;return a+css(b)+c});h=inline(h);if(extra)h=h.replace('</head>',()=>'<style>'+extra+'</style>\n</head>');return h}
module.exports={flip,css,cfg};
if(require.main===module){SCENE=/\.pic\b/;for(const f of process.argv.slice(2))fs.writeFileSync(f,flip(fs.readFileSync(f,'utf8')))}
