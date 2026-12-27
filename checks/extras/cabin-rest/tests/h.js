/* shared helper: SITE = folder that holds happy/ */
const fs=require('fs'),{L,...K}=require('/home/user/qa/t/kit.js'),wait=t=>new Promise(r=>setTimeout(r,t));
const OUT=process.env.OUT||'/home/user/w/out';fs.mkdirSync(OUT,{recursive:true});let port,b,srv;
const start=async()=>{srv=await L.serve(0);port=srv.port;b=await L.launch();return b};const stop=async()=>{await b.close();process.exit(0)};
const VP={iph:{width:393,height:659}};
const open=async(dev='phone',o={})=>{const x={dev};const C=x.c=await L.ctx(b,port,{dev:dev==='iph'?'phone':dev,vp:VP[dev]||o.vp,to:20000,time:o.time,be:o.be,rm:o.rm,ls:{'happy.lang':'"en"','happy.xmas.card':'1','happy.cnt.off':'1',...(o.ls||{})}});
 await C.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.mpc,dialog:has(.mpc),#dskAsk{display:none!important}';document.head.append(s);window.SAID=[];let l='';setInterval(()=>{const e=document.querySelector('.emb-pet .pet-say'),t=e&&e.classList.contains('on')?e.textContent.trim():'';if(t&&t!==l)SAID.push(t);l=t},100)})});
 const load=async(ms=1200)=>{x.p=await C.page0(o.hash||'',300);const p=x.p;x.T=(f,a)=>p.evaluate(f,a);x.w=t=>p.waitForTimeout(t);await p.waitForFunction(()=>window.happyWords&&window.happyEmber,null,{timeout:30000});await x.w(ms)};x.load=load;await load();
 x.sh=async n=>{const f=`${OUT}/${n}-${dev}.jpg`;await x.p.screenshot({path:f,type:'jpeg',quality:80});return f};
 x.at=t=>x.T(t=>{for(const e of [...document.querySelectorAll(/^[.#\[]/.test(t)?t:'button,a')].reverse()){if(!/^[.#\[]/.test(t)&&!(e.innerText||'').trim().replace(/\s+/g,' ').startsWith(t))continue;const r=e.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2,h=r.width>4&&!e.disabled&&document.elementFromPoint(X,Y);if(h&&e.contains(h))return[X,Y]}},t);
 x.fin=async(X,Y)=>dev.startsWith('lap')?x.p.mouse.click(X,Y):x.p.touchscreen.tap(X,Y);
 x.tap=async(t,w=700,n=60)=>{for(let i=0;i<n;i++){const r=await x.at(t);if(r){await x.fin(...r);await x.w(w);return r}await x.w(200)}throw Error('no button to tap: '+t)};
 /* a finger that is held: down, a path, up */
 x.cdp=await C.newCDPSession(x.p);const te=(type,P)=>x.cdp.send('Input.dispatchTouchEvent',{type,touchPoints:P?[{x:P[0],y:P[1],id:1}]:[]}),ms=(type,P)=>x.p.mouse[type==='touchStart'?'down':type==='touchEnd'?'up':'move'](...(type==='touchMove'?P:[]));
 x.down=async P=>{if(dev.startsWith('lap')){await x.p.mouse.move(...P);await x.p.mouse.down()}else await te('touchStart',P)};x.move=async P=>dev.startsWith('lap')?x.p.mouse.move(...P):te('touchMove',P);x.up=async()=>dev.startsWith('lap')?x.p.mouse.up():te('touchEnd');
 x.path=async(L_,step=16)=>{await x.down(L_[0]);for(const q of L_.slice(1)){await x.move(q);await x.w(step)}await x.up()};
 x.has=s=>x.T(s=>!!document.querySelector(s),s);x.said=()=>x.T(()=>SAID);x.zero=()=>x.T(()=>{SAID.length=0});
 x.cls=()=>x.T(()=>document.querySelector('.emb-pet').className);
 /* where Ember is on the screen */x.em=()=>x.T(()=>{const h=document.getElementById('embHit').getBoundingClientRect();return[h.left+h.width/2,h.top+h.height/2,h.width]});
 x.cabin=async(o={})=>{await x.tap('#t-kept',1200);await x.tap('Ember\u2019s cabin',300);await x.p.waitForSelector('.emb-pet.cab.on');await x.w(o.w==null?5500:o.w)};
 /* swipe the room until place n (Flowers, Cook, Fire, Play) is in the middle */x.go=async n=>{const N=['Flowers','Cook','Fire','Play'],i=()=>x.T(()=>[...document.querySelectorAll('.cab-pn')].findIndex(e=>e.getAttribute('aria-current')==='true'));if(await x.has('.emb-pet.cab-wd'))return;const vw=await x.T(()=>[innerWidth,innerHeight]);for(let k=0;k<5;k++){const c=await i(),t=N.indexOf(n);if(c===t)break;const d=t>c?-1:1,y=vw[1]*.27,a=vw[0]*(d<0?.8:.2);await x.path([[a,y],[a+d*40,y],[a+d*100,y],[a+d*170,y]],22);await x.w(1900)}};
 x.errs=()=>x.c.errs.filter(e=>!/ResizeObserver/.test(e));x.end=()=>x.c.close();return x};
module.exports={start,stop,open,wait,L,K,OUT};
