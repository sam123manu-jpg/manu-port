/* node back.js <happy folder> : every page of About me, Back must land on About me; the other ways in must land on With Ember. iPhone, Android, laptop, eight languages. Must say "Back is right". */
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]),M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(ROOT,p),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':M[path.extname(p)]||'application/octet-stream'});r.end(d)})});
const DEV={iphone:{viewport:{width:430,height:780},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1'},android:{viewport:{width:360,height:640},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36'},laptop:{viewport:{width:1440,height:900}}};
(async()=>{await new Promise(r=>srv.listen(0,r));const U=`http://127.0.0.1:${srv.address().port}/`,b=await chromium.launch({args:['--mute-audio']});let bad=0,n=0;
const run=async(dev,l)=>{const c=await b.newContext(DEV[dev]);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.addInitScript(l=>{try{for(const[k,v]of Object.entries({'ld-last':'1','happy.xmas.card':'1','happy.fvs':'"done"','happy.wake':'{"old":1}','happy.pet.tip':'3','happy.emh.hint':'1'}))localStorage.setItem(k,v)}catch(e){}},l);
 await p.goto(U+(l==='en'?'':l+'.html'),{waitUntil:'load'});await p.waitForFunction(()=>window.happyEmber);await p.waitForTimeout(1200);
 const at=()=>p.evaluate(()=>{const s=document.getElementById('embSh');return (s.classList.contains('emb-on')?'':'closed ')+(s.querySelector('#embRest')?'about':s.querySelector('.onb-wm')?'ember':'sub')}),
 tap=async s=>{await p.locator('#embSh '+s).first().click();await p.waitForTimeout(500)},ok=(w,g,x)=>{n++;if(g!==x){bad++;console.log('WRONG',dev,l,w,g,'should be',x)}};
 await p.evaluate(()=>happyEmber.openSheet());await p.waitForTimeout(900);
 await tap('[data-d=set]');ok('gear',await at(),'about');
 /* Start fresh stands on the page What I know about you since 25 Dec 2026 */const KN=await p.locator('#embSh [data-d=know]').count()?'know':'fresh';for(const d of['lang','look','bday',KN]){if(!await p.locator(`#embSh [data-d=${d}]`).count()){bad++;console.log('no',d);continue}
  await tap(`[data-d=${d}]`);ok(d+' open',await at(),'sub');if(d==='look'&&dev!=='laptop'&&l==='en')await p.screenshot({path:`/tmp/s/${dev}-look.png`});
  await tap('[data-back]');ok(d+' back',await at(),'about');if(d==='look'&&l==='en')await p.screenshot({path:`/tmp/s/${dev}-back.png`})}
 await tap('[data-back]');ok('about back',await at(),'ember');
 await tap('.lok-in');ok('link',await at(),'sub');await tap('[data-back]');ok('link back',await at(),'ember');
 await tap('[data-d=set]');await tap('[data-d=look]');await p.evaluate(()=>happyEmber.closeSheet());await p.waitForTimeout(700);
 await p.evaluate(()=>happyEmber.openSheet(happyEmber.lookView));await p.waitForTimeout(900);ok('door in Find',await at(),'sub');await tap('[data-back]');ok('Find back',await at(),'ember');
 if(errs.length){bad++;console.log(dev,l,errs)}await c.close()};
const why=e=>{const m=String(e&&e.message||e),t=m.match(/<[^>]{1,200}>[^\n]*intercepts pointer events/g);return m.split('\n')[0].slice(0,140)+(t?' | on top of it: '+t[t.length-1].replace(' intercepts pointer events','').slice(0,150):'')};/* what lies on top of a button that can't be tapped */
const Q=[...['en','hi','es','pt','br','de','fr','ar'].map(l=>['iphone',l]),['android','en'],['android','ar'],['laptop','en']];await Promise.all([1,2,3].map(async()=>{while(Q.length){const a=Q.shift();try{await run(...a)}catch(e){bad++;console.log('FELL',a,why(e))}}}));
console.log(n,'checks,',bad?bad+' WRONG':'Back is right');await b.close();srv.close()})();
