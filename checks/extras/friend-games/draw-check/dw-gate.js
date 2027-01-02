/* node dw-gate.js <happy folder> : the drawing games, without an account and without internet. English, German and Arabic. Must say "the drawing games are right". About 50 seconds, one browser.
   27 Dec: three words, then one more line (Guess my drawing gets funny). 5 a friend's drawing: you write what it is, wrong ones stay, three tries for each line, and at the end a letter and nine words.
   1 "What shall we play?" shows five games (27 Dec: Imposter by the Fire and Hide Ember came). 2 Guess with Ember: tap words until one is right. 3 Draw a secret word, Done, the page for choosing friends comes. 4 a reload keeps the drawing. */
const {chromium,devices}=require('/opt/node22/lib/node_modules/playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]),OUT=process.argv[3]||'/tmp/dwg';fs.mkdirSync(OUT,{recursive:true});
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(ROOT,p),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':M[path.extname(p)]||'application/octet-stream'});r.end(d)})});
const BASE={'ld-last':'1','happy.fvs':'"done"','happy.wake':'{"old":1}','happy.pet.tip':'3','happy.pet.did':'1','happy.emh.hint':'1','happy.xmas.card':'1','happy.cnt.off':'1'};
/* Clap Clap, the sixth game, 2 Jan 2027 */const CLAP=fs.readFileSync(ROOT+'/ember/cabin.js','utf8').includes('CLAP START');let bad=0,n=0;const ok=(w,g)=>{n++;if(!g){bad++;console.log('BAD ',w)}};
const LN=[[[20,30],[35,14],[55,12],[72,30],[60,50]],[[30,56],[28,90]],[[58,54],[60,90]]];
(async()=>{await new Promise(r=>srv.listen(0,r));const U=`http://localhost:${srv.address().port}/`,b=await chromium.launch({args:['--mute-audio','--no-sandbox']});
 const one=async(lang,lap)=>{const c=await b.newContext({...(lap?{viewport:{width:1366,height:768}}:{...devices['iPhone 13'],viewport:{width:390,height:720}}),deviceScaleFactor:1}),E=[];
  await c.addInitScript(x=>{if(!sessionStorage.x){sessionStorage.x=1;for(const k in x)localStorage.setItem(k,x[k])}},{...BASE,'happy.lang':JSON.stringify(lang)});
  await c.route(u=>u.hostname!=='localhost',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>E.push(String(e).slice(0,200)));const w=t=>p.waitForTimeout(t),T=`${lang} ${lap?'laptop':'phone'}: `;
  const tap=async(q,ms,i=0)=>{await p.locator(q+':visible').nth(i).click({timeout:8000});await w(ms)},see=(q,t=9000)=>p.locator(q+':visible').first().waitFor({timeout:t}).then(()=>true,()=>false),main='.cab-lay button.wpc[data-t=main]';
  const url=U+(lang==='en'?'':lang+'.html');
  try{await p.goto(url);await p.waitForFunction(()=>window.happyDraw&&window.happyTwo&&window.happyEmber,null,{timeout:15000});await w(1500);await p.evaluate(()=>happyTwo.go(''));ok(T+'"What shall we play?" opens',await see('.dw-g'));await w(1200);ok(T+'five games to choose from',await p.locator('.dw-g:visible').count()===(CLAP?6:5));await p.screenshot({path:`${OUT}/${lang}-1.png`});
   await tap('.dw-g',2200,2);ok(T+'the secret words come',await see(main));await w(600);
   /* with Ember: one of the nine words is right */
   await tap('.cab-lay button.wpc.sky',2600);ok(T+'nine words to guess from',await see('.dw-wd button')&&await p.locator('.dw-wd button').count()===9);
   let right=false;for(let k=0;k<13&&!right;k++){/* three words, then one more line */if(await p.locator('.dw-wd.rest:visible').count()){await tap('.cab-lay button.wpc',900);ok(T+'one more line: the words are open again',!await p.locator('.dw-wd.rest:visible').count())}const l=p.locator('.dw-wd button:not(.no):not([disabled]):visible');if(!await l.count())break;await l.first().click({timeout:6000}).catch(()=>{});await w(1500);right=await p.locator('.cab-lay .dw-sl.nm:visible').count()>0}
   ok(T+'one of the words is right',right);await p.screenshot({path:`${OUT}/${lang}-2.png`});
   /* a drawing of my own */
   await p.evaluate(()=>{happyTwo.go('')});await w(2600);if(!await p.locator('.dw-g:visible').count()){await p.reload();await w(2500);await p.evaluate(()=>happyTwo.go(''));await see('.dw-g');await w(1200)}
   await tap('.dw-g',2200,2);await tap(main,1800);ok(T+'the paper is there',await see('.dw-pen .dw-sh'));const q=await p.locator('.dw-pen .dw-sh').boundingBox();
   for(const l of LN){await p.mouse.move(q.x+l[0][0]*q.width/100,q.y+l[0][1]*q.height/100);await p.mouse.down();for(const[x,y]of l.slice(1))await p.mouse.move(q.x+x*q.width/100,q.y+y*q.height/100,{steps:4});await p.mouse.up()}await w(500);
   const ink=()=>p.evaluate(()=>happyDraw.games.map(g=>(happyDraw.loc(g.id,'ink')||[]).length||((g.parts[0]||{}).ink||[]).length));ok(T+'three lines are kept',(await ink()).includes(3));
   await tap(main,1600);ok(T+'after Done: who shall guess?',await see('.cab-lay .fr'));await p.screenshot({path:`${OUT}/${lang}-3.png`});
   await p.reload();await p.waitForFunction(()=>window.happyDraw,null,{timeout:15000});ok(T+'a reload keeps the drawing',(await ink()).includes(3));
   /* a friend's drawing behind a link, before you sign in. The server is not there: the answer to a guess comes from here */
   await c.route('**/rest/v1/rpc/draw_ask*',r=>r.fulfill({status:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},contentType:'application/json',body:r.request().method()==='OPTIONS'?'':JSON.stringify({right:/cat/.test(r.request().postData()||'')})}));
   const ID='11111111-1111-4111-8111-111111111111';await p.evaluate(ID=>{const t=new Date().toISOString(),L=[];for(let i=0;i<12;i++)L.push([1,8,100+i*60,200,100+i*60,700]);localStorage.setItem('happy.draw',JSON.stringify({u:null,at:Date.now(),off:0,loc:{},tip:{},old:[],pd:{},q:[{k:'sit',g:ID,code:'abcdefgh',hold:1}],games:[{id:ID,kind:'guess',pic:null,n:1,sd:3,word:null,opts:['cat','dog','owl','fish','bee','car','sun','key','cup-of-tea'],own:false,clue:null,mine:false,began:t,at:t,done:null,seen:null,joined:false,hung:false,title:null,tby:null,seats:[{s:0,maker:true,here:true,name:'Mia'},{s:1,me:true}],parts:[{s:0,at:t,by:0,done:true,ink:L}],lines:[],guess:[],guest:1,code:'abcdefgh',from:'Mia',t0:Date.now()}]}))},ID);
   await p.reload();await p.waitForFunction(()=>window.happyDraw&&window.happyTwo,null,{timeout:15000});await w(1500);await p.evaluate(ID=>happyTwo.go(ID),ID);ok(T+'you write what it is',await see('.dw-fi textarea'));await w(1200);
   const say=async t=>{await tap('.dw-fi textarea',250);await p.keyboard.type(t,{delay:10});await tap('.dw-go',1200)},said=()=>p.evaluate(ID=>(happyDraw.get(ID).guess[0]||{said:[]}).said.length,ID),shut=()=>p.locator('.dw-fi textarea').first().isDisabled();
   for(const t of['xx one','xx two','xx three'])await say(t);ok(T+'three wrong guesses are kept',await said()===3);ok(T+'then one more line first',await shut());await p.screenshot({path:`${OUT}/${lang}-4.png`});
   /* the button of one more line, not More at the top */const ln='.cab-lay button.wpc:not(.tw-mo)';for(let k=0;k<7;k++)await tap(ln,700);ok(T+'the whole drawing: write again',!await shut());const bt=await p.locator('.cab-lay button.wpc:visible').count();await say('xx four');ok(T+'after one guess for all of it, nine words may come',await p.locator('.cab-lay button.wpc:visible').count()>bt);await p.screenshot({path:`${OUT}/${lang}-5.png`});
   await say('a cat');ok(T+'the right word is right',await see('.cab-lay .dw-sl.nm'));await p.screenshot({path:`${OUT}/${lang}-6.png`});
  }catch(e){ok(T+'stopped: '+String(e.message||e).split('\n').slice(0,4).join(' '),false);await p.screenshot({path:`${OUT}/${lang}-stop.png`}).catch(()=>{})}
  ok(T+'no error on the page: '+E.slice(0,2).join(' || '),!E.length);await c.close()};
 await Promise.all([one('en',false),one('ar',false)]);await one('de',true);
 console.log(bad?`${bad} of ${n} BAD: the drawing games`:`the drawing games are right, ${n} checks`);await b.close();srv.close();process.exit(bad?1:0)})();
