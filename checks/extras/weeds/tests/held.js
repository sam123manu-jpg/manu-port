/* node held.js <happy folder> : weeds with flowers in your hand (31 Dec 2026). Real finger touches on a test Android phone and a test iPhone.
   Way: flower window > a bunch > Plant them > In a bed > Clear a bed. A tap and a pull must take a weed out. Must say "the weeds come out with flowers in your hand". About 1 minute, no database. */
const path=require('path'),fs=require('fs'),http=require('http'),os=require('os');let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/node-tools/node_modules/playwright')}
const F=path.resolve(process.argv[2]||''),SITE=fs.mkdtempSync(os.tmpdir()+'/weed-');
for(const f of fs.readdirSync(F))if(f!=='index.html')fs.symlinkSync(F+'/'+f,SITE+'/'+f);
{const t=fs.readFileSync(F+'/index.html','utf8'),a='const cabGiftTick=(p,dt)=>';if(t.split(a).length!==2){console.log('BAD  cabGiftTick is not where it was');process.exit(1)}fs.writeFileSync(SITE+'/index.html',t.replace(a,()=>'window.cabT={gift:o=>cabNeed(()=>cabGiftGo(o))};\n'+a))}
process.on('exit',()=>fs.rmSync(SITE,{recursive:true,force:true}));
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.mp4':'video/mp4','.woff2':'font/woff2','.css':'text/css','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(SITE,p),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(d)})});
const wait=t=>new Promise(r=>setTimeout(r,t));let bad=0;const is=(n,ok,got)=>{if(!ok){bad++;console.log('BAD ',n,JSON.stringify(got))}else if(process.env.V)console.log('ok  ',n)};
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await pw.chromium.launch({args:['--mute-audio']});
 for(const dev of['Pixel 7','iPhone 14']){const c=await b.newContext({...pw.devices[dev],defaultBrowserType:undefined});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  await c.addInitScript(()=>{for(const[k,v]of Object.entries({'happy.lang':'"en"','happy.xmas.card':'1','happy.cnt.off':'1','happy.gift':JSON.stringify({shelf:[{id:'11111111-1111-4111-8111-111111111111',k:'p8o3d2y7p1c5dhtk',r:'red',v:'w2',name:'Ember',ember:1,at:Date.now()}]})}))if(localStorage.getItem(k)==null)localStorage.setItem(k,v)});
  const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction(()=>window.happyGift&&window.happyEmber&&window.cabT,null,{timeout:60000});await wait(1500);
  await p.evaluate(()=>happyEmber.openPet('sheet'));await wait(1400);await p.evaluate(()=>cabT.gift({v:'yard'}));await p.waitForFunction(()=>document.querySelector('.gft.ok .gft-pg.on'),null,{timeout:60000});await wait(2000);
  const cdp=await c.newCDPSession(p),touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
  const mid=async(sel,txt,k=.5)=>{let e=p.locator(sel);if(txt)e=e.filter({hasText:txt});const bb=await e.filter({visible:true}).last().boundingBox();return[bb.x+bb.width/2,bb.y+bb.height*k]};
  const tap=async(sel,txt,k)=>{const[x,y]=await mid(sel,txt,k);await touch('touchStart',x,y);await wait(60);await touch('touchEnd');await wait(2500)};
  await tap('.gft-more','Flower window');await tap('.gft-sh[aria-label="Flowers from Ember"]');await tap('.gft-b.g-m','Plant them');await tap('.yd-how.b');await tap('.gft-b.g-m','Clear a bed');
  const n=()=>p.evaluate(()=>document.querySelectorAll('.gft-pg.on .yd-pt.w').length);is(dev+': two weeds in the old bed',await n()===2,await n());
  await tap('.gft-pg.on .yd-pt.w',null,.6);is(dev+': a tap takes a weed out',await n()===1,await n());
  if(await n()){const[x,y]=await mid('.gft-pg.on .yd-pt.w',null,.6);await touch('touchStart',x,y);for(let i=1;i<=14;i++){await wait(30);await touch('touchMove',x,y-170*i/14)}
   const t=await p.evaluate(()=>[...document.querySelectorAll('.gft-pg.on canvas.wd')].map(e=>e.style.transform));is(dev+': the weed moves with the finger',t.some(Boolean),t);await wait(1500);await touch('touchEnd');await wait(1500);is(dev+': a long pull takes it out',await n()===0,await n())}
  is(dev+': no error on the page',!errs.length,errs.slice(0,2));await c.close()}
 console.log(bad?`weeds with flowers in your hand are WRONG: ${bad}`:'the weeds come out with flowers in your hand');await b.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('BAD  stopped:',e.message.split('\n')[0]);process.exit(1)});
