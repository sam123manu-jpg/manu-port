/* Private test page of the new circle: the real page of Happy, but the server is played here, in the browser. Nothing leaves this page, nothing is kept after a reload. People and notes are made up. */
(()=>{
const Q=new URLSearchParams(location.search),MODE=Q.get('demo')||'5',N={none:0,joined:2,friend:0}[MODE]??+MODE;
/* storage that forgets, so every start is the same */
const mem=()=>{const m=new Map();return{getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>{m.set(String(k),String(v))},removeItem:k=>{m.delete(String(k))},clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}};
for(const s of['localStorage','sessionStorage'])try{const v=mem();Object.defineProperty(window,s,{value:new Proxy(v,{get:(t,k)=>k in t?t[k]:t.getItem(k)??undefined,set:(t,k,x)=>(t.setItem(k,x),true),deleteProperty:(t,k)=>(t.removeItem(k),true),ownKeys:t=>[...Array(t.length)].map((_,i)=>t.key(i)),getOwnPropertyDescriptor:(t,k)=>({value:t.getItem(k),enumerable:true,configurable:true})}),configurable:true})}catch(e){}
for(const f of['pushState','replaceState']){const o=history[f].bind(history);history[f]=(s,t,u)=>{try{o(s,t,u)}catch(e){try{o(s,t)}catch(x){}}}}
const NM='Anna,Mum,Dad,Carlos,Priya,Noah,Sofia,Ravi,Maria,Tom,Lena,Omar,Julia,Ben,Asha,Luis,Emma,Kai,Nina,Jo,Alexandra-Marie,Sam,Maya,Leo,Zoe,Ali,Aisha,Alex,Bea,Bruno,Chloe,Dan,Diego,Ella,Eva,Finn,Gita,Hana,Hugo,Ines,Iris,Jack,Jana,Joel,Kira,Lars,Lea,Lily,Lucas,Mark,Marta,Max,Mei,Mila,Mo,Nora,Nuno,Olga,Oscar,Paula,Pedro,Pia,Raj,Rita,Rob,Rosa,Ruth,Sara,Sina,Tara,Theo,Tim,Uma,Vera,Vik,Will,Yara,Yusuf,Zain,Ada,Bo,Cleo,Dora,Emil,Fay,Gus,Hal,Ida,Jin,Kim,Lou,Mina,Ned,Otto,Peg,Quinn,Rea,Sol,Ted,Una'.split(',');
const id=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16)),H=36e5,D=24*H,at=ms=>new Date(Date.now()-ms).toISOString();
const ME={id:id(),name:MODE==='friend'?'Leo':'Manu'},S={me:MODE==='none'||MODE==='friend'?null:{name:ME.name,at:at(30*D)},code:'demo5code',people:[],groups:[],notes:[],hello:'I am so happy that you are here.'};
const per=(n,o={})=>{const p={id:id(),name:n,nick:null,quiet:false,at:at(9*D),came:true,own:true,w:null,...o};S.people.push(p);return p};
for(let i=0;i<N;i++)per(NM[i]);const P=S.people;
const note=(from,to,body,o={})=>{const n={id:id(),author_id:from,to:[].concat(to),body,kind:'text',media_path:null,link_url:null,lock_kind:'none',open_at:null,created_at:at(o.ago||2*H),occasion:null,by_name:null,solo:true,welcome:false,waits:false,open:0,...o};S.notes.push(n);return n};
if(MODE==='joined')P[1].at=at(20*6e4);
if(MODE!=='joined'&&P[0]){note(P[0].id,ME.id,'You were so brave on Monday.',{ago:3*H});note(P[0].id,ME.id,'Breathe. I am here.',{lock_kind:'low',ago:5*D});note(P[0].id,ME.id,'Happy birthday!',{lock_kind:'date',open_at:at(-12*D),occasion:'Your birthday',ago:4*D});note(ME.id,P[0].id,'See you on Friday!',{ago:26*H});P[0].w=at(26*H);
 if(P[1]){note(P[1].id,ME.id,'Soup is in the fridge.',{ago:20*H});note(P[1].id,ME.id,'For a hard day: you are loved.',{lock_kind:'low',ago:6*D})}if(P[2])note(P[2].id,ME.id,'Happy new year, all of you!',{ago:30*H,solo:false})}
const grp=(name,ids,shared)=>S.groups.push({id:id(),name,shared:!!shared,mine:true,ids});
if(N>=5){const all=P.map((_,i)=>i),g=(n,ix,s)=>grp(n,ix.filter(i=>P[i]).map(i=>P[i].id),s);g('Family',N<9?[1,2]:[1,2,31,65,70],1);if(N>30){g('Work',all.filter(i=>i>2&&i%5!==0&&i%5!==3).slice(0,42));g('Football',all.filter(i=>i>2&&i%5===3).slice(0,14))}else if(N>9)g('Football',all.filter(i=>i%2===1&&i>2))}
const cp=x=>JSON.parse(JSON.stringify(x)),mine=n=>n.author_id!==ME.id&&!n.gone&&n.to.includes(ME.id),can=n=>n.lock_kind==='none'||(n.lock_kind==='date'?new Date(n.open_at)<=new Date():n.un),nm=i=>{const p=S.people.find(p=>p.id===i);return p?p.nick||p.name:'A friend'};
const R={
 circle_home:()=>({me:S.me,code:S.me?S.code:null,people:S.people,groups:S.groups,past:[]}),
 my_notes:()=>S.notes.filter(n=>mine(n)&&can(n)).map(n=>({...n,since:n.un||(n.lock_kind==='date'?n.open_at:n.created_at)})).sort((a,b)=>a.since<b.since?1:-1),
 sealed_moments:()=>S.notes.filter(n=>mine(n)&&!can(n)).map(n=>({id:n.id,author_name:nm(n.author_id),lock_kind:n.lock_kind,open_at:n.open_at,created_at:n.created_at,occasion:n.occasion,author_id:n.author_id,solo:n.solo})),
 invite_peek:()=>S.joined?{state:'in',name:'Manu',id:S.joined}:{state:'ok',name:'Manu',hello:S.hello,group:null},
 join_invite:a=>{S.me={name:a.name,at:at(0)};const p=per('Manu',{at:at(0),came:false});S.joined=p.id;const h=note(p.id,ME.id,S.hello,{ago:1000,welcome:true,solo:false});return{state:'new',id:p.id,group:null,hello:h.id}},
 make_invite:a=>{S.me=S.me||{name:a.name||ME.name,at:at(0)};let g=null;if(a.grp){g=S.groups.find(x=>x.name===a.grp);if(!g){grp(a.grp,[],1);g=S.groups[S.groups.length-1]}}else if(a.gid)g=S.groups.find(x=>x.id===a.gid);
  if(!S.came){S.came=1;setTimeout(()=>{const p=per('Nina',{at:at(0)});if(g)g.ids.push(p.id)},9000)}return{code:S.code,group:g&&g.id,gname:g&&g.name}},
 end_invites:()=>true,moments_has_room:()=>true,notes_opened:()=>null,send_birds:()=>1,unlock_low:()=>0,
 leave_note:a=>{if(!S.notes.some(n=>n.id===a.id)){note(ME.id,a.to_ids,a.body,{id:a.id,kind:a.kind||'text',media_path:a.media_path,link_url:a.link_url,lock_kind:a.lock_kind,open_at:a.open_at,occasion:a.occasion,solo:a.to_ids.length===1,ago:0});S.people.forEach(p=>{if(a.to_ids.includes(p.id))p.w=at(0)})}return a.to_ids},
 take_back:a=>{const n=S.notes.find(n=>n.id===a.note);if(n)n.gone=!a.undo;return !!n},drop_note:a=>{const n=S.notes.find(n=>n.id===a.note);if(n)n.gone=1;return true},
 set_person:a=>{const p=S.people.find(p=>p.id===a.person);if(p){p.nick=(a.nick||'').trim()||null;p.quiet=!!a.quiet}return null},
 remove_person:a=>{S.people=S.people.filter(p=>p.id!==a.person);S.groups.forEach(g=>g.ids=g.ids.filter(i=>i!==a.person));S.notes.forEach(n=>{if(n.author_id===a.person)n.gone=1});return[]},
 save_group:a=>{let g=S.groups.find(x=>x.id===a.gid);if(!g){grp(a.name,[]);g=S.groups[S.groups.length-1]}g.name=a.name;if(!g.shared)g.ids=a.ids.slice();return g.id},
 leave_group:a=>{S.groups=S.groups.filter(g=>g.id!==a.gid);return true},take_out:a=>{const g=S.groups.find(g=>g.id===a.gid);if(g)g.ids=g.ids.filter(i=>i!==a.person);return true},
 open_letter:a=>{const n=S.notes.find(n=>n.id===a.note);if(n)n.un=at(0);return !!n}};
const wait=v=>new Promise(f=>setTimeout(()=>f({data:v===undefined?null:cp(v),error:null}),180));
/* tables: only the notes you wrote are read directly */
const from=t=>{let up=null,eq={};const q={select:()=>q,update:v=>(up=v,q),delete:()=>q,insert:()=>q,upsert:()=>q,in:()=>q,neq:()=>q,gte:()=>q,gt:()=>q,lte:()=>q,is:()=>q,order:()=>q,limit:()=>q,eq:(k,v)=>(eq[k]=v,q),single:()=>q,maybeSingle:()=>q,
 then:(a,b)=>{let r=[];if(t==='moments'){r=S.notes.filter(n=>!n.gone&&Object.entries(eq).every(([k,v])=>n[k]===v));if(up)r.forEach(n=>Object.assign(n,up));r=r.map(n=>({...n,moment_to:n.to.map(user_id=>({user_id}))})).sort((x,y)=>x.created_at<y.created_at?1:-1)}return wait(r).then(a,b)}};return q};
const user={id:ME.id,email:'demo@example.com',aud:'authenticated',role:'authenticated',user_metadata:{},app_metadata:{},created_at:at(30*D),last_sign_in_at:at(H)},ses={access_token:'demo',refresh_token:'demo',token_type:'bearer',expires_in:99999,expires_at:Math.floor(Date.now()/1000)+99999,user};
const auth={getSession:async()=>({data:{session:ses},error:null}),getUser:async()=>({data:{user},error:null}),refreshSession:async()=>({data:{session:ses,user},error:null}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({error:null}),startAutoRefresh(){},stopAutoRefresh(){}};
const bucket={upload:async p=>({data:{path:p},error:null}),remove:async()=>({data:[],error:null}),createSignedUrl:async()=>({data:null,error:{message:'demo'}}),download:async()=>({data:null,error:{message:'demo'}}),list:async()=>({data:[],error:null})};
const client={auth,from,rpc:(n,a)=>{const f=R[n];return f?wait(f(a||{})):wait(null)},storage:{from:()=>bucket},channel:()=>({on(){return this},subscribe(){return this},unsubscribe(){}}),removeChannel(){}};
window.supabase={createClient:()=>client};window.__demo={S,ME};
/* every other question to a server gets an empty answer here, so nothing leaves the page */
const F0=window.fetch.bind(window);window.fetch=(u,o)=>/^https?:\/\/(?!localhost)/.test(String(u&&u.url||u))&&!String(u&&u.url||u).startsWith(location.origin)?Promise.resolve(new Response('[]',{status:200,headers:{'content-type':'application/json'}})):F0(u,o);
/* the phone's share window can't open in a test page: here it always answers "sent" */
try{Object.defineProperty(navigator,'share',{value:async()=>{parent!==window&&parent.postMessage({demo:'shared'},'*')},configurable:true})}catch(e){}
const L=localStorage,put=(k,v)=>L.setItem(k,v);put('sb-wjkqnuhoptscpxlwirwf-auth-token',JSON.stringify(ses));put('happy-kept-uid',JSON.stringify(ME.id));put('happy.acc.met','1');put('happy.lang','"en"');put('fru-mem',N?'1':'0');
__OLD__
/* open the right place */
addEventListener('load',()=>{const go=()=>{if(!window.happyFromUs)return setTimeout(go,120);if(MODE==='friend'||MODE==='joined')return;setTimeout(()=>happyFromUs.notes(),900)};go()});
})();
