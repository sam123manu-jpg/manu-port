/* files.js <new happy folder> <live happy folder> [--hosts "a.com: reason"]   Reads the files without opening a browser: code that can't start, missing pictures, broken data, secrets, new outside services, limits of the free plan. */
const fs=require('fs'),path=require('path'),vm=require('vm'),A=process.argv.slice(2);let hosts={};const hi=A.indexOf('--hosts');if(hi>=0){for(const x of A[hi+1].split(';')){const [k,...w]=x.split(':');if(k.trim())hosts[k.trim()]=w.join(':').trim()}A.splice(hi,2)}
const [N,L]=A.map(x=>path.resolve(x));let bad=[];const list=(r,d='')=>fs.readdirSync(path.join(r,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?list(r,path.join(d,e.name)):[path.join(d,e.name)]);
const F=list(N),has=new Set(F),rd=f=>fs.readFileSync(path.join(N,f),'utf8');
/* 1. every script can be read by the browser */
let ns=0;for(const f of F){if(/^vendor\//.test(f))continue;const js=[];if(f.endsWith('.js'))js.push([rd(f),0]);else if(f.endsWith('.html')){const s=rd(f),r=/<script\b([^>]*)>([\s\S]*?)<\/script>/gi;let m;while(m=r.exec(s)){if(/\bsrc=/.test(m[1])||!m[2].trim())continue;const t=(m[1].match(/type=["']?([^"'\s>]+)/)||[])[1]||'';if(/json/.test(t)){try{JSON.parse(m[2])}catch(e){bad.push(`${f}: data in the page is broken: ${e.message}`)}continue}if(t&&!/javascript|module/.test(t))continue;js.push([m[2],s.slice(0,m.index).split('\n').length,t])}}
 for(const [c,l,t] of js){ns++;try{if(t==='module')new vm.SourceTextModule(c);else new vm.Script(c)}catch(e){if(t==='module'&&/SourceTextModule/.test(e.message))continue;bad.push(`${f}${l?' line '+l:''}: this script can't start: ${e.message}`)}}}
/* 2. data files */
let nj=0;for(const f of F)if(f.endsWith('.json')){nj++;try{JSON.parse(rd(f))}catch(e){bad.push(`${f}: broken data: ${e.message}`)}}
/* 3. pictures, sounds and pages that the code names must be there */
const refs=(s)=>{const o=new Set(),r=/(?:["'`(=]|url\()\s*((?:\.\/|\/)?(?:img|audio|fonts|vendor|ember|books|s|calm)\/[A-Za-z0-9_\-./]+\.(?:webp|jpg|jpeg|png|svg|mp3|woff2|json|js|html))(?:\?[^"'`)\s]*)?["'`)]/g;let m;while(m=r.exec(s))o.add(m[1].replace(/^\.?\//,''));return o};
let nr=0;for(const f of F.filter(f=>/^[a-z]+\.html$|^ember\/([a-z]{2}\/)?cabin\.js$/.test(f)))for(const x of refs(rd(f))){nr++;if(!has.has(x))bad.push(`${f} asks for ${x}, and it is not there`)}
/* 4. secrets: the repository is public */
const SEC=[[/sb_secret_[A-Za-z0-9_-]{10,}/,'Supabase secret key'],[/\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{10,}/,'Resend key'],[/-----BEGIN [A-Z ]*PRIVATE KEY/,'private key'],[/\bgh[pousr]_[A-Za-z0-9]{30,}/,'GitHub key'],[/\bsk-[A-Za-z0-9_-]{24,}/,'AI key'],[/AIza[0-9A-Za-z_-]{35}/,'Google key']];
const role=s=>[...s.matchAll(/eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\./g)].some(m=>{try{return /service_role/.test(Buffer.from(m[1],'base64url'))}catch(e){return false}});
for(const f of F)if(/\.(html|js|json|txt|css)$|^_/.test(f)&&!/^vendor\//.test(f)){const s=rd(f);for(const [r,n] of SEC)if(r.test(s))bad.push(`${f} holds a ${n}: the repository is public`);if(role(s))bad.push(`${f} holds the Supabase service key: the repository is public`)}
/* 5. a new outside service: people read on the privacy page which ones we use */
const act=s=>{const o=new Set();for(const m of s.matchAll(/(?:fetch\(|new WebSocket\(|sendBeacon\(|importScripts\(|<script[^>]+src=|<iframe[^>]+src=|<link[^>]+href=|\.src\s*=\s*)\s*["'`](?:https?|wss?):\/\/([a-z0-9.-]+)/gi))o.add(m[1]);return o};
const all=r=>{const o=new Set();for(const f of ['index.html','calm/index.html','ember/cabin.js'])if(fs.existsSync(path.join(r,f)))for(const h of act(fs.readFileSync(path.join(r,f),'utf8')))/* our own addresses are not a service */if(!/(^|\.)(happember|manupratap)\.com$/.test(h))o.add(h);return o};
if(L){const l=all(L);for(const h of all(N))if(!l.has(h))hosts[h]?console.log(`ok   new outside service ${h} (${hosts[h]})`):bad.push(`new outside service: ${h}. Manu must say yes and the privacy page must name it (then --hosts "${h}: reason")`)}
/* 6. free plan of Cloudflare Pages: 20,000 files, 25 MB for one file */
const big=F.filter(f=>fs.statSync(path.join(N,f)).size>24*1048576);if(big.length)bad.push('too big for Cloudflare: '+big.join(', '));if(F.length>19000)bad.push(F.length+' files, Cloudflare takes 20,000');
/* 7. the page must not grow without anybody seeing it */
if(L){const zl=require('zlib'),z=r=>zl.gzipSync(fs.readFileSync(path.join(r,'index.html'))).length,a=z(L),b=z(N);console.log(`     page to download: ${Math.round(b/1024)} KB (live ${Math.round(a/1024)} KB); ${F.length} files`);if(b>a*1.1+20000)bad.push(`the page grows by ${Math.round((b/a-1)*100)}% in one update`)}
bad.slice(0,40).forEach(b=>console.log('BAD ',b));console.log(bad.length?bad.length+' BAD in the files':`files are whole (${ns} scripts, ${nj} data files, ${nr} named files)`);process.exit(bad.length?1:0);
