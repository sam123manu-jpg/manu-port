/* node doors.js <happy folder> [out folder for pictures]   the three doors to the privacy page in all eight languages, the page itself, and First Light links */
const why=e=>{const m=String(e&&e.message||e),t=m.match(/<[^>]{1,200}>[^\n]*intercepts pointer events/g);return m.split('\n')[0].slice(0,140)+(t?' | on top of it: '+t[t.length-1].replace(' intercepts pointer events','').slice(0,150):'')};/* what lies on top of a button that can't be tapped */
const {chromium}=require('/opt/node-tools/node_modules/playwright'),http=require('http'),fs=require('fs'),path=require('path');const ROOT=path.resolve(process.argv[2]),OUT=process.argv[3];
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg'};
/* as on Cloudflare: /es is es.html */
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';else if(!path.extname(p))p+='.html';const f=path.join(ROOT,p);fs.readFile(f,(e,d)=>{if(e||!f.startsWith(ROOT)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const Q={en:'privacy',hi:'प्राइवेसी',es:'privacidad',pt:'privacidade',br:'privacidade',de:'datenschutz',fr:'vie privée',ar:'الخصوصية'};
let bad=0;const say=(ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'BAD ',...a)};
srv.listen(0,async()=>{const U='http://127.0.0.1:'+srv.address().port+'/',b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio']});
const page=async(l,vp)=>{const c=await b.newContext(vp||{viewport:{width:375,height:740},isMobile:true,hasTouch:true}),p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(String(e).slice(0,120)));await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.addInitScript(l=>{localStorage.setItem('ld-last',String(Date.now()));localStorage.setItem('happy.fvs','"done"');localStorage.setItem('happy.lang',l)},l);return p};
const L=Object.keys(Q),shot=async(p,n)=>{if(OUT)await p.screenshot({path:`${OUT}/${n}.jpg`,type:'jpeg',quality:70})};
const one=async l=>{const p=await page(l),want=l==='en'?'/privacy/':`/privacy/${l}.html`;try{
 const home=async()=>{await p.goto(U+(l==='en'?'':l),{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.happyFind&&window.happyAcc&&window.happyEmber,null,{timeout:2e4});await p.waitForTimeout(900)};
 await home();await p.evaluate(()=>happyFind.open());await p.waitForSelector('#fndIn');await p.fill('#fndIn',Q[l]);await p.waitForTimeout(500);await shot(p,'find-'+l);
 const g=await p.evaluate(()=>{const r=document.querySelector('.fnd-r');return r?r.dataset.go+' '+r.innerText.replace(/\s+/g,' '):''});await p.locator('.fnd-r').first().tap();await p.waitForURL('**'+want,{timeout:8e3}).catch(()=>{});say(p.url().endsWith(want),l,'Find:',g,'>',p.url().replace(U,'/'));
 const t=await p.evaluate(()=>({h:document.querySelector('h1').innerText,over:document.documentElement.scrollWidth-innerWidth,mail:!!document.querySelector('a[href="mailto:hello@happember.com"]'),lang:document.documentElement.lang,dir:document.documentElement.dir,back:[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')).filter(h=>!/^(mailto|https)/.test(h)).slice(0,3)}));say(t.over<=0&&t.mail,l,'page:',JSON.stringify(t));
 await home();await p.evaluate(()=>happyAcc.open?happyAcc.open():happyAcc());await p.waitForTimeout(900);const a=p.locator('.acc-h a[href^="privacy/"]').first();const v=await a.isVisible().catch(()=>false);if(v)await a.scrollIntoViewIfNeeded();await shot(p,'acc-'+l);say(v,l,'sign-in:',v?await a.innerText():'no link');if(v){await a.tap();await p.waitForURL('**'+want,{timeout:8e3}).catch(()=>{});say(p.url().endsWith(want),l,'sign-in opens',p.url().replace(U,'/'))}
 }catch(e){say(false,l,'STOP',why(e))}say(!p.er.length,l,'errors:',p.er.length?p.er[0]:'none');await p.context().close()};
for(let i=0;i<L.length;i+=2)await Promise.all(L.slice(i,i+2).map(one));
/* First Light links */
const p=await page('en');for(const [w,ok] of [['Mondays',1],['bad news',1],['LAUNDRY',1],['kill myself',0],['you are worthless',0],['mondays<b>',0],['Mondays kill',0],['',0]]){await p.goto(U+'calm/?worry='+encodeURIComponent(w),{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);const t=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));const there=!!w&&t.toLowerCase().includes(w.toLowerCase());say(there===!!ok,'First Light link',JSON.stringify(w),'shown:',there,'|',t.slice(0,70))}
say(!p.er.length,'First Light errors:',p.er[0]||'none');
console.log(bad?bad+' BAD':'doors work');await b.close();srv.close();process.exit(bad?1:0)});
