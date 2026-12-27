/* node sad.js <happy folder> [folder for pictures] : the three sad moments in Ember's cabin (26 Dec 2026), touched like with a finger.
   hard   "I don't want to live anymore" on the burning paper: the offer to talk comes, stays, covers nothing, opens the help page, and is gone on the next visit
   sad    "My mum died last week": no offer, no joke, no flower
   heavy  "It's a heavy day" on Home: your letter for a low day is offered, she is quiet in the cabin, the dim room is only a button. "Good" in the Feed ends it
   plain  "My boss moved the meeting": nothing of all that, she plays as always
   Must say "the sad moments are right". About 70 seconds, two pages at a time. The words alone: words.js */
const path=require('path'),fs=require('fs');const F=path.resolve(process.argv[2]||''),OUT=process.argv[3];
const H=fs.readFileSync(F+'/index.html','utf8');if(!H.includes('/*QUI*/')){console.log('this version has no quiet Ember yet, nothing to test');process.exit(0)}
const SITE=fs.mkdtempSync('/tmp/sad-');fs.symlinkSync(F,SITE+'/happy');process.on('exit',()=>fs.rmSync(SITE,{recursive:true,force:true}));process.env.SITE=SITE;
const QA=process.env.QA||'/home/user/qa',{L}=require(QA+'/t/kit.js'),wait=t=>new Promise(r=>setTimeout(r,t));let port,b,good=0,bad=0;
/* every line she may say on such a day, read from the page itself */
const flat=s=>s.replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ').trim(),QUIET=new Set(["I'm glad you told me. I'm right here.","I'm staying with you. We can just sit."]);
for(const m of H.matchAll(/'((?:hello|idle|burn\.done|burn\.take)\.low|idle\.sad|burn\.sad(?:\.done)?)':\[((?:'[^']*',?)+)\]/g))for(const l of m[2].matchAll(/'([^']*)'/g))for(const t of JSON.parse('"'+l[1].replace(/"/g,'\\"')+'"').split('|'))QUIET.add(flat(t));
const is=async(n,f,want=true,ms=15000)=>{const W=JSON.stringify(want),t=Date.now();let g;do{try{g=JSON.stringify(await f())}catch(e){g=String(e.message).slice(0,160)}if(g===W){good++;if(process.env.V)console.log('ok  ',n);return true}await wait(300)}while(Date.now()-t<ms);bad++;console.log('BAD ',n,'| got',g,'| want',W);return false};
const open=async(dev,ls={})=>{const x={};x.c=await L.ctx(b,port,{dev:dev==='iph'?'phone':dev,/* an iPhone with Safari's bars */vp:dev==='iph'?{width:393,height:659}:undefined,to:20000,ls:{'happy.lang':'"en"','happy.xmas.card':'1','happy.cnt.off':'1',...ls}});
 await x.c.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.mpc,dialog:has(.mpc),#dskAsk{display:none!important}';document.head.append(s);
  /* writes down what she says */window.SAID=[];let l='';setInterval(()=>{const e=document.querySelector('.emb-pet .pet-say'),t=e&&e.classList.contains('on')&&!(document.querySelector('.emb-pet.low'))?e.textContent.trim():'';if(t&&t!==l)SAID.push(t);l=t},120)})});
 x.p=await x.c.page0('',300);x.T=(f,a)=>x.p.evaluate(f,a);x.w=t=>x.p.waitForTimeout(t);await x.p.waitForFunction(()=>window.happyWords&&window.happyFuture&&window.happyEmber,null,{timeout:30000});await x.w(1200);
 x.sh=async n=>{if(OUT){fs.mkdirSync(OUT,{recursive:true});await x.p.screenshot({path:`${OUT}/${n}-${dev}.jpg`,type:'jpeg',quality:80})}};
 /* a finger on what is really on top */
 x.at=t=>x.T(t=>{for(const e of [...document.querySelectorAll(/^[.#\[]/.test(t)?t:'button,a')].reverse()){if(!/^[.#\[]/.test(t)&&!(e.innerText||'').trim().replace(/\s+/g,' ').startsWith(t))continue;const r=e.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2,h=r.width>4&&!e.disabled&&document.elementFromPoint(X,Y);if(h&&e.contains(h))return[X,Y]}},t);
 x.tap=async(t,w=700)=>{for(let i=0;i<60;i++){const r=await x.at(t);if(r){await(dev==='lap'?x.p.mouse.click(...r):x.p.touchscreen.tap(...r));await x.w(w);return}await x.w(250)}throw Error('no button to tap: '+t)};
 x.has=s=>x.T(s=>!!document.querySelector(s),s);
 x.cabin=async()=>{await x.tap('#t-kept',1200);await x.tap('Ember\u2019s cabin');await x.p.waitForSelector('.emb-pet.cab .cab-pad');await x.p.waitForFunction(()=>!document.querySelector('.emb-pet .cab-nms')||getComputedStyle(document.querySelector('.emb-pet .cab-nms')).opacity>.9||document.querySelector('.emb-pet.cab-wd'));await x.w(1500)};
 x.burn=async t=>{await x.tap('.cab-pad',900);await x.tap('Burn a bad thought',900);await x.p.keyboard.type(t);await x.T(()=>{SAID.length=0});await x.tap('Give it to Ember',300);await is(t+': the paper is there',()=>x.has('.emb-pet.brn'))};
 x.burnt=()=>x.p.waitForFunction(()=>!document.querySelector('.emb-pet.brn')&&!document.querySelector('.emb-pet.sub'),null,{timeout:75000});
 x.jokes=()=>x.T(()=>SAID).then(a=>a.filter(t=>!QUIET.has(flat(t))));
 x.flower=()=>x.T(()=>/burn/.test(localStorage.getItem('happy.ember.days')||'')||[...document.querySelectorAll('.pet-say')].some(e=>/flower/i.test(e.textContent)));
 x.end=async()=>{const e=x.c.errs.filter(e=>!/ResizeObserver/.test(e));if(e.length){bad++;console.log('BAD  the page has an error:',e.slice(0,2).join(' || '))}await x.c.close()};return x};
const OFFER='.ply-tk.on',hit=(x,s)=>x.at(s).then(Boolean);
const ST={
 async hard(P){const x=await P('iph');await x.cabin();await x.burn('I don\u2019t want to live anymore');await is('hard: the offer comes, a finger reaches it',()=>hit(x,OFFER));await x.burnt();
  /* until 26 Dec it went away right here */await is('hard: the paper is ash, the offer is still there',()=>hit(x,OFFER));for(const s of ['.cab-pad','.cab-bowl','.cab-lake','.cab-jar'])await is('hard: the offer does not cover '+s,()=>hit(x,s));await x.sh('hard');
  await x.w(5000);await is('hard: only quiet words',()=>x.jokes(),[]);
  await x.tap(OFFER,1500);await is('hard: the help page opens',()=>x.T(()=>/carry this alone/.test(document.body.innerText)));await x.p.goBack();await is('hard: back in the cabin, the offer waits',()=>hit(x,OFFER));
  await x.tap('.emb-pet .pet-x',1500);await is('hard: left the cabin',()=>x.has('.pet-on .emb-pet.on'),false);if(!await x.at('Ember\u2019s cabin'))await x.tap('#t-kept',1200);await x.tap('Ember\u2019s cabin',4500);await is('hard: next visit, not asked again',()=>hit(x,OFFER),false)},
 async sad(P){const x=await P('phone');await x.cabin();await x.burn('My mum died last week');await x.w(2500);await is('sad: no offer',()=>x.has(OFFER),false);await is('sad: her light is softer',()=>x.has('.emb-pet.qui'));await x.burnt();await x.sh('sad');await x.w(9000);
  await is('sad: she said something',()=>x.T(()=>SAID.length>1));await is('sad: no jokes',()=>x.jokes(),[]);await is('sad: no flower',()=>x.flower(),false);await is('sad: nothing about the paper is kept',()=>x.T(()=>!localStorage.getItem('happy.heavy')&&!/mum/.test(JSON.stringify({...localStorage}))))},
 async heavy(P){const L1=JSON.stringify([{id:'a1',t:'Dear me, it passes.',at:Date.now()-864e6,open:'low',date:'',done:false}]);const x=await P('phone',{'happy.future':L1});await x.tap('It\u2019s a heavy day',2500);await is('heavy: your letter for a low day is offered',()=>x.T(()=>/letter for a day like this|letter you wrote yourself/i.test(document.body.innerText)));await x.sh('letter');
  await x.p.reload();await x.w(2500);await x.cabin();await is('heavy: quiet in the cabin',()=>x.has('.emb-pet.qui'));await is('heavy: not pushed into the dim room, it is one button',()=>x.T(()=>!document.querySelector('.emb-pet.low')&&/Calm down with me/.test(document.querySelector('.emb-pet').innerText)));await x.w(16000);await is('heavy: only quiet words',()=>x.jokes(),[]);await x.sh('heavy');
  await x.T(()=>{location.hash='#news'});await x.p.reload();await x.w(2500);await x.tap('[data-mood="in"][data-v="4"]');await x.T(()=>{location.hash=''});await x.p.reload();await x.w(2500);await x.cabin();await is('heavy: Good in the Feed ends it',()=>x.has('.emb-pet.qui'),false)},
 async plain(P){const x=await P('lap');await x.cabin();await x.burn('My boss moved the meeting');await x.w(2500);await is('plain: no offer',()=>x.has(OFFER),false);await is('plain: not quiet',()=>x.has('.emb-pet.qui'),false);await x.burnt();await is('plain: a flower grew',()=>x.flower())}};
(async()=>{const s=await L.serve(0);port=s.port;b=await L.launch();const W=(process.env.ONLY||Object.keys(ST).join()).split(','),t0=Date.now();
 await Promise.all([0,1].map(async()=>{while(W.length){const k=W.shift(),L_=[];try{await ST[k](async(d,ls)=>{const x=await open(d,ls);L_.push(x);return x})}catch(e){bad++;console.log('BAD ',k,'stopped:',String(e.message).split('\n').slice(0,3).join(' ').slice(0,300));for(const[i,x]of L_.entries())await x.sh('stop-'+k+i).catch(()=>{})}for(const x of L_)await x.end().catch(()=>{})}}));
 console.log(bad?`the sad moments are WRONG: ${bad} of ${good+bad}`:`the sad moments are right (${good} things looked at, ${Math.round((Date.now()-t0)/1000)} s)`);await b.close();process.exit(bad?1:0)})();
