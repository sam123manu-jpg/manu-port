/* helper of step.js: two made-up friends, each with a browser page, and a private copy of the database */
const QA=process.env.QA||'/home/user/qa';const N=process.env.N||'1',DB='step'+N,PORT=String(5840+ +N);Object.assign(process.env,{DB,PR:PORT});
require('child_process').execFileSync('bash',[QA+'/pg/db.sh',DB,PORT],{stdio:'ignore'});
const K=require(QA+'/t/kit.js'),{L}=K,wait=t=>new Promise(r=>setTimeout(r,t));let port,b;const T0=Date.now(),log=(...a)=>console.log(((Date.now()-T0)/1000).toFixed(1).padStart(6)+'s',...a);
const init=async()=>{port=(await L.serve(0)).port;b=await L.launch();return b};
const open=async(o={})=>{const x={net:[],off:false,hang:false};x.c=await L.ctx(b,port,{be:o.be,dev:o.dev||'phone',vp:o.vp||{width:393,height:700},to:20000,ls:{'happy.lang':'"en"','happy.xmas.card':'1','happy.cnt.off':'1','happy.acc.ask':'1','happy.fvs':'done','happy.onb':'2',...(o.ls||{})}});
 await x.c.route(/supabase\.co/,async r=>{const m=/rpc\/(\w+)/.exec(r.request().url());if(m)x.net.push([Date.now(),m[1],x.off?'cut':x.hang?'hang':'']);if(x.off)return r.abort('internetdisconnected');if(x.hang)return;return r.fallback()});
 await x.c.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.mpc,dialog:has(.mpc),#dskAsk,.xpc{display:none!important}';document.head.append(s)}));
 x.p=await x.c.page0(o.hash||'',300);x.errs=x.p.errs;x.T=(f,a)=>x.p.evaluate(f,a);x.w=t=>x.p.waitForTimeout(t);
 await x.p.waitForFunction(()=>window.happyFuture&&window.happyEmber&&window.happyFromUs&&window.happyTwo&&window.happyAcc,null,{timeout:30000});await x.w(1500);
 x.sh=n=>process.env.OUT?x.p.screenshot({path:process.env.OUT+'/'+n+'.jpg',type:'jpeg',quality:80}):Promise.resolve();
 x.at=t=>x.T(t=>{for(const e of[...document.querySelectorAll('button,a')].reverse()){if(!((e.innerText||'').trim()||e.getAttribute('aria-label')||'').replace(/\s+/g,' ').startsWith(t))continue;const r=e.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2,h=r.width>4&&!e.disabled&&document.elementFromPoint(X,Y);if(h&&e.contains(h))return[X,Y]}},t);
 x.tap=async(t,w=900)=>{let l='';for(let i=0;i<50;i++){const r=await x.at(t),k=r&&r.map(Math.round).join();if(r&&k===l){await x.p.touchscreen.tap(...r);await x.w(w);return}l=k;await x.w(200)}throw Error('no button: '+t+' | '+(await x.text()).slice(0,400))};
 x.text=()=>x.T(()=>document.body.innerText.replace(/\s+/g,' '));
 /* what this phone shows of the puzzle: pieces per square, the names on the squares, the line under it, whether the other one is "here" */
 x.see=id=>x.T(id=>{const g=happyTwo.get(id);return g?{pieces:g.parts.map(p=>happyTwo.bits(p.l)),tags:[...document.querySelectorAll('.tw-pt .tw-tag')].map(e=>e.textContent),cap:(document.querySelector('.tw-cap')||{}).textContent||'',seats:g.seats.map(s=>(s.me?'me':s.name||'?')+(s.here?':here':':NOT here')),guest:!!g.guest,waiting:happyTwo.wait}:null},id);
 x.lay=(id,part,m)=>x.T(([id,p,m])=>happyTwo.lay(id,p,m),[id,part,m]);x.go=async id=>{await x.T(id=>happyTwo.go(id),id);await x.w(3500)};return x};
const start=(w,who)=>K.as(w.be,w.A,"select public.play_start(gen_random_uuid(),'walrus','L',96,5,false,null,$1::jsonb,'{0,1,1,0}') r",[JSON.stringify([{me:1},who])]).then(r=>r.rows[0].r.game);
const srv=(w,id)=>w.be.q('select part,laid::bit(24)::text b from public.play_part where play_id=$1 order by part',[id]).then(r=>(r.rows||r).map(x=>(x.b.match(/1/g)||[]).length));
const row=n=>(1<<n)-1;
module.exports={K,L,init,open,start,srv,row,wait,log,FULL:16777215,end:async(c=0)=>{await b.close();process.exit(c)}};
