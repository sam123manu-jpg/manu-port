/* helper for all page tests: one person "Manu" with N people, groups and notes. Works on the local test database only */
process.env.SITE=process.env.SITE||'/home/user/qa/site';const L=require('./lib');const O=process.env.OUT||'/home/user/qa/shots/';require('fs').mkdirSync(O,{recursive:true});
const AND='Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const ph=(w,h)=>({viewport:{width:w,height:h},deviceScaleFactor:1.5,isMobile:true,hasTouch:true,userAgent:AND});
L.DEV.gal=ph(392,730);L.DEV.a=ph(360,740);L.DEV.b=ph(430,932);L.DEV.s=ph(320,568);L.DEV.mac={viewport:{width:1440,height:800},deviceScaleFactor:1};
const N=[...new Set('Anna,Mum,Dad,Carlos,Priya,Noah,Sofia,Ravi,Maria,Tom,Lena,Omar,Julia,Ben,Asha,Luis,Emma,Kai,Nina,Jo,Alexandra-Marie,Sam,Maya,Leo,Zoe,Ali,Aisha,Alex,Bea,Bruno,Chloe,Dan,Diego,Ella,Eva,Finn,Gita,Hana,Hugo,Ines,Iris,Jack,Jana,Joel,Kira,Lars,Lea,Lily,Lucas,Mark,Marta,Max,Mei,Mila,Mo,Nora,Nuno,Olga,Oscar,Paula,Pedro,Pia,Raj,Rita,Rob,Rosa,Ruth,Sara,Sina,Tara,Theo,Tim,Uma,Vera,Vik,Will,Yara,Yusuf,Zain,Ada,Amir,Anil,Axel,Bo,Carla,Clara,Cora,Dina,Emil,Erik,Fay,Gus,Ida,Ivo,Jay,Kim,Lou,Meg,Ned,Otto,Rhea'.split(','))];
let k=0;const as=(be,u,q,a)=>be.as({sub:u.id,role:'authenticated',email:u.email},c=>c.query(q,a));
const mk=async(be,name)=>{const u=await be.user('p'+process.pid+'_'+(++k)+'@t.local','secret1');u.nm=name;return u};
const inv=async(be,u,o={})=>(await as(be,u,'select public.make_invite($1,$2,$3,$4) r',[o.hello||'I am so happy that you are here.',o.grp||null,u.nm,o.gid||null])).rows[0].r;
const join=(be,code,u)=>as(be,u,'select public.join_invite($1,$2) r',[code,u.nm]).then(r=>r.rows[0].r);
const note=(be,u,to,body,o={})=>as(be,u,'select public.leave_note(gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8)',[to.map(x=>x.id),body,'text',null,null,o.lk||'none',o.at||null,o.oc||null]);
/* world: Manu + n people, notes, letters, groups */
const world=async(n,o={})=>{const be=new L.Backend(),A=await mk(be,'Manu'),P=[];const names=o.names||N;
 const c=(await inv(be,A)).code;
 for(let i=0;i<n;i++){const u=await mk(be,names[i%names.length]);P.push(u);await join(be,c,u)}
 if(!o.nw)await be.q("update public.circle_people set created_at=now()-interval '9 days',known=true where owner_id=$1 or person_id=$1",[A.id]);
 if(!o.bare&&n){await note(be,P[0],[A],'You were so brave on Monday.');
  if(n>2)await note(be,P[2],[A,P[0]].slice(0,1),'Happy new year, all of you!');if(n>2)await be.q('update public.moments set solo=false where author_id=$1',[P[2].id]);
  if(n>1){await note(be,P[1],[A],'Soup is in the fridge.');await note(be,P[1],[A],'For a hard day: you are loved.',{lk:'low'})}
  await note(be,P[0],[A],'Breathe. I am here.',{lk:'low'});
  await note(be,P[0],[A],'Happy birthday!',{lk:'date',at:new Date(Date.now()+12*864e5).toISOString(),oc:'Your birthday'});await note(be,A,[P[0]],'See you on Friday!')}
 if(n>=5&&!o.nog){const g=(nm,ix)=>as(be,A,'select public.save_group(null,$1,$2)',[nm,ix.map(i=>P[i].id)]);const all=P.map((_,i)=>i);
  await g('Family',n<9?[1,2]:[1,2,31,65,70].filter(i=>i<n));
  if(n>30){await g('Work',all.filter(i=>i>2&&i%5!==0&&i%5!==3).slice(0,42));await g('Football',all.filter(i=>i>2&&i%5===3).slice(0,14))}else if(n>9)await g('Football',all.filter(i=>i%2===1&&i>2))}
 return{be,A,P,code:c}};
const enter=async(b,port,w,o={})=>{const x=await L.ctx(b,port,{be:w.be,dev:o.dev||'gal',ls:{...(o.out?{}:await L.tok(w.be,(o.as||w.A).email)),'happy.lang':'"en"',...(o.ls||{})},to:12000,...(o.ctx||{})});await x.addInitScript(()=>{window.__t=[];const go=()=>new MutationObserver(()=>{const t=document.getElementById('fruToast');if(t&&t.textContent&&__t[__t.length-1]!==t.textContent)__t.push(t.textContent)}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});document.documentElement?go():addEventListener('DOMContentLoaded',go)});const p=await x.page0(o.hash||'',o.wait||2600);return{x,p}};
const pic=(p,n)=>p.screenshot({path:O+n+'.jpg',type:'jpeg',quality:82});
const see=p=>p.evaluate(()=>{const t=document.getElementById('fruToast');return{sheets:[...document.querySelectorAll('.fru-sh.on')].map(e=>e.id+':'+([...e.querySelectorAll('h2')].pop()||{}).textContent).join(' | '),toast:t&&+t.style.opacity?t.textContent:'',bar:(document.querySelector('.det-un.on')||{}).innerText||'',st:JSON.stringify(history.state),url:location.search}});
module.exports={L,O,N,as,mk,inv,join,note,world,enter,pic,see};
