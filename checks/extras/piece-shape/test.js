/* node test.js <happy folder>: the other one's pieces keep their shape in your square, also after another puzzle was drawn small. Must say "the pieces keep their shape". OUT=<folder> keeps pictures */
const path=require('path'),fs=require('fs'),cp=require('child_process');
if(!process.env.SHAPE){const F=path.resolve(process.argv[2]||''),S=fs.mkdtempSync('/tmp/shp-');/* a copy that lets the test reach the friends' puzzle (cabPart). Links one by one: cp -rs copied a linked folder as one link, and the test then wrote into the app itself (the robot said "the files changed", 31 Dec) */const R=fs.realpathSync(F),ln=(from,to,not)=>{fs.mkdirSync(to);for(const n of fs.readdirSync(from))if(n!==not)fs.symlinkSync(from+'/'+n,to+'/'+n)};ln(R,S+'/happy','ember');ln(R+'/ember',S+'/happy/ember','cabin.js');const J=S+'/happy/ember/cabin.js',j=fs.readFileSync(R+'/ember/cabin.js','utf8');fs.writeFileSync(J,j.replace('cabPart=cabJigM();','cabPart=cabJigM();window.__part=cabPart;'));const r=cp.spawnSync(process.execPath,[__filename],{env:{...process.env,SHAPE:'1',SITE:S},stdio:'inherit',timeout:150e3});fs.rmSync(S,{recursive:true,force:true});process.exit(r.status??1)}
const h=require(path.join(__dirname,'../in-step/tests/h.js'));const{K,L,init,open,start,row,wait,log,FULL}=h;
(async()=>{await init();const w=await K.world(1);await w.be.q("update auth.users set email_confirmed_at=now()-interval '9 days',created_at=now()-interval '9 days'");
 const g=await start(w,{name:'Fay'}),c=g.seats.find(s=>s.code).code,id=g.id,a=await open({be:w.be,ls:{...await L.tok(w.be,w.A.email),'happy.guest.ok':JSON.stringify(w.A.id)}}),x=await open({be:w.be,hash:`?join=${c}&from=Manu&to=Fay&play=1`});
 await x.w(2500);await x.lay(id,1,row(12));await a.lay(id,0,process.env.EDGE?FULL&~(1<<5|1<<11|1<<17|1<<23):FULL^1<<23);await wait(3000);await a.go(id);await a.tap('Lay my pieces',5000);
 /* the line between your square and the other one's, as it is on the screen (CSS pixels, phone 393 x 700) */
 const strip=async()=>(await a.p.screenshot({clip:{x:325,y:212,width:50,height:170}})).toString('base64');
 const lay2=async m=>{await x.lay(id,1,m);for(let i=0;i<80;i++){if(await a.T(([id,n])=>happyTwo.bits(happyTwo.get(id).parts[1].l)===n,[id,[...Array(24).keys()].filter(b=>m>>b&1).length]))break;await wait(500)}await a.w(3000)};
 await lay2(row(18));await a.sh('1-right');
 /* what the room does by itself: it draws another puzzle small, which has another cut */
 await a.T(()=>{window.__other=setInterval(()=>__part.kit.sheet({C:12,R:8,sd:999},300,200),50)});
 await lay2(FULL);await a.sh('2-after-another-puzzle');const after=await strip();await a.T(()=>clearInterval(window.__other));
 /* the truth: go out and come in again, then your square is cut afresh */
 await a.tap('Back',2500);await a.tap('Lay my pieces',6000);await a.sh('3-fresh');const fresh=await strip();
 const n=await a.T(async([p,q])=>{const read=async u=>{const i=new Image();i.src='data:image/png;base64,'+u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);return g.getImageData(0,0,c.width,c.height).data};const A=await read(p),B=await read(q);let n=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>60)n++;return n/(A.length/4)},[after,fresh]);
 const er=[...a.errs,...x.errs].filter(e=>!/Failed to load|ERR_|supabase/i.test(e));
 log('part of the strip that differs:',(n*100).toFixed(2)+'%',er.length?er.slice(0,3):'');const ok=n<.004&&!er.length;log(ok?'the pieces keep their shape':'FAULT the other one\'s pieces changed their shape');await h.end(ok?0:1)})().catch(e=>{console.log('STOP',String(e.stack||e).slice(0,900));process.exit(1)});
