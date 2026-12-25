/* node hover.js <happy folder> [folder for pictures] : the cards under the menu open on Home and lead to their page. Must say "hover works" */
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]),OUT=process.argv[3];
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'};
http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(ROOT,p),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':M[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0,'127.0.0.1',async function(){
 const u=`http://127.0.0.1:${this.address().port}/`,exe=fs.readdirSync('/opt/pw-browsers').find(x=>/^chromium-\d/.test(x)),b=await chromium.launch({executablePath:`/opt/pw-browsers/${exe}/chrome-linux64/chrome`,args:['--mute-audio','--no-sandbox']});let bad=0;
 const old={'ld-last':'1','happy.fvs':'done','happy.onb':'1','happy.wake':'{"old":1}','happy.pet.tip':'3','happy.pet.did':'1','happy.emh.hint':'1'};
 const J=[['day','index.html',1440,860,14],['night','index.html',1440,860,22],['morning','index.html',1280,720,7],['evening','index.html',1440,860,18],['small','index.html',900,700,14],['new','index.html',1440,860,14,1],['ar','ar.html',1440,860,14],['de','de.html',1024,768,14]].filter(j=>fs.existsSync(path.join(ROOT,j[1]))&&(!process.argv[4]||process.argv[4].split(',').includes(j[0])));
 await Promise.all([0,1,2].map(async()=>{for(let j;j=J.shift();){const[n,f,w,h,hr,fresh]=j,c=await b.newContext({viewport:{width:w,height:h},timezoneId:'Europe/Lisbon'}),er=[],st={},no=t=>{bad++;st.BAD=(st.BAD||'')+t+'; '};
  await c.addInitScript(l=>{if(!sessionStorage.t){sessionStorage.t=1;for(const k in l)localStorage.setItem(k,l[k])}},fresh?{}:old);
  await c.addInitScript(d=>{const D=Date,o=d-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}}},Date.parse(`2026-12-25T${String(hr).padStart(2,'0')}:00:00Z`));
  await c.route(x=>x.hostname!=='127.0.0.1'&&!/^(blob|data)/.test(x.protocol),r=>r.abort());
  const p=await c.newPage();p.on('pageerror',e=>er.push(String(e).slice(0,160)));await p.goto(u+f,{waitUntil:'load'});
  const on=()=>p.evaluate(()=>{const e=document.querySelector('.hnv-panel'),r=e.getBoundingClientRect(),b=e.querySelector('[data-hnv]'),q=b&&b.getBoundingClientRect(),t=q&&document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return e.classList.contains('on')&&getComputedStyle(e).opacity>.9&&r.height>100&&!!t&&e.contains(t)});
  const at=id=>p.evaluate(i=>{const r=document.getElementById(i).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},id),hov=async id=>{await p.mouse.move(w/2,8);await p.waitForTimeout(500);const[x,y]=await at(id);await p.mouse.move(x-3,y);await p.mouse.move(x,y);await p.waitForTimeout(850)},pic=k=>OUT&&p.screenshot({path:`${OUT}/${n}-${k}.png`}),home=()=>p.evaluate(()=>happyHome.isOpen);
  try{
   if(fresh){await p.waitForTimeout(6000);await hov('t-news');st.first=await on();if(st.first)no('cards over the first visit');await pic('first')}
   else{if(await p.waitForSelector('.xpc',{timeout:15000}).then(()=>1,()=>0)){await p.waitForTimeout(1500);await hov('t-news');if(await on())no('cards over the postcard');await p.keyboard.press('Escape');await p.waitForTimeout(2200)}
    if(!await home())no('not on Home');
    await p.mouse.move(w/2,h-60);await p.waitForTimeout(400);
    for(const id of['t-news','t-simple','t-movies','t-onestep']){await hov(id);if(!await on())no('no cards at '+id);if(await p.$('.hnv-panel [aria-current=true]'))no('ring on Home');if(id==='t-news'||id==='t-movies')await pic(id)}
    st.col=await p.evaluate(()=>[...document.querySelectorAll('header.top,.hnv-panel')].map(e=>getComputedStyle(e).backgroundColor+' '+getComputedStyle(e).color).join(' | '));
    await p.mouse.move(w/2,h-60);await p.waitForTimeout(800);if(await on())no('cards stay open');
    await p.mouse.wheel(0,700);await p.waitForTimeout(700);await p.mouse.wheel(0,-200);await p.waitForTimeout(900);await hov('t-news');if(!await on())no('no cards after scrolling');await pic('scrolled');
    for(const id of['read','news','news']){await p.evaluate(()=>{if(!happyHome.isOpen)location.hash='home'});await p.waitForTimeout(1200);if(id==='news'&&st.n)await p.evaluate(()=>history.replaceState(null,'','#news'));if(id==='news')st.n=1;await p.mouse.move(w/2,h-60);await p.waitForTimeout(400);await hov(id==='read'?'t-movies':'t-news');await p.click(`.hnv-panel [data-hnv=${id}]`,{timeout:4000});await p.waitForTimeout(1500);if(await home()||await p.evaluate(i=>document.getElementById(i).hidden,id))no('card did not open '+id)}
    await p.mouse.move(w/2,h-60);await p.waitForTimeout(400);await hov('t-simple');if(!await on())no('no cards on the Feed');await pic('feed')}
  }catch(e){no(String(e).slice(0,200))}
  if(er.length)no(er.join(' | '));console.log(n,JSON.stringify(st));await c.close()}}));
 console.log(bad?bad+' faults':'hover works');await b.close();process.exit(bad?1:0)});
