/* node test.js <happy folder> : a friend's letter above the fire. It lies there until it is read, then it is gone. Real taps, made-up people, private copy of the database.
   First time on a machine: ../../launch-qa/testkit/setup.sh . Must say "the letter is right". About 1 minute, alone */
const path=require('path'),{execFileSync}=require('child_process'),F=path.resolve(process.argv[2]);process.env.SITE=path.dirname(F);process.env.DB='letter_t';process.env.PR='5599';
const QA=process.env.QA||'/home/user/qa';execFileSync('bash',[QA+'/pg/db.sh',process.env.DB,process.env.PR],{stdio:'ignore'});
const {start,stop,Phone,K}=require('../../over-time/tests/phone'),{Server}=require('../../over-time/tests/server');
const id=/id:'(\d{4}-\d\d-\d\d\w?)',d:\[/.exec(require('fs').readFileSync(F+'/index.html','utf8'))[1],OUT=process.argv[3]||'/tmp';
let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'NO  ',n,v||x===undefined?'':JSON.stringify(x))};
(async()=>{await start();const be=new Server(),A=await K.mk(be,'Ana'),M=await K.mk(be,'Mum');await K.join(be,(await K.inv(be,A)).code,M);await be.q("insert into public.may(user_id,see,write) select id,false,false from auth.users on conflict do nothing");
 for(const dev of['phone','lap']){const a=new Phone(be,{as:A,dev:dev==='lap'?'lap':undefined,ls:{'happy.xmas.card':'1','happy.pet.tip':'3','happy.pet.did':'1','happy.news':id,'happy.ember.cabin':{v:5,been:3,big:9,sw:1}}});
  await K.note(be,M,[A],'Soup is in the fridge, '+dev);await a.visit(Date.now()+6e4,{hash:'#home',wait:4500});const p=a.p,w=t=>p.waitForTimeout(t);
  const at=s=>p.evaluate(s=>{const e=[...document.querySelectorAll(s)].find(e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getBoundingClientRect().width>8);if(!e)return null;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return{x,y,hit:!!h&&e.contains(h),t:e.getAttribute('aria-label')||e.innerText}},s);
  const tap=async s=>{const q=await at(s);if(!q||!q.hit){ok('can be touched: '+s,0,q);return}dev==='lap'?await p.mouse.click(q.x,q.y):await p.touchscreen.tap(q.x,q.y)};
  const L='.cab-bx .cab-letter',G='.cab-bx .cab-au[data-a=letter]';await p.evaluate(()=>happyEmber.openPet('sheet'));await w(4200);
  let q=await at(L);ok(dev+': a new letter lies above the fire',q&&q.hit&&/Mum/.test(q.t),q);await a.pic(`${OUT}/letter-${dev}-1.jpg`);
  await tap(L);await w(2600);ok(dev+': a tap opens it',/Soup/.test(await p.evaluate(()=>document.body.innerText)));await a.pic(`${OUT}/letter-${dev}-2.jpg`);
  await tap('.fru-ly.on .fru-x,.fru-ly.on [aria-label=Close]');const S=[];for(let i=0;i<12;i++){await w(200);S.push((await at(L))?1:0)}ok(dev+': read and closed, it is gone at once',!S.some(Boolean),S.join(''));ok(dev+': and its light is gone',!await at(G));await a.pic(`${OUT}/letter-${dev}-3.jpg`);
  ok(dev+': still in the cabin',!!await p.evaluate(()=>!!document.querySelector('.emb-pet.on.cab')));
  await K.note(be,M,[A],'And bread, '+dev);await a.away(0);await w(3500);q=await at(L);ok(dev+': the next letter lies there again',q&&/Mum/.test(q.t),q);
  await a.visit(Date.now()+12e4,{hash:'#home',wait:3500});await a.p.evaluate(()=>happyFromUs.openFresh());await a.p.waitForTimeout(1500);await a.visit(Date.now()+18e4,{hash:'#home',wait:3500});await a.p.evaluate(()=>happyEmber.openPet('sheet'));await a.p.waitForTimeout(4200);ok(dev+': read on Home, so nothing lies above the fire',!await a.see(L));ok(dev+': no errors',!a.errs.length,a.errs);await a.leave()}
 console.log(bad?bad+' WRONG':'the letter is right');await stop();process.exit(bad?1:0)})().catch(e=>{console.log('NO',String(e).slice(0,400));process.exit(1)});
