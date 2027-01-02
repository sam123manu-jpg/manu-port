/* Manu's desk. Source: happy-web/extras/desk/page/. Everything people typed goes through esc() */
(()=>{
const SB='https://wjkqnuhoptscpxlwirwf.supabase.co',KEY='sb_publishable_8Esayfhj_ATYA_533y4FzA_mowuzD5F',TOK='sb-wjkqnuhoptscpxlwirwf-auth-token';
const V=document.getElementById('v'),H=document.querySelector('header'),R=document.documentElement,$=(s,e=V)=>e.querySelector(s),$$=(s,e=V)=>[...e.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let C=null;const cli=()=>C=C||supabase.createClient(SB,KEY,{auth:{detectSessionInUrl:false}});
/* 403: the database knows this account and says no. 401: the sign-in itself was not taken (it ran out, or the server was just waking up). Then try again, then with a fresh sign-in, and only then say so */
const nap=t=>new Promise(r=>setTimeout(r,t));
const rpc=async(f,a,n=0)=>{const r=await cli().rpc(f,a);if(!r.error)return r.data;
 if(r.status===401&&n<2){await nap(700);if(n)await cli().auth.refreshSession().catch(()=>{});return rpc(f,a,n+1)}
 const e=new Error(f);e.out=r.status===401;e.shut=!e.out&&(r.error.code==='42501'||r.status===403);e.none=r.error.code==='PGRST202'||r.status===404;throw e};

/* ---------- words ---------- */
/* the windows of the house: left, right, top, bottom in house.webp (1580 x 1165) */
const X1=[[116,269],[280,434],[445,599],[609,764],[796,952],[961,1116],[1126,1279],[1290,1445]],X2=[[116,236],[248,368],[378,500],[510,632],[641,764],[796,952],[961,1116],[1126,1279],[1290,1445]],X3=X1.slice(0,4);
const ROOM={};[['news','Feed'],['slow','Not behind'],['sunrise','Sky'],['shake','Shake it off'],['calm','First Light'],['min','One slow minute'],['sit','Ember’s cabin'],['heavy','A heavy day']].forEach(([k,n],i)=>ROOM[k]=[n,...X1[i],345,500]);
[['simple','Make it simple'],['feedfix','Fix your feed'],['onestep','One step'],['habits','Habits'],['learn','Learn'],['movies','Watch'],['read','Read'],['ton','Tonight'],['card','Sunday postcard']].forEach(([k,n],i)=>ROOM[k]=[n,...X2[i],623,778]);
[['kept','Saved'],['jar','Smile jar'],['cir','Friends'],['fut','Letter to future you']].forEach(([k,n],i)=>ROOM[k]=[n,...X3[i],902,1056]);
const OTHER={home:'Home',tour:'First visit',tell:'Help Ember glow',me:'Settings',help:'Talk to someone',two:'Play with a friend',draw:'Draw with a friend',flw:'Pick flowers',eve:'Pack an evening',grd:'My garden'},name=k=>ROOM[k]?ROOM[k][0]:OTHER[k]||k;
const CALM=['calm','min','heavy','help'];
const FAULT={code:'Sign-in code was never typed in',server:'Saving did not work',script:'Something stopped working',picture:'Picture did not load',sound:'Sound or film did not load'};
/* the new Home counts lan, home, in; the tour of the other languages lan, pile, see, why, house, in */const STEP=[['lan','First screen'],['home house','Comes in'],['in','Opens a place']];
const FROM={friend:'A shared link',linkedin:'LinkedIn',instagram:'Instagram',youtube:'YouTube',facebook:'Facebook',whatsapp:'WhatsApp',search:'Search',other:'Another website',direct:'Typed in, or not known'};
const LANG={en:'English',hi:'Hindi',es:'Spanish',pt:'Portuguese (Portugal)',br:'Portuguese (Brazil)','pt-PT':'Portuguese (Portugal)','pt-BR':'Portuguese (Brazil)',de:'German',fr:'French',ar:'Arabic'};
const ONE=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'],word=n=>ONE[n]||num(n),num=n=>n.toLocaleString('en-GB'),pl=(n,a,b)=>num(n)+' '+(n===1?a:b);

/* ---------- days: the database counts in Madrid time ---------- */
const day=(d=0)=>{const x=new Date(new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Madrid'})+'T12:00:00Z');x.setUTCDate(x.getUTCDate()-d);return x.toISOString().slice(0,10)};
const wd=()=>(new Date(day()+'T12:00:00Z').getUTCDay()+6)%7;
const nice=s=>new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',timeZone:'UTC'});
const lday=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},ago=t=>Math.round((new Date(lday(Date.now())+'T12:00:00')-new Date(lday(t)+'T12:00:00'))/864e5);
const agoT=t=>{const n=ago(t);return n<=0?'Today':n===1?'Yesterday':n+' days ago'},dm=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'long'}),hm=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});

/* ---------- numbers ---------- */
let T=null,P=null,back=0;/* back: 0 this week, 1 last week */
const span=(w=back)=>{const a=day(wd()+7*w);return[a,w?day(wd()+7*(w-1)+1):day()]};
const sum=(k,[a,b]=span())=>T.counts.reduce((t,[d,x,n])=>t+(x===k&&d>=a&&d<=b?+n:0),0);
const faults=([a,b]=span())=>{const m={};for(const[d,c,p,v,s,n]of T.faults)if(d>=a&&d<=b){const g=m[c+p]=m[c+p]||{c,p,n:0,dev:{},spot:{},from:d};g.n+=+n;g.dev[v]=(g.dev[v]||0)+ +n;if(s)g.spot[s]=(g.spot[s]||0)+ +n;if(d<g.from)g.from=d}return Object.values(m).sort((x,y)=>y.n-x.n)};
const top=o=>Object.keys(o).sort((a,b)=>o[b]-o[a]);
const gone=()=>P.filter(p=>p.see&&p.last&&ago(p.last)>=7);
const steps=()=>{const n=STEP.map(([k,t])=>[t,k.split(' ').reduce((a,x)=>a+sum('step.'+x),0)]);let bad=-1,lost=0;for(let i=1;i<n.length;i++){const l=n[i-1][1]-n[i][1];if(l>lost){lost=l;bad=i}}return{n,bad,lost}};
/* since when rooms are counted at all */
const since=()=>T.counts.reduce((a,[d,k])=>k.startsWith('room.')&&(!a||d<a)?d:a,'');
const few=(k,n)=>CALM.includes(k)&&n>0&&n<5?'few':num(n);

/* what needs Manu, worst first, at most three */
function todo(){const L=[],w=back?'last week':'this week',F=faults(),by=c=>F.filter(f=>f.c===c).reduce((t,f)=>t+f.n,0);
 if(RP&&RP.total){const t=RP.list[0].at,n=RP.total;L.push([n===1?'A drawing was reported':`${word(n)} drawings were reported`,`${n===1?agoT(t):'The first one '+agoT(t).toLowerCase()}, ${hm(t)}`,'#reports'])}
 const code=by('code');if(code>=2)L.push(['Sign-in codes may not arrive',`${pl(code,'person','people')} never typed one in ${w}`,'#paths']);
 const sv=by('server');if(sv>=5)L.push(['Saving fails for some people',`${pl(sv,'time','times')} ${w}`,'#paths']);
 const f=F.filter(x=>!['code','server'].includes(x.c)&&x.n>=3)[0];if(f)L.push([`${FAULT[f.c]}: ${name(f.p)}`,`${pl(f.n,'time','times')} ${w}, ${top(f.dev).slice(0,2).join(' and ')}`,'#paths']);
 const s=steps();if(s.bad>0&&s.n[s.bad-1][1]>=10&&s.lost/s.n[s.bad-1][1]>=.25){const a=s.n[s.bad-1];L.push([`New people stop at “${a[0]}”`,`${num(s.lost)} of ${num(a[1])} go no further`,'#paths'])}
 const g=gone().filter(p=>p.write&&!(p.wrote&&p.wrote>p.last));if(g.length&&!back)L.push([`${word(g.length)} ${g.length===1?'person':'people'} stayed away`,'You may write to them','#people']);
 const q=[1,2,3,4,5].map(i=>sum('feed.q'+i,wd()<3?[day(wd()+7),day()]:span(0))),all=q.reduce((a,b)=>a+b,0);if(!back&&all&&(q[3]+q[4])*2>=all)L.push(['Time for new stories',`${q[3]+q[4]} of ${pl(all,'phone','phones')} have seen most of them`,'../numbers/']);
 const dark=Object.keys(ROOM).filter(k=>!sum('room.'+k));if(sum('week')>=20&&dark.length&&dark.length<21)L.push([`${word(dark.length)} ${dark.length===1?'room is':'rooms are'} dark`,dark.length<4?dark.map(name).join(', '):`Nobody opened them ${w}`,'']);
 if(+T.files>75e7)L.push(['The space for photos is nearly full',`${Math.round(T.files/1e7)}% of the free 1 GB`,'']);
 return L.slice(0,3)}

/* ---------- pictures ---------- */
const PIC={help:'fnd-r-help',tell:'fnd-r-tell',me:'fnd-r-me',tour:'fnd-r-start',two:'fnd-r-two',draw:'fnd-r-draw',flw:'fnd-r-flw',eve:'fnd-r-eve',grd:'fnd-r-grd'};
const th=(k,z,x='')=>{const r=ROOM[k];if(!r)return PIC[k]?`<i class="th p" style="width:${z}px;height:${z}px;background-image:url(../img/worlds/${PIC[k]}.webp)" title="${esc(name(k))}">${x}</i>`:'';const w=r[2]-r[1],h=r[4]-r[3],m=Math.min(w,h);
 /* in percent, so the same picture works in any size */return`<i class="th" style="width:${z}px;height:${z}px;background-size:${(158000/m).toFixed(2)}% auto;background-position:${((r[1]+(w-m)/2)/(1580-m)*100).toFixed(2)}% ${((r[3]+(h-m)/2)/(1165-m)*100).toFixed(2)}%" title="${esc(r[0])}">${x}</i>`};

/* ---------- the four parts ---------- */
const week=()=>`<div class="wk" role="group" aria-label="Which week"><button type="button" data-w="0" aria-pressed="${!back}">This week</button><button type="button" data-w="1" aria-pressed="${!!back}">Last week</button></div>`;
const bindW=()=>$$('[data-w]').forEach(b=>b.onclick=()=>{back=+b.dataset.w;show();const n=$(`[data-w="${back}"]`);n&&n.focus()});
function today(){const L=todo(),w=sum('week'),lw=sum('week',span(back+1)),ag=sum('again'),s=since(),mx=Math.max(1,...Object.keys(ROOM).map(k=>sum('room.'+k)));
 const dim=n=>!n?.86:n/mx<.08?.6:n/mx<.25?.34:0,hp=sum('room.help');
 V.innerHTML=`<div class="td"><div><h1>${L.length?`${word(L.length)} ${L.length===1?'thing':'things'} to look at.`:back?'A quiet week.':'Nothing needs you today.'}</h1>${week()}
 ${L.length?`<ol class="todo">${L.map(([a,b,h])=>`<li>${h?`<a href="${h}">`:'<span>'}<b>${esc(a)}</b><small>${esc(b)}</small>${h?'</a>':'</span>'}</li>`).join('')}</ol>`:''}
 <div class="nr"><div><b>${num(w)}</b><span>${w===1?'phone':'phones'} ${back?'last week':'this week'}</span></div><div><b>${num(sum('new'))}</b><span>new</span></div><div><b>${lw?Math.min(100,Math.round(ag/lw*100))+'%':'–'}</b><span>${lw?'came back':'came back, from next week on'}</span></div><div><b>${num(+T.accounts)}</b><span>${+T.accounts===1?'account':'accounts'}, ${num(+T.accounts7)} new</span></div><div><b>${num(+T.see)}</b><span>let you see what they use</span></div></div>
 <p class="sub" style="margin-top:26px"><a href="../numbers/">Visits, stories and Ember’s lines</a></p></div>
 <div class="hw"><p class="leg">${s?`Light on = people go there. Dark = nobody ${back?'last week':'this week'}.`:'No room was counted yet.'}</p><div class="hs"><img src="house.webp" alt="" width="1580" height="1165">${Object.entries(ROOM).map(([k,r])=>{const n=sum('room.'+k),d=dim(n);return`<i class="${!n?'z':d?'':'g'}" style="left:${r[1]/15.8}%;top:${r[3]/11.65}%;width:${(r[2]-r[1])/15.8}%;height:${(r[4]-r[3])/11.65}%;background:rgba(7,10,32,${d})" title="${esc(r[0])}"><b aria-label="${esc(r[0])}: ${few(k,n)}">${few(k,n)}</b></i>`}).join('')}<i class="dr" style="left:63.4%;top:82.4%"><b>${few('help',hp)==='few'?'A few phones':pl(hp,'phone','phones')}</b></i></div>
 <div class="rl">${[...Object.keys(ROOM),'help'].map(k=>{const n=sum('room.'+k);return`<div>${th(k,100,`<b>${few(k,n)}</b>`).replace('style="',`style="--d:${dim(n)};`)}${esc(name(k))}</div>`}).join('')}</div>
 ${s&&s>span()[0]?`<p class="sub" style="font-size:16px">Rooms are counted since ${nice(s)}.</p>`:''}</div></div>`;bindW()}

const bars=(A,none)=>A.length?(m=>'<div class="lns">'+A.map(([t,n])=>`<div class="ln"><span>${esc(t)}</span><i><u style="width:${n/m*100}%"></u></i><b>${num(n)}</b></div>`).join('')+'</div>')(Math.max(...A.map(x=>x[1]))):`<p class="sub">${none}</p>`;
function paths(){const s=steps(),m=Math.max(1,...s.n.map(x=>x[1])),nw=sum('new'),F=faults(),big=s.bad>0&&s.lost>0;
 const last=[...Object.keys(ROOM),...Object.keys(OTHER)].map(k=>[name(k),Math.max(0,sum('left.'+k)-sum('back.'+k))]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,6);
 const fr=Object.keys(FROM).map(k=>[FROM[k],sum('from.'+k)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 V.innerHTML=`<h1>${big?`${num(s.lost)} ${s.lost===1?'person stops':'people stop'} at “${s.n[s.bad-1][0]}”.`:s.n[0][1]?'Everyone gets through.':'No first visits yet.'}</h1><p class="sub">The first visit, step by step. ${pl(nw,'new phone','new phones')} ${back?'last week':'this week'}.</p>${week()}
 <div class="st">${s.n.map(([t,n],i)=>`<div class="${big&&i===s.bad?'x':''}"><b>${num(n)}</b><i aria-hidden="true"><u style="height:${n/m*100}%"></u></i><span>${t}</span></div>`).join('')}</div>
 <div class="two"><div><h2>Last place before they leave</h2>${bars(last,'Nothing counted yet.')}<h2 style="margin-top:40px">Where new people come from</h2>${bars(fr,'Nothing counted yet.')}</div>
 <div><h2>What broke</h2>${F.length?`<ul class="ft">${F.slice(0,12).map(f=>{const h=`<b>${FAULT[f.c]}</b><span class="c">${num(f.n)}</span><small>${esc(name(f.p))}, ${esc(top(f.dev).slice(0,3).join(', '))}, since ${nice(f.from)}</small>`,p=top(f.spot);return`<li>${p.length?`<details><summary>${h}</summary><p>${p.slice(0,6).map(x=>esc(x)+' · '+f.spot[x]).join('<br>')}</p></details>`:`<div class="r" style="cursor:default">${h}</div>`}</li>`}).join('')}</ul><div class="bs"><button type="button" class="b o s" data-copy>Copy the list for Claude</button></div>`:`<p class="sub">Nothing ${back?'last week':'this week'}.</p>`}</div></div>`;bindW();
 const c=$('[data-copy]');if(c)c.onclick=async()=>{const t=`Faults in Happember, ${span().join(' to ')}\n`+F.map(f=>`${f.n} x ${f.c} | ${f.p} | ${top(f.dev).join(', ')} | since ${f.from} | ${top(f.spot).slice(0,6).join(' ; ')}`).join('\n');try{await navigator.clipboard.writeText(t);c.textContent='Copied'}catch(e){c.textContent='Copying did not work here'}setTimeout(()=>{c.textContent='Copy the list for Claude'},2500)}}

const nm=p=>p.name||p.email.split('@')[0],end=p=>{if(!p.see)return['Only letters',0];if(!p.last)return['Not here since the yes',0];if(p.fault&&p.fault_at&&new Date(p.last)-new Date(p.fault_at)<18e5)return[(p.end?name(p.end)+', ':'')+FAULT[p.fault].replace(/^./,c=>c.toLowerCase()),1];return[p.end?name(p.end):'',0]};
const SETS={gone:['Dropped off',()=>gone().sort((a,b)=>a.last<b.last?1:-1),n=>n?`${word(n)} ${n===1?'person':'people'} stayed away.`:'Nobody stayed away.','Here before, but not in the last 7 days.'],fault:['Hit a fault',()=>P.filter(p=>p.fault),n=>n?`${word(n)} ${n===1?'person':'people'} hit a fault.`:'Nobody hit a fault.','Something broke while they were here.'],neu:['New',()=>P.filter(p=>ago(p.joined)<7),n=>n?`${word(n)} new ${n===1?'person':'people'}.`:'Nobody new.','Signed up in the last 7 days.'],all:['Everyone',()=>P,n=>`${word(n)} ${n===1?'person':'people'} said yes.`,'Last here comes first.']};
function people(k){if(!SETS[k])k=gone().length?'gone':'all';const S=SETS[k],L=S[1]();
 V.innerHTML=`<h1>${S[2](L.length)}</h1><p class="sub">${S[3]} Only people who said you may see or write: ${num(P.length)} of ${pl(+T.accounts,'account','accounts')}.</p>
 <div class="tb">${Object.entries(SETS).map(([x,s])=>`<a href="#people/${x}"${x===k?' aria-current="true"':''}>${s[0]} <b>${num(s[1]().length)}</b></a>`).join('')}</div>
 ${L.length?`<ul class="pt">${L.map(p=>{const[e,x]=end(p);return`<li><a class="w" href="#person/${esc(p.id)}"><b><bdi>${esc(nm(p))}</bdi></b><small>${esc(p.email)}</small></a><span class="a">${p.last?agoT(p.last):''}</span><span class="e${x?' x':''}">${esc(e)}</span><span class="p">${p.rooms.slice(0,3).map(r=>th(r[0],52)).join('')}</span><span class="z">${p.write?p.wrote?`Written ${dm(p.wrote).replace(/(\w{3})\w*$/,'$1')}`:`<button type="button" class="b s${x?'':' o'}" data-wr="${esc(p.id)}">Write</button>`:'No letters'}</span></li>`}).join('')}</ul>`:P.length?'':`<p class="nob">People are asked once, after they sign up. Whoever says yes appears here from that day on.</p>`}`;
 $$('[data-wr]').forEach(b=>b.onclick=()=>letter(P.find(p=>p.id===b.dataset.wr)))}

/* one person: visits are cut where nothing happened for half an hour */
let way={};
async function person(id){const p=P.find(x=>x.id===id);if(!p){V.innerHTML='<a class="bk" href="#people">All people</a><h1>Not in the list any more.</h1><p class="sub">They took their yes back, or deleted the account.</p>';return}
 if(!way[id]){V.innerHTML='<h1>One moment…</h1>';way[id]=p.see?await rpc('desk_person',{person:id}):[];if(!location.hash.endsWith(id))return}
 const W=way[id],vis=[];for(const[at,kind,k,dev]of W){const t=+new Date(at),l=vis[vis.length-1];if(l&&t-l.to<18e5){l.s.push([t,kind,k]);l.to=t}else vis.push({from:t,to:t,dev,s:[[t,kind,k]]})}
 const days=p.see?Math.min(60,Math.max(14,ago(p.since)+1)):0,by={};vis.forEach((v,i)=>(by[lday(v.from)]=by[lday(v.from)]||[]).push(i));
 const D=[...Array(days)].map((_,i)=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-(days-1-i));return lday(d)});
 const used={};for(const v of vis){const s=new Set(v.s.filter(x=>x[1]==='open').map(x=>x[2]));s.forEach(k=>{if(!['home','tour','me'].includes(k))used[k]=(used[k]||0)+1})}
 V.innerHTML=`<div class="on"><div><a class="bk" href="#people">All people</a><h1><bdi>${esc(nm(p))}</bdi></h1><p class="id">${esc(p.email)}<br>${esc([LANG[p.lang]||p.lang,p.dev].filter(Boolean).join(', '))}. Signed up ${dm(p.joined)}.</p>
 ${p.see?`<section><h2>${pl(vis.length,'visit','visits')}</h2><div class="cal">${D.map(d=>{const n=(by[d]||[]).length;return n?`<button type="button" class="v${n>1?' w':''}" data-d="${d}" aria-pressed="false" aria-label="${dm(d+'T12:00:00')}: ${pl(n,'visit','visits')}"></button>`:'<button type="button" tabindex="-1" disabled aria-hidden="true"></button>'}).join('')}</div><div class="ax"><span>${dm(D[0]+'T12:00:00')}</span><span>today</span></div></section>
 ${Object.keys(used).length?`<section><h2>Rooms used</h2><div class="us">${top(used).slice(0,8).map(k=>`<div>${th(k,100)}<b>${num(used[k])}</b>${esc(name(k))}</div>`).join('')}</div></section>`:''}`:`<section><p class="sub">You may write to this person, but not see what they use.</p></section>`}
 <div class="bs">${p.write?`<button type="button" class="b" data-l>Write a letter</button><button type="button" class="b o" data-q>They want no more letters</button>`:''}${W.length?'<button type="button" class="b o" data-f>Delete history</button>':''}</div>${p.wrote?`<p class="nt">You wrote on ${dm(p.wrote)}.</p>`:''}<p class="er" role="alert"></p></div>
 ${p.see?`<div class="rt"></div>`:''}</div>`;
 const er=$('.er'),box=$('.rt'),draw=d=>{const I=by[d]||[];$$('.cal .v').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===d));
  box.innerHTML=(I.length?I.slice().reverse().map((i,j)=>{const v=vis[i];return`<h2${j?' style="margin-top:28px"':''}>${i===vis.length-1?'Last visit, ':''}${dm(v.from)}</h2><p class="nt" style="margin:4px 0 0">${esc(v.dev||'')}</p><ul class="tr">${v.s.map(([t,kind,k])=>`<li class="${kind==='fault'?'x':kind==='bye'?'q':''}"><b>${hm(t)}</b>${kind==='fault'?FAULT[k]:kind==='bye'?'Left':esc(name(k))}</li>`).join('')}</ul>`}).join(''):'<h2>Nothing yet</h2>')+`<p class="nt">Yes given on ${dm(p.since)}. Words, feelings and calm rooms are never kept.</p>`};
 if(box){draw(vis.length?lday(vis[vis.length-1].from):'');$$('.cal .v').forEach(b=>b.onclick=()=>draw(b.dataset.d))}
 const then=f=>async()=>{await rpc(f,{person:id});delete way[id];P=await rpc('desk_people')};sure($('[data-f]'),'Really delete it?',then('desk_forget'),er);sure($('[data-q]'),'Switch letters off?',then('desk_quiet'),er);
 const l=$('[data-l]');if(l)l.onclick=()=>letter(p)}

/* a letter goes out from Manu's own mail, so the answer comes back there */
const FOOT='\n\n--\nYou get this because you allowed letters from me in Happember. To stop them: happember.com/#may, or just answer “stop”.';
function letter(p){const[e,x]=end(p),away=p.last&&ago(p.last)>=7,n=p.name?' '+p.name:'';
 const sub=x?'Something broke in Happember. I am sorry':away?'How was Happember for you?':'Hello from Happember',
 txt=x?`Hi${n},\n\nThis is Manu, I make Happember. I saw that something did not work when you were here last (${name(p.end||'home')}). I am sorry. I am looking at it.\n\nDid it work again for you? You can just answer this mail.\n\nManu`:away?`Hi${n},\n\nThis is Manu, I make Happember. You have not been here for a while, and that is fine.\n\nI would like to know one thing: was something missing, or in the way? One line is enough. You can just answer this mail.\n\nManu`:`Hi${n},\n\nThis is Manu, I make Happember. Thank you for trying it.\n\nWhat do you like so far, and what is in the way? One line is enough. You can just answer this mail.\n\nManu`;
 const d=document.createElement('dialog');d.setAttribute('aria-label','Letter');d.innerHTML=`<h2>To <bdi>${esc(nm(p))}</bdi></h2><p class="sub" style="font-size:16.5px">${esc(p.email)}. Uses Happember in ${esc(LANG[p.lang]||p.lang)}.</p><label class="t">Subject<input type="text" maxlength="120"></label><label class="t">Letter<textarea maxlength="1500"></textarea></label><p class="nt" style="margin-top:12px">Your own mail opens with it, and you send it there. A line on how to stop your letters is added.</p><p class="er" role="alert"></p><div class="bs"><button type="button" class="b" data-go>Open in my mail</button><button type="button" class="b o" data-no>Close</button></div>`;
 document.body.append(d);const i=$('input',d),t=$('textarea',d);i.value=sub;t.value=txt;d.showModal();d.onclose=()=>d.remove();$('[data-no]',d).onclick=()=>d.close();
 $('[data-go]',d).onclick=async ev=>{const b=ev.currentTarget;b.disabled=true;let ok=false;/* the database says if this person still wants letters */try{ok=await rpc('desk_wrote',{person:p.id})}catch(e){b.disabled=false;$('.er',d).textContent='No connection. Try again in a moment.';return}
  if(!ok){$('.er',d).textContent='This person does not want letters any more.';return}
  p.wrote=new Date().toISOString();location.href='mailto:'+encodeURIComponent(p.email).replace('%40','@')+'?subject='+encodeURIComponent(i.value)+'&body='+encodeURIComponent((t.value+FOOT).replace(/\r?\n/g,'\r\n'));setTimeout(()=>{d.close();show()},600)}}

/* postcards: the same table the app writes to. The newest one is on Home for 8 days */
let cards=null,draft={t:'',b:null,u:''};
const pic=p=>SB+'/storage/v1/object/public/postcards/'+encodeURIComponent(p);
async function write(){if(!cards){V.innerHTML='<h1>One moment…</h1>';const r=await cli().from('postcards').select('id,created_at,body,photo_path').order('created_at',{ascending:false}).limit(8);if(r.error)throw r.error;cards=r.data;if(!location.hash.startsWith('#write'))return}
 const now=cards[0]&&Date.now()-new Date(cards[0].created_at)<8*864e5;
 V.innerHTML=`<h1>Write a postcard.</h1><p class="sub">Everyone sees it on Home for 8 days. It replaces the one before, and appears in the language you type.</p>
 <div class="wr"><div><div class="pc${draft.u?' f':''}">${draft.u?`<img src="${draft.u}" alt="">`:''}<div><textarea maxlength="240" aria-label="Your words" placeholder="What do you want to tell everyone?"></textarea><span>Manu</span></div></div><p class="nt" data-n></p>
 <input type="file" accept="image/*" hidden><div class="bs" style="margin-top:14px"><button type="button" class="b" data-s>Send to everyone</button><button type="button" class="b o" data-p>${draft.u?'Take the photo away':'Add a photo'}</button></div><p class="er" role="alert"></p></div>
 <div><h2>${now?'On Home now':'Earlier postcards'}</h2>${cards.length?`<ul class="hm">${cards.map((c,i)=>`<li><b dir="auto">${esc(c.body)}</b><small>${dm(c.created_at)}${i===0&&now?`, until ${dm(+new Date(c.created_at)+8*864e5)}`:''}</small>${i===0&&now?`<button type="button" class="b o s" data-x="${+c.id}">Take it down</button>`:''}</li>`).join('')}</ul>`:`<p class="sub">${new Date()<new Date(2027,0,1)?'The Christmas postcard is on Home until 1 January. A new one takes its place.':'None yet.'}</p>`}</div></div>`;
 const t=$('textarea'),f=$('input[type=file]'),er=$('.er'),s=$('[data-s]');t.value=draft.t;
 const pr=()=>{draft.t=t.value;$('[data-n]').textContent=`${240-t.value.length} letters left`;er.textContent=''};t.oninput=()=>{pr();if(s.dataset.s){delete s.dataset.s;s.textContent='Send to everyone'}};pr();
 $('[data-p]').onclick=()=>{if(draft.u){URL.revokeObjectURL(draft.u);draft.u='';draft.b=null;show()}else f.click()};
 f.onchange=async()=>{const x=f.files[0];if(!x)return;try{const i=await createImageBitmap(x),k=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));if(!b)throw 0;draft.b=b;draft.u=URL.createObjectURL(b);show()}catch(e){er.textContent='This photo can’t be opened here. Try another one.'}};
 s.onclick=async()=>{if(!t.value.trim()){t.focus();return}if(!s.dataset.s){s.dataset.s=1;s.textContent='Really send it?';return}s.disabled=true;s.textContent='Sending…';let path=null;
  try{if(draft.b){path=Date.now().toString(36)+'.jpg';const u=await cli().storage.from('postcards').upload(path,draft.b,{contentType:'image/jpeg'});if(u.error)throw u.error}const r=await cli().from('postcards').insert({body:t.value.trim(),photo_path:path}).select('id').single();if(r.error)throw r.error;if(draft.u)URL.revokeObjectURL(draft.u);draft={t:'',b:null,u:''};cards=null;show()}
  catch(e){s.disabled=false;delete s.dataset.s;s.textContent='Send to everyone';er.textContent='It didn’t go out. Your words are still here. Try again.'}};
 const x=$('[data-x]');if(x)x.onclick=async()=>{if(!x.dataset.s){x.dataset.s=1;x.textContent='Really take it down?';return}x.disabled=true;const r=await cli().from('postcards').delete().eq('id',x.dataset.x).select('id');if(r.error||!r.data.length){x.disabled=false;er.textContent='That didn’t work. Try again in a moment.';return}cards=null;show()}}

/* ---------- features: every room and everything else people can open. The words stand in list.js ---------- */
const L_=window.DESK_LIST,MK={keep:'Keep',show:'Show it more',fix:'Improve',out:'Take out'};
let marks=null;/* null: the database does not know marks yet, then the page is only a list */
const NOTE={keep:'Why? (you can leave this empty)',show:'Where should people see it?',fix:'What should be better?',out:'Why? (you can leave this empty)'};
const rowsF=()=>L_.groups.flatMap(([g,r])=>r.map(([k,d,inn,em])=>{const c=d.includes('|')?d.split('|'):[name(k),d],cn=k[0]!=='~';return{g,k,n:c[0],d:c[1],inn,em,cn,w:cn?sum('room.'+k):null,f:cn?faults().filter(x=>x.p===k).reduce((t,x)=>t+x.n,0):0}}));
const FS={all:'All',dark:'Nobody went',mark:'You marked',soon:'Being built'};
function features(k){if(!FS[k]||k==='mark'&&!marks)k='all';const s=since(),A=rowsF(),dark=s?A.filter(r=>r.w===0):[],of=()=>marks?A.filter(r=>marks[r.k]):[],mk=of(),N={all:A.length,dark:dark.length,mark:mk.length,soon:L_.soon.length},S=k==='dark'?dark:k==='mark'?mk:A,w=back?'last week':'this week',mx=Math.max(1,...A.map(r=>r.w||0));
 const tag=r=>{const m=marks&&marks[r.k];return(m?`<b>${MK[m.m]}</b>`:'')+(r.f?`<em>${pl(r.f,'fault','faults')}</em>`:'')};
 const row=r=>{const m=marks&&marks[r.k];return`<li data-k="${r.k}"><details><summary>${r.cn&&th(r.k,64)||'<i class="th no" aria-hidden="true"></i>'}<span class="w"><b>${esc(r.n)}</b><small>${esc(r.d)}</small></span><span class="q">${r.cn?`<b>${few(r.k,r.w)}</b><i aria-hidden="true"><u style="width:${CALM.includes(r.k)&&r.w<5?0:r.w/mx*100}%"></u></i>`:'<small>Not counted</small>'}</span><span class="m">${tag(r)}</span></summary>
 <div class="in">${r.inn.length?`<div><h3>What is in it</h3><ul>${r.inn.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}${r.em?`<div><h3>Ember here</h3><p>${esc(r.em)}</p></div>`:''}${marks?`<div class="mk"><h3>What should happen with it?</h3><div role="group" aria-label="${esc(r.n)}">${Object.entries(MK).map(([x,t])=>`<button type="button" data-m="${x}" aria-pressed="${!!m&&m.m===x}">${t}</button>`).join('')}</div><input type="text" maxlength="200" aria-label="Your line about ${esc(r.n)}"${m?` value="${esc(m.note)}" placeholder="${NOTE[m.m]}"`:' hidden'}><p class="er" role="alert"></p></div>`:''}</div></details></li>`};
 V.innerHTML=`<h1>${k==='soon'?`${word(N.soon)} things on the way.`:k==='mark'?(mk.length?`You marked ${word(mk.length).toLowerCase()}.`:'Nothing marked yet.'):!s?'Everything people can open.':dark.length?`${word(dark.length)} ${dark.length===1?'room':'rooms'} nobody opened.`:'Every room was used.'}</h1><p class="sub">${k==='soon'?'Not in the app yet.':k==='mark'?'A mark changes nothing in the app. It is a list to work from.':`Everything people can do in Happember, and how many phones went there ${w}. Tap one to see what is in it.`}</p>
 ${k==='soon'?'':week()}<div class="tb">${Object.entries(FS).filter(([x])=>x!=='mark'||marks).map(([x,t])=>`<a href="#features/${x}"${x===k?' aria-current="true"':''}>${t} <b data-n="${x}">${N[x]}</b></a>`).join('')}</div>
 ${k==='soon'?`<ul class="so">${L_.soon.map(([n,d,s])=>`<li><b>${esc(n)}</b><span>${esc(d)}</span><small>${esc(s)}</small></li>`).join('')}</ul>`:[...new Set(S.map(r=>r.g))].map(g=>`<section class="fg"><h2>${g}</h2><ul class="fl">${S.filter(r=>r.g===g).map(row).join('')}</ul></section>`).join('')}${k==='mark'&&mk.length?'<div class="bs"><button type="button" class="b o s" data-copy>Copy the list for Claude</button></div>':''}`;
 if(k!=='soon')bindW();
 $$('.fl>li').forEach(li=>{const r=A.find(x=>x.k===li.dataset.k),i=$('.mk input',li),er=$('.er',li),B=$$('[data-m]',li);if(!i)return;
  const draw=()=>{const m=marks[r.k];B.forEach(b=>b.setAttribute('aria-pressed',!!m&&m.m===b.dataset.m));$('.m',li).innerHTML=tag(r);i.hidden=!m;if(m)i.placeholder=NOTE[m.m];const n=$('[data-n=mark]');if(n)n.textContent=of().length};
  /* shown at once, taken back when the database did not keep it. One after the other, so the last tap wins */
  let q=Promise.resolve();const save=nw=>{const old=marks[r.k];if(nw)marks[r.k]=nw;else delete marks[r.k];er.textContent='';draw();q=q.then(()=>rpc('desk_mark',{feature:r.k,mark:nw?nw.m:null,line:nw?nw.note:''})).catch(()=>{if(marks[r.k]!==nw)return;if(old)marks[r.k]=old;else delete marks[r.k];draw();er.textContent='That was not saved. Try again in a moment.'})};
  B.forEach(b=>b.onclick=()=>{const m=marks[r.k];save(m&&m.m===b.dataset.m?undefined:{m:b.dataset.m,note:i.value.trim()})});
  i.onchange=()=>{const m=marks[r.k];if(m&&m.note!==i.value.trim())save({m:m.m,note:i.value.trim()})};i.onkeydown=e=>{if(e.key==='Enter')i.blur()}});
 const c=$('[data-copy]');if(c)c.onclick=async()=>{const t='Marks on the features of Happember\n'+of().map(r=>`${MK[marks[r.k].m]}: ${r.n}${marks[r.k].note?' | '+marks[r.k].note:''}${r.cn?` | ${few(r.k,r.w)} phones ${w}`:''}`).join('\n');try{await navigator.clipboard.writeText(t);c.textContent='Copied'}catch(e){c.textContent='Copying did not work here'}setTimeout(()=>{c.textContent='Copy the list for Claude'},2500)}}

/* ---------- Ember: what she does, learns and never learns. Always the same for everybody, never what she knows about one person ---------- */
function ember(){const hn=sum('ember.new'),ha=sum('ember.again'),all=hn+ha;
 V.innerHTML=`<h1>What Ember learns.</h1><p class="sub">This is what she can learn from anybody. What she knows about one person stays with that person, and you never see it here.</p>
 <section class="ek"><h2>What people like</h2><p class="sub">She learns it from their hearts and the music they play. After two for the same thing, her look changes.</p><div class="lk7">${L_.likes.map(([t,p])=>`<figure><img src="look-${p}.webp" alt="" width="336" height="320"><figcaption>${t}</figcaption></figure>`).join('')}</div></section>
 <div class="two e2"><section><h2>She also learns</h2><dl>${L_.learns.map(([a,b,c])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}.</dd><dd class="so_">${esc(c)}.</dd></div>`).join('')}</dl></section>
 <section class="nv"><h2>She never learns</h2><dl>${L_.never.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section></div>
 <div class="two e2"><section><h2>What she does</h2><dl>${L_.does.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>
 <section><h2>Good to know</h2><dl><div><dt>She is not an AI</dt><dd>Every line she says was written before. She can’t make up an answer.</dd></div><div><dt>Where it is kept</dt><dd>On the phone. With an account, also in the account, so she is the same on every device.</dd></div><div><dt>How people clear it</dt><dd>“Start fresh” in Settings. The days and games with her stay.</dd></div>${all?`<div><dt>${num(all)} lines heard ${back?'last week':'this week'}</dt><dd>${Math.round(ha/all*100)}% of them for the second time or more.</dd></div>`:''}</dl></section></div>`}

/* a button that asks once more: the second tap within five seconds does it */
const sure=(b,t,f,er)=>{if(!b)return;const o=b.textContent,off=()=>{delete b.dataset.s;b.textContent=o};b.onclick=async()=>{if(!b.dataset.s){b.dataset.s=1;b.textContent=t;setTimeout(()=>{if(b.isConnected&&!b.disabled)off()},5000);return}
 b.disabled=true;er.textContent='';try{await f();show()}catch(e){b.disabled=false;off();if(e.out||e.shut)fail(e);else er.textContent='That didn’t work. Try again in a moment.'}}};
/* ---------- drawings that people reported (database: migrate-16). A picture stays covered until Manu wants to see it, and so do the words. Nobody's name is here ---------- */
const PAPERS={dog:'The longest dog in the world',train:'A train full of odd people',wash:'A very odd washing line',street:'A street with strange neighbours',dragon:'A dragon with a cold',queue:'The queue for ice cream',sandwich:'A sandwich that is far too tall',giraffe:'A giraffe that sees the sea',who:'Somebody nobody has met',house:'A house with odd neighbours',water:'Deep water',rocket:'A rocket'},TALL=['sandwich','giraffe','who','house','water','rocket'];
const CRAYON=['#5B3A28','#D63E2A','#E8701A','#EFB01A','#2C8B4C','#2C66B8','#7C54B0','#E3628E'],THICK=[1.6,2.8,6.2],lim=(v,a,b)=>Math.min(b,Math.max(a,v));
/* the same lines as in the app (friend-games/src/draw-wax.js, dec): colour, width, first point, then steps, all in tenths */
function paint(cv,r){const n=Math.max(1,r.parts.length),tall=r.kind==='paper'&&TALL.includes(r.pic),h=tall?75:100,W=tall||r.kind!=='paper'?100:100*n,Y=tall?h*n:h,k=Math.min(8,2400/Math.max(W,Y));cv.width=W*k;cv.height=Y*k;
 const c=cv.getContext('2d');c.fillStyle='#FBF5E8';c.fillRect(0,0,cv.width,cv.height);c.globalCompositeOperation='multiply';c.lineCap=c.lineJoin='round';
 r.parts.forEach((p,i)=>{for(const s of (Array.isArray(p.ink)?p.ink:[]).slice(0,900)){if(!Array.isArray(s)||s.length<4)continue;let x=0,y=0;c.setTransform(k,0,0,k,tall?0:i*100*k,tall?i*h*k:0);c.strokeStyle=CRAYON[lim(s[0]|0,0,7)];c.lineWidth=THICK[lim(s[1]|0,0,2)];c.beginPath();
  for(let j=2;j+1<s.length;j+=2){x+=+s[j];y+=+s[j+1];if(!isFinite(x+y))break;const a=lim(x,-60,1060)/10,b=lim(y,-60,1060)/10;if(j===2){c.moveTo(a,b);c.lineTo(a+.01,b)}else c.lineTo(a,b)}c.stroke()}})}
let RP=null;const looked=new Set();
function reports(){const L=RP?RP.list:[],n=RP?RP.total:0;
 V.innerHTML=`<h1>${n?`${word(n)} ${n===1?'drawing was':'drawings were'} reported.`:'No drawing is reported.'}</h1><p class="sub">${n?'Somebody said that something is not okay. A drawing stays covered until you want to see it.':'When somebody reports a drawing, you see it here and in Today.'}</p>
 ${n?'<p class="sub">Does one look like a crime, or like somebody is in danger? Then leave it here and call the police. Both buttons delete your copy, and the police may need it.</p>':''}
 <ol class="rp">${L.map((r,i)=>{const by=new Set(r.parts.map(p=>p.who).filter(Boolean)).size,ink=r.parts.some(p=>Array.isArray(p.ink)&&p.ink.length),open=!ink||looked.has(r.g),ag=Math.max(0,...r.parts.map(p=>+p.again||0)),tall=TALL.includes(r.pic);return`<li data-i="${i}"><div class="pp${open?' o':''}${ink?'':' none'}${r.kind==='paper'&&r.parts.length>2?tall?' high':' wide':''}"><div class="sc"${open?' tabindex="0"':''}><canvas role="img" aria-label="${open?'The reported drawing':'A covered drawing'}"></canvas></div>${ink?open?'':'<button type="button" class="b" data-o>Look at it</button>':'<p class="em">Nothing is drawn on it.</p>'}</div>
 <div class="tx"><h2>${r.kind==='guess'?'Guess my drawing':'Draw together'}</h2><p>Reported ${lday(r.at)===lday(Date.now())?'today':'on '+dm(r.at)}, ${hm(r.at)}${r.people>1?`, by ${num(+r.people)} people`:''}.</p>
 ${open?`<dl>${r.kind==='paper'&&PAPERS[r.pic]?`<div><dt>They were asked to draw</dt><dd>${PAPERS[r.pic]}</dd></div>`:''}${r.word?`<div><dt>The word to guess</dt><dd>${esc(String(r.word).replace(/-/g,' '))}</dd></div>`:''}${r.title?`<div><dt>Its title</dt><dd><bdi>${esc(r.title)}</bdi></dd></div>`:''}${r.lines.length?`<div><dt>Written under it</dt>${r.lines.map(l=>`<dd><bdi>${esc(l.body)}</bdi></dd>`).join('')}</div>`:''}${by?`<div><dt>Drawn by</dt><dd>${pl(by,'person','people')}${ag?`. ${by>1?'One of them':'The same person'} also drew on ${pl(ag,'other reported drawing','other reported drawings')}.`:''}</dd></div>`:''}</dl>
 <div class="bs"><button type="button" class="b o" data-k>Nothing is wrong</button>${r.here?'<button type="button" class="b o" data-t>Take it away for everyone</button>':''}</div>${r.here?'':'<p class="nt">It is gone from the app already. This is only your copy.</p>'}<p class="er" role="alert"></p>`:''}</div></li>`}).join('')}</ol>${n>L.length?`<p class="sub">${num(n-L.length)} more will follow when you are done with these.</p>`:''}`;
 $$('.rp>li').forEach(li=>{const r=L[li.dataset.i],g=s=>li.querySelector(s),er=g('.er');paint(g('canvas'),r);
  const o=g('[data-o]');if(o)o.onclick=()=>{looked.add(r.g);const y=scrollY;reports();scrollTo(0,y);const k=$(`.rp>li[data-i="${li.dataset.i}"] .sc`);if(k)k.focus({preventScroll:true})};
  const end=f=>async()=>{await rpc(f,{g:r.g,upto:r.upto});looked.delete(r.g);RP=await rpc('desk_reports')};
  sure(g('[data-k]'),'Close it and delete your copy?',end('desk_report_close'),er);sure(g('[data-t]'),'Really take it away?',end('desk_report_take'),er)})}

/* ---------- doors ---------- */
const msg=(h,p,a)=>{H.hidden=true;R.classList.remove('n');V.innerHTML=`<h1>${h}</h1><p class="sub">${p}</p><div class="bs">${a}</div>`},home='<a class="b" href="../">Open Happember</a>';
let at='';
async function show(){const[k,x]=(location.hash.slice(1)||'today').split('/'),n=['paths','people','person','write','features','ember','reports'].includes(k)?k:'today';R.classList.toggle('n',n==='today');H.hidden=false;$$('nav a',H).forEach(a=>{const c=a.hash==='#'+(n==='person'?'people':n==='reports'?'today':n);c?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 try{if(n==='today')today();else if(n==='paths')paths();else if(n==='people')people(x);else if(n==='person')await person(x);else if(n==='features')features(x);else if(n==='ember')ember();else if(n==='reports')reports();else await write();if(at!==location.hash){at=location.hash;scrollTo(0,0)}}catch(e){fail(e)}}
function fail(e){if(e&&e.out)msg('Your sign-in has run out.','Open Happember, tap Ember and sign in again. Then come back to this page.',home);else if(e&&e.shut)msg('This page is only for Manu.','You are signed in with another account.',home);else if(e&&e.none)msg('The desk is not switched on yet.','The database does not know it.',home);else{msg('No connection right now.','Nothing is lost. Try again in a moment.','<button type="button" class="b" id="again">Try again</button>');document.getElementById('again').onclick=go}}
async function go(){V.innerHTML='<h1>One moment…</h1>';let s=null;try{s=localStorage.getItem(TOK)}catch(e){}if(!s){msg('Sign in first.','Open Happember, tap Ember and sign in. Then come back to this page.',home);return}
 try{const may=f=>rpc(f).catch(e=>{if(e.none)return null;throw e});[T,P,marks,RP]=await Promise.all([rpc('desk_totals',{days:90}),rpc('desk_people'),may('desk_marks_get'),may('desk_reports')]);way={};cards=null;show()}catch(e){fail(e)}}
addEventListener('hashchange',()=>{if(T)show()});
/* a desk left open all day shows new numbers when you come back to it */
let seen=Date.now();document.addEventListener('visibilitychange',()=>{if(document.hidden)seen=Date.now();else if(T&&Date.now()-seen>6e5&&!document.querySelector('dialog')&&!location.hash.startsWith('#write')&&!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName))go()});
go();
})();
