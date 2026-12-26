/* node fl-gate.js <happy folder> [folder for pictures] : flowers for a friend, between real accounts on a private copy of the test database. Must say "the flowers are right". About 60 seconds, one browser, two people at a time.
   1 give a bunch, plant it, it gets older only on days in the garden, blooms again, the giver hears it, six side by side and the seventh is a page in the book. 2 a link to somebody new. 3 without internet, taking back, an account that is deleted. */
const path=require('path'),fs=require('fs'),{execFileSync,execSync}=require('child_process');const F=path.resolve(process.argv[2]||''),OUT=process.argv[3];
if(!fs.readFileSync(F+'/index.html','utf8').includes('window.happyGift=')){console.log('this version has no flowers for friends yet, nothing to test');process.exit(0)}
/* the same version, with a way in for the test */
const SITE=fs.mkdtempSync('/tmp/flg-');fs.mkdirSync(SITE+'/happy');for(const f of fs.readdirSync(F))if(f!=='index.html')fs.symlinkSync(F+'/'+f,SITE+'/happy/'+f);
{const t=fs.readFileSync(F+'/index.html','utf8'),a='const cabGiftTick=(p,dt)=>';if(t.split(a).length!==2){console.log('BAD  cabGiftTick is not where it was');process.exit(1)}fs.writeFileSync(SITE+'/happy/index.html',t.replace(a,()=>'window.cabT={gift:o=>cabNeed(()=>cabGiftGo(o))};\n'+a))}
process.on('exit',()=>fs.rmSync(SITE,{recursive:true,force:true}));
const QA=process.env.QA||'/home/user/qa',DB='flow_g',PORT='5588';Object.assign(process.env,{SITE,DB,PR:PORT});execFileSync('bash',[QA+'/pg/db.sh',DB,PORT],{stdio:'ignore'});
const PS=`psql -h /tmp/hpg -p 5497 -U postgres -d ${DB} -q -At -v ON_ERROR_STOP=1 `;
if(execSync(PS+`-c "select to_regclass('public.flower_spot') is null"`).toString().trim()==='t'){/* the test database is older than this version */fs.copyFileSync(path.join(__dirname,'../db/migrate-17.sql'),'/tmp/hpg/flow_g.sql');fs.chmodSync('/tmp/hpg/flow_g.sql',0o644);execSync(PS+'-f /tmp/hpg/flow_g.sql',{stdio:'pipe'});execSync(PS+`-c "notify pgrst,'reload schema'"`,{stdio:'pipe'})}
const K=require(QA+'/t/kit.js'),{L}=K,wait=t=>new Promise(r=>setTimeout(r,t));let port,b,good=0,bad=0;
/* looks again until it is right, for at most 12 seconds: the robot is slow at times */
const is=async(n,f,want=true,ms=12000)=>{const W=JSON.stringify(want),t=Date.now();let g;do{try{g=JSON.stringify(await f())}catch(e){g=String(e.message).slice(0,120)}if(g===W){good++;if(process.env.V)console.log('ok  ',n);return true}await wait(300)}while(Date.now()-t<ms);bad++;console.log('BAD ',n,'| got',g,'| want',W);return false};
const phone=async(w,u,dev,hash='')=>{const x={},ls={'happy.lang':'"en"','happy.xmas.card':'1','happy.cnt.off':'1'};if(u)Object.assign(ls,await L.tok(w.be,u.email),{'fru-mem':'1'});x.c=await L.ctx(b,port,{be:w.be,dev,to:20000,ls});await x.c.addInitScript(()=>{navigator.share=()=>Promise.resolve()});
 const ready=()=>x.p.waitForFunction(()=>window.happyGift&&window.happyEmber&&window.cabT,null,{timeout:30000});x.p=await x.c.page0(hash,300);await ready();await x.p.w(1200);x.T=(f,a)=>x.p.evaluate(f,a);x.w=t=>x.p.w(t);
 x.again=async()=>{await x.p.reload();await ready();await x.w(1200)};x.sh=async n=>{if(OUT){fs.mkdirSync(OUT,{recursive:true});await x.p.screenshot({path:`${OUT}/${n}.png`})}};
 x.tap=async t=>{await x.p.locator('button,a').filter({hasText:t}).filter({visible:true}).last().click()};x.main=()=>x.p.locator('.gft-b.g-m:visible').last().click();
 x.txt=()=>x.T(()=>{const e=[...document.querySelectorAll('.gft .gft-pg.on')].pop();return e?e.innerText.replace(/\s+/g,' '):''});
 x.gift=async o=>{await x.T(()=>happyEmber.openPet('sheet'));await x.w(1300);await x.T(o=>cabT.gift(o),o);await x.p.waitForFunction(()=>document.querySelector('.gft.ok .gft-pg.on'),null,{timeout:30000});await x.w(1500)};
 x.spots=()=>x.T(()=>happyGift.spots.map(s=>[s.name,s.parts.map(p=>[p.r,p.v||'',p.days,happyGift.stage(p)])]));x.n=k=>x.T(k=>happyGift[k].length,k);x.gave=()=>x.T(()=>happyGift.gave.map(g=>[g.name,!!g.got]));
 x.end=async()=>{const e=x.c.errs.filter(e=>!/ResizeObserver/.test(e));if(e.length){bad++;console.log('BAD  the page has an error:',e.slice(0,2).join(' || '))}await x.c.close()};return x};
/* n days pass: on the server the flowers were last looked at n days earlier */
const ago=(w,u,n)=>w.be.q("update public.flower_spot set parts=(select jsonb_agg(p||jsonb_build_object('day',(p->>'day')::date-$2::int) order by i) from jsonb_array_elements(parts) with ordinality e(p,i)) where owner_id=$1",[u.id,n]);
const BN={k:'p8o3d2y7p1c5dhtk',r:'red',v:'w2'};
const ST={
 async friend(P){const w=await K.world(2,{bare:1}),M=w.P[0],A=await P(w,w.A,'phone'),B=await P(w,M,'small'),first=async()=>(await B.spots())[0][1][0].slice(2);
  await A.gift({v:'give',b:BN});await A.p.getByText('Anna',{exact:true}).last().click();await A.p.locator('.gft-tx textarea').fill('For your kitchen table.');await A.main();await is('given, and the server has it',A.gave,[['Anna',false]]);
  await B.again();await is('Home shows the flowers',()=>B.T(()=>/Flowers from\s*Manu/.test((document.querySelector('#ksfTop')||{}).textContent||'')));await B.sh('home');await B.p.locator('.ksf-f').first().click();await is('the bunch comes with the line',async()=>/For your kitchen table/.test(await B.txt()),true,25000);await B.sh('come');
  await B.w(1200);await B.main();await is('planted: day 1, in bud',B.spots,[['Manu',[['red','w2',1,0]]]]);await is('and it stands in the flower window',()=>B.n('shelf'),1);
  await A.again();await is('the giver hears that they grow there',()=>A.T(()=>[happyGift.gave.map(g=>!!g.got),(happyGift.card()||{}).h]),[[true],'Anna\u2019s garden']);
  const later=async n=>{await is('sent',()=>B.T(()=>JSON.parse(localStorage.getItem('happy.gift')).q.length),0);good--;await ago(w,M,n);await B.again();await B.w(900)};
  await later(1);await B.gift({v:'one',id:w.A.id});await is('a day later in bloom',first,[2,1]);await later(9);await is('nine days away do not count',first,[2,1]);
  for(let i=0;i<5;i++){if(i)await later(1);await B.T(()=>happyGift.day());await B.w(500)}await is('after seven days in the garden: seed heads',first,[7,3]);
  await A.T(f=>happyGift.told(f),M.id);await A.w(1200);await w.be.q("update public.flower_spot set new_at=now()-interval '8 days' where owner_id=$1",[M.id]);
  await B.gift({v:'one',id:w.A.id});await B.sh('seed');await B.tap('Let them bloom again');await is('they bloom again',async()=>(await first())[1],1);await B.w(1500);await A.again();await is('the giver hears it',()=>A.T(()=>happyGift.news.map(n=>n.what)),['again']);
  for(let i=0;i<6;i++)await A.T(([b,to,i])=>happyGift.give({...b,v:'p'+i},to,'Nr '+i),[BN,{id:M.id,name:'Anna'},i]);await B.again();await is('six more came',()=>B.n('come'),6);
  for(let i=0;i<6;i++){await B.T(()=>happyGift.plant(happyGift.come[happyGift.come.length-1].id));await B.w(400)}const all=()=>B.T(()=>[happyGift.spots[0].parts.length,happyGift.pages.length,happyGift.shelf.length,happyGift.come.length,JSON.parse(localStorage.getItem('happy.gift')).q.length]);
  await is('six stand side by side, the oldest is a page in the book',all,[6,1,6,0,0]);await B.again();await B.w(1500);await is('the same after opening the app again',all,[6,1,6,0,0])},
 async link(P){const w=await K.world(1,{bare:1}),A=await P(w,w.A,'phone');await A.gift({v:'give',b:BN,to:{name:'Tom'}});await A.main();await is('there is a link',()=>A.T(()=>/^[a-z0-9]{8,}$/i.test((happyGift.gave[0]||{}).code||'')));
  const u=new URL(await A.T(()=>happyGift.share(happyGift.gave[0]).url)).search,C=await P(w,null,'phone',u);await C.p.locator('button',{hasText:'See the flowers first'}).click();await is('somebody without an account sees the flowers',async()=>/Manu/.test(await C.txt()),true,25000);await C.sh('guest');
  const t=await K.mk(w.be,'Tom'),D=await P(w,t,'phone',u);await D.tap('Join Manu');await D.w(1500);const f=D.p.locator('input:visible');if(await f.count()){await f.last().fill('Tom');await D.tap('Join Manu')}
  await is('the new friend gets them',()=>D.T(()=>happyGift.come.length+happyGift.spots.length),1);await is('the page is open',async()=>/Manu/.test(await D.txt()),true,25000);await D.w(1500);await D.main();await is('and plants them',async()=>(await D.spots()).map(s=>s[0]),['Manu']);
  await is('they are friends now',async()=>(await w.be.q('select count(*)::int c from public.circle_people where owner_id=$1 and person_id=$2',[w.A.id,t.id])).rows[0].c,1);await A.again();await is('the giver sees who has them',A.gave,[['Tom',true]]);
  const X=await P(w,w.P[0],'phone',u);await X.w(3500);await is('the link gives them only once',()=>X.T(()=>happyGift.spots.length+happyGift.come.length),0)},
 async net(P){const w=await K.world(2,{bare:1}),M=w.P[0],A=await P(w,w.A,'phone'),B=await P(w,M,'phone'),srv=async()=>{const r=(await K.as(w.be,M,'select public.flower_all() r')).rows[0].r;return(r.all||r).spots.length};
  for(let i=0;i<2;i++)await A.T(([b,to])=>happyGift.give(b,to,''),[BN,{id:M.id,name:'Anna'}]);await B.again();await is('two came',()=>B.n('come'),2);
  await B.c.setOffline(true);await B.T(()=>{window.__f=window.fetch;window.fetch=()=>Promise.reject(new TypeError('Failed to fetch'))});await B.T(()=>happyGift.plant(happyGift.come[0].id));await is('planted without internet',()=>B.n('spots'),1);await is('the server does not know it yet',srv,0);
  await B.T(()=>{window.fetch=window.__f});await B.c.setOffline(false);await is('and it gets there later',srv,1,20000);await A.again();await is('one is still on its way',async()=>(await A.gave()).filter(g=>!g[1]).length,1);
  await is('taken back',()=>A.T(()=>{const g=happyGift.gave.find(g=>!g.got);return g?happyGift.back(g.id):true}));await B.again();await is('and gone there too',()=>B.n('come'),0);
  await w.be.q('delete from auth.users where id=$1',[w.A.id]);await B.again();await is('the giver\u2019s account is gone: the flowers stay, without a name',async()=>(await B.spots()).map(s=>s[0]),['Someone'])}};
(async()=>{const s=await L.serve(0);port=s.port;b=await L.launch();const W=process.argv[4]?process.argv[4].split(','):Object.keys(ST),t0=Date.now();
 await Promise.all([0,1].map(async()=>{while(W.length){const k=W.shift(),L_=[];try{await ST[k](async(...a)=>{const x=await phone(...a);L_.push(x);return x})}catch(e){bad++;console.log('BAD ',k,'stopped:',String(e.message).split('\n').slice(0,3).join(' ').slice(0,300));for(const[i,x]of L_.entries())await x.sh('stop-'+k+i).catch(()=>{})}for(const x of L_)await x.end().catch(()=>{})}}));
 console.log(bad?`the flowers are WRONG: ${bad} of ${good+bad}`:`the flowers are right (${good} things looked at, ${Math.round((Date.now()-t0)/1000)} s)`);await b.close();process.exit(bad?1:0)})();
