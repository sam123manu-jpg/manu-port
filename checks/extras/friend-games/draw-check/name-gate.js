/* node name-gate.js <happy folder> : a link to a drawing for a group, opened without an account. English and Arabic on a phone, German on a laptop, Hindi on a small phone. Must say "a guess without an account is right". About 45 seconds, two browsers at most.
   1 a first name comes before the first guess, and without one nothing goes on. 2 every guess goes to the server with the name and the number of this phone, the right one shows the word, and only then the email is asked for. 3 the window is gone: the same name brings the question, "no" lets you guess, "yes" leads to the email, "I have already guessed" finds it too. The answers of the server come from here. */
const {chromium,devices}=require('/opt/node22/lib/node_modules/playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]),OUT=process.argv[3]||'/tmp/nameg';fs.mkdirSync(OUT,{recursive:true});
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(ROOT,p),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':M[path.extname(p)]||'application/octet-stream'});r.end(d)})});
const BASE={'ld-last':'1','happy.fvs':'"done"','happy.wake':'{"old":1}','happy.pet.tip':'3','happy.pet.did':'1','happy.emh.hint':'1','happy.xmas.card':'1','happy.cnt.off':'1'};
let bad=0,n=0;const ok=(w,g)=>{n++;if(!g){bad++;console.log('BAD ',w)}};
const INK=[];for(let i=0;i<12;i++)INK.push([1,8,100+i*60,200,100+i*60,700]);
const CODE='abcdefghjkmn',ID='44444444-4444-4444-8444-444444444444';
(async()=>{await new Promise(r=>srv.listen(0,r));const U=`http://localhost:${srv.address().port}/`,b=await chromium.launch({args:['--mute-audio','--no-sandbox']});
 const one=async(lang,lap,small)=>{const c=await b.newContext({...(lap?{viewport:{width:1366,height:768}}:{...devices['iPhone 13'],viewport:small?{width:320,height:568}:{width:390,height:720}}),deviceScaleFactor:1}),E=[],T=`${lang} ${lap?'laptop':small?'small phone':'phone'}: `,asked=[];
  await c.addInitScript(x=>{if(!sessionStorage.x){sessionStorage.x=1;for(const k in x)localStorage.setItem(k,x[k])}},{...BASE,'happy.lang':JSON.stringify(lang)});
  await c.route(u=>u.hostname!=='localhost',r=>r.abort());
  /* the server, as migrate-34 answers somebody without an account */
  const at=new Date().toISOString(),kept=[];
  await c.route(/\/rest\/v1\/rpc\/draw_/,r=>{const f=r.request().url().split('/').pop().split('?')[0];let a={};try{a=JSON.parse(r.request().postData()||'{}')}catch(e){}const real=r.request().method()!=='OPTIONS';if(real)asked.push([f,a]);let d=null;
   if(f==='draw_peek')d={id:ID,kind:'guess',pic:null,n:1,sd:3,opts:['cat','dog','owl','fish','bee','car','sun','key','cup-of-tea'],own:false,clue:null,began:at,at,from:'Mia',late:false,grp:true,to:null,seats:[{s:0,maker:true},{s:1,me:true,here:true}],parts:[{s:0,by:0,at,done:true,gone:false,ink:INK}]};
   if(f==='draw_ask'){const hit=/cat/.test(a.word||'');if(real&&a.key&&a.name){let k=kept.find(k=>k.key===a.key);if(!k)kept.push(k={key:a.key,name:a.name,n:0});k.n++;k.right=k.right||hit}d={right:hit,...(hit?{word:'cat'}:{}),kept:!!(a.key&&a.name)}}
   if(f==='draw_who')d=kept.filter(k=>k.name.toLowerCase()===String(a.name).trim().toLowerCase()).map((k,i)=>({s:i+1,name:k.name,at,n:k.n,right:!!k.right}));
   return r.fulfill({status:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},contentType:'application/json',body:real?JSON.stringify(d):''})});
  const p=await c.newPage();p.on('pageerror',e=>E.push(String(e).slice(0,200)));const w=t=>p.waitForTimeout(t),main='.cab-lay button.wpc[data-t=main]',bt='.cab-lay button.wpc:not(.tw-mo)',nm='.jg-p-tw-line .tw-pa textarea',fi='.dw-fi textarea',an='.cab-lay .tw-as button';
  const tap=async(q,ms,i=0)=>{await p.locator(q+':visible').nth(i).click({timeout:8000});await w(ms)},see=(q,t=12000)=>p.locator(q+':visible').first().waitFor({timeout:t}).then(()=>true,()=>false),cnt=q=>p.locator(q+':visible').count(),url=U+(lang==='en'?'':lang+'.html')+'?join='+CODE+'&play=3&from=Mia';
  const write=async(q,t)=>{await tap(q,200);await p.keyboard.press('ControlOrMeta+a');await p.keyboard.type(t,{delay:10})},say=async t=>{await write(fi,t);await tap('.dw-go',1300)},shot=k=>p.screenshot({path:`${OUT}/${lang}-${k}.png`});
  /* the field, its words and the two buttons: nothing lies on something else, nothing is cut off */
  const room=()=>p.evaluate(()=>{const v=q=>[...document.querySelectorAll(q)].filter(e=>e.offsetParent||e.getClientRects().length).map(e=>e.getBoundingClientRect()).filter(r=>r.width),f=v('.jg-p-tw-line .tw-pa')[0],B=v('.cab-lay button.wpc:not(.tw-mo)'),t=document.querySelector('.jg-p-tw-line .tw-pa small');return!!f&&B.length===2&&B.every(b=>b.top>=f.bottom-1&&b.left>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1)&&f.left>=0&&f.right<=innerWidth+1&&t.scrollWidth<=t.clientWidth+1&&[...document.querySelectorAll('.cab-lay button.wpc')].every(b=>b.scrollWidth<=b.clientWidth+2)});
  try{
   await p.goto(url);ok(T+'the link asks for a first name',await see(nm));ok(T+'no drawing yet',!await cnt(fi));await w(1500);await shot(1);ok(T+'field and buttons have room',await room());
   await tap(main,900);ok(T+'without a name nothing goes on',await cnt(nm)===1&&!await cnt(fi));
   await write(nm,'Lily');await tap(bt,1500);ok(T+'nobody of that name yet: it says so and stays',await cnt(nm)===1&&asked.some(x=>x[0]==='draw_who'&&x[1].name==='Lily'));await shot(2);ok(T+'there is still room',await room());
   await tap(main,1800);ok(T+'then you guess',await see(fi));await w(900);await say('xx one');ok(T+'a wrong guess stays on the page',await cnt(fi)===1);
   const A=asked.filter(x=>x[0]==='draw_ask').map(x=>x[1]);ok(T+'it goes to the server with the name and a number of this phone',A.length===1&&A[0].name==='Lily'&&/^[0-9a-f-]{36}$/.test(A[0].key||'')&&A[0].word==='xx one');
   await say('a cat');ok(T+'the right word is there to read',await see('.cab-lay .dw-sl.nm')&&(await p.locator('.cab-lay .dw-sl.nm').first().innerText()).trim().length>0);await w(1200);await shot(3);ok(T+'one number for both guesses',new Set(asked.filter(x=>x[0]==='draw_ask').map(x=>x[1].key)).size===1);
   await tap(main,2500);ok(T+'only now the email',await see('input[type=email]'));await shot(4);
   /* the private window is closed: nothing is left on the phone */
   const fresh=async()=>{await p.goto('about:blank');await p.goto(U+'privacy/');await p.evaluate(x=>{localStorage.clear();sessionStorage.clear();sessionStorage.x=1;for(const k in x)localStorage.setItem(k,x[k])},{...BASE,'happy.lang':JSON.stringify(lang)});await p.goto(url);await see(nm);await w(1200)};
   await fresh();await write(nm,'lily');await tap(main,1500);ok(T+'the same name: were you this person?',await cnt(an)===2);await shot(5);await tap(an,2000,1);ok(T+'no: you guess as somebody else',await see(fi));
   await fresh();await write(nm,'LILY ');await tap(bt,1500);ok(T+'I have already guessed: it asks too',await cnt(an)===2);await tap(an,1500);ok(T+'yes: no new guess, two ways on',!await cnt(fi)&&await cnt(bt)===2);await shot(6);await tap(main,2500);ok(T+'and the email brings it back',await see('input[type=email]'));
  }catch(e){ok(T+'stopped: '+String(e.message||e).split('\n').slice(0,4).join(' '),false);await p.screenshot({path:`${OUT}/${lang}-stop.png`}).catch(()=>{})}
  ok(T+'no error on the page: '+E.slice(0,2).join(' || '),!E.length);await c.close()};
 await Promise.all([one('en',false),one('ar',false)]);await Promise.all([one('de',true),one('hi',false,true)]);
 console.log(bad?`${bad} of ${n} BAD: a guess without an account`:`a guess without an account is right, ${n} checks`);await b.close();srv.close();process.exit(bad?1:0)})();
