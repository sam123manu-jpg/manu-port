/* node same.js <happy folder>: two friends lay in the same square. A loose piece that lies where the friend's piece comes goes back to the tray (beside the board on a big screen). Must say "all checks as expected". 2.5 minutes, alone */
const path=require('path'),fs=require('fs'),cp=require('child_process');
if(!process.env.SHAPE){const F=path.resolve(process.argv[2]),S=fs.mkdtempSync('/tmp/shp-');const R=fs.realpathSync(F),ln=(from,to,not)=>{fs.mkdirSync(to);for(const n of fs.readdirSync(from))if(n!==not)fs.symlinkSync(from+'/'+n,to+'/'+n)};ln(R,S+'/happy','ember');ln(R+'/ember',S+'/happy/ember','cabin.js');const j=fs.readFileSync(R+'/ember/cabin.js','utf8');
 fs.writeFileSync(S+'/happy/ember/cabin.js',j.replace('cabPart=cabJigM();','cabPart=cabJigM();window.__part=cabPart;').split('kit:{sheet,').join('kit:{__gs:()=>({GS,N,B,cw,ch,cv,tray}),sheet,').replace('function openPart(i){const G=g();','window.__open=i=>openPart(i);function openPart(i){const G=g();'));
 const r=cp.spawnSync(process.execPath,[__filename],{env:{...process.env,SHAPE:'1',SITE:S},stdio:'inherit',timeout:420e3});fs.rmSync(S,{recursive:true,force:true});process.exit(r.status??1)}
const h=require(path.join(__dirname,'../in-step/tests/h.js'));const{K,L,init,open,row,wait,log,FULL}=h;
(async()=>{await init();const w=await K.world(1);await w.be.q("update auth.users set email_confirmed_at=now()-interval '9 days',created_at=now()-interval '9 days'");
 const B=w.P[0],ls=async u=>({...await L.tok(w.be,u.email),'happy.guest.ok':JSON.stringify(u.id)});
 const g=(await K.as(w.be,w.A,"select public.play_start(gen_random_uuid(),'walrus','L',96,5,false,null,$1::jsonb,'{0,1,1,0}') r",[JSON.stringify([{me:1},{id:B.id}])])).rows[0].r.game,id=g.id;
 const a=await open({be:w.be,ls:await ls(w.A)}),b=await open({be:w.be,ls:await ls(B)});
 /* twelve places are laid already, twelve are open: both of us lay in the same square */
 const OPEN=[0,1,2,3,6,7,8,9,12,13,14,15];await a.lay(id,0,OPEN.reduce((m,c)=>m&~(1<<c),FULL));await wait(3000);
 await a.go(id);await a.tap('Lay my pieces',6000);await b.go(id);await b.T(()=>__open(0));await b.w(6000);
 const srv=async()=>(await w.be.q('select laid::bit(24)::text b,by_seat from public.play_part where play_id=$1 and part=0',[id]).then(r=>r.rows||r))[0];
 const bit=async k=>(await srv()).b[23-k]==='1';
 /* where piece k is on this phone */
 const at=(x,k)=>x.T(k=>{const{GS,tray}=__part.kit.__gs(),L=GS.filter(q=>q.ps.includes(k));return{copies:L.length,laid:L.some(q=>q.fix),tray:L.some(q=>tray.includes(q)),held:L.some(q=>q.hi===1)}},k);
 const xy=(x,k)=>x.T(k=>{const{GS,N,B,cw,ch,cv}=__part.kit.__gs(),q=GS.find(q=>q.ps.includes(k)),r=cv.getBoundingClientRect(),s=r.width/cv.offsetWidth||1;return{from:[r.left+q.px*s,r.top+q.py*s],to:c=>0,home:[r.left+(B.x+(c=>c)(k%N.c+.5)*cw)*s,r.top+(B.y+((k/N.c|0)+.5)*ch)*s]}},k);
 const cell=(x,c)=>x.T(c=>{const{N,B,cw,ch,cv}=__part.kit.__gs(),r=cv.getBoundingClientRect();return[r.left+B.x+(c%N.c+.5)*cw,r.top+B.y+((c/N.c|0)+.5)*ch]},c);
 const grab=async(x,k)=>{const f=(await xy(x,k)).from;await x.p.mouse.move(...f);await x.p.mouse.down();await x.p.mouse.move(f[0],f[1]-30,{steps:4});await x.w(200)};
 const drop=async(x,to)=>{await x.p.mouse.move(...to,{steps:12});await x.w(150);await x.p.mouse.up();await x.w(500)};
 const lay=async(x,k,c=k)=>{await grab(x,k);await drop(x,await cell(x,c))};
 const net=v=>{a.off=b.off=v};const sync=async()=>{net(false);await wait(26000)};
 let bad=0;const ok=(t,c,v)=>{if(!c)bad++;log(c?'ok   ':'WRONG',t,v===undefined?'':JSON.stringify(v))};

 log('--- 1: both lay the SAME piece before either phone knows');
 net(true);await lay(a,0);await lay(b,0);
 ok('each phone shows it laid',(await at(a,0)).laid&&(await at(b,0)).laid,[await at(a,0),await at(b,0)]);
 await sync();const s1=await srv();
 ok('server has it once',await bit(0),s1);ok('Manu: one copy, laid',(await at(a,0)).copies===1&&(await at(a,0)).laid,await at(a,0));ok('friend: one copy, laid',(await at(b,0)).copies===1&&(await at(b,0)).laid,await at(b,0));

 /* loose pieces of this phone that lie on a laid place */
 const onLaid=x=>x.T(()=>{const{GS,N}=__part.kit.__gs(),F=[];for(const q of GS)if(q.fix)F.push(...q.ps);return GS.filter(q=>!q.fix&&!q.tr&&q.ps.some(i=>F.some(n=>Math.abs(i%N.c+q.x-n%N.c)<.55&&Math.abs((i/N.c|0)+q.y-(n/N.c|0))<.55))).map(q=>q.ps)});
 const where=(x,k)=>x.T(k=>{const{GS,tray}=__part.kit.__gs(),q=GS.find(q=>q.ps.includes(k));return q.tr?'tray':{x:+q.x.toFixed(2),y:+q.y.toFixed(2),n:q.ps.length}},k);
 const until=async f=>{for(let i=0;i<50;i++){if(await f())return true;await wait(500)}return false};

 const area=(x,k)=>x.T(k=>{const{GS,N}=__part.kit.__gs(),F=[];for(const q of GS)if(q.fix)F.push(...q.ps);const q=GS.find(q=>q.ps.includes(k));return+q.ps.reduce((s,i)=>s+F.reduce((t,n)=>t+Math.max(0,1-Math.abs(i%N.c+q.x-n%N.c))*Math.max(0,1-Math.abs((i/N.c|0)+q.y-(n/N.c|0))),0),0).toFixed(2)},k);
 log('--- 2: a WRONG piece is put on a spot: it does not stick');
 await lay(b,8,1);await lay(b,14,9);const far=await where(b,14);ok('friend: piece 8 on spot 1 stays loose',!(await at(b,8)).laid&&!(await at(b,8)).tray,await where(b,8));
 await b.sh('2-friend-wrong-loose');
 log('--- 3: the friend has that wrong piece lying there, Manu lays the right one');
 await lay(a,1);await until(async()=>(await at(b,1)).laid);await b.w(2000);
 ok('server: spot 1 laid, spot 8 not',await bit(1)&&!await bit(8),await srv());
 ok('friend: the right piece came in',(await at(b,1)).laid&&(await at(b,1)).copies===1,await at(b,1));
 ok('friend: the wrong piece went back to the tray',(await where(b,8))==='tray',await where(b,8));
 ok('friend: a loose piece on another spot did not move',JSON.stringify(await where(b,14))===JSON.stringify(far),[far,await where(b,14)]);
 await b.sh('3-friend-after');

 log('--- 4: the friend holds piece 2 in the finger while Manu lays piece 2');
 await grab(b,2);await lay(a,2);await until(async()=>(await at(b,2)).laid);
 await b.p.mouse.move(100,300,{steps:6});await b.p.mouse.up();await b.w(800);
 const h5=await at(b,2);ok('friend: still one, laid',h5.copies===1&&h5.laid&&!h5.tray&&!h5.held,h5);

 log('--- 5: laid while the friend is away');
 await lay(b,9,3);await b.tap('Back',2500);await lay(a,3);await wait(5000);await b.T(()=>__open(0));await b.w(7000);
 ok('friend: 0 to 3 laid once',(await Promise.all([0,1,2,3].map(k=>at(b,k)))).every(r=>r.laid&&r.copies===1));
 ok('friend: the piece on spot 3 is in the tray',(await where(b,9))==='tray',await where(b,9));
 ok('friend: nothing loose lies on a laid place',!(await onLaid(b)).length,await onLaid(b));await b.sh('5-friend-again');

 log('--- 6: two joined loose pieces lie there');
 await lay(b,12,6);await lay(b,13,7);const pair=await where(b,12);ok('friend: they hold together, loose',pair.n===2,pair);
 await lay(a,6);await until(async()=>(await at(b,6)).laid);await b.w(2000);
 ok('friend: the pair is still together and on no laid place',(await where(b,12)).n===2&&(await area(b,12))<.35,[await where(b,12),await area(b,12)]);await b.sh('6-friend-pair');
 await b.c.close();

 log('--- 7: the friend on a laptop');
 const d=await open({be:w.be,ls:await ls(B),vp:{width:1280,height:800},dev:'laptop'});await d.go(id);await d.T(()=>__open(0));await d.w(7000);
 await lay(d,7,8);ok('laptop: piece 7 lies loose on spot 8',!(await at(d,7)).laid&&Math.abs((await where(d,7)).x-1)<.3,await where(d,7));await d.sh('7a-laptop');
 await lay(a,8);await until(async()=>(await at(d,8)).laid);await d.w(2500);
 ok('laptop: the right piece came in, nothing loose lies on a laid place',(await at(d,8)).laid&&!(await onLaid(d)).length,[await where(d,7),await onLaid(d)]);await d.sh('7b-laptop');
 a.errs.push(...b.errs);b.errs.length=0;b.errs.push(...d.errs);
 const er=[...a.errs,...b.errs].filter(e=>!/Failed to load|ERR_|supabase/i.test(e));if(er.length){bad++;log(er.slice(0,4))}
 log(bad?bad+' checks wrong':'all checks as expected');await h.end(bad?1:0)})().catch(e=>{console.log('STOP',String(e.stack||e).slice(0,900));process.exit(1)});
