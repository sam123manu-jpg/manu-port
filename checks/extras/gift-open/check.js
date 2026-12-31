/* node check.js <happy folder> [folder for pictures] : a friend opens a game gift in the cabin and taps Draw, Guess or Play. The game must open. Must say "the game gifts open". About 90 seconds, one browser, alone.
   31 Dec: the button gave an empty page since 27 Dec (the game was asked for as {id}, not id). No check tapped it. */
const path=require('path'),fs=require('fs'),{execFileSync}=require('child_process');const F=path.resolve(process.argv[2]||''),OUT=process.argv[3];
const SITE=fs.mkdtempSync('/tmp/gfo-');fs.symlinkSync(F,SITE+'/happy');process.on('exit',()=>fs.rmSync(SITE,{recursive:true,force:true}));
const QA=process.env.QA||'/home/user/qa',DB='flow_gfo',PORT='5599';Object.assign(process.env,{SITE,DB,PR:PORT});execFileSync('bash',[QA+'/pg/db.sh',DB,PORT],{stdio:'ignore'});
const K=require(QA+'/t/kit.js'),{L}=K,wait=t=>new Promise(r=>setTimeout(r,t));let port,b,bad=0;
const phone=async(w,u)=>{const ls={'happy.lang':'"en"','happy.xmas.card':'1','happy.cnt.off':'1',...await L.tok(w.be,u.email),'fru-mem':'1','happy.name':JSON.stringify(u.nm)};
 const c=await L.ctx(b,port,{be:w.be,dev:'gal',to:20000,ls});await c.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.mpc,dialog:has(.mpc),#dskAsk{display:none!important}';document.head.append(s)})});
 const p=await c.page0('',300);await p.waitForFunction(()=>window.happyGift&&window.happyGlad&&window.happyTwo&&window.happyDraw,null,{timeout:30000});await p.waitForTimeout(1500);return{c,p}};
/* a finger on what is really on top */
const tap=async(p,sel,text)=>{for(let i=0;i<50;i++){const at=await p.evaluate(([sel,text])=>{for(const e of [...document.querySelectorAll(sel)].reverse()){if(text&&(e.innerText||'').trim()!==text)continue;const r=e.getBoundingClientRect();if(r.width<5||e.disabled)continue;const X=r.left+r.width/2,Y=r.top+r.height/2,h=document.elementFromPoint(X,Y);if(h&&(e===h||e.contains(h)))return[X,Y]}return null},[sel,text]);if(at){await p.touchscreen.tap(...at);return}await wait(300)}throw Error('nothing to tap: '+(text||sel))};
const LINE=[[1,8,300,300,400,100,300,-100]];
const make={
 draw:(p,id)=>p.evaluate(async([id,ink])=>{const g=happyDraw.begin({kind:'paper',seats:[{me:1},{id}],pic:'dog',n:2});await happyDraw.send(g.id,{part:0,ink,strip:{a:[],b:[[1,8,950,400,40,0]]},cols:[1]},{seats:[{me:1},{id}]});await happyDraw.flush()},[id,LINE]),
 guess:(p,id)=>p.evaluate(async([id,ink])=>{const g=happyDraw.begin({kind:'guess',word:'our cat',own:1,clue:null,opts:[],seats:[{me:1}]});await happyDraw.send(g.id,{part:0,ink},{seats:[{me:1},{id}]});await happyDraw.flush()},[id,Array.from({length:12},(_,i)=>[1,8,100+i*60,200,100+i*60,700])]),
 puzzle:(p,id)=>p.evaluate(async id=>{await happyTwo.start({pic:'garden',o:'P',n:48,secret:false,word:null,seats:[{me:1},{id}],owner:[0,1],me:null});await happyTwo.flush()},id)};
/* the table of that game: its page, and the words Ember says there */
const there={draw:/draw|paper/i,guess:/guess/i,puzzle:/puzzle|pieces|part for you/i};
(async()=>{const s=await L.serve(0);port=s.port;b=await L.launch();
 for(const k of['draw','guess','puzzle']){let A,M;try{const w=await K.world(1,{bare:1,names:['Mia']});A=await phone(w,w.A);M=await phone(w,w.P[0]);await make[k](A.p,w.P[0].id);
  await M.p.evaluate(()=>happyDraw.look().then(()=>happyTwo.look()));await wait(800);await M.p.evaluate(()=>happyEmber.openPet());await wait(5500);
  await tap(M.p,'.cab-bo');await wait(2500);await tap(M.p,'.gl-pull');await wait(4000);await tap(M.p,'button',{draw:'Draw',guess:'Guess',puzzle:'Play'}[k]);await wait(4500);
  if(OUT){fs.mkdirSync(OUT,{recursive:true});await M.p.screenshot({path:`${OUT}/${k}.jpg`,type:'jpeg',quality:80})}
  const words=await M.p.evaluate(()=>[...document.querySelectorAll('.emb-pet *')].filter(e=>!e.children.length&&(e.textContent||'').trim()&&e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&e.getBoundingClientRect().width>1).map(e=>e.textContent.trim()).join(' ')),more=await M.p.evaluate(()=>[...document.querySelectorAll('button')].some(e=>(e.innerText||'').trim()==='More'&&e.checkVisibility({visibilityProperty:true})));
  const errs=M.c.errs.filter(e=>!/ResizeObserver/.test(e));
  if(errs.length||!more||!there[k].test(words)){bad++;console.log('BAD ',k,'gift: the game did not open.',JSON.stringify({more,errs:errs.slice(0,1).map(e=>e.split('\n')[0])}))}else console.log('ok  ',k)
 }catch(e){bad++;console.log('BAD ',k,'gift stopped:',String(e.message).split('\n')[0])}for(const x of[A,M])if(x)await x.c.close().catch(()=>{})}
 console.log(bad?`the game gifts do NOT open: ${bad} of 3`:'the game gifts open');await b.close();process.exit(bad?1:0)})();
