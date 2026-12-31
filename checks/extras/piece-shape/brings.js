/* node brings.js <happy folder>: asked for help, Ember brings a piece beside its place and never square onto a laid one. Must say "she brings it to a free place" */
const path=require('path'),fs=require('fs'),cp=require('child_process');
if(!process.env.SHAPE){const F=path.resolve(process.argv[2]||''),S=fs.mkdtempSync('/tmp/shp-');/* a copy that lets the test reach the friends' puzzle (cabPart). Links one by one: cp -rs copied a linked folder as one link, and the test then wrote into the app itself (the robot said "the files changed", 31 Dec) */const R=fs.realpathSync(F),ln=(from,to,not)=>{fs.mkdirSync(to);for(const n of fs.readdirSync(from))if(n!==not)fs.symlinkSync(from+'/'+n,to+'/'+n)};ln(R,S+'/happy','ember');ln(R+'/ember',S+'/happy/ember','cabin.js');const J=S+'/happy/ember/cabin.js',j=fs.readFileSync(R+'/ember/cabin.js','utf8');fs.writeFileSync(J,j.replace('cabPart=cabJigM();','cabPart=cabJigM();window.__part=cabPart;').split('kit:{sheet,').join('kit:{__gs:()=>({GS,N}),sheet,'));const r=cp.spawnSync(process.execPath,[__filename],{env:{...process.env,SHAPE:'1',SITE:S},stdio:'inherit',timeout:150e3});fs.rmSync(S,{recursive:true,force:true});process.exit(r.status??1)}
const h=require(path.join(__dirname,'../in-step/tests/h.js'));const{K,L,init,open,start,row,wait,log,FULL}=h;
(async()=>{await init();const w=await K.world(1);await w.be.q("update auth.users set email_confirmed_at=now()-interval '9 days',created_at=now()-interval '9 days'");
 let bad=0,seen=0;const er=[];
 /* squares with a few places open, each with laid pieces beside them */
 for(const open_ of[[8,9,14,15,20],[7,13,14,19],[2,3,9,10],[16,17,22,23],[1,6,11,18]]){
  const g=await start(w,{name:'Fay'}),id=g.id,a=await open({be:w.be,ls:{...await L.tok(w.be,w.A.email),'happy.guest.ok':JSON.stringify(w.A.id)}});
  await a.lay(id,0,open_.reduce((m,b)=>m&~(1<<b),FULL));await wait(3000);await a.go(id);await a.tap('Lay my pieces',5000);
  await a.p.keyboard.press('h');await a.w(7000);
  const r=await a.T(()=>{const{GS,N}=__part.kit.__gs(),fix=[];for(const q of GS)if(q.fix)for(const i of q.ps)fix.push([i%N.c,i/N.c|0]);
   return GS.filter(q=>!q.fix&&!q.tr).map(q=>({ps:q.ps,x:+q.x.toFixed(2),y:+q.y.toFixed(2),covers:+Math.max(0,...q.ps.map(i=>fix.reduce((s,[c,r])=>s+Math.max(0,1-Math.abs(i%N.c+q.x-c))*Math.max(0,1-Math.abs((i/N.c|0)+q.y-r)),0))).toFixed(2)}))});
  await a.sh('brings-'+open_[0]);log('open',open_.join(),'brought:',JSON.stringify(r));seen+=r.length;for(const q of r)if(q.covers>.5||Math.hypot(q.x,q.y)>.6)bad++;er.push(...a.errs);await a.c.close()}
 const e=er.filter(x=>!/Failed to load|ERR_|supabase/i.test(x));if(e.length)log(e.slice(0,3));const ok=seen>=3&&!bad&&!e.length;log(ok?'she brings it to a free place':'FAULT she lays it onto another piece, or brought none ('+seen+' brought, '+bad+' wrong)');await h.end(ok?0:1)})().catch(e=>{console.log('STOP',String(e.stack||e).slice(0,900));process.exit(1)});
