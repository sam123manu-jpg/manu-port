/* node walk-gate.js <happy folder> [folder for pictures or -] [fire,hide] [link2,link3,link6,app,asleep,twice,leave,won] : real friends arrive ONE BY ONE, for every game that goes in rounds. Must say "friends can come one by one". One browser, about 5 minutes for a game.
   Why: Manu's first real evening (27 Dec 2026) went wrong although every test was green. All tests had made-up friends who sat there from the start. So here everybody comes after the other, and after every step EVERY phone is looked at, the first one too.
   link2 link3 link6: one link for a group. So many people come, new ones without an account. link6 sends a seventh one too, who finds no place.
   app: picked in the app, no link anywhere. asleep: one friend never opens it, the others still get to the end. twice: the same link in a second browser, and once more in the first one. leave: who began goes away in the middle. won: one round, then who won the game, and another one.
   It asks happyRing for the state of a round and only taps what every game has, so the pages of a game may change. What a game makes and looks at goes in by happyRing.turn: the game's own test does that with a finger.
   A new game: add it to KINDS. Things that are planned and not built yet go into LATER: they are told, they are not BAD. Take them out when they are there */
const path=require('path'),fs=require('fs'),{execFileSync}=require('child_process');const F=path.resolve(process.argv[2]||''),OUT=process.argv[3]&&process.argv[3]!=='-'?process.argv[3]:'';
const HTML=fs.readFileSync(F+'/index.html','utf8');
const LATER=new Set([]);
const SITE=fs.mkdtempSync('/tmp/wlk-');fs.symlinkSync(F,SITE+'/happy');process.on('exit',()=>fs.rmSync(SITE,{recursive:true,force:true}));
const QA=process.env.QA||'/home/user/qa',PORT=String(5800+process.pid%180),DB='flow_wlk'+PORT;Object.assign(process.env,{SITE,DB,PR:PORT});

/* ---------- the games ---------- */
const INK=[[0x445533,0,200,200,4,4]];
const KINDS={
 fire:{name:'Imposter by the Fire',least:3,most:6,door:/kept a chair for you by the fire/,first:'.fi-ask',made:r=>!!r.mine,open:r=>r.ph!=='ask',over:r=>r.ph==='done',
  make:(r,i)=>[['answer',r.k==='num'?{v:7+i}:r.k==='ink'?{ink:[[0,0,200,200,40,40]]}:{t:'Answer '+i}]],
  look:(r,me,seats)=>[['point',{s:seats.find(s=>s!==me)}],['ready',{}]]},
 hide:{name:'Hide Ember',least:2,most:6,door:/is hiding an Ember from you/,first:'.dw-hho,.dw-hpl',made:r=>!!r.mine,open:r=>!!r.open,over:r=>!!r.done,
  make:(r,i)=>[['hide',{r:r.room.r,x:2000+900*i,y:5000,p:1,ink:INK,say:null}]],look:()=>[['look',{}],['hunt',{f:[],m:[],over:true}]]}};
/* the words on the host's one button, in the games of today and in the shared rule */
const GO=/^(That.s all of us|Go on without .+|See who won( without .+| now)?|Open the answers|Start the hunt|Start without them|End the talk|Yes, go on|Go on anyway)$/;
const HERE=Object.keys(KINDS).filter(k=>HTML.includes(`happyRing.kind('${k}'`)),WANT=(process.argv[4]||HERE.join()).split(',').filter(k=>HERE.includes(k));
if(!WANT.length){console.log('this version has none of these games, nothing to test');process.exit(0)}

execFileSync('bash',[QA+'/pg/db.sh',DB,PORT],{stdio:'ignore'});
const K=require(QA+'/t/kit.js'),{L}=K,wait=t=>new Promise(r=>setTimeout(r,t));let port,b,good=0,bad=0,pics=0,at='';const later={};
const say=(n,ok,got)=>{if(ok){good++;if(process.env.V)console.log('ok  ',at,n)}else if(LATER.has(n)){later[n]=(later[n]||0)+1}else{bad++;console.log('BAD ',at,'|',n,got===undefined?'':'| got '+got)}};
const until=async(f,ms=20000)=>{const t=Date.now();let g;do{try{g=await f();if(g)return g}catch(e){g=null}await wait(350)}while(Date.now()-t<ms);return null};
const is=async(n,f,ms)=>{const g=await until(f,LATER.has(n)?2500:ms);say(n,!!g);return g};

/* ---------- a phone ---------- */
const ALL=[];
const phone=async(w,u,name,hash='',kind)=>{const x={name,kind,i:ALL.length,mails:0},ls={'happy.lang':'"en"'};if(u)Object.assign(ls,await L.tok(w.be,u.email),{'fru-mem':'1','happy.xmas.card':'1','happy.cnt.off':'1','happy.fvs':'"done"','happy.name':JSON.stringify(u.nm)});
 x.c=await L.ctx(b,port,{be:w.be,dev:x.i%3===1?'s':'phone',to:20000,fresh:!u,ls});await x.c.addInitScript(()=>{navigator.share=()=>Promise.resolve();document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.mpc,dialog:has(.mpc),#dskAsk{display:none!important}';document.head.append(s)})});
 x.p=await x.c.page0(hash,300);await x.p.waitForFunction(()=>window.happyRing&&window.happyTwo&&window.happyDoor&&window.happyEmber,null,{timeout:30000});x.T=(f,a)=>x.p.evaluate(f,a);x.w=t=>x.p.waitForTimeout(t);
 x.sh=async n=>{if(OUT){fs.mkdirSync(OUT,{recursive:true});await x.p.screenshot({path:`${OUT}/${String(++pics).padStart(3,'0')}-${at.replace(/\W+/g,'-')}-${name}-${n}.jpg`,type:'jpeg',quality:45}).catch(()=>{})}};
 /* the buttons that a finger can really hit, by what they say */
 x.buttons=()=>x.T(()=>[...document.querySelectorAll('button,a')].flatMap(e=>{const r=e.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2,h=r.width>4&&!e.disabled&&document.elementFromPoint(X,Y);return h&&e.contains(h)?[{t:(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' '),X,Y}]:[]}));
 x.press=async re=>{const B=(await x.buttons()).reverse().find(q=>re.test(q.t));if(!B)return false;await x.p.touchscreen.tap(B.X,B.Y);await x.w(800);return B.t};
 x.text=()=>x.T(()=>document.body.innerText.replace(/\s+/g,' ').trim());x.top=()=>x.T(()=>{const v=[...document.querySelectorAll('.fru-sh.on,.jg')].pop();return((v||document.body).innerText||'').replace(/\s+/g,' ').trim().slice(0,320)});
 x.game=()=>x.T(k=>{const g=happyRing.games.find(g=>g.kind===k);return g?JSON.parse(JSON.stringify(g)):null},kind);
 /* the round that everybody is in: the oldest one that is not over */
 x.round=async()=>{const g=await x.game();return g&&[...g.rounds].reverse().find(r=>!KINDS[kind].over(r))||g&&g.rounds[0]||null};
 /* out of the cabin and in again, like somebody who comes back to the game */
 x.open=async()=>{if(await x.T(()=>!!happyEmber.pet&&(happyEmber.closePet(),true)))await x.w(1300);await x.T(k=>{const g=happyRing.games.find(g=>g.kind===k);if(g)happyTwo.go(g.id)},kind);await x.w(500);/* closing it offers once to keep the seat */if(await x.press(/^Not now$/)){await x.w(1200);if(await x.press(/^Look around first$/))await x.w(900);await x.T(k=>{const g=happyRing.games.find(g=>g.kind===k);if(g)happyTwo.go(g.id)},kind);await x.w(500)}};
 x.turn=async L=>{for(const[k,body]of L)await x.T(async([kind,k,body])=>{const g=happyRing.games.find(g=>g.kind===kind),r=[...g.rounds].reverse().find(r=>kind==='fire'?r.ph!=='done':!r.done);happyRing.turn(g.id,r.n,k,body);await happyRing.flush()},[kind,k,body])};
 x.make=async()=>{const r=await x.round();await x.turn(KINDS[kind].make(r,x.i));await x.open();await x.w(1200)};
 x.look=async()=>{const g=await x.game(),r=await x.round(),me=g.seats.find(s=>s.me).s;await x.turn(KINDS[kind].look(r,me,g.seats.filter(s=>!s.gone).map(s=>s.s)));await x.open();await x.w(900)};
 ALL.push(x);return x};

/* from the link to the first move, whatever the way asks for: a name, an email, a code. Tells how far the email stood before the first move */
const come=async(x,o={})=>{const G=KINDS[x.kind],m=`w${Date.now()}${x.i}@t.local`;x.asked=0;for(let i=0;i<26;i++){
  if(await x.T(s=>[...document.querySelectorAll(s)].some(e=>e.offsetWidth&&!e.closest('.off')),G.first))return true;
  const f=await x.T(()=>{const v=e=>e&&e.offsetWidth>0,q=s=>[...document.querySelectorAll(s)].filter(v).pop();return{code:!!q('[name=code]'),mail:!!q('[name=email]'),nick:!!q('[name=nick]')}});
  if(o.full&&!f.mail&&!f.code&&/full|no (free )?(place|chair)|is gone|are gone|taken/i.test(await x.text()))return'full';
  /* the first name, on the page of the door */const N=x.p.locator('.jg-p-tw-line .tw-pa textarea:visible').last();if(await N.count()&&await N.inputValue().catch(()=>'x')===''){await N.fill(x.name);await x.w(300)}
  if(await x.press(/^(No, somebody else|No, I.m new|None of these)$/)){await x.w(900);continue}
  if(f.code){await x.p.locator('[name=code]:visible').last().fill('482913').catch(()=>{});await x.w(600);await x.press(/^It.s me$/);await x.w(1200);continue}
  if(f.mail){x.asked=1;if(f.nick)await x.p.locator('[name=nick]:visible').last().fill(x.name);await x.p.locator('[name=email]:visible').last().fill(m);await x.p.locator('.dor-go:visible').last().click().catch(()=>{});await x.w(900);continue}
  if(f.nick){await x.p.locator('[name=nick]:visible').last().fill(x.name);await x.p.keyboard.press('Enter');await x.w(900);continue}
  if(!await x.press(/^(Join .+|Sit down|Hide mine|Hide yours|Take my (seat|chair|place)|Come in|Yes, that.s me|Go straight in|Play|I.m in|Start hiding)$/))await x.w(700)}
 return false};

/* ---------- every phone, after every step ---------- */
const look=async(X,n,o={})=>{const G=KINDS[X[0].kind],host=X.find(x=>x.host)||X[0];
 for(const x of X){const g=await until(async()=>{const g=await x.game();return g&&g.seats.filter(s=>!s.gone&&(s.here||s.me)).length===n&&g},25000);say(`${x.name} knows of ${n} people`,!!g,g===null?JSON.stringify(((await x.game()||{}).seats||[]).filter(s=>!s.gone).length):undefined);
  const t=await x.text();say(x.name+': no broken words on the page',!/\bundefined\b|\bNaN\b|\[object|\bnull\b/.test(t),(t.match(/.{0,30}(undefined|NaN|\[object|\bnull\b).{0,20}/)||[])[0]);
  const B=(await x.buttons()).filter(q=>GO.test(q.t)).map(q=>q.t);if(o.go!==undefined){if(x===host)await is(`the host ${o.go?'can':'cannot'} go on with ${n}`,async()=>(await x.buttons()).some(q=>GO.test(q.t))===o.go,o.go?14000:1500);else if(HTML.includes('ring_next'))say(x.name+' has no button of the host',!B.length,B.join())}
  /* on the waiting page: who has done their part, while the round has not opened yet */const R_=await x.round()||{};if(x!==host&&n>1&&G.made(R_)&&!G.open(R_))await is('everybody reads who the host is',async()=>(await x.top()).includes(host.name),3000)}};
const both=async(X,f,n)=>{for(const x of X)await is(`${x.name}: ${n}`,async()=>{await x.T(()=>happyRing.look());return f(await x.game())},25000)};
/* everybody looks, one after the other, and the round ends by itself with the last one */
const finish=async(X,o={})=>{const G=KINDS[X[0].kind],R=o.R;await both(X,g=>G.open(g.rounds.find(r=>r.n===R)||{}),'the second half is open');for(const x of X)await x.look();
 await both(X,g=>{const r=g.rounds.find(r=>r.n===R);return r&&G.over(r)},'it is over by itself, after the last one');const W=[];for(const x of X){const g=await x.game();W.push(JSON.stringify((r=>r.win||r.res||[r.imp,r.how])(g.rounds.find(r=>r.n===R))))}say('every phone says the same end',new Set(W).size===1,W.join(' / ').slice(0,300));for(const x of X)await x.sh('end')};

const group=async(w,kind)=>{const M=await phone(w,w.A,'Manu','',kind);M.host=1;await M.T(k=>happyRing.start({kind:k,seats:[{me:1}],grp:true}),kind);await M.open();await M.w(1500);await M.make();await M.sh('alone');/* the link goes out, like a person does it */if(await M.press(/^Send the link$/))await M.w(1200);await M.open();await M.w(900);await M.sh('sent');M.hash=await M.T(k=>{const u=happyRing.share(happyRing.games.find(g=>g.kind===k),'all').url;return u.slice(u.indexOf('?'))},kind);return M};
const NEW=['Tom','Ana','Ben','Cleo','Dan','Eva'];
/* so many people, one link, the whole round */
const link=n=>async kind=>{const G=KINDS[kind];if(n<G.least)return;const w=await K.world(0,{bare:1}),M=await group(w,kind),X=[M];await look(X,1,{go:false});
 for(let i=1;i<n;i++){const x=await phone(w,null,NEW[i-1],M.hash,kind);await is(x.name+' reads what the link is for',async()=>G.door.test(await x.text()),9000);await x.sh('door');const ok=await come(x);say(x.name+' gets to the first move',ok===true,await x.top());if(ok!==true){await x.sh('stuck');return}
  say('the first move comes before the email',!x.asked);await x.sh('first');X.push(x);await look(X,i+1);await x.make();await x.sh('waits');/* the last place is taken: nobody else can come, so it goes on by itself */await look(X,i+1,i+1===G.most?{}:{go:i+1>=G.least});await M.sh('host')}
 if(n===G.most){const x=await phone(w,null,NEW[n-1],M.hash,kind);const r=await come(x,{full:1});await x.w(1500);await x.sh('no-place');say('the seventh reads that it is full before any email',r==='full'&&!x.asked);await x.w(1500);const g=await x.game();say('and has no seat',!g);say('and is not left with an empty page',(await x.top()).length>20)}
 /* the link is still open (or full): the host says that this is everybody */if(!await until(async()=>G.open(await M.round()),2500)){const t=await M.press(GO);say('the host goes on',!!t);await M.w(900);if(!G.open(await M.round()))await M.press(GO)}
 await finish(X,{R:1})};
const SC={link2:link(2),link3:link(3),link6:link(6),
 /* two friends who have the app, nobody sends a link */
 async app(kind){const G=KINDS[kind],w=await K.world(G.least,{bare:1,names:['Mia','Leo','Zoe']}),P=w.P.slice(0,G.least-1),M=await phone(w,w.A,'Manu','',kind);M.host=1;const A=await phone(w,P[0],P[0].nm,'',kind);await A.w(1500);
  await M.T(([k,s])=>happyRing.start({kind:k,seats:[{me:1},...s.map(id=>({id}))]}),[kind,P.map(p=>p.id)]);await M.open();await M.w(1200);await M.make();const X=[M];
  for(const[i,p]of P.entries()){const x=i?await phone(w,p,p.nm,'',kind):A;await is(x.name+' sees it on Home, without a link',async()=>{const c=await x.T(()=>{happyRing.look();return(happyRing.card()||{}).s||''});return c},40000);await x.sh('home');
   /* looked and went away again: the turn is still there */await x.open();await x.w(1800);await x.T(()=>happyEmber.pet&&happyEmber.closePet());await x.w(1500);await is('it stays on Home while my turn is open',()=>x.T(()=>!!happyRing.card()));await x.open();await x.w(900);say(x.name+' gets to the first move',await come(x)===true,await x.top());await x.make();X.push(x)}
  await is('it goes on by itself when everybody is done',async()=>{await M.T(()=>happyRing.look());return G.open((await M.game()).rounds.find(r=>r.n===1))},15000);await finish(X,{R:1})},
 /* one who was asked never opens it */
 async asleep(kind){const G=KINDS[kind],w=await K.world(G.least,{bare:1,names:['Mia','Leo','Zoe']}),P=w.P,M=await phone(w,w.A,'Manu','',kind);M.host=1;await M.T(([k,s])=>happyRing.start({kind:k,seats:[{me:1},...s.map(id=>({id}))]}),[kind,P.map(p=>p.id)]);await M.open();await M.w(900);await M.make();const X=[M];
  for(const p of P.slice(0,-1)){const x=await phone(w,p,p.nm,'',kind);await until(async()=>{await x.T(()=>happyRing.look());return x.game()});await x.open();await x.w(900);await come(x);await x.make();X.push(x)}
  say('it waits for the one who is missing',!G.open((await M.game()).rounds.find(r=>r.n===1)));await M.open();await M.w(5000);await M.sh('one-asleep');const nm=P[P.length-1].nm;await is('the host reads who is missing',async()=>(await M.top()).includes(nm),12000);
  const t=await until(()=>M.press(GO),12000);say('the host goes on without them',!!t);await M.w(900);if(!G.open((await M.game()).rounds.find(r=>r.n===1)))await M.press(GO);await finish(X,{R:1})},
 /* the same link again: in the same browser it is my own seat, in another one nobody gets my seat for nothing */
 async twice(kind){const w=await K.world(0,{bare:1}),M=await group(w,kind),x=await phone(w,null,'Tom',M.hash,kind);say('Tom gets to the first move',await come(x)===true,await x.top());await x.make();await x.p.goto(x.p.url().split('?')[0]+M.hash).catch(()=>{});await x.w(5000);await x.sh('link-again');await is('the same browser: still one seat',async()=>{await x.T(()=>happyRing.look());return(await x.game()).seats.filter(s=>!s.gone).length===2});await is('and the move is still there',async()=>KINDS[kind].made(await x.round()));
  const y=await phone(w,null,'Tim',M.hash,kind);await y.w(3000);await y.sh('other-browser');const t=await y.text();say('another browser shows nothing of what Tom did',!/Answer 1/.test(t))},
 /* a game of one round, to the very end: who won the game, and once more with the same people */
 async won(kind){const G=KINDS[kind],w=await K.world(G.least,{bare:1,names:['Mia','Leo','Zoe']}),P=w.P.slice(0,G.least-1),M=await phone(w,w.A,'Manu','',kind);M.host=1;if(!await M.T(()=>!!happyRing.rounds))return;await M.T(async([k,s])=>{const g=await happyRing.start({kind:k,seats:[{me:1},...s.map(id=>({id}))]});await happyRing.rounds(g.id,1)},[kind,P.map(p=>p.id)]);await M.open();await M.w(900);await M.make();const X=[M];
  for(const p of P){const x=await phone(w,p,p.nm,'',kind);await until(async()=>{await x.T(()=>happyRing.look());return x.game()});await x.open();await x.w(900);await come(x);await x.make();X.push(x)}await finish(X,{R:1});
  for(const x of X){await is(x.name+': the game is over',async()=>{await x.T(()=>happyRing.look());return(await x.game()).done});await x.open();for(let i=0;i<9&&!/win the game|wins the game|share it|Nobody won/.test(await x.top());i++){if(!await x.press(/^(Skip to the end|Who won the game\?|Go on|Nobody this time|Look)$/))await x.w(1500)}say(x.name+' reads who won the game',/win the game|wins the game|share it|Nobody won/.test(await x.top()),await x.top());await x.sh('winner')}
  const t=await M.press(/^Another one$/);say('and can start another one',!!t);await M.w(1500);await M.press(new RegExp('^'+G.name+'$'));await is('it is there, with the same people',()=>M.T(([k,n])=>happyRing.games.some(g=>g.kind===k&&!g.done&&g.seats.length===n),[kind,X.length]),12000);await M.sh('another')},
 /* who began goes away in the middle, the others get to the end */
 async leave(kind){const G=KINDS[kind],w=await K.world(G.least,{bare:1,names:['Mia','Leo','Zoe']}),M=await phone(w,w.A,'Manu','',kind);await M.T(([k,s])=>happyRing.start({kind:k,seats:[{me:1},...s.map(id=>({id}))]}),[kind,w.P.map(p=>p.id)]);await M.open();await M.w(900);await M.make();const X=[];
  for(const p of w.P){const x=await phone(w,p,p.nm,'',kind);await until(async()=>{await x.T(()=>happyRing.look());return x.game()});await x.open();await x.w(900);await come(x);X.push(x)}
  await X[0].make();await M.T(async k=>{happyRing.leave(happyRing.games.find(g=>g.kind===k).id);await happyRing.flush()},kind);await both(X,g=>g.seats.filter(s=>!s.gone).length===G.least&&g.seats.some(s=>s.maker&&!s.gone),'somebody else is host now');say('the game is not over',!(await X[0].game()).done);for(const x of X.slice(1))await x.make();await both(X,g=>G.open(g.rounds.find(r=>r.n===1)||{}),'it goes on without the one who began');await finish(X,{R:1})}};

(async()=>{port=(await L.serve(0)).port;b=await L.launch();const t0=Date.now(),W=process.argv[5]?process.argv[5].split(','):Object.keys(SC);
 for(const k of WANT)for(const s of W){at=`${KINDS[k].name}, ${s}`;const t=Date.now(),b0=bad;let cap;try{await Promise.race([SC[s](k),new Promise((_,no)=>{cap=setTimeout(()=>no(Error('it took more than eight minutes')),48e4)})])}catch(e){bad++;console.log('BAD ',at,'| stopped:',String(e.message).split('\n').slice(0,3).join(' ').slice(0,420));for(const x of ALL)await x.sh('stop')}finally{clearTimeout(cap)}
  for(const x of ALL.splice(0)){const e=(x.c.errs||[]).filter(e=>!/ResizeObserver/.test(e));if(e.length){bad++;console.log('BAD ',at,'|',x.name+': the page has an error:',e.slice(0,2).join(' || ').slice(0,400))}await x.c.close().catch(()=>{})}console.log(bad===b0?'     ':'  !  ',at,Math.round((Date.now()-t)/1000)+' s')}
 for(const n in later)console.log('LATER',n,`(${later[n]} times)`);console.log(bad?`friends can NOT come one by one: ${bad} of ${good+bad}`:`friends can come one by one (${good} things looked at, ${Math.round((Date.now()-t0)/1000)} s)`);await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('BAD  stopped:',String(e.message).slice(0,400));process.exit(1)});
