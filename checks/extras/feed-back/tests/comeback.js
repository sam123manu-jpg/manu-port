/* Run before EVERY live push: node comeback.js <happy folder> [iphone|android] [page,page]   (1.5 minutes for each phone type; run the two at the same time). Must say "nothing late, nothing squeezed".
   Leaves and reopens every main page, and scrolls it down and up, as an iPhone AND as an Android phone. It looks WHILE things move, other tests look at the finished screen.
   LATE   = words that can be read 3.5 s after coming back, but not yet after 0.65 s (a page change itself takes 0.4 s)
   SHAPE  = a button whose width or height changes by more than 4 px while the page scrolls
   A fault counts only when it is there twice. Stills of the moments: /tmp/comeback/. Made after Manu's iPhone recording of 24 Dec 2026: the Feed title came 1.8 s late, the play button shrank to a bar. */
const {chromium}=require('/opt/node22/lib/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||'.'),OUT='/tmp/comeback';fs.mkdirSync(OUT,{recursive:true});
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]).replace(/^\/happy/,'');if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);fs.readFile(f,(e,d)=>{if(e||!f.startsWith(ROOT)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const DEV={iphone:{viewport:{width:402,height:760},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1'},
 android:{viewport:{width:412,height:780},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 15; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'}};
const LS={'ld-last':'1','happy.fvs':'"done"','happy.wake':'{"old":1}','happy.pet.tip':'3','happy.pet.did':'1','happy.emh.hint':'1'};
const PAGES=(process.argv[4]||'home,news,slow,sunrise,shake,simple,feedfix,movies,read,onestep,habits,learn').split(',');
const init=l=>{if(top!==window)return;try{if(!sessionStorage.__t){localStorage.clear();for(const k in l)localStorage.setItem(k,l[k]);sessionStorage.__t=1}}catch(e){}
 // words inside the window that a person can read now
 window.__read=()=>{const o=new Map(),w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.data.trim();if(t.length<3)continue;const e=n.parentElement;if(!e||!e.checkVisibility({visibilityProperty:true})||e.closest('script,style,[aria-hidden=true] .od'))continue;const g=document.createRange();g.selectNodeContents(n);const r=g.getBoundingClientRect();if(r.width<4||r.height<4||r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth)continue;
   let op=1,bl=0;for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const c=getComputedStyle(x);op*=+c.opacity;const m=/blur\(([\d.]+)px/.exec(c.filter);if(m)bl+=+m[1]}if(op>.55&&bl<3)o.set(n,t)}return o};
 // not looked at: #embHit = the invisible touch area over Ember, it grows and shrinks with her; .sclk = "New stories are in", words only, no box
 window.__late=(a,z,menu)=>{const k=t=>t.replace(/\d+/g,'0'),A=new Set([...a.values()].map(k));return[...z].filter(([n,t])=>!a.has(n)&&!A.has(k(t))&&(menu||!n.parentElement.closest('header,nav,#spRow'))).map(x=>x[1].slice(0,40))};
 window.__btn=()=>{const o=new Map();document.querySelectorAll('button,a,[role=button],[role=tab]').forEach(b=>{if(b.matches('#embHit,.sclk')||!b.checkVisibility({visibilityProperty:true}))return;const r=b.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;o.set(b,[b.offsetWidth,b.offsetHeight])});return o}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
srv.listen(0,'127.0.0.1',async()=>{const port=srv.address().port,b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--mute-audio','--no-sandbox','--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;
 const jobs=[];for(const d of process.argv[3]?[process.argv[3]]:['iphone','android'])for(const k of PAGES)jobs.push([d,k]);
 const one=async()=>{for(let j;j=jobs.shift();){const [d,k,again]=j,c=await b.newContext(Object.assign({timezoneId:'Europe/Madrid',locale:'en-GB'},DEV[d]));await c.addInitScript(init,LS);await c.route(u=>u.hostname!=='127.0.0.1'&&!/^(blob|data)/.test(u.protocol),r=>r.abort());const p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(String(e).slice(0,100)));
  const still=n=>p.screenshot({path:`${OUT}/${d}-${k}-${n}.jpg`,type:'jpeg',quality:60}).catch(()=>{});
  try{await p.goto(`http://127.0.0.1:${port}/happy/#${k}`,{waitUntil:'load',timeout:60000});await p.waitForTimeout(3500);const other=k==='read'?'learn':'read';
   // 1. leave, come back; what is late?
   const back=async(tag,menu)=>{await p.evaluate(h=>{location.hash=h},other);await p.waitForTimeout(1600);
    const r=await p.evaluate(k=>new Promise(res=>{const t0=performance.now();location.hash=k;const at=()=>{const t=performance.now()-t0;if(t<650)return requestAnimationFrame(at);const a=__read(),ms=Math.round(performance.now()-t0);window.__a=a;res(ms)};requestAnimationFrame(at)}),k);
    await still(tag);await p.waitForTimeout(2800);return[r,await p.evaluate(m=>__late(__a,__read(),m),menu)]};
   const l1=await back('back',true);
   // 2. scroll down and up; does a button change its shape?
   const sh=await p.evaluate(()=>new Promise(res=>{const a=__btn(),hit=new Map();let n=0;const f=()=>{const s=document.scrollingElement;s.scrollBy(0,n<22?55:-45);const z=__btn();for(const [e,[w,h]] of z){const o=a.get(e);if(!o){a.set(e,[w,h]);continue}if(Math.abs(o[0]-w)>4||Math.abs(o[1]-h)>4)hit.set(e,`${e.id||e.className||e.tagName} "${(e.getAttribute('aria-label')||e.innerText||'').trim().slice(0,20)}" ${o} -> ${w},${h}`)}if(++n<44)setTimeout(f,45);else res([...hit.values()])};f()}));
   await still('scroll');
   // 3. a place further down, then leave and come back to it; and scroll back to something already seen
   await p.evaluate(()=>scrollTo(0,innerHeight*2));await p.waitForTimeout(2500);await p.evaluate(()=>scrollTo(0,innerHeight*3));await p.waitForTimeout(2500);
   const l2=k==='news'?await back('deep',false)/* the menu hides further down, on purpose */:[0,[]];
   const l3=await p.evaluate(()=>new Promise(res=>{const t0=performance.now();scrollTo(0,innerHeight*2);setTimeout(()=>{const a=__read(),ms=Math.round(performance.now()-t0);setTimeout(()=>{res([ms,__late(a,__read(),false)])},2600)},600)}));
   const w=[];if(l1[1].length)w.push(`LATE on coming back (${l1[0]} ms): `+l1[1].join(' | '));if(l2[1].length)w.push(`LATE on coming back further down (${l2[0]} ms): `+l2[1].join(' | '));if(l3[1].length)w.push(`LATE on scrolling back (${l3[0]} ms): `+l3[1].join(' | '));if(sh.length)w.push('SHAPE: '+sh.join(' ; '));if(er.length)w.push('ERROR '+er.join(' | '));
   if(w.length&&!again){jobs.push([d,k,1]);console.log('?   '+d.padEnd(8)+k.padEnd(9)+'looks at it once more, saw: '+w.join(' ; ').slice(0,300));await c.close();continue}if(w.length)bad++;console.log((w.length?'BAD ':'ok  ')+d.padEnd(8)+k.padEnd(9)+`(${l1[0]} ms) `+w.join('\n             '))}catch(e){bad++;console.log('BAD ',d,k,String(e).slice(0,160))}
  await c.close()}};
 await Promise.all([one(),one(),one()]);console.log(bad?`${bad} pages with a fault: look at the stills in ${OUT}, run that page alone before you believe it`:'nothing late, nothing squeezed');await b.close();srv.close();process.exit(bad?1:0)});
