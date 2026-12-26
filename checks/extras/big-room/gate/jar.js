/* node test.js <happy folder> <phone|lap> [out] : the Smile jar above the fire. Real taps, made-up people, private copy of the database. Must say "the jar is right". About 1 minute for each size */
const path=require('path'),{execFileSync}=require('child_process'),F=path.resolve(process.argv[2]),dev=process.argv[3]||'phone',OUT=process.argv[4]||'/tmp';process.env.SITE=path.dirname(F);process.env.DB='jar_'+dev;process.env.PR=dev==='lap'?'5598':'5597';
const QA=process.env.QA||'/home/user/qa';execFileSync('bash',[QA+'/pg/db.sh',process.env.DB,process.env.PR],{stdio:'ignore'});
const {start,stop,Phone,K}=require('../../over-time/tests/phone'),{Server}=require('../../over-time/tests/server');
const id=/id:'(\d{4}-\d\d-\d\d\w?)',d:\[/.exec(require('fs').readFileSync(F+'/index.html','utf8'))[1];
let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'NO  ',n,v||x===undefined?'':JSON.stringify(x))};
(async()=>{await start();const be=new Server(),A=await K.mk(be,'Ana'),M=await K.mk(be,'Mum');await K.join(be,(await K.inv(be,A)).code,M);await be.q("insert into public.may(user_id,see,write) select id,false,false from auth.users on conflict do nothing");
 const a=new Phone(be,{as:A,dev:dev==='lap'?'lap':undefined,ls:{'happy.xmas.card':'1','happy.pet.tip':'3','happy.pet.did':'1','happy.news':id,'happy.ember.cabin':{v:5,been:3,big:9,sw:1}}});
 await K.note(be,M,[A],'Soup is in the fridge');await a.visit(Date.now()+6e4,{hash:'#home',wait:4500});const p=a.p,w=t=>p.waitForTimeout(t);
 const at=s=>p.evaluate(s=>{const e=[...document.querySelectorAll(s)].find(e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getBoundingClientRect().width>8);if(!e)return null;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return{x,y,w:r.width,h:r.height,l:r.left,r:r.right,hit:!!h&&e.contains(h),t:e.getAttribute('aria-label')||e.innerText,src:(e.querySelector('[data-p=jar]')||e).getAttribute('src')}},s);
 const tap=async(s,n=s)=>{let q;for(let i=0;i<12;i++){q=await at(s);if(q&&q.hit)break;await w(400)}if(!q||!q.hit){ok('can be touched: '+n,0,q);return}dev==='lap'?await p.mouse.click(q.x,q.y):await p.touchscreen.tap(q.x,q.y)};
 const cab=()=>p.evaluate(()=>!!document.querySelector('.emb-pet.on.cab')),jar=()=>p.evaluate(()=>document.documentElement.classList.contains('jar-open')),J='.cab-bx .cab-jar',L='.cab-bx .cab-letter',S=/big-jar-(\d)/;
 await p.evaluate(()=>happyEmber.openPet('sheet'));await w(4200);
 let j=await at(J),l=await at(L);ok('the jar stands above the fire, empty',j&&j.hit&&S.exec(j.src)?.[1]==='0'&&/Smile jar/.test(j.t),j);ok('a finger finds it (44 px)',j&&j.w>=44&&j.h>=44,j);ok('a new letter stands beside it and covers nothing',l&&l.hit&&l.l>=j.r-2,[j,l]);await a.pic(`${OUT}/jar-${dev}-1.jpg`);
 // read the letter, put it in the jar
 await tap(L,'the letter');await w(2600);await a.pic(`${OUT}/jar-${dev}-2.jpg`);await tap('.fru-ly.on .fru-sun','the bird');await w(8200);await tap('.fru-ly.on [data-jar=ask]','Put in my jar');await w(1500);ok('it says: In your jar',/In your jar/.test(await p.evaluate(()=>document.querySelector('.fru-ly').innerText)));
 ok('the jar waits with it until the letter is closed',S.exec((await at(J))?.src||'')?.[1]==='0');
 await tap('.fru-ly.on .fru-x,.fru-ly.on [aria-label=Close]','close');let fl=0;for(let i=0;i<14;i++){await w(110);if(await p.evaluate(()=>!!document.querySelector('.cab-fl'))){fl++;if(fl===3||fl===5)await a.pic(`${OUT}/jar-${dev}-fly${fl}.jpg`)}}
 ok('the letter flies into the jar',fl>1,fl);await w(1600);j=await at(J);ok('now the jar holds notes',S.exec(j.src)?.[1]==='1',j);ok('the place beside it is free',!await at(L));ok('nothing left behind',!await p.evaluate(()=>document.querySelector('.cab-fl')));await a.pic(`${OUT}/jar-${dev}-3.jpg`);
 // the jar opens over the cabin, every way back leads to the cabin
 await tap(J,'the jar');await w(1500);ok('a tap opens the jar',await jar());ok('it lies over the cabin',await p.evaluate(()=>{const h=document.elementFromPoint(innerWidth/2,innerHeight*.5);return!!h&&!!h.closest('#jarSh')}));await a.pic(`${OUT}/jar-${dev}-4.jpg`);
 await tap('#jarX','close the jar');await w(1400);ok('its X leads back to the cabin',await cab()&&!await jar());ok('the jar can be touched again',(await at(J))?.hit);
 await tap(J,'the jar');await w(1500);await p.goBack();await w(1400);ok('Back of the phone leads to the cabin',await cab()&&!await jar());
 await tap(J,'the jar');await w(1500);await tap('#jarAllB','see all');await w(1200);await p.goBack();await w(1000);ok('Back from the list: still in the jar, the cabin waits',await cab()&&await jar());await tap('#jarX','close the jar');await w(1400);ok('and then the cabin',await cab()&&!await jar());
 if(dev==='lap'){await tap(J,'the jar');await w(1500);await p.keyboard.press('Escape');await w(1200);ok('Esc leads to the cabin',await cab()&&!await jar())}
 // write a new one from the cabin
 await tap(J,'the jar');await w(1500);for(let i=0;i<5;i++){await p.fill('#jarIn','A good thing '+i);await tap('#jarAdd','add');await w(900)}await tap('#jarX','close the jar');await w(1800);ok('six notes: it is fuller',S.exec((await at(J))?.src||'')?.[1]==='2',await at(J));await a.pic(`${OUT}/jar-${dev}-5.jpg`);
 // the quiet room
 await tap('.cab-b[data-c=calm]','Calm down with me');await w(1800);await tap(J,'the jar in the quiet room');await w(1500);ok('it opens in the quiet room too',await jar());await tap('#jarX','close the jar');await w(1400);ok('and leads back there',await cab()&&!await jar()&&await p.evaluate(()=>document.querySelector('.emb-pet').classList.contains('low')));
 await p.goBack();await w(1500);ok('Back from the quiet room: the cabin',await cab());await p.goBack();await w(2500);ok('Back once more: Home',!await cab());
 ok('no errors',!a.errs.length,a.errs);await a.leave();console.log(bad?bad+' WRONG':'the jar is right');await stop();process.exit(bad?1:0)})().catch(e=>{console.log('NO',String(e.stack||e).slice(0,600));process.exit(1)});
