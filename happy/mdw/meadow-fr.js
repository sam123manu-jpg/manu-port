/* TRV START: from a place in the meadow into its page and back (29 Dec 2026, second version: no edge anywhere).
   One idea: the camera goes to the thing you tapped, and the world around it melts from the meadow into the page, from the thing outward.
   Both worlds move as one, so the thing stays the same point on the screen. Nothing has a border: the new world is a picture whose borders are melted away, on a light in the colour of the page.
   Only transform and opacity move. Source: happy-web/extras/transitions/ (MAP.md, splice.py) */
window.happyTravel=(()=>{
const R=document.documentElement,$=i=>document.getElementById(i),RM=matchMedia('(prefers-reduced-motion:reduce)'),GO=540,HOME=420,D='mdw/tr/',PV='perspective(999px) ';
/* a = the thing in the still of the place: middle and size (936 wide). b = the same thing in the picture of the page. c = colour of the light, f = colour under the picture */
const pic=(page,a,b,wh,hi,c,f)=>({page,a,b,wh,hi,c,f,pic:1});
const Q={scary:pic('simple',[638,675,118],[379,870,468],[1080,1457],1.345,'#1f59ae','#0b3f92'),
 feed:pic('feedfix',[684,1340,163],[618,725,286],[1080,1419],1.308,'#322d70','#231f66'),
 books:pic('read',[505,1360,640],[560,790,965],[1080,1300],1.2,'#22664e','#0e4a3c'),
 learn:pic('learn',[505,1620,640],[540,610,760],[1080,1300],1.2,'#c04769','#a83461'),
 steps:{...pic('onestep',[723,1610,235],[450,485,233],[1080,1300],1.32,'#e08a34','#d97f22'),src:'det/os0'},
 films:pic('movies',[504,950,400],[542,843,466],[1080,1397],1.29,'#1a3186','#0a1550')};
const tile=(n,x,y,w,h,c)=>({page:'movies',tile:n,a:[x+w/2,y+h/2,w],box:[x,y,w,h],c:'#11131D',t:c});
Object.assign(Q,{laugh:tile('laugh',109,844,352,142,'#FFB703'),cosy:tile('cosy',475,844,352,142,'#2EC4B6'),lift:tile('lift',111,999,350,140,'#FF5D8F'),curious:tile('curious',475,999,350,140,'#9BB8FF'),
 cabin:{page:'pet',a:[516,1044,104],c:'#3d5038',room:[.6068,.676,.0905]}});
/* pages without a picture of the same thing: only the light. b = where the thing goes, as a share of the screen */
const lit=(page,a,b,c)=>({page,a,b,c,lit:1});
Object.assign(Q,{behind:lit('slow',[655,1040,160],[.5,.5],'#e27a50'),sun:{...lit('sunrise',0,[.5,.36],'#6d6788'),ok:()=>/sky-(on|flat)/.test($('sunrise').className)}});
/* the beach behind the sun: the deck chair looks at the sky, the record player opens Shake it off */Object.assign(Q,{seat:{...Q.sun,b:[.5,.5]},dance:lit('shake',0,[.5,.5],'#b9b3ae')});
/* screens that open over the meadow (E = their element). The meadow comes closer under them and takes their colour, then they melt in. a is not needed: it is the tap area of the thing, so a new film of a place needs no new numbers. b = where the thing goes and, if there is a third number, how wide it is there (shares of the screen) */
const over=(sel,c,b=[.5,.42],o)=>({over:1,sel,c,b,lit:1,...o}),PET='.emb-pet.on',game=(c,b)=>over(PET,c,b,{ok:e=>!!e.querySelector('.jg-pg')});
Object.assign(Q,{breathe:over('.fl-wrap','#2b3467',[.5,.8],{her:1}),talk:over(PET,'#40301f',[.5,.38],{ok:e=>e.classList.contains('hlp-on')&&!!e.querySelector('.cab-bx.rdy')}),
 draw:game('#1f1646'),guess:game('#1f1646'),puzzle:game('#1f1646'),imposter:game('#33162f'),hide:game('#1f1646'),clap:game('#1f1646'),wake:game('#1f1646'),history:game('#4a2a3c'),
 whatsnew:over('.nws','#274a72',[.5,.62,.98],{again:1}),postcard:over('.xpc,.pcv.on','#5a56a6',[.5,.32,.9],{again:1}),
 /* the book opens the reader, the film opens its page */tonight:()=>{let x;try{x=happyTonight.pick()}catch(e){}return x&&x.type==='book'?over('#rdR.rd-on','#191613',[.5,.42],{ok:e=>getComputedStyle(e).backgroundColor!=='rgb(246, 241, 231)'||!R.classList.contains('mb-night')}):{...lit('movies',0,[.5,.45],'#11131D'),ok:()=>{const d=$('wDeal');return !!d&&!!card()&&(!x||!x.t||d.textContent.includes(x.t))}}},
 /* a sheet that comes up over the meadow moves by itself */saved:{sheet:1}});
/*WID*/const WI=()=>R.classList.contains('mdw-wide'),q0=id=>typeof Q[id]==='function'?Q[id]():Q[id],qq=id=>{const q=q0(id);if(!q||!WI()||!(q.pic||q.tile||q.page==='pet'))return q;if(q.page==='pet')return{...q,a:[449.5,242,72]};return{page:q.page,b:[.5,.42],c:q.f||(q.tile?q.t:q.c),lit:1}},AR={};
/* the thing in the picture of its place, from its tap area */
const area=id=>{const e=document.querySelector(`#mdw [data-id="${id}"]`);if(!e)return AR[id];const v=k=>parseFloat(e.style[k])/100;return AR[id]=[(v('left')+v('width')/2)*936,(v('top')+v('height')/2)*/*WID*/(WI()?936*1116/1920:2026),v('width')*936]};
const OF={simple:'scary',pet:'cabin',feedfix:'feed',read:'books',learn:'learn',onestep:'steps',slow:'behind',movies:'films'},AT={better:['scary','feed','steps'],watch:['books','learn','films','laugh','cosy','lift','curious'],play:['cabin']};
let cur=null,last=null,mood='';
const nap=ms=>new Promise(r=>setTimeout(r,ms)),fr=()=>new Promise(r=>{let d=0;const f=()=>d++||r();requestAnimationFrame(f);setTimeout(f,60)});
const src=n=>D+n+'.webp',keep={},pre=u=>keep[u]||(keep[u]=(i=>{i.src=u;return i})(new Image())),got=async(u,ms)=>{const i=pre(u);await Promise.race([i.decode?i.decode().catch(()=>{}):0,nap(ms)]);return i.naturalWidth>0};
/* the pictures come when the place opens, so the tap waits for nothing */
const ROOM=()=>innerHeight*Math.min(3,devicePixelRatio||1)>1100?'img/cabin/big-room-3.webp':'img/cabin/big-room-s-3.webp';
function near(at){for(const k of AT[at]||[]){const q=Q[k];pre(src(q.tile?'t-'+k:'s-'+k));q.pic&&pre('img/'+(q.src||'worlds/'+q.page)+'-p.webp')}if(at==='play')pre(ROOM())}
const ease=t=>{if(t<=0||t>=1)return t<=0?0:1;/* a camera, not a spring: soft start, long soft end */const X=[.3,.18],Y=[.14,1],f=(u,[p,q])=>3*(1-u)*(1-u)*u*p+3*(1-u)*u*u*q+u*u*u;let a=0,b=1,u=t;for(let i=0;i<20;i++){u=(a+b)/2;f(u,X)<t?a=u:b=u}return f(u,Y)};
const el=(c,p,css)=>{const e=document.createElement('i');e.className=c;if(css)e.style.cssText=css;p&&p.append(e);return e},pict=(u,p,x,y,w,h)=>{const e=document.createElement('img');e.alt='';e.decoding='sync';e.src=u;e.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;p.append(e);return e};
const box=e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height}};

/* light without a border: full in the middle, then thinner and thinner */
const LUM=(()=>{const a=[];for(let i=0;i<=14;i++){const u=i/14,t=1-u;a.push([(t*t*t*(t*(t*6-15)+10)),18+82*u])}return c=>`radial-gradient(closest-side,${a.map(([o,p])=>`color-mix(in srgb,${c} ${(o*100).toFixed(1)}%,transparent) ${p.toFixed(1)}%`).join()})`})();
const N=36,dist=(x,y)=>Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));

/* a picture that goes on past its border: its last pixels are drawn out 90 px to all sides. So no border shows while it is a little smaller than the screen */
const wide=(u,p,x,y,w,h,W)=>{const k=2*w/W;/* the picture itself is there at once, only its border comes from the style */pict(u,p,x,y,w,h);return el('tv-wi',p,`left:${x-90}px;top:${y-90}px;width:${w+180}px;height:${h+180}px;border:${90+k}px solid transparent;border-image:url(${u}) 2 stretch`)};
/* one travel. dir 1 = into the page, -1 = home. Every movement is written from the scene to the page and turned round for the way home */
function make(id,ctx,dir,q_){
 const q=q_||qq(id),T={id,q,dir,A:[],live:1,end:0},t=dir>0?GO:HOME,root=T.root=el('trv',null);root.setAttribute('aria-hidden','true');const M=ctx.M,g=T.g=box(ctx.ST),k=g.w/936,W=innerWidth,H=innerHeight;
 const run=T.run=(e,K,o={})=>{const F=dir>0?K:K.map(f=>({...f,...(f.offset!=null?{offset:1-f.offset}:{})})).reverse(),a=e.animate(F,{duration:o.d||t,easing:'linear',fill:'both'});a.pause();T.A.push(a);return a};
 /* opacity by the PLACE of the camera, not by time: [how far on the way, how much]. So the way home looks as clean as the way in */
 const PP=[];for(let i=0;i<=N;i++)PP.push(dir>0?ease(i/N):1-ease(1-i/N));
 const op=T.op=(e,...L)=>run(e,PP.map(p=>{let n=L.findIndex(l=>l[0]>=p);if(n<0)return{opacity:L[L.length-1][1]};if(!n)return{opacity:L[0][1]};const[a,v]=L[n-1],[b,w]=L[n],t=(p-a)/(b-a);return{opacity:v+(w-v)*t*t*(3-2*t)}}));
 T.s0=ctx.seat();const pet=q.page==='pet',A=q.a||AR[id]||[468,1013,400],a={x:g.x+A[0]*k,y:g.y+A[1]*k,w:A[2]*k};if(q.her&&T.s0&&T.s0.k==='home'){a.x=T.s0.x;a.y=T.s0.y;a.w=T.s0.r}let b,L;
 if(q.pic){const P=T.P=pose(q);b={x:P.x+q.b[0]*P.k,y:P.y+q.b[1]*P.k,w:q.b[2]*P.k}}
 else if(pet){const c=T.L0=cab();b={x:c.x+q.room[0]*c.w,y:c.y+q.room[1]*c.h,w:q.room[2]*c.w}}
 else if(q.tile){L=T.L0=card()||{x:20,y:349,w:W-40,h:(W-40)*1.199};b={x:L.x+L.w/2,y:L.y+L.h/2,w:L.w}}
 else if(q.b[2])b={x:q.b[0]*W,y:q.b[1]*H,w:q.b[2]*W};
 else b={x:a.x+(q.b[0]*W-a.x)*.7,y:a.y+(q.b[1]*H-a.y)*.45,w:a.w*1.7};
 const z=Math.max(1.18,b.w/a.w),S=[],B=[],C=[];
 /* the way of the camera. The scene is always bigger than the screen, so its own border never shows. It never comes closer than it must: a thing far down would else throw the whole meadow at you */
 for(let i=0;i<=N;i++){const p=PP[i],v=z**p,x=a.x+(b.x-a.x)*p,y=a.y+(b.y-a.y)*p,m=Math.max(v,Math.min(1+2.4*p,2.2,Math.max(x/a.x,(W-x)/(W-a.x),y/a.y,(H-y)/(H-a.y)))),in_=(t,l)=>Math.min(0,Math.max(l-m*l,t));
  S.push({transform:PV+`translate(${in_(x-m*a.x,W)}px,${in_(y-m*a.y,H)}px) scale(${m})`});const w=v/z;B.push({transform:PV+`translate(${x-w*b.x}px,${y-w*b.y}px) scale(${w})`});C.push([p,x,y,w])}T.C=C;T.b=b;
 M.style.transformOrigin='0 0';run(M,S);
 const back=T.back=el('tv-bk',root),fix=T.fix=el('tv-fx',root);
 /* the light of the page: grows out of the thing, thin at its border, until it fills the screen */
 const light=(p,c,r0,r1,...o)=>{const e=el('tv-fl',p,`background:${LUM(c)}`);run(e,C.map(([p,x,y])=>({transform:PV+`translate(${x}px,${y}px) scale(${(r0*(r1/r0)**p)/150})`})));op(e,...o);return e};
 const far=dist(b.x,b.y),wall=q.lit?0:1;
 const world=(p,css)=>{const e=el('tv-wd',p,css);run(e,B);return e};
 const lightIn=q.over?(dir>0?[[0,0],[.02,0],[.85,.86]]:[[0,0],[.45,.75],[1,.95]]):q.lit?(dir>0?[[0,0],[.02,0],[.9,.7]]:[[0,0],[.5,.6],[1,0]]):[[0,0],[.02,0],[.55,.58],[.82,.8],[.955,1]];/* you look through it for about a fifth of a second */
 light(back,q.c,Math.max(70,a.w*.9),far*5.2,...lightIn);
 if(q.pic){const P=T.P,s=world(back);pict(src('s-'+id),s,P.x,P.y,q.wh[0]*P.k,q.wh[1]*P.k);op(s,[0,0],[.5,1]);
  /* the whole picture with its lower border, when it is almost there */const c=el('tv-fu',back,`background:${q.f}`);T.full=c;op(c,[0,0],[.8,0],[.965,1])}
 else if(pet){const c=T.L0,s=world(back);pict(src('s-cabin'),s,c.x,c.y,c.w,c.h);op(s,[0,0],[.62,1]);const f=el('tv-fu',back);T.full=f;wide(ROOM(),world(f),c.x,c.y,c.w,c.h,ROOM().includes('-s-')?2525:3713);op(f,[0,0],[.8,0],[.965,1])}
 else if(q.tile){const h=q.box[3]*k,s0=a.w/b.w,w=el('tv-fu',back,`background:${q.c}`);op(w,[0,0],[.7,0],[.98,1]);
  light(back,q.t,a.w*.5,L.h*1.2,[0,0],[.45,.95],[.94,.92],[.998,0]);
  const o=T.obj=el('tv-cd',world(fix),`left:${L.x}px;top:${L.y}px;width:${L.w}px;height:${L.h}px;background:${q.t}`);o.innerHTML=window.happyWatch&&happyWatch.back||'';op(o,[0,0],[.84,0],[.975,1]);for(const e of o.children)op(e,[0,0],[.9,0],[.99,1]);
  const m=world(fix);pict(src('t-'+q.tile),m,L.x,L.y+(L.h-h/s0)/2,L.w,h/s0);op(m,[0,0],[.1,1],[.5,1],[.9,0])}
 /* there is one Ember, and she sits in the fire all the way: small in the toy, big in the room */
 if(pet){const c=T.L0,w=world(fix),s=T.s0,r=.056*.4*c.w,X=c.x+.6083*c.w,Y=c.y+.7388*c.h-r*.92,d=Math.min(2.5,devicePixelRatio||1),cv=document.createElement('canvas'),f=b.w/a.w;cv.width=cv.height=Math.round(r*8*d);cv.style.cssText=`left:${X-r*4}px;top:${Y-r*4.68}px;width:${r*8}px;height:${r*8}px;transform-origin:${r*4}px ${r*4.68}px`;w.append(cv);
  ctx.draw(cv.getContext('2d'),{x:r*4*d,y:r*5.6*d,r:r*d,t:performance.now()/1000,sq:1,rot:0,lx:0,ly:0,lean:0,blink:1,expr:'happy',still:true});T.em=cv;
  if(s&&s.k==='home'){const x=b.x+(s.x-a.x)*f-X,y=b.y+(s.y-a.y)*f-Y;run(cv,C.map(([p])=>({transform:PV+`translate(${x*(1-p)}px,${y*(1-p)}px) scale(${1+(s.r*f/r-1)*(1-p)})`})))}}
 if(q.pic){T.full.innerHTML='';const P=T.P,h=world(T.full);const i=el('tv-ms',h,`top:${P.r.y-90}px`),m=`linear-gradient(#000 ${P.r.h*.72+90}px,transparent ${P.r.h+90}px)`;wide('img/'+(q.src||'worlds/'+q.page)+'-p.webp',i,P.x+90,P.y-P.r.y+90,q.wh[0]*P.k,q.wh[1]*P.k,q.wh[0]);i.style.webkitMask=m;i.style.mask=m;const sh=el('tv-lo',h,`left:-90px;right:-90px;top:${P.r.y+P.r.h*.52}px;height:${P.r.h*.48}px;background:linear-gradient(transparent,${q.f} 86%)`);sh.className='tv-lo'}
 /* does the page stand, and is it where we land */
 T.ready=async()=>{if(q.pic){const n=pose(q);if(!n.real)return 0;const u=/url\("?([^")]+)/.exec(getComputedStyle($(q.page).querySelector('.wld-hh>i')).backgroundImage);if(u&&!T.dec){T.dec=1;await got(u[1],900)}return 1}
  if(pet)return !!document.querySelector('.emb-pet.on .cab-bx.rdy');
  if(q.lit){const s=$(q.page);if(!s||s.hidden||s.offsetHeight<200||q.ok&&!q.ok())return 0;if((T.w_=(T.w_||0)+1)<(q.ok?7:2))return 0;return 1}
  const c=card();if(!c)return 0;if(dir>0&&!T.dn){T.dn=1;for(const e of $('wDeal').children){const f=e.querySelector('.fl3');f.style.transition='none';e.classList.add('down');void f.offsetWidth}T.turn=()=>{for(const e of $('wDeal').children){const f=e.querySelector('.fl3');f.style.transition='';e.classList.remove('down')}}}return 1};
 T.right=()=>{if(q.lit||q.pic&&!same(q))return null;if(q.pic){const n=pose(q),s=n.k/T.P.k,x=n.x+q.b[0]*n.k-b.x,y=n.y+q.b[1]*n.k-b.y;return Math.abs(x)+Math.abs(y)+Math.abs(s-1)*200<.6?null:[`translate(${x}px,${y}px) scale(${s})`,`${b.x}px ${b.y}px`,1]}
  if(pet){const c=cab(),d=T.L0;return Math.abs(c.x-d.x)+Math.abs(c.y-d.y)+Math.abs(c.w-d.w)<1?null:[`translate(${c.x-d.x}px,${c.y-d.y}px)`,'0 0',1]}
  const c=card();return Math.abs(c.x-L.x)+Math.abs(c.y-L.y)+Math.abs(c.w-L.w)+Math.abs(c.h-L.h)<.8?null:[`translate(${c.x-L.x}px,${c.y-L.y}px) scale(${c.w/L.w},${c.h/L.h})`,`${L.x}px ${L.y}px`]};
 T.fits=()=>{if(q.lit){const s=$(q.page);return s&&!s.hidden}if(q.pic){const n=pose(q);return n.real&&n.r.y>-80&&same(q)}if(pet)return Math.abs(b.x-W/2)<W*.16&&R.classList.contains('pet-on');const c=card();return c&&c.y>-60&&c.y<H*.8};
 if(pet)root.classList.add('pet');document.body.append(root);M.classList.add('trx');if(pet)R.classList.add('mdw-tre');return T}

/* the page shows the picture we know (Small steps has another one on another day: then the page just comes softly) */
const same=q=>{const s=$(q.page),i=s&&s.querySelector('.wld-hh>i');return !!i&&getComputedStyle(i).backgroundImage.includes('/'+(q.src||'worlds/'+q.page)+'-p.')};
/* where the picture of the page lies */
function pose(q){const s=$(q.page),i=s&&s.querySelector('.wld-hh>i');let r={x:0,y:0,w:innerWidth,h:innerWidth*q.hi},z='cover',P=[.5,.5],real=0;
 if(i&&!s.hidden){const b=box(i);if(b.w>9){r=b;real=1;const c=getComputedStyle(i);z=c.backgroundSize.split(',')[0];const p=c.backgroundPosition.split(',')[0].split(' ').map(v=>/%/.test(v)?parseFloat(v)/100:null);P=p.map(v=>v==null?.5:v)}}
 const[w,h]=q.wh,m=/^([\d.]+)%/.exec(z),s_=m?r.w*m[1]/100/w:Math.max(r.w/w,r.h/h);return{x:r.x+(r.w-w*s_)*P[0],y:r.y+(r.h-h*s_)*P[1],k:s_,r,real}}
/* where the first card lies / where the room lies */
const card=()=>{const d=$('wDeal'),c=d&&d.firstElementChild;if(!c||$('movies').hidden||!c.offsetWidth)return null;return box(c)};
const cab=()=>{const b=document.querySelector('.emb-pet:not([hidden]) .cab-bx');if(b){const r=box(b);if(r.w>9)return r}const W=innerWidth,H=innerHeight,c=(v,a,z)=>Math.max(a,Math.min(z,v)),w=Math.max(H*2,W*1.6),h=w/1.688;return{x:W/2-.6055*w,y:c((H-w/2)*.55-.078*h+c((760-H)/192,0,1)*4,H-h,0),w,h}};

const start=T=>T.A.forEach(a=>a.play()),done=T=>Promise.race([Promise.all(T.A.map(a=>a.finished.catch(()=>{}))),nap((T.dir>0?GO:HOME)*(API.slow||1)+260)]);
function clear(T){if(!T||!T.live)return;T.live=0;/* the cabin still closes behind the meadow for a moment: Back and Menu stay */if(T.dir<0&&R.classList.contains('pet-on')){R.classList.add('mdw-trk');const t0=Date.now(),t=setInterval(()=>{if(!R.classList.contains('pet-on')||cur||Date.now()-t0>2500){clearInterval(t);R.classList.remove('mdw-trk')}},30)}T.root.remove();T.still&&T.still.remove();T.A.forEach(a=>a.cancel());if(cur===T){cur=null;R.classList.remove('mdw-tr','mdw-trb','mdw-trp','mdw-trl','mdw-tre','mdw-trs','mdw-trv','mdw-tro');T.ctx.M.classList.remove('trx')}T.ctx.M.style.transformOrigin=''}

/* ---------- into the page ---------- */
function go(id,run,ctx){if(cur){if(cur.dir>0)return true;clear(cur)}last=null;const own=qq(id),still=RM.matches;if(own&&own.sheet){run();return true}if(own)area(id);if(!own||still)return soft(id,run,ctx);
 if(own.over)return into(id,run,ctx,own);mood=own.tile?id:'';const T=cur=make(id,ctx,1);T.ctx=ctx;R.classList.add('mdw-tr');start(T);const t1=performance.now();
 (async()=>{await fr();await fr();if(!T.live)return;act(run,ctx);last={id,at:ctx.at()};let ok=0;const t0=performance.now();
  while(T.live&&!T.back_&&!(ok=await T.ready())&&performance.now()-t0<2600)await nap(16);if(!T.live||T.back_)return;
  T.stood=1;/* now the app may read the colour of the page for the bars of the phone */R.classList.remove('fel-vt');const f=ok&&T.right();if(f)for(const e of f[2]?[T.fix,T.back]:[T.fix]){e.style.transformOrigin=f[1];e.animate([{transform:'none'},{transform:f[0]}],{duration:Math.max(90,GO-(performance.now()-t0)-40),easing:'ease-out',fill:'both'})}
  /* the words come while the thing still settles: the last quarter of the way is only a few pixels */const w=own.lit?.5:own.tile?.84:.78;if(API.slow)await done(T);else await nap(Math.max(0,GO*w-(performance.now()-t1)));if(!T.live||T.back_)return;T.end=1;await land(T)})();return true}
/* a screen over the meadow: it is built unseen, the meadow comes closer and takes its colour, then the screen melts in */
const find=q=>[...document.querySelectorAll(q.sel)].find(e=>!e.hidden&&!e.classList.contains('bye')),stands=(e,q)=>e.isConnected&&!e.classList.contains('bye')&&e.matches(q.sel)&&(!/fl-wrap/.test(q.sel)||R.classList.contains('fl-open'));
function into(id,run,ctx,q){mood='';const at=ctx.at(),T=cur=make(id,ctx,1);T.ctx=ctx;T.over=1;R.classList.add('mdw-tr','mdw-trv');start(T);const t1=performance.now();
 (async()=>{await fr();await fr();if(!T.live)return;act(run,ctx);let E=null,n=0,g=1;const t0=performance.now();
  while(T.live&&!T.back_&&performance.now()-t0<2600){E=find(q);if(ctx.at()!==at)break;/* just closed, the newspaper does not open again for .7 s: ask once more */if(!E&&q.again&&g<5&&performance.now()-t0>g*220){g++;try{run()}catch(e){}}if(E&&(!q.ok||q.ok(E))&&++n>2)break;await nap(16)}
  if(!T.live)return;E=find(q);if(!E||ctx.at()!==at){R.classList.remove('mdw-trv');/* it did not come: back to the scene, softly */home1(T);return}
  watch(T,E,q,at);/* the Back button was tapped before the screen stood */if(T.want){history.back();return}if(API.slow)await done(T);else await nap(Math.max(0,GO*.5-(performance.now()-t1)));if(!T.live||T.back_)return;if(T.want){history.back();return}
  T.end=1;const a=E.animate([{opacity:0},{opacity:1}],{duration:API.slow?60:250,easing:'cubic-bezier(.3,0,.5,1)',fill:'both'});T.E=a;/* its own arrival is over already */for(const x of E.getAnimations({subtree:true}))if(window.CSSAnimation&&x instanceof CSSAnimation&&x.effect.getComputedTiming().endTime<4000)try{x.finish()}catch(e){}R.classList.remove('mdw-trv');R.classList.add('mdw-trl','mdw-tru');const h=$('embCv');h&&h.animate([{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:260});await nap(265);a.cancel();if(T.live)clear(T);nap(600).then(()=>R.classList.remove('mdw-tru'))})();return true}
/* the screen begins to close: in the same moment the meadow stands under it as it was left, and the camera goes back */
function watch(T,E,q,at){const ctx=T.ctx,id=T.id;last={id,at,E};const f=u=>{if(u!==1&&stands(E,q))return;delete E.animate;o1.disconnect();o2.disconnect();
  if(!last||last.E!==E||RM.matches)return;last=null;if(ctx.at()!==at||!R.classList.contains('ld-open'))return;if(cur===T&&T.live){if(T.E)T.E.cancel();R.classList.remove('mdw-trv');home1(T);return}if(cur)return;
  R.classList.add('mdw-tr','mdw-trb','mdw-tro');const N=cur=make(id,ctx,-1);N.ctx=ctx;ghost(N,'happy');/* the postcard goes home with the camera: it shrinks onto the small one */const c=E.querySelector('.xpc-in'),d=c&&c.querySelector('.xpc-c');if(c){for(const e of c.children)if(e!==d)e.style.visibility='hidden';d.style.visibility='';d.getAnimations().forEach(a=>a.cancel());N.op(d,[0,0],[.12,0],[.6,1]);const o=box(c);c.style.transformOrigin='0 0';N.run(c,N.C.map(([p,x,y,w])=>({transform:`translate(${x-w*N.b.x+(w-1)*o.x}px,${y-w*N.b.y+(w-1)*o.y}px) scale(${w})`})))}if(!c&&!E.matches('.nws,.pcv')&&E.isConnected){const a=E.animate([{opacity:1},{opacity:0}],{duration:190,easing:'cubic-bezier(.3,0,.6,1)',fill:'forwards'});nap(700).then(()=>a.cancel())}start(N);done(N).then(async()=>{if(!N.live)return;ctx.paint();await gone(N)})};
 const o1=new MutationObserver(f),o2=new MutationObserver(f);o1.observe(E,{attributes:true,attributeFilter:['class','hidden']});o2.observe(E.parentNode,{childList:true});
 /* the reader fades out first and says so at the end: listen for its own fade */if(E.id==='rdR'){const o=E.animate;E.animate=function(k,...r){const a=o.call(E,k,...r);if(k&&k.length&&String(k[k.length-1].opacity)==='0')queueMicrotask(()=>f(1));return a}}}
/* turn round where it is */
function home1(T){T.back_=1;T.dir=-1;T.A.forEach(a=>{a.updatePlaybackRate(-1.25);a.play()});T.fix.getAnimations().forEach(a=>a.reverse());done(T).then(()=>{T.ctx.paint();clear(T)})}
/* the app does its part under the cover, at once and without its own fades (fel-vt says so to it) */
/* the page is heavy to build. While that goes on a still copy of Ember stands where she is, until the app's own Ember is on the screen and hops off to the menu */
function ghost(T,expr){const ctx=T.ctx,q=T.s0;if(!q||q.k!=='home')return null;const d=Math.min(2.5,devicePixelRatio||1),r=q.r,c=document.createElement('canvas');c.width=c.height=Math.round(r*8*d);c.className='tv-em';c.style.cssText=`left:${q.x-T.g.x-r*4}px;top:${q.y-T.g.y-r*4.68}px;width:${r*8}px;height:${r*8}px`;
 ctx.draw(c.getContext('2d'),{x:r*4*d,y:r*5.6*d,r:r*d,t:performance.now()/1000,sq:1,rot:0,lx:0,ly:0,lean:0,blink:1,expr,still:true});ctx.ST.append(c);return T.still=c}
/* she is part of the scene, so she moves and melts with it. The app's own Ember hops to the menu meanwhile, unseen */
function stay(ctx){const T=cur;if(!T.g||T.id==='cabin')return;ghost(T,'open')}
/* home again: the app's own Ember stands at the same place before the still one goes */
async function gone(T){R.classList.add('mdw-trz');await fr();await fr();clear(T);R.classList.remove('mdw-trz')}
function act(run,ctx){stay(ctx);R.classList.add('fel-vt');try{run()}finally{const me=cur,t0=Date.now(),t=setInterval(()=>{if(cur!==me||Date.now()-t0>3000){clearInterval(t);R.classList.remove('fel-vt')}},40)}ctx.her()}
/* the page stands when it is seen: its own small arrivals (cards that slide in one by one) are done already. Else the light paper shows between the cards */
function whole(){for(const e of document.querySelectorAll('section[role=tabpanel]:not([hidden])'))for(const a of e.getAnimations({subtree:true}))if(window.CSSAnimation&&a instanceof CSSAnimation&&a.effect.getComputedTiming().endTime<4000)try{a.finish()}catch(e){}}
async function land(T){whole();const d=T.q.lit?250:210,f=(e,o)=>T.A.push(e.animate([{opacity:1},{opacity:0}],{duration:d,easing:'cubic-bezier(.4,0,.6,1)',fill:'both',...o}));/* the light fills the screen now, so the meadow under it can go at once. Else it shines through once more */if(T.q.lit)f(T.ctx.M);else T.ctx.M.style.opacity='0';f(T.back);R.classList.add('mdw-trl');if(!T.turn)f(T.fix);await nap(T.turn?230:d+15);T.ctx.M.style.opacity='';if(!T.live)return;clear(T);T.turn&&T.turn()}
/* everything else: the meadow stays until the page stands */
function soft(id,run,ctx){const T=cur={id,dir:1,A:[],live:1,ctx,root:el('trv'),soft:1};R.classList.add('mdw-tr','mdw-trs');const was=on_();
 (async()=>{act(run,ctx);last={id:'',at:ctx.at()};const t0=performance.now();let n=0,w='';while(T.live&&performance.now()-t0<1600){const x=on_();if(x!==was&&x===w){if(++n>3)break}else n=0;w=x;await nap(16)}if(!T.live)return;whole();
  /* the cabin lies above the meadow: it waits unseen until it stands, then comes in one short step, not as two pages of words on top of each other */
  const pet=R.classList.contains('pet-on')&&document.querySelector('.emb-pet');if(pet){const a=pet.animate([{opacity:0},{opacity:1}],{duration:RM.matches?140:190,easing:'ease-out',fill:'both'});R.classList.add('mdw-tru');R.classList.remove('mdw-trs');await nap(RM.matches?150:210);clear(T);a.cancel();nap(500).then(()=>R.classList.remove('mdw-tru'));return}
  if(R.classList.contains('ld-open')&&on_()!=='ld'){await nap(20);clear(T);return}
  const a=ctx.M.animate([{opacity:1,transform:'none'},{opacity:0,transform:RM.matches?'none':'scale(1.05)'}],{duration:RM.matches?140:190,easing:'cubic-bezier(.4,0,.6,1)',fill:'both'});await nap(RM.matches?150:200);if(T.live){clear(T);a.cancel()}else a.cancel()})();return true}
/* what stands on the screen now */
const on_=()=>{if(/\b(fl-open|pet-on|rd-on|bk-on|ln-on|jar-open|fru-open)\b/.test(R.className))return RegExp.$1;if(R.classList.contains('ld-open'))return'ld'+(document.querySelector('[role=dialog].on:not(#mdwM,#mdwN),dialog[open]')?'+':'');const s=[...document.querySelectorAll('section[role=tabpanel]')].find(e=>!e.hidden);return(s?s.id:'news')+location.hash};

/* the page goes at once when it was scrolled down. Its colour stays under the scene until the scene is there, else the light paper flashes */
function floor(own){const s=[...document.querySelectorAll('section[role=tabpanel]')].find(e=>!e.hidden);if(!s)return;const full=c=>c&&!/^rgba\(.*, (0|0?\.\d+)\)$|transparent/.test(c),m=document.querySelector('meta[name=theme-color]');let c=own||getComputedStyle(s).backgroundColor;if(!full(c))c=getComputedStyle(document.body).backgroundColor;if(!full(c))c=m&&m.content;if(!c)return;const e=el('trvf',document.body,'background:'+c),T0=performance.now(),t=setInterval(()=>{if(!cur&&performance.now()-T0>200||performance.now()-T0>2500){clearInterval(t);e.remove()}},30)}
/* on the way home the app takes some room from the page (its bar on top), and the page would jump. Hold it where it was */
/* the phone puts the page back to its top before it says that Back was pressed. So remember where the page was */
let sY=0;addEventListener('scroll',()=>{sY=scrollY},{passive:true});
function hold(own){floor(own);const s=[...document.querySelectorAll('section[role=tabpanel]')].find(e=>!e.hidden),c=s&&(/* scrolled: what stands in the middle of the screen stays there */sY>7&&[...s.children].find(e=>{const r=box(e);return r.h>0&&r.y<innerHeight/2&&r.y+r.h>innerHeight/2})||(s.id==='movies'&&card()?$('wDeal').firstElementChild:s.firstElementChild));if(!c)return;
 const cs=getComputedStyle(s),/* its look stays as it is, so nothing has to be drawn anew */bg=['background-color','background-image','background-size','background-position','background-repeat','background-clip','background-origin','background-attachment','border-top-width','border-top-style','border-top-color','min-height'].map(n=>[n,cs.getPropertyValue(n)]),hh=s.querySelector('.wld-hh'),hs=hh&&[hh.style.cssText,getComputedStyle(hh)],ht=hh&&['height','margin-top','padding-top'].map(n=>[n,hs[1].getPropertyValue(n)]),pt=parseFloat(cs.paddingTop)||0,y=box(c).y-(sY-scrollY);sY=scrollY;let pad=0,/* never round and round */pc=0,n=0,sc=0;const sh=box(s).h;const nt=Object.getOwnPropertyDescriptor(Element.prototype,'scrollTop');/* the switch at the top (Sky, Shake it off) keeps its colour too */const sw=[...document.querySelectorAll('.sp-row')].filter(e=>box(e).h>0).flatMap(e=>[e,...e.querySelectorAll('button')]).map(e=>{const c=getComputedStyle(e);return[e,e.getAttribute('style'),['background-color','background-image','color','box-shadow','border-color','text-shadow'].map(n=>[n,c.getPropertyValue(n)])]});for(const[e,,L]of sw)for(const[k,v]of L)e.style.setProperty(k,v,'important');R.classList.add('mdw-trp');
 const f=()=>{/* a page whose parts all hang free (the sky) has no height of its own: keep it */if(sh>2&&box(s).h<2)s.style.setProperty('height',sh+'px','important');const d=y-(box(c).y-pad);/* the page is a window of its own now, at its top. Scrolled before: scroll it to where it was. Room taken away at the top: give it back */if(d<-.5){sc=1;if(getComputedStyle(s).overflowY==='auto')nt.set.call(s,nt.get.call(s)-d);else scrollTo({top:scrollY-d,behavior:'instant'})}else{const p=!sc&&d<200?d:0;if(Math.abs(p-pad)>.5&&pc++<6){pad=p;s.style.setProperty('padding-top',pt+p+'px','important')}}for(const[k,v]of bg)if(s.style.getPropertyValue(k)!==v&&!s['_'+k]){s['_'+k]=1;s.style.setProperty(k,v,'important')}if(hh&&!hh._k){hh._k=1;for(const[k,v]of ht)hh.style.setProperty(k,v,'important')}};
 f();queueMicrotask(f);/* in the same moment as the app changes the page, before it is drawn */const mo=new MutationObserver(f);mo.observe(R,{attributes:true,attributeFilter:['class']});mo.observe(s,{attributes:true,attributeFilter:['class','style','hidden']});const g=()=>{if(!R.classList.contains('mdw-trp')||n++>90){mo.disconnect();for(const k of['height','padding-top',...bg.map(b=>b[0])]){s.style.removeProperty(k);delete s['_'+k]}if(hh){hh.style.cssText=hs[0];delete hh._k}for(const[e,o]of sw)o===null?e.removeAttribute('style'):e.setAttribute('style',o);if(sc&&R.classList.contains('ld-open')){nt.set.call(s,0);scrollTo({top:0,behavior:'instant'})}return}f();requestAnimationFrame(g)};requestAnimationFrame(g)}
/* ---------- home. page = what was open, the meadow is told where to be by the caller ---------- */
function home(ctx,page,at){
 if(cur&&cur.dir>0&&!cur.soft&&!cur.end){/* on the way in: turn round where it is */home1(cur);return true}
/* a screen over the meadow closes by itself: watch() does the way home */if(last&&last.E&&last.E.isConnected&&last.at===at)return true;
 if(cur)clear(cur);const lq=last&&last.id&&qq(last.id),id=lq&&lq.page===page?last.id:page==='movies'?mood:OF[page]||'';let q=qq(id);const off=sY>7;if(page!=='pet')hold(q&&(q.f||q.c));
 if(q&&!RM.matches&&last&&last.id===id&&last.at===at){R.classList.add('mdw-tr','mdw-trb');let T=make(id,ctx,-1);T.ctx=ctx;/* the page was scrolled down, so its picture is off the screen: only its colour goes home with the camera */if(!q.lit&&(off||!T.fits())&&q.page!=='pet'){T.root.remove();T.A.forEach(a=>a.cancel());q={page:q.page,a:q.a,b:[.5,.42],c:q.f||q.c,lit:1,col:1};T=make(id,ctx,-1,q);T.ctx=ctx}if(T.fits()){cur=T;
   const pet=q.page==='pet';if(!pet){ghost(T,'happy')}
   if(q.lit){/* no picture to follow: the scene melts in over the page while the camera goes back, with a little of the page's colour between them */T.op(ctx.M,[0,1],[.35,1],[.97,0]);start(T);done(T).then(async()=>{if(!T.live)return;ctx.paint();await gone(T)});return true}
   /* first the words of the page go, in the blink of an eye, then all goes home */
   const v=T.back.animate([{opacity:0},{opacity:1}],{duration:90,fill:'both'});if(pet)T.fix.animate([{opacity:0},{opacity:1}],{duration:80,fill:'both'});ctx.M.style.opacity='0';/* she stays in the fire while the room's own things go */if(T.em){/* the app's own Ember goes only when the drawn one is really on the screen */R.classList.add('mdw-trh');fr().then(fr).then(()=>R.classList.remove('mdw-trh'));const c=T.em.cloneNode();c.getContext('2d').drawImage(T.em,0,0);T.root.prepend(c);nap(200).then(()=>c.remove())}
   (async()=>{await Promise.race([v.finished,nap(400)]).catch(()=>{});if(!T.live)return;ctx.M.style.opacity='';start(T);await done(T);if(!T.live)return;ctx.paint();await gone(T)})();return true}
  T.root.remove();T.A.forEach(a=>a.cancel());ctx.M.classList.remove('trx');R.classList.remove('mdw-tre')}
 /* no thing to follow: the scene comes back over the page */
 const T=cur={id:'',dir:-1,A:[],live:1,ctx,root:el('trv')};R.classList.add('mdw-tr','mdw-trb');const a=ctx.M.animate([{opacity:0,transform:RM.matches?'none':'scale(1.05)'},{opacity:1,transform:'none'}],{duration:RM.matches?140:260,easing:'cubic-bezier(.22,.8,.3,1)',fill:'both'});nap(RM.matches?150:270).then(()=>{a.cancel();if(T.live)clear(T)});return true}
/* slow: only for tests, a travel then waits longer for its end */const API={slow:0,go,home,near,get on(){return !!cur},get cur(){return cur}};return API
})();
/* TRV END */
(()=>{
const R=document.documentElement,raf=window.happyOpening?happyOpening.raf:window.requestAnimationFrame.bind(window),PL_={"home":{"crop":0.8,"alt":"Une prairie le soir avec un escalier, une maison, un panneau de nouvelles, une télé avec des livres et une nappe de pique-nique","list":[["better","Aller mieux",0.02,0.385,0.46,0.515],["play","Jouer",0.5,0.27,0.96,0.495],["news","Bonnes nouvelles",0.58,0.505,0.97,0.705],["watch","Regarder et lire",0.03,0.572,0.44,0.745],["today","Aujourd’hui",0.09,0.76,0.95,0.95],["sun","Coucher du soleil",0.25,0.2,0.6,0.345]]},"better":{"up":"home","film":1,"crop":0.45,"heavy":1,"alt":"L’escalier d’Aller mieux, ouvert, avec six choix, de Petits pas en bas à Respirer en haut","list":[["breathe","Respirer",0.39,0.176,0.76,0.288],["scary","Sujets qui font peur",0.21,0.289,0.79,0.376],["talk","Parler à quelqu’un",0.185,0.377,0.815,0.479],["behind","Vous n’êtes pas en retard",0.16,0.48,0.84,0.598],["feed","Rangez votre fil",0.125,0.599,0.875,0.741],["steps","Petits pas",0.1,0.742,0.9,0.873]],"faces":1,"z":2650038,"s":1},"play":{"up":"home","film":1,"crop":0.5,"alt":"La maison est ouverte, un feu brûle dedans. Devant, une table avec sept jeux","list":[["cabin","Avec Ember",0.05,0.39,0.97,0.64],["table","Entre amis",0,0.642,0.97,0.83]],"faces":1,"z":2532039,"s":1},"table":{"up":"play","film":1,"crop":0.5,"alt":"La table de jeux vue d’en haut, avec sept jeux","list":[["draw","Dessiner ensemble",0.0337,0.2621,0.37,0.389],["guess","Devinez mon dessin",0.3783,0.2563,0.713,0.386],["puzzle","Puzzle",0.248,0.398,0.635,0.561],["imposter","Imposter",0.6391,0.54,0.9666,0.66],["hide","Hide Ember",0.077,0.5716,0.415,0.76]],"z":1586909,"s":1},"watch":{"up":"home","film":1,"crop":0.5,"alt":"La télé avec quatre humeurs. En dessous, quatre livres pour Lire et cinq cartes pour Apprendre","list":[["films","Regarder",0.0889,0.3631,0.9111,0.5737],["laugh","Regarder quelque chose de drôle",0.1163,0.4168,0.4929,0.4867],["cosy","Regarder quelque chose de douillet",0.5072,0.4168,0.8837,0.4867],["lift","Regarder quelque chose qui remonte le moral",0.119,0.4932,0.493,0.5622],["curious","Regarder quelque chose de curieux",0.5071,0.4932,0.881,0.5622],["books","Lire",0.1303,0.6168,0.8572,0.7259],["learn","Apprendre",0.148,0.7381,0.8534,0.8688]],"faces":1,"z":1682309,"s":1},"today":{"up":"home","film":1,"crop":0.45,"alt":"La nappe de pique-nique de près, avec le journal, la carte postale, un film pour ce soir et un cœur","list":[["whatsnew","Nouveautés",0.03,0.298,0.475,0.492],["postcard","Carte postale",0.05,0.493,0.51,0.675],["tonight","Ce soir",0.525,0.493,0.8,0.67],["saved","Enregistré",0.63,0.365,0.93,0.492]],"bd":1,"faces":1,"z":2240504,"s":1},"news":{"up":"home","film":1,"crop":0.4,"flat":[240,285],"alt":"Le panneau des bonnes nouvelles","list":[],"to":"feed","bd":1,"faces":1,"z":2864680,"s":1},"sun":{"up":"home","film":1,"crop":0.6,"bd":1,"alt":"La plage au coucher du soleil. Un large transat fait face au soleil, Ember se tient à côté sous un parasol et un tourne-disque est posé sur une serviette","list":[["seat","Restez avec moi",0.05,0.41,0.8,0.684],["dance","Danser",0.46,0.65,0.96,0.905]],"faces":1,"z":2572942,"s":1}},STORY=[{"s":"feast","w":"Festin","k":"animals","h":"Les animaux des refuges ont eu leur propre *repas de fête*","p":"Des refuges ont organisé un grand repas pour les animaux qui attendent encore une famille.","at":[0.5,0.5],"f":"Dog Relaxing Under Wooden Shelter in Nature.jpg"},{"s":"trees","w":"Arbres","k":"nature","h":"Ils ont planté *des centaines de milliers* d’arbres. Leur eau est revenue.","p":"Dans les Andes boliviennes, des femmes autochtones font revivre les sources dont leurs villages ont besoin.","at":[0.5,0.5],"f":"Polylepis rugulosa (A. Yates).jpg"},{"s":"berries","w":"Fraises","k":"ideas","h":"Une couverture pour les fraises a donné jusqu’à *3 fois plus* de fruits","p":"En Caroline du Nord, des chercheurs ont créé une toile qui laisse passer le soleil et la pluie, mais pas les insectes. Les fermes peuvent donc traiter moins.","at":[0.5,0.5],"f":"Fresh strawberries (Unsplash).jpg"},{"s":"otters","w":"Loutres","k":"animals","h":"Trois loutres de mer jouent au *basket* avec des citrouilles","p":"Juno, Lincoln et Uni Sushi vivent au zoo de l’Oregon. On les a sauvées, et un beau panier leur vaut des fruits de mer.","at":[0.78,0.5],"f":"Sea Otter (Enhydra lutris) (25705188901).jpg"},{"s":"sloths","w":"Paresseux","k":"animals","h":"Pourquoi le Costa Rica tend *410 cordes* entre les arbres","p":"Les paresseux ne sautent pas d’un arbre à l’autre. Une petite association tend des ponts de corde pour qu’ils traversent sans danger. Les caméras ont vu plus de 22 000 passages.","at":[0.37,0.3],"f":"Brown-throated three-toed sloth female.JPG"}];
/* Ember, the drawing of the app itself (EMB block of happember.com: flamePath, profile, swayAt, drawEmber, drawEyes, HALO, happyHat), without her sheet and her games.
   In the app this file is not needed: use happyEmber.art, which also knows each person's look.
   ember(g,{x,y,r,t,sq,rot,lean,lx,ly,blink,expr,hat,still,glow}): x,y = her foot, r = body radius */
/* WID START: the laptop set of the meadow (29 Dec 2026). A wide window shows other pictures and films (1920 x 1116, mdw/w/) of the same places; the code is the same.
   KIND: p = phone, t = upright tablet or a narrow window on a laptop (the phone's pictures, soft at the sides), w = wide. Only one set is ever loaded. Source: happy-web/extras/meadow-wide/ */
const PLP=PL_,PLW={"home":{"alt":"Une prairie le soir avec un escalier, une maison, un panneau de nouvelles, une télé avec des livres et une nappe de pique-nique","crop":0.5,"list":[["better","Aller mieux",0.145,0.325,0.36,0.56],["sun","Coucher du soleil",0.47,0.11,0.61,0.365],["play","Jouer",0.55,0.17,0.79,0.675],["watch","Regarder et lire",0.09,0.57,0.255,0.83],["today","Aujourd’hui",0.39,0.69,0.66,0.915],["news","Bonnes nouvelles",0.755,0.545,0.915,0.895]],"film":0},"better":{"up":"home","heavy":1,"alt":"L’escalier d’Aller mieux, ouvert, avec six choix, de Petits pas en bas à Respirer en haut","crop":0.5,"list":[["breathe","Respirer",0.47,0.155,0.625,0.238],["scary","Sujets qui font peur",0.42,0.24,0.63,0.333],["talk","Parler à quelqu’un",0.42,0.335,0.63,0.445],["behind","Vous n’êtes pas en retard",0.415,0.447,0.64,0.568],["feed","Rangez votre fil",0.41,0.57,0.64,0.7],["steps","Petits pas",0.4,0.702,0.655,0.895]],"film":1,"faces":1,"z":4858245},"play":{"up":"home","alt":"La maison est ouverte, un feu brûle dedans. Devant, une table avec sept jeux","crop":0.5,"list":[["cabin","Avec Ember",0.335,0.12,0.705,0.645],["table","Entre amis",0.285,0.65,0.655,0.925]],"film":1,"faces":1,"z":4022224},"table":{"up":"play","alt":"La table de jeux vue d’en haut, avec sept jeux","crop":0.5,"list":[["draw","Dessiner ensemble",0.19,0.18,0.345,0.42],["guess","Devinez mon dessin",0.605,0.075,0.76,0.31],["puzzle","Puzzle",0.385,0.305,0.58,0.595],["imposter","Imposter",0.655,0.425,0.83,0.675],["hide","Hide Ember",0.17,0.535,0.34,0.86]],"film":1,"z":2737368},"watch":{"up":"home","alt":"La télé avec quatre humeurs. En dessous, quatre livres pour Lire et cinq cartes pour Apprendre","crop":0.5,"list":[["films","Regarder",0.37,0.215,0.665,0.51],["laugh","Regarder quelque chose de drôle",0.378,0.29,0.516,0.391],["cosy","Regarder quelque chose de douillet",0.517,0.29,0.655,0.391],["lift","Regarder quelque chose qui remonte le moral",0.378,0.393,0.516,0.495],["curious","Regarder quelque chose de curieux",0.517,0.393,0.655,0.495],["books","Lire",0.372,0.52,0.664,0.71],["learn","Apprendre",0.372,0.712,0.664,0.91]],"film":1,"faces":1,"z":2912048},"today":{"up":"home","alt":"La nappe de pique-nique de près, avec le journal, la carte postale, un film pour ce soir et un cœur","crop":0.5,"bd":0,"list":[["whatsnew","Nouveautés",0.12,0.235,0.312,0.565],["postcard","Carte postale",0.378,0.22,0.572,0.54],["tonight","Ce soir",0.582,0.225,0.7,0.545],["saved","Enregistré",0.718,0.135,0.84,0.33]],"film":1,"faces":1,"z":4713306},"news":{"up":"home","alt":"Le panneau des bonnes nouvelles","to":"feed","crop":0.5,"flat":[255,300],"card":[0.3709,0.2234,0.6291,0.8358],"list":[],"bd":1,"film":1,"faces":1,"z":4182842},"sun":{"up":"home","alt":"La plage au coucher du soleil. Un large transat fait face au soleil, Ember se tient à côté sous un parasol et un tourne-disque est posé sur une serviette","film":1,"crop":0.5,"bd":1,"list":[["seat","Restez avec moi",0.19,0.395,0.62,0.875],["dance","Danser",0.64,0.585,0.81,0.895]],"faces":1,"z":3291609}},AR_={p:936/2026,w:1920/1116},setOf=k=>k==='w'?'w':'p';
let KIND=window.mdwKind?mdwKind()||'p':'p',PL=setOf(KIND)==='w'?PLW:PLP;
/* the same names in two folders; the map, the menu and the stamp are for both */
const WD=f=>(KIND==='w'&&!/^(map|close|menu|stamp)/.test(f)?'mdw/w/':'mdw/')+f;
/* the wide picture fills the window. In a window that is almost square the things would be cut at the sides: then it is a little smaller, stands at the bottom, and the sky goes on above it */
const geoW=(id,M)=>{const W=innerWidth,H=M.clientHeight||innerHeight,a=AR_.w;let w=Math.max(W,H*a),top=0;if(W/w<.845){w=W/.845}const h=w/a;if(h<H)top=1;return{x:(W-w)/2,y:top?H-h:-(h-H)*(PL[id].crop??.5),w,h,H,W,top}};
/* the kites: made for the phone's picture. Here they fly in a frame of their own, .36 of the width, its reel in Ember's hand. The places are parts of that frame */
const KW=.36,KH=2026/936*KW*(1920/1116),KREEL=[.3525,.3835],KHAND=[.3158,.3300],KX=KHAND[0]-KREEL[0]*KW,KY=KHAND[1]-KREEL[1]*KH;
const kiteAt=(n,i)=>{const hid=Math.max(0,-R_.y/R_.h)||0,/* a flat window cuts the sky: then they fly lower and further apart */P=(hid>.06?[[[.215,.2,1,.08]],[[.13,.262,.88,.09],[.245,.17,.80,-.05]],[[.118,.272,.82,.09],[.217,.17,.76,-.04],[.408,.165,.74,.05]]]:[[[.235,.185,1,.08]],[[.165,.235,.88,.09],[.262,.135,.80,-.05]],[[.150,.255,.86,.09],[.205,.135,.80,-.04],[.330,.120,.80,.05]]])[n-1][i];return[(P[0]-KX)/KW,(Math.max(P[1],hid+.03+.055*P[2])-KY)/KH,P[2],P[3]]};
const wideKites=(make,o)=>{const K=make({...o,at:(n,i)=>KIND==='w'?kiteAt(n,i):null,mid:()=>KIND==='w'?[(.5-KX)/KW,(.45-KY)/KH]:null}),f=(m,g,W,H,t)=>{if(KIND!=='w')return m(g,W,H,t);g.save();g.translate(KX*W,KY*H);const r=m(g,KW*W,KH*H,t);g.restore();return r};
 return{set:K.set,leave:K.leave,open:K.open,back:K.back,ready:K.ready,hit:(x,y)=>KIND==='w'?K.hit((x-KX)/KW,(y-KY)/KH):K.hit(x,y),room:t=>K.room(KIND==='w'?0:t),draw:(g,W,H,t)=>f(K.draw,g,W,H,t),over:(g,W,H,t)=>f(K.over,g,W,H,t),
  boxes:()=>KIND==='w'?K.boxes().map(q=>({...q,x:KX+q.x*KW,y:KY+q.y*KH,w:q.w*KW,h:q.h*KH})):K.boxes(),get list(){return K.list},get mode(){return K.mode},get look(){return K.look}}};
/* the mouse: Ember looks at the thing under it, softly */
let hv=null;const hvE=[0,0];const hvLook=(x,y)=>{let a=0,b=0;if(hv){a=hv[0]-x;b=(hv[1]-y)/AR_.w;const l=Math.hypot(a,b)||1;a*=.9/l;b*=.8/l}hvE[0]+=(a-hvE[0])*.14;hvE[1]+=(b-hvE[1])*.14;return hv||Math.abs(hvE[0])>.03?hvE:null};
/* WID END */
const ember=(()=>{
const spr=(n,st)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),q=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);st.forEach(([o,k])=>q.addColorStop(o,k));x.fillStyle=q;x.fillRect(0,0,n,n);return c};
const HALO=spr(128,[[0,'rgba(255,122,44,.95)'],[.3,'rgba(255,122,44,.62)'],[.52,'rgba(255,128,50,.26)'],[.76,'rgba(255,140,60,.07)'],[1,'rgba(255,150,70,0)']]);
const slim=u=>Math.pow(Math.max(0,1-Math.pow(u,1.4)),1.8),LAY=[[1,1,0],[.83,.74,.1],[.72,.62,.14]];
const HAT=Object.assign(new Image(),{src:'img/ember/santa.webp'});
let g,E,RM;
function profile(r,hTip,y,t,side){if(y>=0)return Math.sqrt(Math.max(0,r*r-y*y));
 const q=24/Math.max(24,r),u=Math.min(1,-y/hTip),base=r*slim(u);
 const wob=RM?0:.13*u*Math.sin(t*(side>0?7.1:6.3)+y*q*.22+(side>0?0:2.1))+.06*u*Math.sin(t*13.7+y*q*.5);return Math.max(0,base*(1+wob))}
function swayAt(r,hTip,y,t){if(y>=0)return 0;const u=Math.min(1,-y/hTip);return (RM?0:1)*u*u*(r*.32*Math.sin(t*1.9)+r*.12*Math.sin(t*4.7+1))+E.lean*u*r*.5}
function flamePath(cx,cy,r,hTip,t){g.beginPath();const N=r>34?46:20;
 g.arc(cx,cy,r,Math.PI/2,0,true);
 for(let i=1;i<=N;i++){const y=-hTip*i/N;g.lineTo(cx+swayAt(r,hTip,y,t)+profile(r,hTip,y,t,1),cy+y)}
 for(let i=N;i>0;i--){const y=-hTip*i/N;g.lineTo(cx+swayAt(r,hTip,y,t)-profile(r,hTip,y,t,-1),cy+y)}g.arc(cx,cy,r,Math.PI,Math.PI/2,true);g.closePath()}
const shapePath=(layer,r,h,t)=>{const[k,kl,dy]=LAY[layer];flamePath(0,r*dy,r*k,h*(layer?kl-.02:1),t+[0,.35,.7][layer])};
function eyes(cx,cy,r,t){
 const ey=cy+r*.1,lx=E.lx*r*.13,ly=E.ly*r*.09,w=r*.4,h=r*.48*E.blink,gap=r*.36,ink='rgba(62,26,8,.9)';
 g.save();g.translate(cx,ey);g.rotate((RM?0:Math.sin(t*.9)*.07)+E.lx*.05);g.translate(-cx,-ey);
 for(const s of[-1,1]){const bx=cx+s*r*.6+lx*.4,by=ey+r*.28;const gr=g.createRadialGradient(bx,by,0,bx,by,r*.2);
  gr.addColorStop(0,'rgba(255,112,96,.38)');gr.addColorStop(1,'rgba(255,112,96,0)');g.fillStyle=gr;g.fillRect(bx-r*.2,by-r*.2,r*.4,r*.4)}
 g.fillStyle=g.strokeStyle=ink;g.lineCap='round';
 for(const s of[-1,1]){const x=cx+s*gap+lx,y=ey+ly;
  if(E.expr==='happy'||E.expr==='joy'){g.lineWidth=r*(E.small?.12:.1);g.beginPath();g.arc(x,y+r*.1,w*.48,Math.PI*1.1,Math.PI*1.9);g.stroke();continue}
  const rx=w/2,ry=Math.max(r*.03,h/2);
  g.beginPath();g.ellipse(x,y,rx,ry,0,Math.PI,0);g.quadraticCurveTo(x,y+ry*1.55,x-rx,y);g.closePath();g.fill();
  if(ry>r*.09){g.fillStyle='rgba(255,248,236,.95)';g.beginPath();g.arc(x-rx*.28,y-ry*.38,rx*.3,0,7);g.fill();
   g.beginPath();g.arc(x+rx*.3,y+ry*.22,rx*.12,0,7);g.fill();g.fillStyle=ink}}
 if(E.expr==='joy'){const k=E.small?1.35:1,mw=r*.2*k,mh=r*.2*k*1.12,mx=cx+lx*.5,my=ey+r*(E.small?.2:.24);   // the open smile of the app, a third bigger where she is small
  g.beginPath();g.moveTo(mx-mw,my);g.quadraticCurveTo(mx,my+mh*.25,mx+mw,my);g.bezierCurveTo(mx+mw,my+mh*1.35,mx-mw,my+mh*1.35,mx-mw,my);g.closePath();g.fillStyle='rgba(92,24,10,.95)';g.fill();
  g.save();g.clip();g.fillStyle='#FF7A5E';g.beginPath();g.ellipse(mx,my+mh*1.02,mw*.72,mh*.42,0,0,7);g.fill();g.restore();g.restore();return}
 g.lineWidth=r*(E.small?.085:.055);g.beginPath();
 if(E.small)g.arc(cx+lx*.5,ey+r*.2,r*.21,Math.PI*.14,Math.PI*.86);
 else if(E.expr==='happy')g.arc(cx+lx*.5,ey+r*.28,r*.11,Math.PI*.1,Math.PI*.9);else g.arc(cx+lx*.5,ey+r*.3,r*.075,Math.PI*.15,Math.PI*.85);
 g.stroke();g.restore()}
return(ctx,o)=>{g=ctx;E={lean:0,lx:0,ly:0,blink:1,expr:'open',sq:1,rot:0,glow:1,a:1,...o};RM=!!o.still;const{r,t}=E;if(r<1)return;
 const hat=E.hat&&HAT.complete&&HAT.naturalWidth,hTip=r*(2.15*(hat?.7:1)+.22*Math.sin(t*2.3)+.13*Math.sin(t*5.9));
 g.save();g.translate(E.x,E.y);g.rotate(E.rot);g.globalAlpha=E.a*.62*E.glow;g.drawImage(HALO,-r*2.15,r*.5-(r*3+hTip*1.05),r*4.3,r*3+hTip*1.05);g.globalAlpha=E.a*.2*E.glow;g.drawImage(HALO,-r*3.5,-r*5,r*7,r*7);g.globalAlpha=E.a;
 g.scale(1/Math.sqrt(E.sq),Math.sqrt(E.sq));g.translate(0,-r);
 shapePath(0,r,hTip,t);let q=g.createLinearGradient(0,r,0,-hTip*(hat?1.15:1));q.addColorStop(0,'#EF5527');q.addColorStop(.42,'#FF7B31');
 if(hat){q.addColorStop(.8,'#FF9844');q.addColorStop(1,'#FFB45C')}else{q.addColorStop(.8,'rgba(255,150,70,.78)');q.addColorStop(1,'rgba(255,175,90,.28)')}g.fillStyle=q;g.fill();
 q=g.createRadialGradient(0,r*.28,0,0,r*.05,r*1.3);q.addColorStop(0,'#FFFBEC');q.addColorStop(.34,'#FFE6A6');q.addColorStop(.66,'#FFB650');q.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=q;
 g.globalAlpha=E.a*.4;shapePath(1,r,hTip,t);g.fill();g.globalAlpha=E.a;shapePath(2,r,hTip,t);g.fill();
 if(hat){const s=r*2.15;g.save();g.translate(0,-r*.58);g.rotate(-.13+(RM?0:.022*Math.sin(t*1.9)+.012*Math.sin(t*4.7+1))+E.lean*.10);g.drawImage(HAT,-s/2,-s*.767,s,s);g.restore()}
 eyes(0,0,r,t);g.restore()}
})();
/* The Good news board shows a real story of the Feed. The films hold a fixed picture there: this lays the photo and the headline of the story over it, in every frame, in the light of the evening.
   board.add(story) -> Promise(ready) ; board.draw(g,W,H,quads,{k}) draws into the 2D canvas g ; board.card(canvas) paints the same card flat, for the first card of the Feed.
   quads: 8 numbers [tl,tr,br,bl] = the poster on the board, or 24 = photo, lower strip, headline panel (parts of 1). Needs WebGL2; without it the film's own picture stays. */
const board=(()=>{
const PW=880,PH=949,CUT=.7587,NW=878,NH=494,GAP=.018,HD=1.4,cv=document.createElement('canvas'),S=new Map();let gl,pr,U={},cur=null,next=null,rl=0,dead=0;
const VS=`#version 300 es
in vec2 q;uniform mat3 h;uniform vec2 span;out vec2 uv;out vec2 lo;void main(){vec3 p=h*vec3(q,1.);gl_Position=vec4(p.x*2.-p.z,p.z-p.y*2.,0.,p.z);lo=q;uv=vec2(q.x,mix(span.x,span.y,q.y));}`;
const FS=`#version 300 es
precision highp float;in vec2 uv;in vec2 lo;out vec4 o;uniform sampler2D a,b;uniform vec2 size,vel;uniform vec4 rad;uniform float roll,flat_,alpha;
vec3 pick(vec2 p){float v=p.y+roll*${1+GAP};if(v<=1.)return texture(a,vec2(p.x,v)).rgb;if(v<${1+GAP})return vec3(.10,.07,.05);return texture(b,vec2(p.x,v-${1+GAP})).rgb;}
vec3 tone(vec3 c){vec3 x=min(c,vec3(.86));vec3 s=x*x;return clamp(vec3(dot(x,vec3(1.558,.382,.005))-dot(s,vec3(.765,.402,-.024)),dot(x,vec3(-.111,1.585,.383))-dot(s,vec3(-.038,.858,.256))+.012,dot(x,vec3(-.249,-.203,2.281))-dot(s,vec3(-.242,-.121,1.428))-.010),0.,1.)+(c-x)*.12;}
void main(){vec3 c=vec3(0.);for(int i=0;i<5;i++)c+=pick(uv+vel*(float(i)/4.-.5));c/=5.;c=mix(tone(c),c,flat_);
vec2 p=lo*size,m=size*.5,d=abs(p-m);float r=p.y<m.y?(p.x<m.x?rad.x:rad.y):(p.x<m.x?rad.w:rad.z);vec2 e=d-m+r;float s=length(max(e,0.))+min(max(e.x,e.y),0.)-r;float w=max(fwidth(s),.0001)*.75;float k=(1.-smoothstep(-w,w*.35,s))*alpha;o=vec4(c*k,k);}`;
function init(){
  gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl){dead=1;return}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=1});cv.addEventListener('webglcontextrestored',()=>{dead=0;gl=null;for(const s of S.values())s.tx=null;init();for(const s of S.values())up(s)});
  const sh=(t,x)=>{const s=gl.createShader(t);gl.shaderSource(s,x);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(pr,s)};
  try{pr=gl.createProgram();sh(gl.VERTEX_SHADER,VS);sh(gl.FRAGMENT_SHADER,FS);gl.bindAttribLocation(pr,0,'q');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link')}catch(e){console.warn('board',e);dead=1;return}
  gl.useProgram(pr);for(const n of['h','span','a','b','size','vel','rad','roll','flat_','alpha'])U[n]=gl.getUniformLocation(pr,n);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1i(U.a,0);gl.uniform1i(U.b,1)}
function tex(c){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
const up=s=>{if(!dead&&gl)s.tx=[tex(s.ph),tex(s.pn)]};
const wrap=(g,t,w)=>{const L=[];let l='';for(const x of t.split(' ')){if(l&&g.measureText(l+' '+x).width>w){L.push(l);l=x}else l=l?l+' '+x:x}L.push(l);return L};
/* the headline panel: the biggest letters that fit in one, two or three lines; the line below it only when there is room for all of it */
function panel(s){
  const c=document.createElement('canvas');c.width=Math.round(NW*HD);c.height=Math.round(NH*HD);const g=c.getContext('2d');g.scale(c.width/NW,c.height/NH);const X=50,W=NW-X*2,fam=(w,z)=>`${w} ${z}px "Schibsted Grotesk",sans-serif`;
  g.fillStyle='#13161F';g.fillRect(0,0,NW,NH);g.textBaseline='alphabetic';g.fillStyle='#fff';
  g.font=fam(700,30);if('letterSpacing'in g)g.letterSpacing='3.4px';g.fillText(s.kick.toUpperCase(),X,90);if('letterSpacing'in g)g.letterSpacing='-1.2px';
  const t=s.h.replace(/\*/g,'');let z,L,P=[],lh;
  for(const[max,n,low]of[[76,1,66],[62,2,52],[52,3,40]]){for(z=max;z>=low;z-=2){g.font=fam(800,z);L=wrap(g,t,W);if(L.length<=n&&Math.max(...L.map(l=>g.measureText(l).width))<=W)break}if(z>=low)break}
  z=Math.max(z,40);lh=Math.round(z*1.06);const room=300-104-L.length*lh;
  if('letterSpacing'in g)g.letterSpacing='0px';for(const q of[40,36,32]){g.font=fam(500,q);const l=wrap(g,s.p,W);if(l.length*q*1.25+14<=room){P=[l,q];break}}
  const used=L.length*lh+(P.length?P[0].length*P[1]*1.25+14:0),y0=104+(196-used)*.42;
  g.fillStyle='#fff';g.font=fam(800,z);if('letterSpacing'in g)g.letterSpacing='-1.2px';L.forEach((l,i)=>g.fillText(l,X,y0+lh*(i+.80)));if('letterSpacing'in g)g.letterSpacing='0px';
  if(P.length){g.font=fam(500,P[1]);g.fillStyle='#B4B7C0';P[0].forEach((l,i)=>g.fillText(l,X,y0+L.length*lh+14+P[1]*(i*1.25+.88)))}
  /* the two buttons of the card */
  g.fillStyle='#FF5D8F';g.beginPath();g.roundRect(X,321,434,124,62);g.fill();g.font=fam(700,38);g.fillStyle='#13161F';g.fillText('Envoyer à un proche',X+102,396);
  g.save();g.translate(X+66,383);g.strokeStyle='#13161F';g.lineWidth=4;g.lineJoin=g.lineCap='round';g.beginPath();g.moveTo(17,-17);g.lineTo(-17,-3);g.lineTo(-3,3);g.lineTo(3,17);g.closePath();g.moveTo(17,-17);g.lineTo(-3,3);g.stroke();g.restore();
  g.fillStyle='#383B45';g.beginPath();g.arc(567,383,58,0,7);g.fill();g.save();g.translate(567,385);g.strokeStyle='#fff';g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(0,20);g.bezierCurveTo(-34,-2,-23,-24,-10,-22);g.bezierCurveTo(-4,-21,-1,-17,0,-13);g.bezierCurveTo(1,-17,4,-21,10,-22);g.bezierCurveTo(23,-24,34,-2,0,20);g.stroke();g.restore();return c}
function photo(s,i){const c=document.createElement('canvas');c.width=Math.round(PW*HD);c.height=Math.round(PH*HD);const g=c.getContext('2d');g.scale(c.width/PW,c.height/PH);const k=Math.max(PW/i.naturalWidth,PH*CUT*1.0/i.naturalHeight,PH/i.naturalHeight),w=i.naturalWidth*k,h=i.naturalHeight*k,f=s.at||[.5,.4];
  g.imageSmoothingQuality='high';g.drawImage(i,Math.min(0,Math.max(PW-w,PW/2-f[0]*w)),Math.min(0,Math.max(PH-h,PH*.38-f[1]*h)),w,h);return c}
async function add(s){if(S.has(s.id))return true;if(!pr&&!dead)init();if(dead)return false;const i=new Image();i.decoding='async';const ok=await new Promise(r=>{const t=setTimeout(()=>r(0),s.wait||12000);i.onload=()=>{clearTimeout(t);r(1)};i.onerror=()=>{clearTimeout(t);r(0)};i.src=s.img});if(!ok||!i.naturalWidth)return false;await i.decode().catch(()=>{});await Promise.all([500,700,800].map(w=>document.fonts.load(w+' 40px "Schibsted Grotesk"'))).catch(()=>{});
  s.ph=photo(s,i);s.pn=panel(s);up(s);S.set(s.id,s);return !!s.tx}
/* the corners of a quad as a matrix from the unit square */
const mat=q=>{const[x0,y0,x1,y1,x2,y2,x3,y3]=q,a=x0-x1+x2-x3,b=y0-y1+y2-y3,c=x1-x2,d=x3-x2,e=y1-y2,f=y3-y2,n=c*f-d*e,g=(a*f-d*b)/n,h=(c*b-a*e)/n;return[x1-x0+g*x1,y1-y0+g*y1,g,x3-x0+h*x3,y3-y0+h*y3,h,x0,y0,1]};
function draw(g2,W,H,q,o={}){
  const s=cur&&S.get(cur);if(!s||!s.tx||dead||!gl||!q)return false;const z=next&&S.get(next),many=q.length>8,k=o.k||0;
  let x0=1,y0=1,x1=0,y1=0;for(let i=0;i<q.length;i+=2){x0=Math.min(x0,q[i]);x1=Math.max(x1,q[i]);y0=Math.min(y0,q[i+1]);y1=Math.max(y1,q[i+1])}
  x0=Math.max(0,Math.floor(x0*W)-2);y0=Math.max(0,Math.floor(y0*H)-2);x1=Math.min(W,Math.ceil(x1*W)+2);y1=Math.min(H,Math.ceil(y1*H)+2);if(x1<=x0||y1<=y0)return true;
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  const one=(p,t,span,size,rad,pv,roll)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s.tx[t]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,(roll&&z&&z.tx?z:s).tx[t]);
    gl.uniformMatrix3fv(U.h,false,mat(p));gl.uniform2fv(U.span,span);gl.uniform2fv(U.size,size);gl.uniform4fv(U.rad,rad);gl.uniform1f(U.roll,roll);gl.uniform1f(U.flat_,k);gl.uniform1f(U.alpha,1);
    let vx=0,vy=0;if(pv){const w=Math.hypot(p[2]-p[0],p[3]-p[1])||1,h=Math.hypot(p[6]-p[0],p[7]-p[1])||1;vx=(p[0]+p[4]-pv[0]-pv[4])/2/w*.42;vy=(p[1]+p[5]-pv[1]-pv[5])/2/h*.42*(span[1]-span[0])}gl.uniform2f(U.vel,vx,vy);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  const pv=o.prev;
  if(!many)one(q,0,[0,1],[PW,PH],[0,0,0,0],pv,rl);
  else{const R=o.r??38,sl=i=>q.slice(i*8,i*8+8),pp=i=>pv&&pv.length>8?pv.slice(i*8,i*8+8):null;
    one(sl(2),1,[0,1],[NW,NH],[0,0,R,R],pp(2),0);one(sl(1),0,[CUT,1],[PW,PH*(1-CUT)],[0,0,R,R],pp(1),rl);one(sl(0),0,[0,CUT],[PW,PH*CUT],[R,R,0,0],pp(0),rl)}
  g2.drawImage(cv,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);return true}
/* the same card, flat: photo, headline, round corners */
function card(c){const s=cur&&S.get(cur);if(!s)return false;const h=Math.round(PH*CUT*NW/PW);c.width=Math.round(NW*HD);c.height=Math.round((h+NH)*HD);const g=c.getContext('2d');g.scale(c.width/NW,c.height/(h+NH));g.beginPath();g.roundRect(0,0,NW,h+NH,38);g.clip();g.drawImage(s.ph,0,0,s.ph.width,s.ph.height*CUT,0,0,NW,h);g.drawImage(s.pn,0,h,NW,NH);return true}
return{add,draw,card,get cur(){return cur},get story(){return cur&&S.get(cur)},show(id){cur=id;next=null;rl=0},roll(id,u){next=id;rl=u;if(u>=1){cur=id;next=null;rl=0}},get rolling(){return !!next},has:id=>S.has(id)&&!!S.get(id).tx}
})();
/* daily.film(json,sheet) once per film, then daily.at(ctx,W,H,frame) for every film frame (also backwards). Or by hand: daily.draw(...).
   Today: the film has plain white faces; this lays the postcard, the film or book and the words of the day on them, in the light of the film.
   daily.set({card,film,ticket,env,head,story,saved}) canvases or images ; daily.draw(g,W,H,cur,prev,ltImage) into the 2D canvas g, after the film's picture, before Ember.
   cur/prev = the corners of this and the previous film frame (parts of 1). Needs WebGL2; daily.ok is false without it. */
const daily=(()=>{
let cv=document.createElement('canvas');const T={};let gl=null,pr,U={},dead=0,src={};const N=5,SH=.42;
const VS=`#version 300 es
in vec2 q;uniform vec4 b;out vec2 s;void main(){s=mix(b.xy,b.zw,q);gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 s;out vec4 o;uniform sampler2D a;uniform mat3 m[${N}];uniform int kind;uniform vec3 ink;uniform vec4 sh;
void main(){vec4 c=vec4(0.);if(kind==2){vec2 u=(m[0]*vec3(s,1.)).xy;vec4 t=texture(a,sh.xy+clamp(u,0.,1.)*sh.zw);float k=t.r*t.a*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);o=vec4(k);return;}
for(int i=0;i<${N};i++){vec3 p=m[i]*vec3(s,1.);vec2 u=p.xy/p.z;vec2 w=max(fwidth(u),1e-5);vec2 e=min(u,1.-u)/w+(kind==0?1.4:kind==4?1.6:.5);float k=clamp(e.x,0.,1.)*clamp(e.y,0.,1.);
vec4 t=kind==1||kind==4?vec4(1.):texture(a,clamp(u,0.,1.));if(kind==0)t.rgb=t.rgb*.945+.04;if(kind==3)c+=vec4(ink,1.)*t.a*k;else c+=vec4(t.rgb,1.)*k;}o=c/${N}.;}`;
function init(){
  /*TDC*/listen();
  gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl){dead=1;/*TDC*/if(!had)none=1;return}had=1;
  pr=gl.createProgram();for(const[t,x]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const s=gl.createShader(t);gl.shaderSource(s,x);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('daily',gl.getShaderInfoLog(s));dead=1;return}gl.attachShader(pr,s)}
  gl.bindAttribLocation(pr,0,'q');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){dead=1;return}gl.useProgram(pr);for(const n of['b','m','kind','ink','sh'])U[n]=gl.getUniformLocation(pr,n);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.enable(gl.BLEND)}
/*TDC*/const heard=new WeakSet();let none=0,had=0;function listen(){const c=cv;if(heard.has(c))return;heard.add(c);c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(c===cv)dead=1});c.addEventListener('webglcontextrestored',()=>{if(c!==cv)return;dead=0;for(const k in T)delete T[k];delete src.lt;init();for(const k in src)T[k]=tex(src[k])})}
function tex(c,o,plain){const t=o||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);if(!plain)gl.generateMipmap(gl.TEXTURE_2D);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,plain?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x&&!plain)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
/* picture -> face: the inverse of "unit square to four corners" [tl,tr,br,bl], column by column for WebGL */
function inv(q){const[x0,y0,x1,y1,x2,y2,x3,y3]=q,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1;if(Math.abs(D)<1e-9)return null;
  const g=(dx3*dy2-dx2*dy3)/D,h=(dx1*dy3-dx3*dy1)/D,a=x1-x0+g*x1,b=x3-x0+h*x3,c=x0,d=y1-y0+g*y1,e=y3-y0+h*y3,f=y0;
  const M=[e-f*h,f*g-d,d*h-e*g,c*h-b,a-c*g,b*g-a*h,b*f-c*e,c*d-a*f,a*e-b*d],k=a*M[0]+b*M[1]+c*M[2];return M.map(v=>v/k)}
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
function quad(q,p,kind,t,ink){if(!q||q.some(v=>v==null))return;p=p||q;const m=[];let x0=9,y0=9,x1=-9,y1=-9;
  for(let i=0;i<N;i++){const r=mix(q,p,SH*(i/(N-1)-.5)),v=inv(r);if(!v)return;m.push(...v);for(let j=0;j<8;j+=2){x0=Math.min(x0,r[j]);x1=Math.max(x1,r[j]);y0=Math.min(y0,r[j+1]);y1=Math.max(y1,r[j+1])}}
  const e=3/cv.width,f=3/cv.height;gl.uniform4f(U.b,x0-e,y0-f,x1+e,y1+f);gl.uniformMatrix3fv(U.m,false,m);gl.uniform1i(U.kind,kind);if(ink)gl.uniform3f(U.ink,...ink);if(t)gl.bindTexture(gl.TEXTURE_2D,t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
const over=()=>gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA),cut=()=>gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);
let fj=null,fs=null;
return{get ok(){return!dead},/*TDC*/get lost(){return!!(dead||gl&&gl.isContextLost())},get none(){return none},revive(){if(none)return;if(gl){const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}cv.width=cv.height=0;cv=document.createElement('canvas');gl=null;dead=0;src={};for(const k in T)delete T[k]},
film(j,sheet){fj=j;fs=sheet},                                   /* <place>-faces.json and the picture <place>-lt.webp */
at(g,W,H,n,o){if(!fj)return;n=Math.max(0,Math.min(fj.n,Math.round(n)));const c=fj.f[n];if(!c)return;const p=n>0&&fj.f[n-1]||c,m=c.m,R=Math.ceil(fj.masks/12);
  daily.draw(g,W,H,c,p,m&&fs?{sheet:fs,at:[(m-1)%12/12+.5/4080,Math.floor((m-1)/12)/R+.5/(R*fj.th),1/12-1/4080,1/R-1/(R*fj.th)]}:null,o)},set(o){if(!gl)init();if(dead)return;for(const k in o){src[k]=o[k];T[k]=tex(o[k],T[k])}},
draw(g,W,H,c,p,lt,o={}){if(!gl)init();if(dead)return;p=p||c;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);over();const Q=(k,t)=>T[t||k]&&quad(c[k],p[k],0,T[t||k]),white=(k,w=1)=>quad(c[k],p[k],w);
  Q('head');Q('story');Q('env');white('cardtop');Q('card');Q('ticket');white('filmtop');Q('film');
  if(lt&&c.lt){const S=lt.sheet||lt,r=lt.at||[0,0,1,1];if(src.lt!==S){src.lt=S;T.lt=tex(S,T.lt,1)}const[a,b,d,e]=c.lt;gl.uniform4f(U.b,a,b,d,e);gl.uniform4f(U.sh,...r);gl.uniformMatrix3fv(U.m,false,[1/(d-a),0,0,0,1/(e-b),0,-a/(d-a),-b/(e-b),1,...Array(9*(N-1)).fill(0)]);gl.uniform1i(U.kind,2);gl.bindTexture(gl.TEXTURE_2D,T.lt);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  g.save();g.globalCompositeOperation='multiply';g.drawImage(cv,0,0);g.restore();
  /* the name on the heart: light letters, hidden by what stands in front of the heart */
  if(T.saved&&c.saved){gl.clear(gl.COLOR_BUFFER_BIT);over();quad(c.saved,p.saved,3,T.saved,o.ink||[.953,.925,.90]);cut();for(const k of['ticket','film',c.lid?'lid':'filmtop'])white(k,4);g.drawImage(cv,0,0)}}}})();
/* The faces of the day on the blanket, drawn flat; daily.js lays them on the film.
   dayFaces({names:{news,card,film,saved}, card:<image>, film:{type:'film'|'book',t,a,c,x,mood}, story:{t,img}, stamp:<stamp.webp>, rtl}) -> canvases for daily.set()
   names = the words in the language of the person. film.c/x = the book's own colours (happyBooks), mood = laugh|cosy|lift|curious (happyWatch). Wait for document.fonts before you call it. */
const dayFaces=(()=>{
const F=(w,z)=>`${w} ${z}px "Schibsted Grotesk","Lan Deva","Lan Arab",sans-serif`,mk=(w,h,bg)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}return[c,g]};
let R=false;const start=(g,x0,x1)=>{g.textAlign=R?'right':'left';g.direction=R?'rtl':'ltr';return R?x1:x0};
function one(g,t,w,z,lo=20){do g.font=F(800,z);while(g.measureText(t).width>w&&(z-=2)>lo);return z}           // one line, as big as it fits
function lines(g,t,w,h,z,lo){                                                                                  // several lines, as big as they fit
  for(;;z-=3){g.font=F(800,z);const L=[];let l='';for(const x of t.split(/\s+/)){const n=l?l+' '+x:x;if(l&&g.measureText(n).width>w){L.push(l);l=x}else l=n}L.push(l);
    if(z<=lo||(L.length*z*1.02<=h&&L.every(q=>g.measureText(q).width<=w)))return[L,z]}}
function mid(g,t,cx,cy){const m=g.measureText(t);g.fillText(t,cx,cy+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)}
function cover(g,i,x,y,w,h,fy=.5){const iw=i.naturalWidth||i.width,ih=i.naturalHeight||i.height,k=Math.max(w/iw,h/ih),W=w/k,H=h/k;g.drawImage(i,(iw-W)/2,(ih-H)*fy,W,H,x,y,w,h)}
const PAL={lift:['#123A5C','#1D6A86','#6B7F6C','#0C2236','#FDD788','#F6AE2D'],cosy:['#4A2340','#93405A','#D98A6A','#2B1428','#FFE0A8','#F2A65A'],laugh:['#C2551D','#E88A2B','#F6BC55','#5A2410','#FFF0C9','#FFD166'],curious:['#1E4A44','#2E7D6B','#8FB08A','#10302C','#FBE3A2','#F2B84B']};
function film(f){const[c,g]=mk(900,1290),P=PAL[f.mood]||PAL.lift,s=g.createLinearGradient(0,0,0,915);s.addColorStop(0,P[0]);s.addColorStop(.77,P[1]);s.addColorStop(1,P[2]);g.fillStyle=s;g.fillRect(0,0,900,915);
  g.save();g.beginPath();g.rect(0,0,900,915);g.clip();g.fillStyle=P[4];g.beginPath();g.arc(450,885,285,0,7);g.fill();g.fillStyle=P[3];
  for(const[x,y,r,w]of[[363,795,45,53],[537,819,40.5,46]]){g.beginPath();g.arc(x,y,r,0,7);g.fill();g.beginPath();g.moveTo(x-w,960);g.lineTo(x-w*.91,y+r*1.33);g.quadraticCurveTo(x,y+r*.62,x+w*.91,y+r*1.33);g.lineTo(x+w,960);g.fill()}g.restore();
  g.fillStyle=P[3];g.fillRect(0,915,900,375);g.fillStyle=P[5];g.fillRect(0,969,900,21);
  g.fillStyle='#FFFAF0';if('letterSpacing'in g&&!R)g.letterSpacing='-4px';const[L,z]=lines(g,f.t,770,500,215,56),x=start(g,68,832);g.textBaseline='alphabetic';L.forEach((l,i)=>g.fillText(l,x,68+z*.78+i*z*1.0));return c}
/* light colours stay readable: the letters turn dark when the cover is light */
const lum=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return .2;const n=parseInt(m[1],16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255};
function book(f){const bg=f.c||'#2B2F55',ink=f.x&&Math.abs(lum(f.x)-lum(bg))>.35?f.x:lum(bg)>.55?'#1B1B22':'#FFF8EC',[c,g]=mk(900,1290,bg);
  g.fillStyle='rgba(0,0,0,.20)';g.fillRect(R?856:0,0,44,1290);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(R?850:44,0,6,1290);g.fillStyle=ink;
  const[L,z]=lines(g,f.t,740,700,190,54),x=start(g,102,798);L.forEach((l,i)=>g.fillText(l,x,92+z*.78+i*z*1.02));g.fillRect(R?798-150:102,1010,150,14);
  if(f.a){const[A,y]=lines(g,f.a,700,170,78,40);g.font=F(700,y);A.forEach((l,i)=>g.fillText(l,x,1066+y*.8+i*y*1.06))}return c}
return o=>{R=!!o.rtl;const N=o.names||{},r={};let c,g,z;
  if(o.card){[c,g]=mk(1350,960,'#FFFFFF');cover(g,o.card,44,44,1262,872);r.card=c}
  if(o.film)r.film=o.film.type==='book'?book(o.film):film(o.film);
  if(N.film){[c,g]=mk(760,460,'#F6B93B');g.fillStyle='#17233F';one(g,N.film,650,200);g.textAlign='center';mid(g,N.film,380,158);r.ticket=c}
  if(N.news){[c,g]=mk(1340,540,'#FFFAF0');g.fillStyle='#1B1B22';g.fillRect(60,58,1220,8);g.fillRect(60,488,1220,8);g.fillStyle='#C2341A';one(g,N.news,1220,330);g.textAlign='center';mid(g,N.news,670,277);r.head=c}
  if(o.story){[c,g]=mk(1340,800,'#FFFAF0');if(o.story.img)cover(g,o.story.img,60,22,1220,585,.4);else{g.fillStyle='#E9DFC9';g.fillRect(60,22,1220,585)}g.fillStyle='#1B1B22';
    const q=o.story.t;z=one(g,q,1220,96,62);if(g.measureText(q).width<=1220)g.fillText(q,start(g,60,1280),700);else{const[L,y]=lines(g,q,1220,150,72,48);const x=start(g,60,1280);L.slice(0,2).forEach((l,i)=>g.fillText(L.length>2&&i===1?l.replace(/\s*\S*$/,'')+'…':l,x,668+i*y*1.06))}r.story=c}
  if(N.card){[c,g]=mk(1440,460,'#FBF3E2');for(let k=-2;k<26;k++){g.fillStyle=k&1?'#23508F':'#C8391B';g.beginPath();g.moveTo(k*60,0);g.lineTo(k*60+33,0);g.lineTo(k*60+7,44);g.lineTo(k*60-26,44);g.fill()}
    g.fillStyle='#17335C';one(g,N.card,970,250);const x=start(g,60,1380);{const m=g.measureText('H');g.fillText(N.card,x,190+(m.actualBoundingBoxAscent||150)/2)}
    const X=R?80:1130,Y=74,w=230,h=262;g.fillStyle='#FFFFFF';g.fillRect(X,Y,w,h);g.fillStyle='#FBF3E2';const dot=(a,b)=>{g.beginPath();g.arc(a,b,7,0,7);g.fill()};for(let a=X+12;a<X+w;a+=27){dot(a,Y);dot(a,Y+h)}for(let b=Y+12;b<Y+h;b+=27){dot(X,b);dot(X+w,b)}
    if(o.stamp)cover(g,o.stamp,X+20,Y+20,190,222);r.env=c}
  if(N.saved){[c,g]=mk(1180,492);g.fillStyle='#fff';const W=N.saved.split(' ');z=one(g,N.saved,1100,430);g.textAlign='center';mid(g,N.saved,590,246);r.saved=c}
  return r}})();
/* Letter kites = something new from your people, on the meadow Home. The page draws them on Ember's canvas, before Ember.
   const K=kites({src:n=>'kite-'+n+'.webp',font:'S'});
   options: more:n=>'18 more' (the words on the bundle, in the person's language), src, font, clock
   K.set([{id,name,kind}])        newest first; kind 'gift' or anything else (= letter). [] = empty sky
                               name = the words on the paper: a friend's name, or a label such as 'Past you'
                               while they are away (after leave or open) it only keeps the new list, back() shows it
   K.room(top)                 at every layout: the hidden share of the picture's height at the top, logo and menu included (0 to .24)
   K.draw(g,W,H,t)                each frame, inside the same transform as the Home picture (W x H = the whole picture); true while something moves by itself
   K.over(g,W,H,t)                the same, called AFTER Ember is drawn
   K.hit(x,y)                     x,y 0..1 of the picture -> null, {id,...} or {more:true,n,items}
   await K.leave()                before every film: the string slips, they fly off (.45 s); a second call gives the same promise
   await K.open(hit)              the tapped kite comes to you, the others fly off (.5 s), then open the card
   K.back(quick)                  they rise again (after a film, after a page) */
const kites=(o={})=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,F=o.font||'S',I={};let left=4;
const ready=new Promise(r=>{for(const n of['letter','gift','more','reel']){const i=I[n]=new Image();i.onload=i.onerror=()=>{if(!--left)r()};i.src=(o.src||(n=>'kite-'+n+'.webp'))(n)}});
/* centre x,y, size, turn for 1, 2 and 3 kites; sail = .222 of the width at size 1 */
const LAY=[[[.185,.205,1,.10]],[[.158,.282,.86,.09],[.240,.168,.72,-.04]],[[.150,.277,.82,.09],[.167,.163,.70,-.04],[.346,.152,.70,.05]]],REEL=[.3525,.3835],
MAX=()=>top>.13?2:3;/* tight sky: at most two, from .165 on side by side */

BOW=[['#D8442C','#2F6FB0','#1F6B58'],['#F0AE2B','#1F6B58','#D8442C'],['#2F6FB0','#D8442C','#F0AE2B']];
/* the place of kite i of n when the picture is cut at the top: top = the hidden share of its height, logo and menu included */
let top=0;function lay(n,i){/*WID*/const w=o.at&&o.at(n,i);if(w)return w;const p=LAY[n-1][i].slice();if(n===1){p[1]=Math.max(p[1],top+.051);if(top>.155)p[2]=.9;return p}
 if(top>.165)return i?[.292,top+.041,.62,.04]:[.108,top+.045,.70,.06];const y=LAY[n-1].map(q=>q[1]),hi=Math.min(...y),d=Math.max(0,top+.040-hi);p[1]+=i?d:d*.45;return p}
let away=0,from=null,pend=null,L=[],mode='gone',t0=0,wait=null,now=0,pick=null,items=[];
const clock=()=>o.clock?o.clock():performance.now()/1000,out=u=>1-Math.pow(1-u,3),inn=u=>u*u*u,cl=u=>u<0?0:u>1?1:u,mix=(a,b,u)=>a+(b-a)*u;
function build(){const n=items.length,k=MAX();return n<=k?items.map(q=>({...q})):[...items.slice(0,k-1).map(q=>({...q})),{more:true,n:n-k+1,items:items.slice(k-1),name:(o.more||(n=>(n)+' de plus'))(n-k+1>99?'99+':n-k+1),kind:'more'}]}
function set(list){items=list.slice();const a=build(),same=a.length===L.length&&a.every((q,i)=>q.name===L[i].name&&q.kind===L[i].kind&&q.id===L[i].id);if(mode==='open'||mode==='off')return;L=a;if(!away&&(!same||mode==='gone'))back()}
function room(t){t=Math.max(0,+t||0);if(Math.abs(t-top)<.002)return;const k=MAX();top=t;if(k!==MAX()&&mode!=='open'&&mode!=='off')L=build()}
function back(quick){away=0;pick=from=null;if(wait){const r=wait;wait=pend=null;r()}L=build();if(!L.length){mode='gone';return}mode='in';t0=clock();spd=quick?1.9:1}
let spd=1;
/* they leave from where they are now, also in the middle of the rise */
const end=(m,ms)=>{from=L.map((_,i)=>pose(i,W0,H0,now));mode=m;t0=clock();return pend=new Promise(r=>{wait=r;setTimeout(()=>{if(wait===r){wait=pend=null;mode='gone';from=null;r()}},ms)})};
const leave=()=>{away=1;return pend||(L.length&&mode!=='gone'?end('off',RM?160:450):Promise.resolve())};
const open=h=>{if(pend)return pend;away=1;pick=L.find(q=>q===h||(q.more&&h.more)||(q.id!=null&&q.id===h.id))||null;return pick?end('open',RM?160:520):leave()};
/* where kite i is now, in pixels of the picture */
function pose(i,W,H,t){const p=lay(L.length,i),k=RM?0:1,ph=i*2.1+.4;let x=p[0]*W+k*W*(.0075*Math.sin(t*.62+ph)+.003*Math.sin(t*1.37+ph*2)),y=p[1]*H+k*W*(.010*Math.sin(t*.81+ph*1.3)),s=p[2]*W/1290,r=p[3]+k*(.045*Math.sin(t*.74+ph)+.015*Math.sin(t*1.9+ph)),al=1,str=1,sag=1;
 const u=(clock()-t0),F0=from&&from[i];if(F0&&(mode==='off'||mode==='open')){x=F0.x;y=F0.y;s=F0.s;r=F0.r;al=F0.al;str=F0.str;sag=F0.sag}
 if(mode==='in'){if(RM)al=cl(u/.25);else{const v=cl((u*spd-i*.22)/1.5),e=out(v),R=[REEL[0]*W,REEL[1]*H];x=mix(R[0],x,e)-W*.05*Math.sin(Math.PI*e);y=mix(R[1],y,e);s*=mix(.10,1,Math.min(1,e*1.08));r+=(1-e)*.7*Math.sin(v*9+i);al=cl(v*9);sag=e}}
 if(mode==='off'||(mode==='open'&&L[i]!==pick)){const v=cl(u/(RM?.16:.45));if(RM)al*=1-v;else{const e=inn(v)*.75+v*v*.25;x-=W*.62*e;y-=H*(.12+.03*i)*e;r-=.5*e;str=1-cl(v*2.2);al*=1-cl((v-.7)/.3)}}
 if(mode==='open'&&L[i]===pick){const v=cl(u/(RM?.16:.5)),e=v<.5?2*v*v:1-Math.pow(-2*v+2,2)/2;if(!RM){/*WID*/const c=o.mid&&o.mid()||[.5,.42];x=mix(x,W*c[0],e);y=mix(y,H*c[1],e);s=mix(s,2.7*W/1290,e);r*=1-e;str=1-cl(v*3)}al=mix(al,1,cl(v*4))*(1-cl((v-.82)/.18)*.999)}
 return{x,y,s,r,al,str,sag}}
function bow(g,x,y,k,a,c){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);for(const d of[-1,1]){const q=g.createLinearGradient(0,0,d*20,0);q.addColorStop(0,'rgba(30,8,20,.42)');q.addColorStop(.45,'rgba(30,8,20,0)');q.addColorStop(1,'rgba(255,240,215,.20)');for(const f of[c,q]){g.fillStyle=f;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(d*8,-9,d*18,-10.5);g.quadraticCurveTo(d*21,0,d*17,11);g.quadraticCurveTo(d*8,7,0,0);g.fill()}}
 g.fillStyle=c;g.beginPath();g.ellipse(0,0,3.6,4.6,0,0,7);g.fill();g.restore()}
function one(g,i,W,H,t){const q=L[i],p=pose(i,W,H,t);if(p.al<=0)return;const u=W/1290,co=Math.cos(p.r),si=Math.sin(p.r),at=(x,y)=>[p.x+(x*co-y*si)*p.s,p.y+(x*si+y*co)*p.s];
 g.save();g.globalAlpha=p.al;g.lineCap=g.lineJoin='round';
 /* the string: from the reel to the middle of the lower edge */
 if(p.str>0){const a=at(28,90),R=[(REEL[0]-.003)*W,(REEL[1]-.0075)*H],sd=i===1?-1:1-i*.2,mx=mix(a[0],R[0],.5)-sd*W*.018*p.sag+W*.004*Math.sin(t*1.1+i),my=mix(a[1],R[1],.5)+(i===1?-.030:i?.0:.040)*W*p.sag;g.globalAlpha=p.al*p.str;for(const[c,w]of[['rgba(90,40,40,.20)',7],['#FFF8E8',4.2]]){g.strokeStyle=c;g.lineWidth=w*u;g.beginPath();g.moveTo(...a);g.quadraticCurveTo(mx,my,...R);g.stroke()}g.globalAlpha=p.al}
 /* the tail with bows, a wave runs through it */
 {const T=at(-131,91),n=L.length>1?2:3,st=8,len=(n*58+22)*p.s,P=[];for(let j=0;j<=n*st;j++){const f=j/(n*st),w=RM?0:t*2.1+i;P.push([T[0]+p.s*f*(26*Math.sin(f*5.2-w)+10*Math.sin(f*2.1+t*.7))-p.s*12*f,T[1]+len*f])}
  g.strokeStyle='#FFF8E8';g.lineWidth=Math.max(2.2*u,3.4*p.s);g.beginPath();P.forEach((v,j)=>j?g.lineTo(...v):g.moveTo(...v));g.stroke();
  for(let b=0;b<n;b++){const j=Math.round((b+.62)*st),a=P[j],c=P[Math.min(j+1,P.length-1)];bow(g,a[0],a[1],p.s*1.42,Math.atan2(c[1]-a[1],c[0]-a[0])-Math.PI/2,BOW[i][b])}}
 g.translate(p.x,p.y);g.rotate(p.r);g.scale(p.s,p.s);if(!RM)g.transform(1+.012*Math.sin(t*1.3+i),0,.02*Math.sin(t*.9+i),1,0,0);
 const m=I[q.kind==='gift'?'gift':q.more?'more':'letter'];if(m.naturalWidth)g.drawImage(m,-175,-150,350,300);
 /* two knots: string and tail are tied to the paper */
 for(const[x,y]of[[28,90],[-131,90]]){g.fillStyle='rgba(70,25,35,.28)';g.beginPath();g.arc(x+1.5,y+3,7.5,0,7);g.fill();g.fillStyle='#D8442C';g.beginPath();g.arc(x,y,7,0,7);g.fill();g.fillStyle='rgba(255,235,210,.55)';g.beginPath();g.arc(x-2,y-2.2,2.2,0,7);g.fill()}
 /* the name, written by the page */
 const G=q.kind==='gift',y=G?41:q.more?57:57,w=G?152:240;let z=G?48:q.more?56:60,s=String(q.name||'');g.fillStyle='#2A2350';g.textAlign='center';g.textBaseline='middle';
 const f=()=>{g.font='800 '+z+'px '+F;return g.measureText(s).width};let v=f();if(v>w){z=Math.max(G?24:30,z*w/v);v=f();while(v>w&&s.length>2){s=s.replace(/…$/,'').slice(0,-1).trimEnd()+'…';v=f()}}g.fillText(s,G?1:0,y+2);g.restore()}
function draw(g,W,H,t){if(mode==='gone'||!L.length)return false;now=t;W0=W;H0=H;if(mode==='in'&&clock()-t0>(RM?.3:(1.5+.22*L.length)/spd))mode='on';
 for(let i=L.length-1;i>=0;i--)if(L[i]!==pick)one(g,i,W,H,t);
 const u=clock()-t0,a=mode==='in'?cl(u*6):mode==='off'||mode==='open'?1-cl(u*5):1;if(a>0&&I.reel.naturalWidth){g.save();g.globalAlpha=a;const s=W/1290*.5;g.drawImage(I.reel,REEL[0]*W-60*s,REEL[1]*H-80*s,120*s,160*s);g.restore()}
 return !RM||mode!=='on'}
/* after Ember: the kite you tapped comes to you, in front of everything */
const over=(g,W,H,t)=>{if(pick&&mode==='open')one(g,L.indexOf(pick),W,H,t)};
let W0=1290,H0=2792;
function hit(x,y){if(mode!=='on'&&mode!=='in')return null;let b=null,d=1;for(let i=0;i<L.length;i++){const p=pose(i,W0,H0,now),dx=Math.abs(x*W0-p.x)/(165*p.s+12),dy=Math.abs(y*H0-p.y-10*p.s)/(125*p.s+14),m=Math.max(dx,dy);if(m<d){d=m;b=L[i]}}return b}
const box=i=>{const p=pose(i,W0,H0,now);return{x:p.x/W0,y:p.y/H0,w:350*p.s/W0,h:290*p.s/H0,name:L[i].name,more:!!L[i].more}};
return{set,room,draw,over,hit,leave,open,back,ready,boxes:()=>L.map((_,i)=>box(i)),get list(){return L},get mode(){return mode},get look(){return L.length&&mode!=='gone'?[-.85,-.7]:null}}};
const mist=(()=>{const requestAnimationFrame=raf;
const mist_=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)'),CAP=8,STALL=4;let P=0,cbs=[],draw=()=>{},on=null,off=[],GL=document.createElement('canvas'),EM=document.createElement('canvas');
GL.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';EM.style.cssText='position:absolute;left:0;top:0;pointer-events:none;will-change:transform';for(const c of[GL,EM])c.setAttribute('aria-hidden','true');
const SET_=[{S:[[423,1552],[414,1454],[418,1377],[408,1312],[420,1245],[452,1185],[490,1133],[489,1082]],T:[355.5,785.5],R:26.9,K:1.05,M:150,W:[116,250]},{S:[[310,1800],[310,1650],[314,1515],[319,1392],[328,1282],[337,1182],[345,1115],[346,1065]],T:[305.6,686.5],R:12.5,K:.3,M:84,W:[248,144]}];let WI=0,{S:STONE,T:SEAT,R:R0}=SET_[0];
const sizeAt=y=>y<=SEAT[1]+4.5?R0:R0+(y-SEAT[1]-4.5)/763*R0*.78;
const FS=`precision highp float;uniform vec2 S;uniform float T,E,G,K;uniform vec3 M;uniform vec3 Q[8];uniform sampler2D W;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float b(vec2 p){return .53*n(p)+.27*n(p*2.03+7.)+.13*n(p*4.1+3.)+.07*n(p*8.3);}
void main(){vec2 p=vec2(gl_FragCoord.x/S.x*924.,2000.-gl_FragCoord.y/S.y*2000.);
float a1=b(p/vec2(330.,150.)+vec2(T*.09,T*.015)),a2=b(p/vec2(620.,260.)+vec2(-T*.05,4.)),pf=smoothstep(.28,.72,a1*.6+a2*.4);
float a=1.-smoothstep(-230.,230.,p.y-E-190.*(a1-.5)-120.*(a2-.5));
a*=.50+.38*pf+.10*exp(-pow((p.y-735.)/80.,2.));a*=.10+.90*smoothstep(470.,760.,p.y+60.*(a2-.5));
a*=smoothstep(.35,1.25,length((p-M.xy)*vec2(1.,K))/M.z+.35*(a1-.5));
a*=1.-smoothstep(.25,.75,texture2D(W,vec2(p.x/924.,p.y/2000.)).r+.35*(a1-.5));a*=G;
vec3 c=mix(mix(vec3(.72,.64,.74),vec3(1.,.886,.784),smoothstep(0.,680.,p.y)),vec3(.988,.918,.847),smoothstep(680.,2000.,p.y));
vec3 l=vec3(0.);for(int i=0;i<8;i++){vec2 d=(p-Q[i].xy)/vec2(52.,17.);float q=dot(d,d)*(p.y>1300.?.62:1.25);l+=Q[i].z*(exp(-q)*vec3(.32,.165,.0)+exp(-q*.16)*vec3(.11,.052,.0));}
gl_FragColor=vec4(c*a+l*(1.-a),a);}`;
const gl=GL.getContext('webgl',{premultipliedAlpha:true,antialias:false,alpha:true,powerPreference:'low-power'});let U={},ok=false;
const wipe=document.createElement('canvas');wipe.width=116;wipe.height=250;const wg=wipe.getContext('2d');let wiped=true;
function setup(){if(!gl)return;const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},P=gl.createProgram();
 gl.attachShader(P,mk(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);
 if(!gl.getProgramParameter(P,gl.LINK_STATUS)){console.log('MIST',gl.getProgramInfoLog(P));return}
 gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 for(const k of['S','T','E','G','M','Q','K'])U[k]=gl.getUniformLocation(P,k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);ok=true;wiped=true}
GL.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});GL.addEventListener('webglcontextrestored',setup);setup();
let V={},m=null,raf=0;
/* m = one opening. p = part of the bytes that is here (the page gives it), ready = let people in */
function begin(o){const prog={start:o.from||0};wg.fillStyle='#000';wg.fillRect(0,0,wipe.width,wipe.height);wiped=true;const s=prog.start||0;
 m={home:!o.wait,hold:!!o.hold,seen:P,seenAt:0,t0:performance.now(),last:0,at:s,pos:[...STONE[s]],hop:null,wait:0,edge:STONE[s][1]+85,G:1,glow:STONE.map((q,i)=>i<s?.6:0),end:0,seat:false,melt:SET_[WI].M};
 if(calm.matches){m.pos=[...SEAT];m.seat=true;m.at=8}cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}
const ease=t=>t*t*(3-2*t);
function frame(now){raf=requestAnimationFrame(frame);const t=(now-m.t0)/1000,dt=Math.min(.05,Math.max(0,t-m.last));m.last=t;if(P>m.seen+.002){m.seen=P;m.seenAt=t}const p=P,ready=m.home&&!m.hold&&(P>=1||t>=CAP||t-m.seenAt>=STALL);
 if(ready&&!m.end)m.end=t;
 let sq=1+.025*Math.sin(t*2.6),rot=0,expr='open';
 if(!m.hop&&!m.seat&&t>m.wait){const want=Math.min(7,Math.floor(p*8));let to=-1,len=.48;
  if(m.end){to=m.at>=5?8:Math.min(6,m.at+2);len=to===8?.62:.34}else if(want>m.at)to=want-m.at>2?m.at+2:m.at+1;
  if(to>=0)m.hop={a:[...m.pos],b:to===8?SEAT:STONE[to],to,t,len}}
 if(m.hop){const h=m.hop,u=Math.min(1,(t-h.t)/h.len),e=ease(u),up=(h.to===8?150:62-26*(1553-h.b[1])/470)*4*u*(1-u);m.pos=[h.a[0]+(h.b[0]-h.a[0])*e,h.a[1]+(h.b[1]-h.a[1])*e-up];expr='happy';rot=(h.b[0]-h.a[0])*.0012*Math.sin(u*Math.PI);sq=1+.16*Math.sin(u*Math.PI)-.14*Math.exp(-Math.pow((u-.03)/.06,2));
  if(u>=1){for(let i=m.at;i<Math.min(8,h.to);i++)m.lit=i+1;m.at=h.to;m.pos=[...h.b];m.hop=null;m.wait=t+(m.end?0:.07);m.land=t;if(h.to===8)m.seat=true}}
 else if(m.land&&t-m.land<.22)sq=1-.13*Math.sin((t-m.land)/.22*Math.PI);
 if(m.seat)expr='happy';
 const fly=m.hop?m.hop.b[1]:m.pos[1],goal=m.end?-700:p>.86?1000-(p-.86)/.14*500:fly-15;m.edge+=(goal-m.edge)*(1-Math.exp(-dt*(m.end?2.6:2.4)));
 if(m.end)m.G=Math.max(0,1-ease(Math.min(1,(t-m.end)/(calm.matches?.3:1.05))));
 m.glow=m.glow.map((g,i)=>{const w=m.seat||m.end&&t-m.end>.5?0:i<(m.lit||0)?.75:i===m.at&&!m.hop?1:g;return g+(w-g)*(1-Math.exp(-dt*(w?7:3)))});
 mist(t);flame(t,sq,rot,expr);
 if(m.seat&&m.G===0&&Math.max(...m.glow)<.01){if(ok){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}GL.style.display='none'}
 if(m.seat&&m.G===0&&!m.told){m.told=1;const l=cbs;cbs=[];for(const f of l)try{f()}catch(e){setTimeout(()=>{throw e})}}}
function mist(t){const c=GL;if(!ok){c.style.cssText=`background:linear-gradient(rgba(255,226,200,.1) 25%,rgba(252,234,216,.7) 38%,rgba(252,234,216,.65) ${m.edge/20-9}%,transparent ${m.edge/20+9}%);opacity:${m.G}`;return}
 if(m.G===0&&Math.max(...m.glow)<.01)return;if(c.style.display)c.style.display='';if(c.width!==V.gw||c.height!==V.gh){c.width=V.gw;c.height=V.gh}gl.viewport(0,0,c.width,c.height);
 if(wiped){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,wipe);wiped=false}
 gl.uniform2f(U.S,c.width,c.height);gl.uniform1f(U.T,t+20);gl.uniform1f(U.E,m.edge);gl.uniform1f(U.G,m.G);gl.uniform1f(U.K,SET_[WI].K);gl.uniform3f(U.M,m.pos[0],m.pos[1]-30,m.melt);gl.uniform3fv(U.Q,STONE.flatMap(([x,y],i)=>[x,y+4,WI?0:m.glow[i]]));gl.drawArrays(gl.TRIANGLES,0,3)}
function flame(t,sq,rot,expr){const c=EM,d=V.d,bw=Math.round(400*V.k*d),bh=Math.round(400*V.k*d);if(c.width!==bw){c.width=bw;c.height=bh;c.style.width=bw/d+'px';c.style.height=bh/d+'px'}
 c.style.transform=`translate3d(${m.pos[0]*V.k-bw/d/2}px,${m.pos[1]*V.q-bh/d*.76}px,0)`;const g=c.getContext('2d');g.clearRect(0,0,bw,bh);const bt=t%4.3;
 draw(g,{x:bw/2,y:bh*.76,r:sizeAt(m.hop?m.hop.a[1]+(m.hop.b[1]-m.hop.a[1])*ease(Math.min(1,(t-m.hop.t)/m.hop.len)):m.pos[1])*V.k*d,t,sq,rot,expr,small:1,still:calm.matches,blink:bt<.16?Math.abs(bt/.08-1):1,lx:.7*Math.sin(t*.9),ly:m.seat?0:-.35})}
/* a finger wipes the mist away. A tap that does not move is a tap */
function rub(a,b){wg.strokeStyle='#fff';wg.lineCap='round';wg.lineWidth=17;wg.shadowColor='#fff';wg.shadowBlur=7;wg.beginPath();{const u=wipe.width/924,v=wipe.height/2000;wg.moveTo(a[0]*u,a[1]*v);wg.lineTo(b[0]*u+.01,b[1]*v)};wg.stroke();wiped=true}

const lay=()=>{const w=on.offsetWidth,h=on.offsetHeight;V={k:w/924,q:h/2000,d:Math.min(2.5,devicePixelRatio||1),gw:Math.max(1,Math.round(Math.min(400,w))),gh:Math.max(1,Math.round(Math.min(400,w)*h/w||1))}};
const listen=(e,n,f)=>{e.addEventListener(n,f,{passive:true});off.push(()=>e.removeEventListener(n,f))};
let from=null;const at=e=>{const b=on.getBoundingClientRect();return[(e.clientX-b.left)/b.width*924,(e.clientY-b.top)/b.height*2000]};
function stop(){cancelAnimationFrame(raf);off.forEach(f=>f());off=[];GL.remove();EM.remove();cbs=[];m=null;on=null}
return{low:'',
 start(o){if(on)stop();on=o.on;WI=o.wide?1:0;({S:STONE,T:SEAT,R:R0}=SET_[WI]);[wipe.width,wipe.height]=SET_[WI].W;draw=o.flame||draw;P=0;on.append(GL,EM);GL.style.display='';lay();listen(window,'resize',lay);
  listen(on,'pointerdown',e=>{from=at(e)});listen(window,'pointermove',e=>{if(!from||!m)return;for(const q of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]){const b=at(q);if(Math.hypot(b[0]-from[0],b[1]-from[1])*V.k<9)continue;rub(from,b);from=b}});for(const n of['pointerup','pointercancel'])listen(window,n,()=>{from=null});begin(o)},
 home(){if(m)m.home=true},release(){if(m)m.hold=false},progress(p){P=Math.max(P,Math.min(1,+p||0))},done(f){m&&!m.told?cbs.push(f):f()},stop,get on(){return !!m&&!m.told}}})();
return mist_})();
/* The meadow Home on phones (29 Dec 2026). A tap on a thing plays its film, the thing unfolds into its choices, a choice opens the page Happember already has.
   Built by build.py from: places.json (what can be tapped where), ember.js (the flame, until the app's own drawing is there), board.js (the story on the news board), daily.js + dayfaces.js (postcard and film of the day), the mist, and this file.
   A new film: enc.sh, then its areas in places.json, then build.py. Nothing else has to change. */
const $=i=>document.getElementById(i),B=document.body,calm=matchMedia('(prefers-reduced-motion:reduce)'),LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const now_=()=>performance.now()/1000,nap=ms=>new Promise(r=>setTimeout(r,ms)),DIR='mdw/';/*WID*/let A=AR_[setOf(KIND)],HOME=PL.home.list;
const el=(t,c,p,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;if(p)p.append(e);return e};
const btn=(c,p,h,f)=>{const b=el('button',c,p,h);b.type='button';b.onclick=f;return b};
/* ---------- the layers ---------- */
const M=$('mdw');M.classList.add('up');M.setAttribute('role','region');M.setAttribute('aria-label','Accueil');
const ST=el('div','m-st',M);let top_=el('img','on',ST),under=el('img','off',ST);/* until the postcard and the film of the day are laid on, this small piece keeps Home from showing two blank cards */const P0=el('img','m-p0',ST);P0.alt='';P0.onerror=()=>P0.remove();P0.src=/*WID*/WD(/*PCD*/'home-day2.webp');const vids=[0,1].map(()=>{const v=el('video','off',ST);v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.disablePictureInPicture=true;v.setAttribute('aria-hidden','true');v.tabIndex=-1;return v});let [vid,spare]=vids;
const em=el('canvas','m-em',ST),HOT=el('div','m-hots',ST);em.setAttribute('aria-hidden','true');let eg=em.getContext('2d');
const DIM=el('div','m-dim',M);DIM.setAttribute('aria-hidden','true');
const LOGO=el('div','m-logo',M,'<span class="hb">happ<b>ember</b></span>');
const HEAVY=btn('m-heavy',M,'C’est une journée difficile',()=>leave(()=>happyFind.go('heavy')));HEAVY.hidden=true;
const SAY=el('div','m-say',M);SAY.setAttribute('role','status');
/* these two stand on every page */
const BAR=el('div','m-bar');BAR.id='mdwB';const BACK=btn('m-back',BAR,'<svg width="11" height="18" viewBox="0 0 11 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 2 2 9l7 7"/></svg>Retour',()=>back()),MENU=btn('m-menu',BAR,`<img src="${DIR}menu-fr.webp" alt="" width="468" height="240"><img src="${DIR}menu-0-fr.webp" alt="" width="468" height="240">`,()=>openMap());const MH=el('canvas',null,MENU);MH.width=468;MH.height=240;MH.setAttribute('aria-hidden','true');let mhT=0;/*MDF*/const menuHer=()=>{const need=hat()||!!mine();MENU.classList.toggle('own',need);if(!need)return;const g=MH.getContext('2d');g.clearRect(0,0,468,240);her(g,{x:94,y:158,r:39,t:0,sq:1,rot:0,lx:0,ly:0,lean:0,blink:1,expr:'open',still:true})};
MENU.setAttribute('aria-label','Menu, un plan de la prairie');MENU.setAttribute('aria-haspopup','dialog');
/* the map */
const MAP=el('div','m-map');MAP.id='mdwM';MAP.setAttribute('role','dialog');MAP.setAttribute('aria-modal','true');MAP.setAttribute('aria-label','Plan de la prairie');MAP.innerHTML='<i></i><div class="m-sheet"><div class="t"></div><div class="b"></div><canvas aria-hidden="true"></canvas></div>';
const SH=MAP.querySelector('.m-sheet'),me=SH.querySelector('canvas'),CLOSE=btn('m-close',MAP,`<img src="${DIR}close-fr.webp" alt="" width="468" height="240">`,()=>shut());CLOSE.setAttribute('aria-label','Fermer le plan');MAP.firstChild.onclick=()=>shut();
/* something new from your people: a slip of paper beside Close, on the map only. The meadow itself stays free of it until the alerts have their own look there */const NOTE=btn('m-note',MAP,'',async()=>{await shutG();openNote()});NOTE.hidden=true;
/* what your people left you */
const NS=el('div','m-ns');NS.id='mdwN';NS.setAttribute('role','dialog');NS.setAttribute('aria-modal','true');NS.setAttribute('aria-label','Pour vous');NS.innerHTML='<i></i><div class="m-np"><h2>Pour vous</h2></div>';NS.firstChild.onclick=()=>shut();const NP=NS.lastChild;btn('m-nx',NP,'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',()=>shut()).setAttribute('aria-label','Fermer');
/* something new from your people flies over the meadow: letter kites on Ember's string (kites.js, made by the thread "Design alerts that fit the meadow"). They are drawn on her canvas; the buttons lie on top of them */
const K=/*WID*/wideKites(kites,{src:n=>`${DIR}kite-${n}.webp`,font:'"Schibsted Grotesk",system-ui,sans-serif',more:n=>(n)+' de plus'}),KT=el('div','m-hots m-kt',ST);
/*WTG: the games that wait for you (Manu, 30 Dec). A kite is tied to the games table, on Home and at the table, and it stays until you have played.
   A game waits when it is your move AND a friend has done something in it. After a quiet week the kite goes; the game stays in its list */
const WL=el('div','m-wait',ST),WKI=new Image();let wKey='',wFake=null,wT=0;WKI.onload=()=>{wKey='';waitShow()};
/* per kite: middle x, middle y and width of its paper, then where its string is tied, as shares of the picture. p = upright pictures, w = wide */
const WAT={p:{home:[.548,.398,.205,.628,.455],play:[.830,.712,.200,.700,.750],draw:[.169,.186,.236,.159,.268],guess:[.577,.178,.205,.551,.258],puzzle:[.500,.450,.205,.600,.490],imposter:[.846,.500,.230,.862,.565],hide:[.140,.500,.205,.180,.565],clap:[.820,.348,.190,.775,.412],wake:[.06,.348,.190,.13,.412]},
 w:{home:[.504,.505,.089,.567,.591],play:[.604,.688,.075,.567,.757],draw:[.149,.183,.078,.206,.243],guess:[.799,.147,.072,.752,.183],puzzle:[.364,.442,.072,.406,.478],imposter:[.874,.405,.078,.818,.477],hide:[.118,.517,.072,.182,.589],clap:[.560,.235,.070,.615,.330],wake:[.298,.306,.070,.353,.401]}};
function waits(){const L=[];if(wFake)return wFake;if(!ready)return L;
 const WK=6048e5,t_=t=>t?Date.parse(t)||+t||0:0,friend=s=>!!s&&!s.me&&!s.ember&&!s.gone&&!s.quiet&&!!s.name,seat=(g,i)=>g.seats.find(s=>s.s===i),old=(g,now)=>!!g.done||now-t_(g.at)>WK,add=(k,g,s,word)=>L.push({k,id:g.id,name:s.name,word,at:t_(g.at)});
 /* a puzzle: a piece of mine is not full, and a friend laid pieces or began it for me */
 try{const T=happyTwo;for(const g of T.games){if(old(g,Date.now()))continue;const me=T.me(g),mine=g.parts.filter(p=>p.s===me);if(!mine.length||mine.every(p=>p.l===T.FULL))continue;
   const p=g.parts.filter(p=>p.by!=null&&p.by!==me&&p.l&&friend(seat(g,p.by))).sort((a,b)=>t_(b.at)-t_(a.at))[0];if(p)add('puzzle',g,seat(g,p.by),'played');else if(!g.mine){const m=g.seats.find(s=>s.maker&&friend(s));if(m)add('puzzle',g,m,'started')}}}catch(e){console.warn(e)}
 /* a drawing: my part of the paper is not drawn, or I have not guessed the picture */
 try{const D=happyDraw;for(const g of D.games){if(g.kind!=='paper'&&g.kind!=='guess'||old(g,Date.now())||g.draft||g.dead||g.late||g.art)continue;const me=D.me(g),m=g.seats.find(s=>s.maker&&friend(s));
   if(g.kind==='guess'){if(!g.mine&&m&&!D.over(D.quiz(g)))add('guess',g,m,'drew');continue}
   if(!g.parts.some(p=>p.s===me&&!p.done)||g.parts.some(p=>p.by===me&&p.done))continue;
   const p=g.parts.filter(p=>p.done&&p.by!=null&&p.by!==me&&friend(seat(g,p.by))).sort((a,b)=>t_(b.at)-t_(a.at))[0];if(p)add('draw',g,seat(g,p.by),'played');else if(!g.mine&&m)add('draw',g,m,'started')}}catch(e){console.warn(e)}
 /* Imposter and Hide Ember know themselves whose move it is. A friend who was only asked and never came is no friend at the table */
 try{const A=happyRing,now=A.now0();for(const g of A.games){const K=A.kind(g.kind);if(!K||!K.mine||g.door||old(g,now)||!K.mine(g))continue;const F=g.seats.filter(s=>friend(s)&&(s.here||s.maker));if(!F.length)continue;const m=F.find(s=>s.maker),first=g.rounds.length<2;
   add(g.kind==='fire'?'imposter':g.kind,g,m||F[0],first?m?'started':'joined':'played')}}catch(e){console.warn(e)}
 /*GTB: news that asks no move of you (a puzzle is finished, your guess counts) shows at the table too, until you have looked */
 for(const x of gNews){const id=String(x.id).slice(1);if(L.some(q=>q.id===id))continue;const find=T=>{try{return T.games.find(g=>g.id===id)}catch(e){return null}},d=find(window.happyDraw),g=d||find(window.happyTwo);if(!g)continue;
  L.push({k:!d?'puzzle':d.kind==='guess'?'guess':d.kind==='fire'?'imposter':d.kind==='hide'?'hide':d.kind==='clap'?'clap':d.kind==='sun'||d.kind==='owl'?'wake':'draw',id,name:x.name,word:x.t==='u'?'played':x.t==='q'?'drew':'started',at:x.at})}
 return L.sort((a,b)=>b.at-a.at)}
function waitTable(){history.pushState({mdw:'play',d:1},'',location.href);history.pushState({mdw:'table',d:2},'',location.href);seen.play=seen.table=1;snap('table')}
const wOpen=id=>{if(!busy)leave(()=>happyTwo.go(id))};
/*MDL*/const said_=(w,n)=>w==='started'?`${n} a commencé`:w==='joined'?`${n} est là`:w==='drew'?`${n} a dessiné`:`${n} a joué`;
function waitShow(){const home=at==='home',out=home||at==='play'/* Home and the Play view show the table from outside: one kite for all */,ok=ready&&(out||at==='table')&&on()&&!busy&&!film&&!misty&&!ghost&&!quietDay()&&!isAway()&&!!WKI.naturalWidth&&!!R_;
 if(!ok){if(wKey!=='off'){wKey='off';WL.replaceChildren()}return}
 const A=waits(),Q=[];
 if(out){const B=A,n=B.length;
  if(n)Q.push({k:at,name:n>1?(n)+' parties':B[0].name,label:n>1?`${n} parties vous attendent. Aller à la table de jeux`:`Une partie avec ${B[0].name} vous attend`,go:n>1?()=>{if(!busy)home?waitTable():enter('table')}:()=>wOpen(B[0].id)})}
 else for(const k of['draw','guess','puzzle','imposter','hide','clap','wake']){const G=A.filter(q=>q.k===k);if(G.length){const q=G[0],tag=G.length>1?`${G.length} parties`:/*MDL*/said_(q.word,q.name.length>10?q.name.slice(0,9).trimEnd()+'…':q.name);Q.push({k,name:q.name,tag,label:`${tag}. Jouer`,go:()=>wOpen(q.id)})}}
 const W=R_.w,Hh=R_.h,key=JSON.stringify([at,KIND,W|0,Hh|0,R_.x|0,R_.y|0,R_.W,Q.map(q=>[q.k,q.name,q.tag,q.label])]);if(key===wKey){/* the same kites: only what a tap opens may be new */[...WL.querySelectorAll('.m-wb')].forEach((b,i)=>b.onclick=Q[i].go);return}
 wKey=key;const head=(home?LOGO:BACK).getBoundingClientRect().bottom,top0=(head>20&&head<170?head:62)+6-R_.y,vw=R_.W;
 WL.replaceChildren(...Q.map((q,i)=>wKite(q,i,W,Hh,top0,vw)))}
function wKite(q,i,W,Hh,top0,vw){const P=WAT[KIND==='w'?'w':'p'][q.k],tx=P[3]*W,ty=P[4]*Hh,fs=vw>600?18:W<360?13:15,th=q.tag?fs+13:0,/* a short screen cuts the top of the picture: the kite under the bar gets smaller, so that the name of its game stays free */w=P[2]*W*Math.max(.7,1-Math.max(0,top0+P[2]*W*.44+th-P[1]*Hh)/(P[2]*W*1.2)),font='"Schibsted Grotesk",system-ui,sans-serif';
 let cx=Math.max(w*.56-R_.x,Math.min(vw-w*.56-R_.x,P[0]*W)),cy=Math.max(P[1]*Hh,top0+w*.44+th);
 const x0=Math.min(cx-w*.62,tx-w*.22),x1=Math.max(cx+w*.62,tx+w*.22),y0=cy-w*.55,y1=Math.max(cy+w*.9,ty+w*.22),bw=x1-x0,bh=y1-y0,d=Math.min(2.5,devicePixelRatio||1);
 const box=el('div','m-wk');Object.assign(box.style,{left:x0+'px',top:y0+'px',width:bw+'px',height:bh+'px',transformOrigin:`${tx-x0}px ${ty-y0}px`,animationDelay:`0s,${-i*1.3}s`});
 const c=el('canvas',null,box);c.width=Math.round(bw*d);c.height=Math.round(bh*d);c.setAttribute('aria-hidden','true');
 const paint=()=>{const g=c.getContext('2d'),s=w/350;g.setTransform(d,0,0,d,-x0*d,-y0*d);g.clearRect(x0,y0,bw,bh);g.lineCap=g.lineJoin='round';
  const r=(i%2?.09:-.08),co=Math.cos(r),si=Math.sin(r),pt=(x,y)=>[cx+(x*co-y*si)*s,cy+(x*si+y*co)*s],bow=(x,y,k,col)=>{g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=col;for(const e of[-1,1]){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(e*8,-9,e*18,-10);g.quadraticCurveTo(e*21,0,e*17,11);g.quadraticCurveTo(e*8,7,0,0);g.fill()}g.beginPath();g.arc(0,0,4,0,7);g.fill();g.restore()};
  const a=pt(28,90);for(const[col,lw]of[['rgba(60,30,30,.35)',2.6],['#FFF8E8',1.5]]){g.strokeStyle=col;g.lineWidth=lw*Math.max(1,w/80);g.beginPath();g.moveTo(...a);g.quadraticCurveTo((a[0]+tx)/2-w*.12*(tx>a[0]?1:-1),(a[1]+ty)/2+w*.1,tx,ty);g.stroke()}bow(tx,ty,w/150,'#D8442C');
  const T=pt(-131,91),N=[];for(let j=0;j<=16;j++){const f=j/16;N.push([T[0]+s*f*26*Math.sin(f*5.2)-s*12*f,T[1]+138*s*f])}g.strokeStyle='#FFF8E8';g.lineWidth=Math.max(1.2,3.4*s);g.beginPath();N.forEach((v,j)=>j?g.lineTo(...v):g.moveTo(...v));g.stroke();bow(...N[7],s*1.4,'#F0AE2B');bow(...N[15],s*1.4,'#2F6FB0');
  g.translate(cx,cy);g.rotate(r);g.scale(s,s);g.shadowColor='rgba(20,20,20,.35)';g.shadowBlur=10*d;g.shadowOffsetY=8*d;g.drawImage(WKI,-175,-150,350,300);g.shadowColor='transparent';g.fillStyle='#D8442C';for(const x of[28,-131]){g.beginPath();g.arc(x,90,7,0,7);g.fill()}
  let z=q.name.length>4?52:q.name.length>3?60:68,n=String(q.name);const fit=()=>{g.font=`800 ${z}px ${font}`;return g.measureText(n).width};let v=fit();if(v>200){z=Math.max(36,z*200/v);v=fit();while(v>200&&n.length>2){n=n.replace(/…$/,'').slice(0,-1).trimEnd()+'…';v=fit()}}
  g.fillStyle='#2A2350';g.textAlign='center';g.textBaseline='middle';g.fillText(n,0,59)};
 paint();document.fonts&&document.fonts.load(`800 40px "Schibsted Grotesk"`).then(paint,()=>{});
 const b=btn('m-wb',box,null,q.go),hw=Math.max(48,w*1.04),hh=Math.max(48,w*.82);b.setAttribute('aria-label',q.label);
 Object.assign(b.style,{left:cx-hw/2-x0+'px',top:cy-w*.42-th-y0+'px',width:hw+'px',height:hh+th+'px'});
 if(q.tag){const t=el('span',null,b);t.textContent=q.tag;t.style.fontSize=fs+'px';const m=paint.g||(paint.g=document.createElement('canvas').getContext('2d'));m.font=`700 ${fs}px ${font}`;const tw=m.measureText(q.tag).width+22,tl=Math.max(6-R_.x,Math.min(vw-6-tw-R_.x,cx-tw/2));Object.assign(t.style,{left:tl-(cx-hw/2)+'px',width:tw+'px',height:th-2+'px',lineHeight:th-2+'px'})}
 return box}
/* a week passes, a turn comes in while the app lies open */setInterval(()=>{if(!document.hidden&&performance.now()-wT>900){wT=performance.now();waitShow()}},1000);
addEventListener('resize',()=>setTimeout(waitShow,300));WKI.src=DIR+'kite-letter.webp';


/*OBK: the Menu on the pages where you choose a game. It stands in the game's own window, so whatever lies over Back lies over it too */
let pm=null,pmQ=0,pmE=null;
const pmPick=e=>{let p=null;for(const x of e.querySelectorAll('.jg-pg'))if(!x.hidden)p=x;return !!p&&/(^| )jg-p-tw-(games|kind|old)( |$)/.test(p.className)};
function pmSync(){const e=pmE;if(!e)return;const want=R.classList.contains('mdw')&&R.classList.contains('pet-on')&&pmPick(e);
 if(want){if(!pm){pm=btn('pet-m',null,'<img alt="" width="468" height="240"><canvas width="468" height="240" aria-hidden="true"></canvas>',()=>{if(!MAP.classList.contains('on'))openMap()});pm.setAttribute('aria-label',MENU.getAttribute('aria-label'));pm.setAttribute('aria-haspopup','dialog')}
  if(!pm.isConnected)e.querySelector('.pet-s').after(pm);
  if(!e.classList.contains('pick')){/* the same paper as on every page, with your own Ember on it */menuHer();const own=MENU.classList.contains('own'),i=pm.firstChild,c=pm.lastChild,g=c.getContext('2d'),src=MENU.querySelectorAll('img')[own?1:0].getAttribute('src');if(i.getAttribute('src')!==src)i.src=src;g.clearRect(0,0,468,240);if(own)g.drawImage(MH,0,0)}}
 if(e.classList.contains('pick')!==want)e.classList.toggle('pick',want);R.classList.toggle('mdw-pick',want)}
new MutationObserver(()=>{if(!R.classList.contains('pet-on')){if(pmE)pmE.classList.remove('pick');R.classList.remove('mdw-pick');return}
 const e=document.querySelector('.emb-pet');if(e&&e!==pmE){pmE=e;new MutationObserver(()=>{if(!pmQ)pmQ=requestAnimationFrame(()=>{pmQ=0;pmSync()})}).observe(e,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']})}pmSync()}).observe(R,{attributes:true,attributeFilter:['class']});
/* a place picked on the map: first the game closes, with all its steps of Back */
const shutG=async()=>{await shut();const E=window.happyEmber,p=E&&E.pet;if(!p||!R.classList.contains('pet-on'))return;p.fs=0;
 await new Promise(r=>{let n=0;const f=()=>{if(!n++){removeEventListener('popstate',f);r()}};addEventListener('popstate',f);mute=1;setTimeout(()=>{mute=0;f()},700);E.closePet()});mute=0;
 for(let i=0;i<60&&(R.classList.contains('pet-on')||R.classList.contains('mdw-tr')||busy);i++)await nap(50)};
/*OBK end*/
const put=()=>B.append(BAR,NS,MAP);document.readyState==='loading'?document.addEventListener('DOMContentLoaded',put,{once:true}):put();
/* ---------- state ---------- */
let at='home',here='home',busy=0,run=0,R_={},film=null,tail=null,joy=0,look=[0,0],misty=0,ready=0,mute=0,leaving=0,pg=null,gulp=0;
const TR={},BD={},FA={},seen={},clip={};
const on=()=>R.classList.contains('mdw')&&(R.classList.contains('ld-open')||R.classList.contains('mdw-go')),quietDay=()=>{const l=$('ld');return !!l&&l.classList.contains('gdt-hv')};
const over=()=>/\b(fl-open|pet-on|rd-on|bk-on|ln-on|jar-open|fru-open)\b/.test(R.className);
/* ---------- Ember: the app's own drawing with each person's look; before the app is there, the plain flame ---------- */
const eo=document.createElement('canvas'),oq=eo.getContext('2d'),ea=document.createElement('canvas');
const lookNow=()=>{try{const s=window.happyEmber&&happyEmber.state&&happyEmber.state();return s&&s.look||''}catch(e){return''}};let LK='',lkAt=0;
const mine=()=>{const n=performance.now();if(n-lkAt>1200){lkAt=n;LK=lookNow()}return LK&&LK!=='santa'?LK:''},hat=()=>!!(window.happyXmas&&happyXmas());
function her(g,q){const k=mine();if(!k)return ember(g,{...q,hat:hat(),small:1});
 const r=q.r,s=Math.ceil(r*9);if(ea.width!==s){ea.width=ea.height=s}happyEmber.art(ea,[k],{x:s/2,y:s*.68,r,expr:q.expr==='happy'?'happy':'open',lx:q.lx,t:q.t});
 g.save();g.translate(q.x,q.y);g.rotate(q.rot||0);g.scale(1/Math.sqrt(q.sq||1),q.sq||1);g.drawImage(ea,-s/2,-(s*.68+r*.92));g.restore()}
/* she stands in one place only: when her own sheet, the cabin or a tip has her, she is not in the meadow */
let away=0,awAt=0;const isAway=()=>{/*TRV*/if(R.classList.contains('mdw-tr')&&!R.classList.contains('ld-open'))return 1;const n=performance.now();if(n-awAt>90){awAt=n;const E=window.happyEmber;away=E&&!misty&&!film&&on()?((E.seat||{}).k||'home')!=='home':0;R.classList.toggle('mdw-her',!away&&on()&&!quietDay())}return away||quietDay()};
function drawHer(T,f,W,H){
 const a=T.f[f];if(!a||isAway())return null;const b=T.f[Math.max(0,f-2)]||a,c=T.f[Math.min(T.n,f+2)]||a,[x,y,r,sq,rot,m]=a,rr=r*W,now=now_(),mv=film?1:0,P=T.f[Math.max(0,f-7)]||a,Q=T.f[Math.min(T.n,f+7)]||a,hop=mv&&Math.hypot(Q[0]-P[0],(Q[1]-P[1])/A)>a[2]*.9;
 look[0]+=(Math.max(-1,Math.min(1,(c[0]-b[0])*28))*mv-look[0])*.25;look[1]+=(Math.max(-1,Math.min(1,(c[1]-b[1])*40))*mv-look[1])*.25;
 const wait=busy&&!film&&!tail,bt=now%4.3,/* she looks after her kites, and now and then at you *//*WID*/ho=!mv&&!wait&&hvLook(x,y),kl=!ho&&!mv&&here==='home'&&now%9<5.5&&K.look,q={r:rr,t:now,sq:wait?sq*(1-.07*Math.abs(Math.sin(now*7))):sq,rot,lx:ho?ho[0]:kl?kl[0]*.8:look[0]||.18*Math.sin(now*.5)*(1-mv),ly:ho?ho[1]:kl?kl[1]*.8:look[1],lean:-look[0]*.6*mv,blink:bt<.16&&!mv?Math.abs(bt/.08-1):1,expr:hop||wait||now<joy?'happy':'open',still:calm.matches};
 const bw=Math.ceil(rr*7.4),bh=Math.ceil(rr*7.6),X=Math.round(x*W-bw/2),Y=Math.round(y*H-rr*5.6),box=[Math.max(0,X),Math.max(0,Y),Math.min(W,X+bw),Math.min(H,Y+bh)];
 if(!m||!T.i){her(eg,{...q,x:x*W,y:y*H});return box}
 const k=T.mk[m-1],n=m-1;if(eo.width!==bw||eo.height!==bh){eo.width=bw;eo.height=bh}else oq.clearRect(0,0,bw,bh);
 her(oq,{...q,x:x*W-X,y:y*H-Y});oq.save();oq.globalCompositeOperation='destination-out';oq.drawImage(T.i,n%12*96,Math.floor(n/12)*T.th,96,T.th,k[0]*W-X,k[1]*H-Y,(k[2]-k[0])*W,(k[3]-k[1])*H);oq.restore();eg.drawImage(eo,X,Y);return box}
/* where she is on the screen, for the app (her sheet opens from there, a tap on her is a tap on her) */
const spot=()=>here==='home'?TR.play&&[TR.play,0]:PL[here].her===0?null:TR[here]?[TR[here],TR[here].n]:null;
function seat(){const s=spot(),a=s?s[0].f[s[1]]:[.38449,.39236,.02904],r=a[2]*R_.w;return{x:R_.x+a[0]*R_.w,y:R_.y+a[1]*R_.h-r*.92,r:Math.max(8,r),k:'home'}}
/* on the pages she stands on the map button, she holds the menu */
const PERCH={x:-60,y:20,r:9.4,k:'bar'};let pAt=0;function perch(){if(first())return feedSeat();const n=performance.now();if(n-pAt>60){pAt=n;const b=MENU.getBoundingClientRect();if(b.width){PERCH.x=b.left+b.width*.2;PERCH.y=b.top+b.height*.66;PERCH.r=b.width*.083}}return{...PERCH}}
/* ---------- the board: each person's own next good news with a photo, unseen first ---------- */
let NEWS=[],nw=0,rolls=0,idle=0;const plain=t=>String(t||'').replace(/\*/g,'');
const mk=s=>({id:s.s,w:s.w,kick:/*MDL*/'Bonne nouvelle · '+({animals:'Animaux',nature:'Nature',ideas:'Idées',people:'Personnes'}[s.k]||s.k),h:s.h,p:s.p,at:s.at,img:`${DIR}news/${s.s}.webp`});
function deck(){let O=[];try{O=window.happyFeed?happyFeed.order.filter(f=>f.k==='story').map(f=>f.w):JSON.parse(LS.get('happy.mdw.b')||'[]')}catch(e){}
 const by=Object.fromEntries(STORY.map(s=>[s.w,s])),L=[...O.filter(w=>by[w]),...STORY.map(s=>s.w)].filter((w,i,a)=>a.indexOf(w)===i).slice(0,6).map(w=>mk(by[w]));if(window.happyFeed)LS.set('happy.mdw.b',JSON.stringify(L.map(x=>x.w)));return L}
const poster=(id,f,W,H,pv)=>{const Q=BD[id],a=Q&&Q[f];if(!a)return;const fl=PL[id].flat,u=fl&&id==='news'?Math.max(0,Math.min(1,(f-fl[0])/(fl[1]-fl[0]))):0;board.draw(eg,W,H,a,{k:u*u*(3-2*u),r:id==='news'&&f<75?14:38,prev:pv!=null?Q[Math.max(0,f-pv)]:null})};
const spoken=()=>{const s=board.story,b=HOT.querySelector('[data-id=news]');if(s&&b)b.setAttribute('aria-label','Bonne nouvelle : '+(plain(s.h)))};
function turn(now){const free=at==='home'&&!busy&&!misty&&!document.hidden&&!MAP.classList.contains('on')&&!NS.classList.contains('on')&&!over();
 if(rolls){const u=Math.min(1,(now-rolls)/1100),e=u<.5?4*u*u*u:1-(-2*u+2)**3/2;board.roll(NEWS[nw].id,u>=1?1:e);if(u>=1){rolls=0;idle=now;fresh=0;spoken();const n=NEWS[(nw+1)%NEWS.length];board.add(n)}return}
 if(!free||calm.matches||!board.cur||NEWS.length<2){idle=now;return}
 if(now-idle>5200){const n=(nw+1)%NEWS.length;if(board.has(NEWS[n].id)){nw=n;rolls=now}else{board.add(NEWS[n]);idle=now-3600}}}
/* ---------- the postcard and the film of the day ---------- */
async function dayThings(){let c=null,f=null;try{if(window.happyPostcard)c=happyPostcard.current().img||/*PCD*/'img/home/sunrise.jpg';if(window.happyTonight){const x=happyTonight.pick();f=x&&(x.type==='book'?{type:'book',t:x.t,a:x.b&&x.b.a,c:x.b&&x.b.c,x:x.b&&x.b.x}:{type:'film',t:x.t,mood:x.f&&x.f.mo||'lift'})}}catch(e){}
 if(c||f)LS.set('happy.mdw.d',JSON.stringify({c,f,d:new Date().toDateString()}));else try{const o=JSON.parse(LS.get('happy.mdw.d'));if(o&&o.d===new Date().toDateString()){c=o.c;f=o.f}}catch(e){}
 if(!c&&!f)return false;let nw_=null;try{nw_=window.happyNews&&happyNews.top}catch(e){}const key=JSON.stringify([c,f,nw_&&nw_.t]);if(dayThings.k===key)return true;const i=new Image();if(c){/*PCD*/const show=async u=>{i.src=u;await i.decode().catch(()=>{})};let u=c;if(/^https?:/.test(c)){const get=o=>fetch(c,o).then(r=>r.ok?r.blob():null,()=>null),b=await get()||await get({cache:'reload'});u=b?URL.createObjectURL(b):''}if(u)await show(u);if(!i.naturalWidth)await show('img/home/sunrise.jpg')}
 await Promise.all([500,700,800].map(w=>document.fonts.load(w+' 40px "Schibsted Grotesk"'))).catch(()=>{});const ld=u=>new Promise(r=>{if(!u)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u}),[sp,sg]=await Promise.all([ld(/*PCD*/'img/icon-192.png'),ld(nw_&&nw_.img)]);daily.set(dayFaces({names:{news:'Nouveautés',card:'Carte postale',film:'Ce soir',saved:'Enregistré'},card:c&&i.naturalWidth?i:null,film:f,stamp:sp,story:nw_?{t:nw_.t,img:sg}:null}));dayThings.k=key;dayThings.card=!!(c&&i.naturalWidth);/*TDC*/dayThings.film=!!f;await bakes();return true}
/* the films have white faces there. dayOn lays the things of the day on them; for Home it is done once, into a picture of our own */
const dayOn=(g,W,H,id,f)=>{const F=FA[id];if(!F||!daily.ok||!dayThings.k)return;daily.film(F.j,F.i);daily.at(g,W,H,f)};
/*TDC START: the cards of the day are looked at after painting. A phone can fail to paint without saying so */
function seen_(g,w,h,from,fr){const d=FA[from].j.f[fr]||{};return[dayThings.card&&d.card,dayThings.film&&d.film].filter(q=>q&&!q.some(v=>v==null)).map(q=>{const a=[];for(const u of[.25,.5,.75])for(const v of[.25,.5,.75]){const x=(q[0]*(1-u)+q[2]*u)*(1-v)+(q[6]*(1-u)+q[4]*u)*v,y=(q[1]*(1-u)+q[3]*u)*(1-v)+(q[7]*(1-u)+q[5]*u)*v;a.push(g.getImageData(Math.round(x*w),Math.round(y*h),1,1).data.join())}return a.join(';')})}
let redo_=0,tries_=0,missed=0;
const again=()=>{missed=1;if(daily.none||redo_||tries_>4||document.hidden)return;redo_=setTimeout(()=>{redo_=0;if(document.hidden)return;missed=0;tries_++;daily.revive();dayThings.k=null;dayThings().then(()=>paint())},[500,2000,5000,12000,30000][tries_])};
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;tries_=0;if(daily.lost){daily.revive();missed=1}if(missed)again()});
/*TDC END*/
const HP={};let hv_=0;async function bake(id='home',from='play',fr=0){if(!dayThings.k||!FA[from])return;/*TDC*/if(!daily.ok)return again();const n=id+'.webp',i=new Image();i.src=WD(n);try{await i.decode()}catch(e){return}const c=document.createElement('canvas');const w=c.width=i.naturalWidth,h=c.height=i.naturalHeight,g=c.getContext('2d');g.drawImage(i,0,0,w,h);/*TDC*/const look_=id==='home'||id==='today',was_=look_?seen_(g,w,h,from,fr):[];dayOn(g,w,h,from,fr);if(look_&&seen_(g,w,h,from,fr).some((s,n)=>s===was_[n])){c.width=c.height=0;return again()}
 const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));/*TDC*/c.width=c.height=0;if(!b)return;const u=URL.createObjectURL(b),k=new Image();k.src=u;await k.decode().catch(()=>{});const was=HP[n];HP[n]=u;hv_++;for(const e of[top_,under])if((e.dataset.n||'').startsWith(n))img(e,n);was&&setTimeout(()=>URL.revokeObjectURL(was),4000);if(id==='home'&&(dayThings.card||now_()>12)){P0.classList.add('bye');setTimeout(()=>P0.remove(),400)}fresh=0;await nap(60)}
/* the last picture of a film that ends on the things of the day (Today) has white faces too */
const bakes=async()=>{await bake();for(const id in FA)await bakeEnd(id)};
async function bakeEnd(id){const f=FA[id]&&FA[id].j.f[FA[id].j.n];if(id!=='home'&&f&&(f.card||f.film))await bake(id,id,FA[id].j.n)}
/* ---------- painting: the film and everything on it go into one canvas, so they can never drift apart ---------- */
const sc=document.createElement('canvas'),sg=sc.getContext('2d');let fresh=0,old=null,kOld=null,lastR=0;
const which=(k,t,T)=>{const i=Math.round(t*60);if(T[k])return T[k][Math.max(0,Math.min(T[k].length-1,i))];return Math.max(0,Math.min(T.n,k==='back'?Math.round(T.n*(1-softly(Math.min(1,i/((T.b||108)-1))))):i))};
const softly=u=>{const a=.18,w=1/(1-a);return u<a?w*u*u/(2*a):u>1-a?1-w*(1-u)**2/(2*a):w*(u-a/2)};
/* one picture of a film with the poster and the day on it, without Ember. While a film fades in or out it is made beside the page and faded as a whole, or white faces would flash */
const bc=document.createElement('canvas'),bg=bc.getContext('2d'),tc=document.createElement('canvas');
function shot(g,W,H,o,f){g.drawImage(o.v,0,0,W,H);if(f==null)return;const G=eg;if(g!==G){eg=g}poster(o.id,f,W,H,o.k==='quick'?2:1);if(g!==G)eg=G;dayOn(g,W,H,o.id,f)}
function paint(){/*WID*/sides();strips();pan();const W=em.width,H=em.height;if(!W)return;eg.globalAlpha=1;
 /* the story on the board belongs to the picture under it: Home, the corner of the board one sees from Today, the first card of the news */
 const still=()=>{if(here==='home')poster('play',0,W,H);else if(PL[here].bd&&TR[here])poster(here,TR[here].n,W,H)};
 if(film){fresh=0;const{k,id,t0,t}=film,T=TR[id],f=T?which(k,t,T):null,a=Math.min(1,(performance.now()-t0)/200);eg.clearRect(0,0,W,H);if(a<1){still();if(bc.width!==W||bc.height!==H){bc.width=W;bc.height=H}shot(bg,W,H,film,f);eg.globalAlpha=a;eg.drawImage(bc,0,0);eg.globalAlpha=1}else shot(eg,W,H,film,f);film.f=f;/* a film from Home hardly moves at first: the kites fly off over it */if(K.mode==='off'&&film.k!=='back')K.draw(eg,W,H,now_());if(T)drawHer(T,f,W,H);return}
 if(ghost){fresh=0;old=null;const u=Math.min(1,(performance.now()-ghost)/230);if(bc.width!==W||bc.height!==H){bc.width=W;bc.height=H}else bg.clearRect(0,0,W,H);const G=eg;eg=bg;try{still();const q=spot();if(q&&q[0])drawHer(q[0],q[1],W,H)}finally{eg=G}
  eg.clearRect(0,0,W,H);if(u<1){eg.globalAlpha=1-u;eg.drawImage(tc,0,0,W,H)}eg.globalCompositeOperation='lighter';eg.globalAlpha=u;eg.drawImage(bc,0,0);eg.globalAlpha=1;eg.globalCompositeOperation='source-over';if(u>=1)ghost=0;return}
 if(tail){fresh=0;eg.clearRect(0,0,W,H);still();const a=1-(performance.now()-tail.t0)/320;if(a>0){eg.globalAlpha=a;eg.drawImage(tc,0,0,W,H);eg.globalAlpha=1}else tail=null}
 else if(rolls||!fresh){eg.clearRect(0,0,W,H);still();if(!rolls){if(sc.width!==W||sc.height!==H){sc.width=W;sc.height=H}else sg.clearRect(0,0,W,H);sg.drawImage(em,0,0);fresh=1}}
 else for(const q of[old,kOld])if(q){const[x,y,X,Y]=q;eg.clearRect(x,y,X-x,Y-y);if(here==='home'||PL[here].bd)eg.drawImage(sc,x,y,X-x,Y-y,x,y,X-x,Y-y)}
  const kz=here==='home'&&!misty&&K.mode!=='gone';kOld=null;if(kz){K.draw(eg,W,H,now_());kOld=K.mode==='on'?[0,0,Math.ceil(W*.58),Math.ceil(H*.5)]:[0,0,W,H]}
 const s=spot();old=s&&s[0]&&!misty?drawHer(s[0],s[1],W,H):null;if(kz)K.over(eg,W,H,now_());if(old)old=[Math.floor(old[0])-1,Math.floor(old[1])-1,Math.ceil(old[2])+1,Math.ceil(old[3])+1]}
/* a fade without a film: what was on the canvas goes with the old picture, what is new comes with the new one */
let ghost=0;const haunt=id=>{tc.width=em.width;tc.height=em.height;tc.getContext('2d').drawImage(em,0,0);film=tail=null;here=id;ghost=performance.now()};
function rest(now){raf(rest);if(now-mhT>600){mhT=now;menuHer()}herHit();fitPhotos(now);if(!on()||document.hidden){if(!on()&&!document.hidden){const f=first(),k=R.classList.contains('mdw-keep');if(R.classList.contains('mdw-her')!==(f||k))R.classList.toggle('mdw-her',f||k);/*GFX: also after the first story, or the old wide picture lets the page slide sideways*/if(fd&&inFeed()&&fd.W!==innerWidth&&fd.sec.isConnected)feedLay();if(f&&now-lastR>32){lastR=now;feedHer()}if(inFeed()&&!k&&(happyFeed.hidden||!/^#news$/.test(location.hash)))feedEnd();if(ffb&&(!ffGood()||page()!=='news'))ffDrop()}return}
 if(inFeed()&&!R.classList.contains('mdw-keep'))feedEnd();ffDrop();isAway();turn(now);if(MAP.classList.contains('on')){if(now-lastR>33){lastR=now;mark()}return}
 kitesNow();if(film||over()||!tail&&!ghost&&now-lastR<(calm.matches&&!/in|off|open/.test(K.mode)?400:rolls||/in|off|open/.test(K.mode)?14:32))return;lastR=now;paint()}
/* ---------- pictures and films ---------- */
const img=(e,src)=>new Promise(r=>{const own=HP[src],key=own?src+hv_:src;if(e.dataset.n===key&&e.complete&&e.naturalWidth)return r(1);e.dataset.n=key;e.onload=()=>r(1);e.onerror=()=>r(0);e.src=own||WD(src);if(e.complete&&e.naturalWidth)r(1)});
const pic=(e,n)=>{e.alt=PL[n].alt;/*WID: a picture that doesn't come never shows a broken sign */e.style.visibility='';return img(e,n+'.webp').then(k=>{if(!k){e.style.visibility='hidden';e.dataset.n=''}return k}).then(k=>k&&e.decode?e.decode().catch(()=>{}):0)};
/* a film is fetched whole, so the first tap starts at once. Not on a weak or paid line: there a place fades in */
const slow=()=>{const c=navigator.connection;return !!c&&(c.saveData||/2g/.test(c.effectiveType||''))};
/* Two sizes of a film (PL.z = bytes of the sharp one, PL.s = there is a small one). The app and the first pictures tell how fast the line is, later each film does. If all sharp films can be here in four seconds they come at once, else the small ones first and the sharp ones quietly after them */
let line=0;const byMe=()=>{let b=0,t=0,z=0,hot=0;for(const e of[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(e=>e.encodedBodySize>4e4&&e.responseStart>0).sort((a,b)=>a.responseStart-b.responseStart)){if(!e.transferSize){hot++;continue}b+=e.encodedBodySize;const f=Math.max(z,e.responseStart);if(e.responseEnd>f)t+=e.responseEnd-f;z=Math.max(z,e.responseEnd)}return b>3e5?b/Math.max(t,1):hot?1e5:0};
const sharp=()=>{if(!line)line=byMe();let n=0;for(const k in PL)if(PL[k].film&&!(clip[k+'.mp4']&&clip[k+'.mp4'].u))n+=PL[k].z||0;return line*4e3>=n};
const film_=(f,k)=>{const t0=performance.now();return fetch(WD(f)).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{const ms=performance.now()-t0;if(b.size>2e5)line=b.size/Math.max(ms,1);return URL.createObjectURL(b.type?b:new Blob([b],{type:'video/mp4'}))})};
const get=n=>clip[n]||(clip[n]=(()=>{const id=n.slice(0,-4),sm=!!(PL[id]&&PL[id].s&&!sharp()),c={sm};c.p=film_(sm?id+'-s.mp4':n).then(u=>c.u=u).catch(()=>{delete clip[n];return''});return c})());
/* the sharp films after the small ones: one at a time, and nothing is changed while a film plays. A line under 2 Mbit/s keeps the small ones */
const still_=async()=>{do await nap(700);while(busy||document.hidden)};
async function better_(L){for(const id of L){const n=id+'.mp4',c=clip[n];if(!c||!c.sm||line<250)continue;await still_();const u=await film_(n).catch(()=>'');if(!u)continue;await still_();const old=c.u;c.u=u;c.sm=false;c.p=Promise.resolve(u);for(const v of vids)if(v.dataset.n===n){v.dataset.n='';v.removeAttribute('src');v.load()}if(old)URL.revokeObjectURL(old)}}
const track=async id=>{/*WID*/const k0=setOf(KIND),gone=()=>k0!==setOf(KIND);if(PL[id].film)try{const j=await(await fetch(WD(id+'.json'))).json();let i=null;if(j.mk&&j.mk.length){i=new Image();i.src=WD(id+'-mk.webp');await i.decode().catch(()=>{i=null})}if(gone())return;TR[id]={...j,i,id}}catch(e){}
 if(PL[id].faces)try{const j=await(await fetch(WD(id+'-faces.json'))).json(),i=new Image();i.src=WD(id+'-lt.webp');await i.decode().catch(()=>{});if(gone())return;FA[id]={j,i};if(id==='play')bake();else bakeEnd(id)}catch(e){}};
const geo=id=>{/*WID*/if(KIND==='w')return geoW(id,M);const W=innerWidth,H=M.clientHeight||innerHeight;let w=W,h=w/A;const cut=1.29;if(h>H*cut){h=H*cut;w=h*A}if(h<H){h=H;w=h*A}return{x:(W-w)/2,y:-(h-H)*(PL[id].crop??.5),w,h,H,W}};
function lay(){R_=geo(at);const{x,y,w,h,H,W}=R_;Object.assign(ST.style,{left:x+'px',transform:`translate3d(0,${y}px,0)`,width:w+'px',height:h+'px'});ST.classList.toggle('soft',w<W-2);/*WID*/extras();
 const d=Math.min(3,devicePixelRatio||1),cw=Math.round(Math.min(w*d,/*WID*/KIND==='w'?2400:1290)),ch=Math.round(cw/A);if(em.width!==cw||em.height!==ch){em.width=cw;em.height=ch;fresh=0;old=null;paint()}
 /*MST*/const under=Math.max(10,parseFloat(getComputedStyle(STRIP).marginBottom)||0),over_=CLOSE.offsetTop-(parseFloat(getComputedStyle(CLOSE).marginTop)||0)+CLOSE.offsetHeight+6,room=H-over_-72-under,mw=Math.min(W*.985,H*.47,430,room/1.635);Object.assign(SH.style,{width:mw+'px',height:mw*2+'px',marginLeft:-mw/2+'px',top:over_+Math.max(0,room-mw*1.635)*.5-mw*.237+'px'});
 R.classList.toggle('mdw-low',/*WID*/KIND!=='w'&&at==='home'&&y+h*.203<62);if(at==='home'&&K.room){const b=LOGO.getBoundingClientRect().bottom;K.room(((b>20&&b<160?b:62)-(R.classList.contains('mdw-low')?44:-4)-y)/h)}kWas='';HEAVY.style.top=Math.min(H-58,y+h*.885)+'px';/* no free grass under the stairs (Safari with its bars): it would lie on the lowest step. It stands in the Menu too */HEAVY.classList.toggle('no',H-58<y+h*.868)}
const areas=(L,f)=>L.map(([id,name,a,b,c,d])=>{const q=btn('m-hot',null,null,()=>f(id,name,q));q.dataset.id=id;q.setAttribute('aria-label',name);Object.assign(q.style,{left:a*100+'%',top:b*100+'%',width:(c-a)*100+'%',height:(d-b)*100+'%'});return q});
/* "History" on the games table: an album on the grass, drawn by the page, no film knows it. It is there only while the table stands still (bars()) */
const ALB=el('div','m-alb'),ALI=el('img',null,ALB);ALI.alt='';em.before(ALB);ALI.onload=()=>ALB.classList.add('ok');ALI.onerror=()=>ALI.removeAttribute('src');const wideNow=()=>R_.w>R_.h;
/*BOX: games that came after the films were made. A box the page lays on the table, like the album */const BOX=[['clap','Clap Clap',{p:[63.18,39.11,25.58],t:[.662,.406,.857,.524]},{p:[56.21,30.18,10.92],t:[.582,.326,.66,.513]}],['wake','Wake the Sun',{p:[1.5,39.11,25.58],t:[.03,.406,.235,.524]},{p:[30,37.3,10.92],t:[.32,.397,.398,.584]}]].map(([id,n,p,w])=>{const e=el('div','m-alb m-box'),i=el('img',null,e);i.alt='';em.before(e);i.onload=()=>e.classList.add('ok');i.onerror=()=>i.removeAttribute('src');return{id,n,p,w,e,i}});
const boxes=()=>{const t=at==='table';for(const b of BOX){if((t||at==='play')&&!b.i.getAttribute('src'))b.i.src=DIR+'box-'+b.id+'.webp';if(t){const q=(wideNow()?b.w:b.p).p;Object.assign(b.e.style,{left:q[0]+'%',top:q[1]+'%',width:q[2]+'%'})}b.e.classList.toggle('in',t&&!busy)}};
const album=()=>{boxes();const t=at==='table';if((t||at==='play')&&!ALI.getAttribute('src'))ALI.src=DIR+'history-fr.webp';if(t)ALB.classList.toggle('w',wideNow());ALB.classList.toggle('in',t&&!busy)};
const hots=(L,f)=>HOT.replaceChildren(...areas(at==='table'?[...L,...BOX.map(b=>[b.id,b.n,...(wideNow()?b.w:b.p).t]),['history','Historique, vos parties entre amis',...(wideNow()?[.668,.695,.806,.899]:[.505,.678,.922,.848])]]:L,f));
const see=(e,v,f)=>{e.classList.toggle('fade',!!f);e.classList.toggle('on',v);e.classList.toggle('off',!v)};
let hsh;const say=t=>{SAY.textContent=t;SAY.classList.add('on');clearTimeout(hsh);hsh=setTimeout(()=>SAY.classList.remove('on'),2600)};
function bars(){const h=at==='home'&&on();R.classList.toggle('mdw-at',at!=='home');R.classList.toggle('mdw-home',h);HEAVY.hidden=!PL[at].heavy||busy;album();noteShow()}
let CAME='';function settle(){/*TRV*/window.happyTravel&&happyTravel.near(at);if(film){tc.width=em.width;tc.height=em.height;try{shot(tc.getContext('2d'),tc.width,tc.height,film,film.f)}catch(e){}tail={t0:performance.now()};joy=now_()+1.3;film=null}CAME=here;here=at;busy=0;R.classList.remove('mdw-mv');fresh=0;lay();const p=PL[at];hots(p.list,at==='home'?tapHome:tapStep);spoken();see(top_,true);see(under,false);see(vid,false);see(spare,false);bars();paint();
 if(at!=='home')[...HOT.children].reverse().forEach((q,i)=>{q.style.setProperty('--d',.25+i*.13+'s');q.classList.add('hint')});
 if(kb){const f=/*WID: back to the thing you came from*/HOT.querySelector(`button[data-id="${CAME}"]`)||HOT.querySelector('button');f&&f.focus({preventScroll:true})}}
/* Safari's engine now and then refuses a film from memory (NotSupportedError) and takes the same one a moment later: up to three times, the file itself is the last way. It can also leave play() without any answer: after a second it is asked anew, after the second silence the move becomes a short fade */
async function start(v,n,rate,ok){let late=0;for(let i=0;i<4&&late<2;i++)try{if(i||v.dataset.n!==n){v.dataset.n=n;v.src=i<3&&clip[n]&&clip[n].u||WD(n)}else v.currentTime=0;v.playbackRate=rate;if(!ok())return 0;const p=v.play();p.catch(()=>{});await Promise.race([p,nap(late?700:1000).then(()=>{late++;throw{name:'late'}})]);return 1}catch(e){if(!ok()||e.name==='NotAllowedError')return 0;v.removeAttribute('src');v.load()}return 0}
/* an iPhone in Low Power Mode refuses a film that starts a moment after the tap, unless the player was woken inside a touch: the first touch does that for both */
let woke=0;for(const e of['touchend','click'])document.addEventListener(e,()=>{if(woke||busy)return;woke=1;for(const v of vids)v.load()},{capture:true,passive:true});
/* Back while a film still runs: to the end of the film at once, then back */let skip_=null;BACK.addEventListener('click',e=>{if(!busy||!film||film.k==='back'||!skip_||at==='home'||PL[at].to)return;e.stopImmediatePropagation();const at_=at;skip_().then(()=>{if(at===at_&&!busy)back()})},true);
/* one move: the clip lies over the still picture, and the sharp still waits under its last frame */
async function move(to,kind,rate){const me_=++run,from=at;busy=1;at=to;R.classList.add('mdw-mv');HOT.replaceChildren();kitesOff();SAY.classList.remove('on');bars();
 const own=to==='home'||kind==='back'?from:to,name=`${own}${kind?'-'+kind:''}.mp4`;const slide=()=>{ST.style.transition=calm.matches?'none':`transform ${to==='home'?1.5:2}s cubic-bezier(.45,0,.3,1)`;lay()};
 [top_,under]=[under,top_];const still=pic(top_,to),fade=async()=>{await still;if(me_!==run)return;haunt(to);ST.style.transition=calm.matches?'none':'transform .24s ease';lay();paint();see(top_,true,true);see(under,false,true);await nap(240);if(me_!==run)return;if(PL[to].to&&kind!=='back')return feed();settle()};
 if(calm.matches||!PL[own].film)return fade();
 const c=get(name);if(!c.u){/* it has not come yet: wait a short moment, then go without it */const u=await Promise.race([c.p,nap(slow()?0:900)]);if(me_!==run)return;if(!u)return fade()}
 if(!TR[own])await Promise.race([track(own),nap(400)]);if(me_!==run)return;
 [vid,spare]=[spare,vid];const v=vid;
 const done=async()=>{if(me_!==run)return;run++;await still;v.pause();ST.style.transition='none';if(PL[to].to&&kind!=='back')return feed();settle()};
 skip_=done;M.onpointerdown=e=>{if(busy&&film&&film.t>.35&&!e.target.closest('.m-heavy')){M.onpointerdown=null;gulp=Date.now();const hit=to==='home'&&under_(e);done().then(()=>{if(hit&&at==='home'&&!busy)tapHome(hit[0])})}};
 v.onended=done;if(!await start(v,name,rate,()=>me_===run)){if(me_===run)fade();return}if(me_!==run)return;v.playbackRate=rate;
 /* a film that stays at the beginning for half a second is started once more; one that stands still for longer holds nobody up */let cT=-1,since=Date.now(),again=0;const wd=setInterval(()=>{if(me_!==run)return clearInterval(wd);if(v.currentTime!==cT||document.hidden){cT=v.currentTime;since=Date.now()}else if(!again&&v.currentTime<.3&&(v.error||Date.now()-since>500)){again=1;since=Date.now();v.src=clip[name]&&clip[name].u||WD(name);v.play().then(()=>v.playbackRate=rate).catch(()=>{})}else if(Date.now()-since>1200){clearInterval(wd);film?done():fade()}},200);
 const step=(n,m)=>{if(me_!==run||!film||film.v!==v)return;film.t=m?m.mediaTime:v.currentTime;paint();v.requestVideoFrameCallback&&m?v.requestVideoFrameCallback(step):raf(()=>step())};
 let up=0;const once=(n,m)=>{if(up||me_!==run)return;up=1;slide();film={v,k:kind,id:own,t0:performance.now(),t:m?m.mediaTime:0};step(n,m);setTimeout(()=>me_===run&&still.then(()=>{if(me_===run){see(top_,true);see(under,false)}}),230)};
 v.requestVideoFrameCallback?v.requestVideoFrameCallback(once):setTimeout(once,40);setTimeout(()=>v.readyState>1&&v.currentTime>.1&&once(),450);/* a browser that never reports its pictures */
 setTimeout(done,(v.duration||6)/rate*1000+900)}
/* straight there, one short fade: the phone's own Back, the map, a page that closes */
async function snap(id,now){if(at===id&&!busy){bars();return}const me_=++run;film=tail=null;at=id;busy=1;for(const v of vids)v.pause();HOT.replaceChildren();kitesOff();SAY.classList.remove('on');[top_,under]=[under,top_];fresh=0;old=null;ghost=0;if(now)here=id;await pic(top_,id);if(me_!==run)return;if(!now)haunt(id);ST.style.transition=now||calm.matches?'none':'transform .24s ease';lay();paint();see(vid,false);see(spare,false);if(now||calm.matches&&!on()){settle();return}see(top_,true,true);see(under,false,true);bars();await nap(260);if(me_===run)settle()}
M.addEventListener('click',e=>{if(Date.now()-gulp<450&&e.isTrusted){e.stopPropagation();e.preventDefault()}gulp=0},true);
/*MDF*/const HER=btn('m-her',null,null,()=>{if(!busy)leave(()=>happyEmber.openSheet())});HER.setAttribute('aria-label','Ember, son menu');HER.hidden=true;DIM.before(HER);
let herAt='';function herHit(){const ok=ready&&on()&&!busy&&!film&&!ghost&&!misty&&at!=='play'&&at!=='table'&&!quietDay()&&!isAway()&&!!spot()&&!M.querySelector('.m-wel:not(.bye)')&&!!window.happyEmber;if(!ok){if(herAt){herAt='';HER.hidden=true}return}const q=seat(),w=Math.max(48,q.r*2.6),h=Math.max(52,q.r*3.4),k=[q.x-w/2,/* her hat to her foot, no lower: she sits on things that are tapped too */q.y+q.r*1.2-h,w,h].map(Math.round),n=k.join();if(n===herAt)return;herAt=n;HER.hidden=false;Object.assign(HER.style,{left:k[0]+'px',top:k[1]+'px',width:w+'px',height:h+'px'})}
const under_=e=>{const x=(e.clientX-R_.x)/R_.w,y=(e.clientY-R_.y)/R_.h;return HOME.find(h=>x>h[2]&&x<h[4]&&y>h[3]&&y<h[5])};
let kb=0;addEventListener('keydown',()=>kb=1,true);addEventListener('pointerdown',()=>kb=0,true);
/* ---------- where each name goes ---------- */
const F=id=>()=>happyFind.go(id),two=k=>()=>happyTwo.go(k),mood=m=>()=>{happyWatch.mood(m);happyFind.go('movies')};
const GO={breathe:F('calm'),scary:F('simple'),talk:F('help'),behind:F('slow'),feed:F('feedfix'),steps:F('onestep'),cabin:F('sit'),draw:two('new:paper'),guess:two('new:guess'),puzzle:two('new:puz'),imposter:two('new:fire'),hide:two('new:hide'),clap:two('new:clap'),wake:two('new:sun'),history:()=>happyTwo.go('history'),films:F('movies'),laugh:mood('laugh'),cosy:mood('cosy'),lift:mood('lift'),curious:mood('curious'),books:F('read'),learn:F('learn'),sun:F('sunrise'),seat:F('sunrise'),dance:F('shake'),whatsnew:()=>happyNews.open(),postcard:()=>happyPostcard.open(),tonight:()=>tonight(),saved:F('kept')};
/* where Back goes from a page that was opened by a link */
const UP={simple:'better',slow:'better',feedfix:'better',onestep:'better',habits:'better',movies:'watch',read:'watch',learn:'watch',news:'home',sunrise:PL.sun?'sun':'home',shake:PL.sun?'sun':'home'};
/*TRV: the doors for the transitions */const TV={M,ST,seat,draw:(g,q)=>her(g,q),at:()=>at,paint(){awAt=0;fresh=0;paint()},her(){awAt=0;fresh=0;paint()}},TR_=()=>window.happyTravel,tvPage=()=>R.classList.contains('pet-on')?'pet':on()||over()?'':page();
function leave(f,q,id){if(leaving)return;leaving=1;const go=()=>{leaving=0;q&&q.classList.remove('hit');pg={from:at,t:Date.now()};const run=()=>{try{f()}catch(e){console.warn(e);say('Cela ne s’est pas ouvert. Réessayez.')}};/*TRV*/if(id&&TR_())TR_().go(id,run,TV);else run()};
 if(ready)return go();/* the app is still arriving behind the meadow */if(q)q.classList.add('hit');const t0=Date.now(),t=setInterval(()=>{if(ready){clearInterval(t);go()}else if(Date.now()-t0>700&&Date.now()-t0<800)say('Un instant, ça arrive.')},60)}
function tapHome(id,name,q){if(busy)return;mistOff();/* the beach, when its film is there; else straight to the Sky page */if(id==='sun'&&PL.sun)return enter(id);if(id==='sun')return leave(GO.sun,q,/*TRV*/id);enter(id)}
function enter(id,rep){const s=history.state||{};if(PL[id].to!=='feed'){const d=rep?s.d||1:(s.mdw?s.d||0:0)+1;history[rep?'replaceState':'pushState']({mdw:id,d},'',location.href)}/* seen before: the short film (every second picture). The long one at 1.8 times the speed stops with a decoding error in Safari's engine */move(id,seen[id]&&clip[id+'-quick.mp4']&&clip[id+'-quick.mp4'].u?'quick':'',1);seen[id]=1;more(id)}
/* after you arrived: the way back first, then the short film for the next visit */
async function more(id){if(slow()||calm.matches||!PL[id].film)return;await still_();for(const k of['back','quick'])await get(id+'-'+k+'.mp4').p}
function tapStep(id,name,q){if(busy)return;q.classList.remove('hint');if(PL[id])return enter(id);q.classList.add('hit');setTimeout(()=>q.classList.remove('hit'),500);leave(GO[id],q,/*TRV*/id)}
/* ---------- the Feed in the meadow. The film of the news ends on a card. The real Feed lies ready under it, on the same meadow, with this card first: the next stories are one swipe away, nothing opens.
   "Full Feed" gives the page as it always was: its sky, the first question, the choice of moods ---------- */
let fd=null,fbk=0;const FB=el('img','m-fbg');FB.alt='';const inFeed=()=>R.classList.contains('mdw-feed');
const FULL=btn('m-full',BAR,'Tout le fil',()=>fullFeed());FULL.setAttribute('aria-label','Ouvrir la page du fil complet');BACK.after(FULL);
const until=async(f,ms)=>{const t=Date.now();while(!f()){if(Date.now()-t>ms)return false;await nap(16)}return true},frame=()=>new Promise(r=>raf(()=>raf(r)));
function feed(){const s=board.story,w=s&&s.w,me_=run;leave(async()=>{pg={from:'home',t:Date.now()};const F=window.happyFeed,T=w&&F.things().find(x=>x.w===w);
 if(!T||!TR.news){happyFind.go('news');setTimeout(()=>{film=null;busy=0;snap('home',1)},900);return}
 R.classList.add('mdw-keep','mdw-feed');/*WID: never in the page at its own size, not even for a moment: a tablet makes the page wider at once and measures wrong */Object.assign(FB.style,{left:0,top:0,width:'100%',height:'100%',objectFit:'cover'});FB.src=KIND==='t'?DIR+'t/feed-bg.webp':WD('feed-bg.webp');const o=F.secs[2];/* top() deals the cards again a moment later: wait for the new ones */F.top(T.id);
 const ok=await until(()=>!F.hidden&&!R.classList.contains('ld-open')&&F.secs[2]&&F.secs[2]!==o&&!/\bfel-/.test(R.className)&&Math.abs(F.secs[2].getBoundingClientRect().top)<2,2600);
 const sky=document.querySelector('.phn-sky:not(.f)');if(sky)sky.append(FB);else document.querySelector('#news').before(FB);await FB.decode().catch(()=>{});
 if(ok)firstCard();feedLay();await frame();R.classList.add('mdw-bye');await nap(200);R.classList.remove('mdw-keep','mdw-bye');film=tail=null;busy=0;at='';snap('home',1);
 if(!(+LS.get('happy.mdw.sw')>1))setTimeout(()=>{if(fd&&inFeed()&&first()){LS.set('happy.mdw.sw',+LS.get('happy.mdw.sw')+1);fd.tip.classList.add('on');setTimeout(()=>fd&&fd.tip.classList.remove('on'),2800)}},900)})}
/* the same card as in the film, point for point. Its buttons are the ones of the Feed: they stand in the same section, so the Feed does what they say */
function firstCard(){const sec=happyFeed.secs[2],c=el('div','mdw-card',sec),cv=el('canvas',null,c),s=board.story,a=sec.querySelector('.acts a.btn'),t=plain(s.h);board.card(cv,1.5);cv.setAttribute('role','img');cv.setAttribute('aria-label',t+'. '+s.p);
 if(a){const l=el('a','c-read',c);l.href=a.href;l.target='_blank';l.rel='noopener';l.setAttribute('aria-label','Lire l’histoire : '+(t));l.textContent='Lire'}
 const b=el('button','c-send',c);b.type='button';b.dataset.send='';b.setAttribute('aria-label','Envoyer à un proche');
 const h=el('button','c-keep',c,'<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 43C-14 21-3-1 10 1C16 2 19 6 20 10C21 6 24 2 30 1C43-1 54 21 20 43Z"/></svg>');h.type='button';h.dataset.keep='';h.setAttribute('aria-label','Garder ça');const k=sec.querySelector('.keep');h.setAttribute('aria-pressed',k?k.getAttribute('aria-pressed'):'false');if(k)new MutationObserver(()=>h.setAttribute('aria-pressed',k.getAttribute('aria-pressed'))).observe(k,{attributes:true,attributeFilter:['aria-pressed']});
 const fe=el('canvas','m-fe',sec);fe.setAttribute('aria-hidden','true');const tip=el('div','m-tip',sec,goOn());sec.classList.add('mdw-first');fd={sec,c,fe,tip,g:fe.getContext('2d')}}
function feedLay(){const G=geo('news'),P=(e,l,t,w,h)=>Object.assign(e.style,{left:l+'px',top:t+'px',width:w+'px',height:h+'px'});/*WID: an upright iPad has its own wider meadow behind the Feed, as wide as the screen, cut on both sides */FB.style.objectFit=KIND==='t'?'cover':'';/*MDF*/const cw=document.documentElement.clientWidth;FB.style.objectPosition='';if(KIND==='t')P(FB,0,G.y,cw,G.h);else if(KIND==='w'){FB.style.objectFit='cover';FB.style.objectPosition=(G.w>cw+1?Math.max(0,Math.min(100,-G.x/(G.w-cw)*100)):50)+'% 100%';G.y>1?P(FB,0,0,cw,G.H):P(FB,0,G.y,cw,G.h)}else P(FB,G.x,G.y,G.w,G.h);if(!fd)return;fd.G=G;fd.W=innerWidth;/*WID*/const C=cardAt();P(fd.c,G.x+C[0]*G.w,G.y+C[1]*G.h,C[2]*G.w,C[3]*G.h);/* no room under the card on a small phone: the hint stands above it, beside Ember */const low=G.H-(G.y+(C[1]+C[3])*G.h)<52;fd.tip.classList.toggle('up',low);fd.tip.style.top=low?/*WID: a flat window has room beside the card */KIND==='w'?G.y+(C[1]+C[3])*G.h-38+'px':G.y+C[1]*G.h-46+'px':'';fd.tip.style.left=low&&KIND==='w'?G.x+(C[0]+C[2])*G.w+16+'px':'';const[x,y,r]=TR.news.f[TR.news.n],q=r*G.w;P(fd.fe,G.x+x*G.w-q*3.7,G.y+y*G.h-q*5.6,q*7.4,q*7.6);feedHer()}
/* she sits on the first card and scrolls away with it. Then she stands on the map button, as on every page */
const first=()=>!!fd&&inFeed()&&fd.sec.isConnected&&!over()&&fd.sec.getBoundingClientRect().top>-innerHeight*.42;
function feedHer(){const d=Math.min(2.4,devicePixelRatio||1),G=fd.G,r=TR.news.f[TR.news.n][2]*G.w*d,W=Math.round(r*7.4),H=Math.round(r*7.6),c=fd.fe,t=now_(),bt=t%4.3;if(c.width!==W||c.height!==H){c.width=W;c.height=H}else fd.g.clearRect(0,0,W,H);her(fd.g,{x:W/2,y:r*5.6,r,t,sq:1,rot:0,lx:.18*Math.sin(t*.5),ly:0,lean:0,blink:bt<.16?Math.abs(bt/.08-1):1,expr:t<joy?'happy':'open',still:calm.matches})}
const feedSeat=()=>{const q=fd.fe.getBoundingClientRect(),r=q.width/7.4;return{x:q.left+q.width/2,y:q.top+r*4.68,r,k:'bar'}};
function feedEnd(){ffDrop();R.classList.remove('mdw-feed','mdw-ff');FB.remove();if(fd){fd.sec.classList.remove('mdw-first');fd.c.remove();fd.fe.remove();fd.tip.remove();fd=null}}
/*MDF: Full Feed is one step of Back. Behind it the card, its Ember and the meadow are only put aside, so Back shows the same story again. A new choice of cards, or another page, throws them away */
let ffb=null;const ffShow=v=>{for(const e of[fd.c,fd.fe,fd.tip])e.style.display=v?'':'none';fd.sec.classList.toggle('mdw-first',v)};function ffDrop(){if(!ffb)return;ffb=null;if(fd){fd.sec.classList.remove('mdw-first');fd.c.remove();fd.fe.remove();fd.tip.remove();fd=null}}
const atTop=async()=>{for(let i=0;i<6&&(scrollY>2||happyFeed.feed.scrollTop>2);i++){happyFeed.feed.scrollTop=0;if(scrollY>2)scrollTo(0,0);await frame()}};
async function fullFeed(){if(!inFeed()||R.classList.contains('mdw-ff'))return;R.classList.add('mdw-ff');await nap(calm.matches?0:190);const keep={y:scrollY,f:happyFeed.feed.scrollTop,sec:fd&&fd.sec,box:FB.parentNode,next:FB.nextSibling};
 if(fd&&keep.box){ffb=keep;ffShow(false);R.classList.remove('mdw-feed');FB.remove();history.pushState({hx:'mff'},'',location.href)}else feedEnd();R.classList.add('mdw-ff');await frame();/* the page snaps to the card once more when the skin goes, so the way to the top comes after that */await atTop();R.classList.remove('mdw-ff')}
const ffGood=()=>!!(ffb&&fd&&ffb.sec===fd.sec&&fd.sec.isConnected&&fd.sec===happyFeed.secs[2]&&ffb.box.isConnected);
async function ffBack(){const k=ffb;if(!ffGood()){ffDrop();return false}ffb=null;R.classList.add('mdw-ff');await nap(calm.matches?0:190);k.box.insertBefore(FB,k.next&&k.next.parentNode===k.box?k.next:null);R.classList.add('mdw-feed');ffShow(true);feedLay();for(let i=0;i<8&&(Math.abs(scrollY-k.y)>2||Math.abs(happyFeed.feed.scrollTop-k.f)>2);i++){happyFeed.feed.scrollTop=k.f;if(Math.abs(scrollY-k.y)>2)scrollTo(0,k.y);await frame()}feedLay();R.classList.remove('mdw-ff');return true}
addEventListener('popstate',e=>{if(!ffb||e.state&&e.state.hx==='mff')return;if(!on()&&page()==='news'&&/^(#news)?$/.test(location.hash))ffBack().then(ok=>{if(!ok)history.back()});else ffDrop()});
/*MDF*/let fpT=0;function fitPhotos(now){if(now-fpT<250||!R.classList.contains('mdw')||R.classList.contains('mdw-wide')||on())return;fpT=now;const n=$('news');if(!n||n.hidden||/\b(lo|wd)\b/.test(n.className))return;const b=MENU.getBoundingClientRect(),top=(b.height?b.bottom:58)+6;for(const s of n.querySelectorAll('.story.wx-print')){const ph=s.querySelector('.viz .ph'),st=s.querySelector('.stage');if(!ph||!st)continue;const r=s.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const q=ph.getBoundingClientRect(),free=Math.floor(q.bottom-r.top-top);if(q.height>free+1&&free>80){ph.style.maxHeight=free+'px';ph.style.aspectRatio='auto';ph.style.height=free+'px';ph.dataset.fit=1}}}
/* Back: the meadow comes back with the same card, and the film runs the other way */
async function feedBack(){if(fbk)return;fbk=1;const me_=++run;busy=1;film=tail=null;ghost=0;at=here='news';HOT.replaceChildren();[top_,under]=[under,top_];R.classList.add('mdw-keep','mdw-bye');await pic(top_,'news');see(top_,true);see(under,false);for(const v of vids)see(v,false);ST.style.transition='none';lay();fresh=0;old=null;paint();bars();
 await frame();R.classList.remove('mdw-bye');await nap(200);history.back();
 if(!await until(on,1600)){happyHome.open();await until(on,600)}feedEnd();R.classList.remove('mdw-keep','mdw-bye');fbk=0;busy=0;if(me_===run)move('home','back',1)}
/* tonight: the film or book on the blanket */
function tonight(){const x=happyTonight.pick();if(x&&x.type==='book'&&window.happyReader)return happyReader.open(x.k,{book:x.b});if(x&&x.f&&happyWatch.show){happyFind.go('movies');let n=0;const t=setInterval(()=>{if(!$('movies').hidden){clearInterval(t);setTimeout(()=>happyWatch.show(x.f.yt),350)}else if(n++>60)clearInterval(t)},50);return}happyFind.go('movies')}
/* ---------- Back: one level up. A place and a page are each one step of the phone's own Back ---------- */
const st=()=>history.state||{},page=()=>{const p=[...document.querySelectorAll('section[role=tabpanel],#news')].find(x=>!x.hidden);return p?p.id:'news'},goBack=n=>{mute=1;setTimeout(()=>mute=0,900);history.go(-n)};
function back(){/*TRV: Back on the way into a screen over the meadow*/{const c=TR_()&&TR_().cur;if(c&&c.over&&c.live){if(c.dir>0&&!c.back_){if(c.E)history.back();else c.want=1}return}}if(MAP.classList.contains('on')||NS.classList.contains('on'))return shut();
 if(!on()){if(inFeed())return feedBack();/*TRV: Back while the page is still arriving: wait for its step in the history (some hundredths of a second), then go back */if(TR_()&&TR_().cur&&TR_().cur.dir>0&&pg&&!pg.id&&!st().hx&&Date.now()-pg.t<1200){if(!pg.w){pg.w=1;const p0=pg,t=setInterval(()=>{if(pg===p0&&!pg.id&&!st().hx&&Date.now()-p0.t<1200)return;clearInterval(t);if(pg===p0&&!on())back()},16)}return}
 const id=page();if(st().hx||pg&&pg.id===id||trail.length>1&&trail[trail.length-1]===id)return history.back();return place(UP[id]||'home')}
 if(at==='home'||busy)return;const up=PL[at].up,s=st();if(s.mdw===at)goBack(up==='home'?s.d||1:1);move(up,'back',1)}
/* a place, straight from a page */
function place(id,then){/*TRV*/const p_=!then&&TR_()&&tvPage();if(p_)TR_().home(TV,p_,id);const u=location.pathname+location.search+'#home';history.pushState(null,'',u);if(id!=='home'&&!then)history.pushState({mdw:id,d:1},'',u);snap(id,1);happyHome.open();if(then)setTimeout(then,calm.matches?80:420)}
addEventListener('popstate',e=>{const s=e.state||{};if(s.hx!=='mmap'&&MAP.classList.contains('on'))off(MAP);if(s.hx!=='mnote'&&NS.classList.contains('on'))off(NS);if(mute){mute=0;return}if(!R.classList.contains('mdw')||s.hx||!/^(#home)?$/.test(location.hash))return;if(inFeed()){feedEnd();return}const id=s.mdw&&PL[s.mdw]?s.mdw:'home',/*TRV*/p_=TR_()&&tvPage();if(p_)TR_().home(TV,p_,id);snap(id,!on()||!!p_)});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(pg&&!pg.id&&Date.now()-pg.t<4000&&h&&h!=='home')pg.id=h});
/* from one page to its neighbour (Small steps and Habits, Sky and Shake it off): Back leads to the page you were on, not past it */
let trail=[];const trail_=()=>{if(on()){trail=[];return}const h=page(),n=trail.length;if(n>1&&trail[n-2]===h)trail.pop();else if(trail[n-1]!==h)trail.push(h)};{const o=new MutationObserver(trail_);o.observe(R,{attributes:true,attributeFilter:['class']});for(const x of document.querySelectorAll('section[role=tabpanel],#news'))o.observe(x,{attributes:true,attributeFilter:['hidden']})}
/*MDF*/document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#spRow [data-id]');if(!b||!R.classList.contains('mdw')||on())return;const n=trail.length,h=page();if(n>1&&trail[n-1]===h&&trail[n-2]===b.dataset.id&&!st().hx){e.stopImmediatePropagation();e.preventDefault();history.back()}},true);
/* ---------- the map and the notes: one step of Back each ---------- */
let wasF=null;const open_=(e,k)=>{wasF=document.activeElement;e.classList.add('on');BAR.inert=true;M.inert=true;history.pushState({hx:k},'',location.href);const f=e.querySelector('button:not([tabindex="-1"])');if(kb&&f)setTimeout(()=>f.focus(),60)},off=e=>{e.classList.remove('on');if(e===NS)setTimeout(()=>{const c=!NS.classList.contains('on')&&NP.querySelector('#ksfTop');c&&c.remove()},400);BAR.inert=false;M.inert=false;if(kb&&wasF&&wasF.isConnected)wasF.focus({preventScroll:true})};
const shut=()=>new Promise(r=>{const e=MAP.classList.contains('on')?MAP:NS.classList.contains('on')?NS:null;if(!e)return r();const k=st().hx;off(e);if(k!=='mmap'&&k!=='mnote')return r();let n=0;const f=()=>{if(!n++){removeEventListener('popstate',f);r()}};addEventListener('popstate',f);mute=1;setTimeout(()=>{mute=0;f()},500);history.back()});
function openMap(){if(busy){/*GFX: Menu during a film: the film ends, then the map opens*/if(!leaving&&!R.classList.contains('mdw-feed'))snap(PL[at].to?'home':at).then(()=>{if(!busy)openMap()});return}mistOff();mark();open_(MAP,'mmap')}
const ME={home:[.49,.457,.058],better:[.383,.252,.04],play:[.835,.362,.05],table:[.835,.362,.05],watch:[.42,.53,.05],news:[.90,.528,.05],today:[.505,.70,.045],sun:[.36,.19,.045]},ON={simple:'better',slow:'better',feedfix:'better',onestep:'better',habits:'better',movies:'watch',read:'watch',learn:'watch',news:'news',...PL.sun?{sunrise:'sun',shake:'sun'}:{}};
function mark(){const d=Math.min(2.4,devicePixelRatio||1),W=Math.round(SH.offsetWidth*d),H=W*2,p=R.classList.contains('pet-on')?'table':on()?at:ON[page()]||'home',[x,y,r]=ME[p]||ME.home;if(me.width!==W||me.height!==H){me.width=W;me.height=H}const g=me.getContext('2d'),t=now_();g.clearRect(0,0,W,H);board.draw(g,W,H,[.6688,.4478,.8331,.4547,.8204,.5196,.6586,.5151],{k:.55});g.save();g.translate(x*W,y*H);g.scale(1,.3);g.fillStyle='rgba(90,50,30,.22)';g.beginPath();g.arc(0,0,r*W*.62,0,7);g.fill();g.restore();her(g,{x:x*W,y:y*H,r:r*W,t,sq:1,rot:0,glow:.55,still:calm.matches,blink:t%4.3<.16?.2:1})}
/* measured on the picture of the map (29 Dec): the sheet has a clear edge, the names stand lower than the first areas did */
const MAPS=[['better','Aller mieux : respirer, petits pas',.067,.235,.42,.434],['sun','Coucher du soleil : ciel, respirer, danser',.255,.136,.925,.233],['play','Jouer : jeux, la cabane d’Ember',.56,.237,.925,.434],['watch','Regarder : des films pour ce soir',.067,.44,.42,.607],['news','Bonnes nouvelles',.55,.44,.947,.607],['watch','Lire : livres, leçons courtes',.053,.614,.468,.80],['today','Aujourd’hui : votre carte, le film du soir',.532,.614,.958,.80],['home','Accueil',.42,.366,.555,.496],['search','Chercher',.033,.837,.269,.909],['cir','Amis',.269,.837,.5,.909],['music','Musique',.5,.837,.73,.909],['me','Compte',.73,.837,.97,.909]];
const TOOL={search:()=>$('fndB').click(),cir:F('cir'),music:()=>$('sndDisc').click(),me:()=>{const H=window.happyAcc;H.on?happyEmber.openSheet(H.me):H.open()}};
for(const b of areas(MAPS,async id=>{await shutG();if(TOOL[id])return leave(TOOL[id]);if(id==='news'&&!on()&&inFeed())return;if(id==='sun'&&!PL.sun){return leave(GO.sun)}
 if(on()){if(at===id)return;if(id==='home'){const s=st();if(s.mdw)goBack(s.d||1);return snap('home')}const rep=!!st().mdw;if(at!=='home')await snap('home');return enter(id,rep&&PL[id].to!=='feed')}
 if(id==='home')return place('home');place('home',()=>enter(id))}))SH.append(b);
/*MST*/const STRIP=el('nav','m-strip',SH),SP=el('div','',STRIP),sign=d=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
btn('m-mh',SP,(sign('<path d="M12 3.5c5.2 0 9 3.9 9.4 8.8-1.6-1.3-3.4-1.3-4.9 0-1.3-1.3-3-1.3-4.5 0-1.500-1.3-3.2-1.3-4.5 0-1.500-1.3-3.3-1.3-4.9 0C3 7.4 6.800 3.500 12 3.500z"/><path d="M12 12.500v6.300a2.100 2.100 0 0 1-4.2 0M12 2v1.500"/>'))+'C’est une journée difficile',async()=>{await shutG();leave(F('heavy'))});
btn('m-mh m-ma',SP,(sign('<circle cx="12" cy="12" r="9.300"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4z"/>'))+'Faites-⁠moi visiter',async()=>{await shutG();/* asked for from inside the app: Back must lead to the meadow, not out of the app (the tour keeps no step of its own on a first visit) */LS.set('happy.fvs','done');leave(()=>happyWelcome())});
btn('m-mh m-mt',SP,(sign('<circle cx="12" cy="12" r="3.2"/><path d="M19.4 14.500a1.600 1.600 0 0 0 .3 1.800l.1.1a2 2 0 1 1-2.800 2.800l-.1-.1a1.600 1.600 0 0 0-2.700 1.100v.2a2 2 0 1 1-4 0v-.1a1.600 1.600 0 0 0-2.800-1.100l-.1.1a2 2 0 1 1-2.800-2.800l.1-.1a1.600 1.600 0 0 0-1.100-2.700h-.2a2 2 0 1 1 0-4h.1a1.600 1.600 0 0 0 1.100-2.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.1a1.600 1.600 0 0 0 2.700-1.100v-.2a2 2 0 1 1 4 0v.1a1.600 1.600 0 0 0 2.800 1.100l.1-.1a2 2 0 1 1 2.800 2.800l-.1.1a1.600 1.600 0 0 0 1.100 2.700h.2a2 2 0 1 1 0 4h-.1a1.600 1.600 0 0 0-1.400 1z"/>'))+'Réglages',async()=>{await shutG();leave(()=>happyEmber.openSheet(happyEmber.setView))});/* language, looks, notifications: the first visit does not ask (Manu, 30 Dec) */
/* ---------- something from your people waits: a slip of paper on the map ---------- */
/* the cards stay where the app makes them (hidden under the meadow). The sheet shows copies, only while it is open, and a tap on a copy is a tap on the real one */
let cards=[],nT=0;const cardsOf=()=>{const k=$('ld').querySelector('#ksfTop');return k?[...k.querySelectorAll('[data-k]')].filter(b=>!b.parentElement.closest('[data-k]')):[]},later=()=>{if(!nT)nT=setTimeout(()=>{nT=0;noteShow()},140)};
function copies(){const k=$('ld').querySelector('#ksfTop'),o=NP.querySelector('#ksfTop');if(o)o.remove();if(!k)return;const c=k.cloneNode(true),A=k.querySelectorAll('canvas'),Z=c.querySelectorAll('canvas');A.forEach((a,i)=>{try{Z[i].getContext('2d').drawImage(a,0,0)}catch(e){}});const L=cardsOf();[...c.querySelectorAll('[data-k]')].filter(b=>!b.parentElement.closest('[data-k]')).forEach((b,i)=>b.onclick=e=>{e.stopPropagation();const q=L[i];shut().then(()=>leave(()=>q.click()))});/*GTB: game cards stay off the slip */for(const b of c.querySelectorAll('[data-k=game]'))b.remove();NP.append(c)}
/* ---------- the kites: one for each new thing from your people, newest first. Three at most, then a bundle that opens the list. A question of the app itself ("go on") never flies */
let fake=null/* for the tests only: happyMeadow._.fake(list) */,things=[],/*GTB*/gNews=[],tKey='',kNew=0,kWas='',kHold=0,kUp=0;
const WHAT={s:'Une graine',f:'Fleurs',p:'Un puzzle',d:'Un dessin',q:'Un dessin à deviner',n:'Un mot',bx:'Un cadeau',gp:'Des pétales',gb:'Vos fleurs ont fleuri',gs:'Une graine est revenue',gh:'Votre dessin est accroché dans la cabane',gd:'Un oiseau de papier',/*BCK*/go:'A vos fleurs',/*SUR*/gf:'A trouvé votre surprise',/*SAY*/gr:'A lu vos fleurs',gl:'Garde vos fleurs pour un moment calme',gt:'Adore vos fleurs',gy:'Vous avez illuminé sa journée',/*KIN*/gk:'A créé une nouvelle fleur à partir de la vôtre',/*LNK*/lk:'A vos fleurs',lm:'Ils voudraient aussi des fleurs',letter:'Une lettre écrite par vous',invite:'Une invitation',kept:'Des fleurs à votre fenêtre'};
const what=x=>x.say||WHAT[x.t]||'Du nouveau';
function thingsNow(){let L=[];if(ready)try{L=(fake||(window.happySeat&&happySeat.fresh?happySeat.fresh():[])).filter(x=>x.name).map(x=>({id:x.key,name:x.name,at:x.at||0,t:x.box?'bx':x.t,/*WTH*/say:x.say||'',go:()=>x.go()}))}catch(e){}
 /* a game that goes on: a friend played, and it was not only the start (that one is in the list above) */if(ready&&!fake)for(const X of[window.happyTwo,window.happyDraw])try{for(const x of X&&X.fresh?X.fresh():[]){const w=x.w.who.find(q=>!q.quiet&&q.name&&!q.ember);if(x.w.began||!w||L.some(q=>q.id==='u'+x.g.id))continue;L.push({id:'u'+x.g.id,name:w.name,at:Date.parse(x.g.at)||+x.g.at||0,t:'u',say:X.said?X.said(x.g,x.w):'',go:()=>happyTwo.go(x.g.id)})}}catch(e){}
 for(const b of cards){const k=b.dataset.k,t=(b.querySelector('.tx>b')||b).textContent.trim();if(k==='letter')L.push({id:'letter',name:'De vous',at:1e15,t:k,go:()=>b.click()});else if(k==='invite'||k==='kept'){const w=k==='invite'&&happyFromUs.waits&&happyFromUs.waits(),n=w?w.from:k==='kept'?/*MDL*/b.dataset.n||'':'';if(n)L.push({id:k,name:n,at:0,t:k,go:()=>b.click()})}}
 /*GTB: news from a game never flies on Ember's string. It shows at the games table only (Manu, 31 Dec) */gNews=L.filter(x=>/^[pdqu]$/.test(x.t));L=L.filter(x=>!gNews.includes(x));
 L.sort((a,b)=>b.at-a.at);for(const x of L)x.kind=/^(s|f|bx|gp|gs|kept|w)$/.test(x.t)?'gift':'letter';things=L;const k=JSON.stringify(L.map(x=>[x.id,x.name,x.kind]));if(k!==tKey){tKey=k;kNew=1}}
function kitesOff(){KT.replaceChildren();kWas='';if(K.mode==='on'||K.mode==='in')K.leave()}
function kitesNow(){const up=K.mode==='on'||K.mode==='in';if(at!=='home'||here!=='home'||busy||misty||film||tail||ghost||!ready||Date.now()<kHold)return;if(isAway()){if(up)kitesOff();return}if(over()||NS.classList.contains('on')||window.happyOver&&happyOver())return;
 if(kNew){kNew=0;KT.replaceChildren();kWas='';K.set(things)}else if(K.mode==='gone'&&things.length)K.back(kUp);if(things.length)kUp=1;
 if(K.mode==='gone'){if(kWas)KT.replaceChildren();kWas='';return}const k=K.mode+tKey;if(K.mode==='on'&&kWas===k)return;kWas=k;const Q=K.boxes();if(KT.children.length!==Q.length)KT.replaceChildren(...Q.map((q,i)=>{const b=btn('m-hot',null,null,()=>kiteTap(i));b.dataset.kite=i;b.setAttribute('aria-label',q.more?(q.name)+', ouvrir la liste':`${what(K.list[i])} de ${q.name}`);return b}));
 Q.forEach((q,i)=>Object.assign(KT.children[i].style,{left:(q.x-q.w/2)*100+'%',top:(q.y-q.h/2)*100+'%',width:q.w*100+'%',height:q.h*100+'%'}))}
async function kiteTap(i){const q=K.list[i];if(busy||misty||!q||K.mode!=='on'&&K.mode!=='in')return;busy=1;const me_=run;KT.replaceChildren();kWas='';/* the page begins to open while the letter is still coming */await Promise.race([K.open(q),nap(q.more?430:360)]);if(me_!==run)return;busy=0;kHold=Date.now()+1600;if(q.more){friends();open_(NS,'mnote')}else leave(()=>q.go())}
/* the list: one row for each friend, the newest thing first */
function friends(){for(const o of NP.querySelectorAll('#ksfTop,.m-frs'))o.remove();const G=new Map;for(const x of things)G.has(x.name)?G.get(x.name).push(x):G.set(x.name,[x]);const l=el('div','m-frs',NP);for(const[n,A]of G){const x=A[0],b=btn('m-fr',l,`<img src="${DIR}kite-${x.kind}.webp" alt="" width="350" height="300"><span><b></b><small></small></span>`,()=>shut().then(()=>leave(()=>x.go())));b.querySelector('b').textContent=n;b.querySelector('small').textContent=what(x)+(A.length>1?/*MDL*/(A.length>2?`, et ${A.length-1} autres choses`:', et 1 autre chose'):'')}}
for(const e of['happy:two',/*WTH*/'happy:with','happy:gift','happy:glad','happy:note','happy:wait','happy:in','happy:gone'])addEventListener(e,()=>later());
function noteShow(){cards=ready?cardsOf()/*GTB*/.filter(c=>c.dataset.k!=='game'/*WTH*/&&c.dataset.k!=='with'):[];thingsNow();/*WTG*/waitShow();const n=cards.length,b=n&&(cards[0].querySelector('.tx>b,b')||cards[0]),t=b?(b.innerText||b.textContent).replace(/\s+/g,' ').trim():'';NOTE.hidden=!n||!t;if(NS.classList.contains('on')&&!NP.querySelector('.m-frs')){if(n)copies();else shut()}const h=n?`<b></b>${n>1?`<small>+${n-1}</small>`:''}`:'';if(NOTE._t!==t+n){NOTE._t=t+n;NOTE.innerHTML=h;if(n)NOTE.firstChild.textContent=t}}
function openNote(){for(const o of NP.querySelectorAll('.m-frs'))o.remove();if(things.length>1){friends();return open_(NS,'mnote')}if(cards.length===1){const c=cards[0];return leave(()=>c.click())}copies();open_(NS,'mnote')}
/* ---------- opening ---------- */
const W1=el('div','m-wel');function mistOff(){if(!misty)return;misty=0;mist.stop();W1.remove();bars();paint()}
/* a new person reads the welcome in the mist: Ember clears it when they come in */let held=0;const load=(()=>{const P={};let s=0,pr=0;return{want(k,w){P[k]=[w,0];s+=w},got(k){if(P[k]&&!P[k][1]){P[k][1]=1;let a=0;for(const q in P)a+=P[q][0]*P[q][1];pr=a/s;mist.progress(held?Math.min(pr,.4):pr)}},go(){held=0;mist.progress(pr)}}})();
const FIRST=(()=>{/*BDG: the birthday first, the welcome another time */if(/"o":0\b/.test(LS.get('happy.bday')||''))return false;const v=LS.get('happy.fvs');if(LS.get('happy.mdw.w')==='1'&&/*GFX*/!LS.get('sb-wjkqnuhoptscpxlwirwf-auth-token'))return true;return(!window.mdwFree||mdwFree())&&/^(#home)?$/.test(location.hash)&&v!=='done'&&v!=='link'&&!LS.get('ld-last')&&!LS.get('sb-wjkqnuhoptscpxlwirwf-auth-token')})();
/* the first visit in Manu's anonymous count: first screen, comes in. "Opens a place" is counted in index.html, function room */const dsk=n=>{(window.happySteps=window.happySteps||[]).push([n,true])};
function welcome(){LS.set('happy.mdw.w','1');dsk('lan');/* the language is in Ember's settings, not here (Manu, 30 Dec) */W1.innerHTML=/*MDL*/(innerWidth>600?'<h1>Votre écran peut de nouveau faire du bien</h1>':'<h1>Votre téléphone peut de nouveau faire du bien</h1>')+`<p>Des bonnes nouvelles, de petits jeux et une minute de calme quand il le faut.</p><button type="button" class="m-in" hidden>Entrez</button><div class="m-lk"><button type="button" class="m-si">J’ai déjà un compte</button></div>`;M.append(W1);R.classList.add('mdw-w');
 /*GFX: the welcome stays until they are in. Closing the sign-in window leaves it where it was*/HOT.inert=true;const inT=setInterval(()=>{if(window.happyAcc&&happyAcc.on)end()},400);const end=()=>{if(!R.classList.contains('mdw-w'))return;clearInterval(inT);HOT.inert=false;dsk('home');LS.set('happy.fvs','done');LS.del('happy.mdw.w');LS.set('ld-last',Date.now());R.classList.remove('mdw-w');W1.classList.add('bye');load.go();mist.release();setTimeout(()=>W1.remove(),600)};W1.querySelector('.m-in').onclick=end;W1.querySelector('.m-si').onclick=()=>leave(()=>happyAcc.open('in'))}
let ln=0;async function begin(){lay();const go=on();
 load.want('home',25);load.want('app',35);for(const p of['play','better','news','watch'])load.want(p,10);
 if(go){misty=1;R.classList.add('mdw-her');mist.start({on:ST,wide:!!window.mdwKind&&mdwKind()==='w',from:FIRST||!(window.mdwPre&&mdwPre.complete&&mdwPre.naturalWidth)?0:6,wait:true,hold:FIRST,flame:(g,q)=>her(g,q)});mist.done(()=>{mist.stop();misty=0;here=at;fresh=0;joy=now_()+1;bars();paint()});if(FIRST){held=1;welcome()}bars()}
 const s=st().mdw&&PL[st().mdw]?st().mdw:'home';if(s!=='home'){at=here=s;mistOff()}
 /* a broken line: the picture is asked for again */for(let i=0;i<5;i++){await pic(top_,at);if(top_.naturalWidth)break;await nap(700*(i+1))}load.got('home');M.classList.add('pic');settle();raf(rest);
 for(const id in PL)if(PL[id].film||PL[id].faces)track(id);fetch(WD('board.json')).then(r=>r.json()).then(j=>{/*WID*/if(BD.play)return;Object.assign(BD,j);fresh=0});NEWS=deck();board.add(NEWS[0]).then(k=>{if(k){board.show(NEWS[0].id);fresh=0;spoken()}board.add(NEWS[1])});
 /* Home is shown with its postcard and film on it, or after a short while without them */await Promise.race([(async()=>{while(!await dayThings())await nap(150)})(),nap(FIRST?9e3:3500)]);paint();mist.home();
 /* each place with its end picture first: a film that ends must not wait for it */const L=['play','better','news','watch','today','table','sun'].filter(id=>PL[id]),pre=f=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=WD(f)});
 for(const id of L){await pre(id+'.webp');if(!slow()&&PL[id].film)await get(id+'.mp4').p;load.got(id);if(id==='news')pre('feed-bg.webp')}for(const n of['map-fr','close-fr'])pre(n+'.webp');
 if(!slow()){if(line>1000)for(const id of L)if(PL[id].film)await get(id+'-back.mp4').p;await better_(L)}pre('menu-0-fr.webp')}
function appHere(){ready=1;R.classList.remove('mdw-go');load.got('app');const f=W1.querySelector('.m-in');if(f){f.hidden=false}
 const n=deck(),cur=board.cur;if(cur&&n.length){const i=n.findIndex(x=>x.id===cur);NEWS=i>0?[n[i],...n.filter((x,j)=>j!==i)]:i===0?n:[NEWS[nw],...n];nw=0;board.add(NEWS[1])}else if(n.length)NEWS=n;
 dayThings();cardsOf();noteShow();const ld=$('ld');new MutationObserver(later).observe($('ldQ').parentNode,{childList:true,subtree:true});
 let was=null;const hv=()=>{const q=quietDay(),o=on();if(was!==q+''+o){was=q+''+o;R.classList.toggle('mdw-hv',q&&o);if(o){lay();dayThings().then(()=>paint())}if(q&&o&&at!=='home')snap('home');bars();fresh=0}};new MutationObserver(hv).observe(ld,{attributes:true,attributeFilter:['class','hidden']});new MutationObserver(hv).observe(R,{attributes:true,attributeFilter:['class']});hv();
 for(const e of['happy:day','happy:always','happy:in'])addEventListener(e,()=>dayThings().then(()=>paint()))}
/* never at once, also when the app is there first (a first visit: this file comes last): everything below and begin() must have run, else the start stops half way (30 Dec) */{const t=setInterval(()=>{if(document.readyState!=='loading'&&window.happyFind&&window.happyEmber&&!(window.happyOpening&&happyOpening.busy)){clearInterval(t);appHere()}},60)}
/* the phone was locked, or the page lay in the background: the films and the canvas may be gone. Stand still where you are, freshly painted */
const wake=()=>{if(document.hidden)return;if(busy){const id=at;run++;film=tail=null;at='';snap(id==='news'?'home':id,1)}for(const v of vids)if(v.error){v.removeAttribute('src');v.dataset.n=''}fresh=0;old=null;lay();paint()};document.addEventListener('visibilitychange',wake);addEventListener('pageshow',e=>{if(e.persisted)wake()});
addEventListener('resize',()=>{ST.style.transition='none';/*WID*/kindNow();lay()});for(const e of['focusout','orientationchange'])addEventListener(e,()=>setTimeout(()=>{kindNow();lay()},450));
/* the two buttons step aside while you read on, and come back when you go up */
let sy=0,quiet=0;const barBack=()=>{BAR.classList.remove('hide');quiet=Date.now()+1200};addEventListener('hashchange',barBack);addEventListener('scroll',()=>{const y=scrollY;/* the Feed has room for them above its cards */if(on()||R.classList.contains('phn-feed')||Date.now()<quiet){BAR.classList.remove('hide');sy=y;return}if(Math.abs(y-sy)<8)return;BAR.classList.toggle('hide',y>sy&&y>120);sy=y},{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&on()&&(MAP.classList.contains('on')||NS.classList.contains('on')||at!=='home')&&!(window.happyOver&&happyOver()&&happyOver()!==MAP&&happyOver()!==NS)){e.preventDefault();e.stopImmediatePropagation();back()}},true);
window.happyMeadow={seat,perch,place,enter,back,snap,get on(){return on()&&!quietDay()},get page(){return R.classList.contains('mdw')&&!on()},get at(){return at},get busy(){return !!busy},get misty(){return misty},get film(){return film},board,daily,_:{TR,BD,clip,K,/*WTG*/waits,waitFake(l){wFake=l;wKey='';noteShow()},fake(l){fake=l;noteShow()},get NEWS(){return NEWS}}};
/* WID START: mouse, and the change of the set when the window is made narrower or a tablet is turned */
HOT.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const b=e.target.closest('.m-hot');if(!b)return;const v=k=>parseFloat(b.style[k])/100;hv=[v('left')+v('width')/2,v('top')+v('height')/2]});
HOT.addEventListener('pointerout',e=>{if(!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.m-hot')))hv=null});
/* an upright tablet: the phone's picture is narrower than the screen. Its own border, drawn out and soft, goes on to the sides, also while a film runs */
const SIDE=document.createElement('canvas');SIDE.className='m-side';SIDE.setAttribute('aria-hidden','true');ST.before(SIDE);const sdg=SIDE.getContext('2d');let sdK='';
function sides(){if(KIND!=='t'||!R_.w||R_.w>=R_.W-2)return;const f=film&&film.v,e=f||top_,k=f?'':[top_.src,R_.x,R_.y,R_.w,R_.h].join();if(k&&k===sdK||!f&&!top_.naturalWidth)return;sdK=k;
 const q=f?[f.videoWidth,f.videoHeight]:[top_.naturalWidth,top_.naturalHeight];if(!q[0])return;const W=24,H=96;if(SIDE.width!==W){SIDE.width=W;SIDE.height=H}const y0=-R_.y/R_.h*q[1],hh=R_.H/R_.h*q[1],b=Math.max(2,q[0]*.012);try{sdg.drawImage(e,0,y0,b,hh,0,0,W/2,H);sdg.drawImage(e,q[0]-b,y0,b,hh,W/2,0,W/2,H)}catch(x){}}
/* at rest the true meadow stands there: the same camera as the phone's picture, only its left and right strip (mdw/t/<id>.webp, both side by side). It lies behind the picture, whose edges are soft */
const STP=[0,1].map(()=>{const d=document.createElement('i');d.className='m-stp';d.append(document.createElement('i'),document.createElement('i'));ST.before(d);return d});let spN=0,spK='';const spOk={};
const spGet=id=>spOk[id]||(spOk[id]=new Promise(r=>{const i=new Image();i.onload=()=>r(1);i.onerror=()=>r(0);i.src='mdw/t/'+id+'.webp'}));
function strips(){const on_=KIND==='t'&&R_.w&&R_.w<R_.W-2,id=on_&&!film?at:'';for(const d of STP){d.hidden=!on_;if(on_)d.style.cssText=`left:${R_.x+R_.w/2-R_.h/2}px;top:${R_.y}px;width:${R_.h}px;height:${R_.h}px`}if(id===spK)return;spK=id;if(!id){for(const d of STP)d.classList.remove('on');return}
 spGet(id).then(ok=>{if(spK!==id)return;const n=STP[spN^=1],o=STP[spN^1];o.classList.remove('on');if(!ok){n.classList.remove('on');return}for(const e of n.children)e.style.backgroundImage=`url(mdw/t/${id}.webp)`;n.classList.add('on')})}
/* an almost square window: the sky goes on above the picture, as in a mirror */
const SKY=document.createElement('i');SKY.className='m-sky';ST.before(SKY);
const extras=()=>{panY=-1;const t=KIND==='w'&&R_.top;SKY.hidden=!t;if(t){const g=Math.ceil(R_.y)+1,f=Math.max(1,g/(.06*R_.h));/* only the uppermost strip, mirrored and drawn out: no sun and no roof stands on its head */SKY.style.cssText=`left:${R_.x}px;width:${R_.w}px;top:0;height:${g}px;background-image:url(${top_.src});background-size:100% ${R_.h*f}px;filter:blur(${f>1.2?1.5:0}px)`}SIDE.hidden=!(KIND==='t'&&R_.w<R_.W-2);sides();strips()};
/* a flat window cuts the sky: while a film runs, the picture goes down softly just as far as Ember needs, and is back in its place at both ends */
const PAN={};let panY=0;
function panOf(id,T){const c=-R_.y,h=R_.h,k=id+Math.round(c)+'/'+Math.round(h);if(PAN[id]&&PAN[id].k===k)return PAN[id].p;const n=T.n,N=T.f.map(a=>a?Math.max(0,Math.min(c,c+h*.012-(a[1]-3.25*a[2]*A*(a[3]||1))*h)):0),w=24,q=N.map((_,i)=>Math.max(...N.slice(Math.max(0,i-w),i+w+1))),e=i=>{const u=Math.min(1,i/40,(n-i)/40);return u<=0?0:u*u*(3-2*u)};
 let o=q;for(let j=0;j<2;j++)o=o.map((_,i)=>{const a=Math.max(0,i-w/2),b=Math.min(n+1,i+w/2+1);let t=0;for(let m=a;m<b;m++)t+=o[m]||0;return t/(b-a)});const p=o.map((v,i)=>v*e(i));PAN[id]={k,p};return p}
function pan(){let v=0;if(KIND==='w'&&film&&R_.y<-2){const T=TR[film.id];if(T&&T.f)v=panOf(film.id,T)[which(film.k,film.t||0,T)]||0}if(Math.abs(v-panY)<.05&&(v||!panY))return;panY=v;ST.style.transition=v?'none':'';ST.style.transform=`translate3d(0,${(R_.y+v).toFixed(2)}px,0)`}
const SETS={p:null,w:null};let swN=0;
/* one line for the Feed: how to go on */const goOn=()=>KIND==='w'||matchMedia('(hover:hover)').matches?'Faites défiler pour la suite':'Balayez vers le haut pour la suite';
const cardAt=()=>{const c=PL.news.card;return c?[c[0],c[1],c[2]-c[0],c[3]-c[1]]:[.0304,.2742,.9392,.59929]};
function kindNow(){const k=window.mdwKind&&mdwKind();if(!k||k===KIND)return;const a=setOf(KIND),b=setOf(k);KIND=k;if(a===b)return;
 const n=++swN;mistOff();if(inFeed()){feedEnd();R.classList.remove('mdw-keep','mdw-bye')}
 run++;film=tail=null;ghost=0;busy=0;leaving=0;rolls=0;hv=null;R.classList.remove('mdw-mv');for(const v of vids){v.pause();v.removeAttribute('src');v.dataset.n='';v.load();see(v,false)}
 SETS[a]=[{...TR},{...BD},{...FA},{...clip}];const S=SETS[b]||[{},{},{},{}];[TR,BD,FA,clip].forEach((o,i)=>{for(const q in o)delete o[q];Object.assign(o,S[i])});for(const q in HP){URL.revokeObjectURL(HP[q]);delete HP[q]}for(const e of[top_,under])e.dataset.n='';P0.remove();
 PL=b==='w'?PLW:PLP;A=AR_[b];HOME=PL.home.list;const id=PL[at]&&at!=='news'?at:'home';at=id;busy=1;fresh=0;old=null;R.classList.add('mdw-sw');
 (async()=>{const T=[fetch(WD('board.json')).then(r=>r.json()).then(j=>{if(n===swN){Object.assign(BD,j);fresh=0}}).catch(()=>{}),...['play',id].filter((q,i,L)=>q!=='home'&&L.indexOf(q)===i&&!TR[q]).map(track)];await Promise.race([Promise.all(T),nap(1500)]);if(n!==swN)return;
  await bakes().catch(()=>{});if(n!==swN)return;await snap(id,1);if(n!==swN)return;await frame();R.classList.remove('mdw-sw');
  for(const q in PL)if(q!=='home'&&!TR[q]){await track(q);if(n!==swN)return}for(const q of['play','better','news','watch','today','table'])if(PL[q]){await new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=WD(q+'.webp')});if(n!==swN)return;if(!slow()&&PL[q].film)await get(q+'.mp4').p;if(n!==swN)return}
  new Image().src=WD('feed-bg.webp')})()}
/* WID END */
/*NYR START: New Year in the meadow (Manu, 30 Dec 2026). The first time Home is open between midnight of 31 December (the phone's own clock) and the end of 2 January, the evening sun of the picture comes up once more as a sunrise and fireflies write 2027, about 9 seconds; a tap ends it sooner. Then Ember asks once about one tiny habit. Once on each device (happy.ny27). Never on a heavy day, never on the very first visit. After 2 January this block does nothing. */
{const FROM=+new Date(2027,0,1),TO=+new Date(2027,0,3),KEY='happy.ny27',
 /* the sun in the Home picture, in shares of the picture: centre, radius (of the width), horizon, the curved word above it */
 SUN={p:{x:.412,y:.2906,r:.108,h:.348,lx:.47,ly:.236,lr:.125},w:{x:.5356,y:.262,r:.0456,h:.354,lx:.559,ly:.176,lr:.05}};
 const sm=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)},cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
 const free=()=>ready&&/*BDG*/!(window.happyPresent&&happyPresent.fresh())&&!FIRST&&on()&&!quietDay()&&!misty&&!busy&&!leaving&&!film&&at==='home'&&!document.hidden&&!over()&&!R.classList.contains('mdw-tr')&&!MAP.classList.contains('on')&&!NS.classList.contains('on')&&!(window.happyOver&&happyOver());
 let seen=0,playing=0;const T=setInterval(()=>{const n=Date.now();/* the checks drive the app by machine on any date: it must not stand in their way */if(n>=TO||LS.get(KEY)&&!playing||navigator.webdriver&&!LS.get('happy.ny27.try')){clearInterval(T);return}if(n<FROM||playing||!free()||!top_.naturalWidth){seen=0;return}if(++seen>2){playing=1;sunrise()}},400);
 /* a small ball of light, drawn once */
 function glow(){const c=cv(64,64),g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,250,220,1)');q.addColorStop(.17,'rgba(255,236,170,.95)');q.addColorStop(.34,'rgba(255,196,96,.34)');q.addColorStop(1,'rgba(255,170,70,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return c}
 async function sunrise(){try{await Promise.race([document.fonts.load('800 90px "Schibsted Grotesk"'),nap(1200)])}catch(e){}if(!free()){playing=0;return}LS.set(KEY,'1');
  const L=el('div','m-ny'),part=(t,c,box)=>el(t,c,box||L),P=part('canvas','p'),night=part('div','n'),ST_=part('canvas','p'),veil=part('div','v'),SK=part('div','k'),gw=part('div','g',SK),rays=part('canvas','r',SK),Q=part('canvas','s',SK),c=part('canvas','p'),g=c.getContext('2d'),H=el('div','m-nyw',L,'Bonne année<span class="m-sr"> 2027</span>');L.setAttribute('role','status');M.insertBefore(L,LOGO);
  const still=calm.matches,G=glow();{rays.width=rays.height=256;const q=rays.getContext('2d');q.translate(128,128);for(let i=0;i<13;i++){q.rotate(Math.PI*2/13);const l=q.createLinearGradient(0,20,0,128);l.addColorStop(0,'rgba(255,220,160,.5)');l.addColorStop(1,'rgba(255,200,140,0)');q.fillStyle=l;q.beginPath();q.moveTo(-2,20);q.lineTo(-10,128);q.lineTo(10,128);q.lineTo(2,20);q.fill()}}
  let n=7;const rnd=()=>(n=n*16807%2147483647)/2147483647;let Z=null;
  function lay_(){const a=L.getBoundingClientRect(),b=top_.getBoundingClientRect(),S=SUN[setOf(KIND)],W=a.width,h=a.height,d=Math.min(2,devicePixelRatio||1),/* the fireflies are soft: they need fewer dots */e_=Math.min(d,1.4);c.width=Math.round(W*e_);c.height=Math.round(h*e_);const size_=(o,w,h)=>{o.width=Math.round(w*d);o.height=Math.round(h*d);const x=o.getContext('2d');x.scale(d,d);return x};
   const px=b.left-a.left,py=b.top-a.top,pw=b.width,ph=b.height,sx=px+S.x*pw,sy=py+S.y*ph,sr=S.r*pw,hz=py+S.h*ph;
   /* the evening sun and its word step behind clean sky; the sun itself becomes a picture that can rise */
   const p=size_(P,W,h);const hole=(x,y,rx,ry,rot,core)=>{p.save();p.translate(x,y);p.rotate(rot);p.scale(rx,ry);const q=p.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'#000');q.addColorStop(core,'#000');q.addColorStop(1,'rgba(0,0,0,0)');p.fillStyle=q;p.fillRect(-1,-1,2,2);p.restore()};
   hole(sx,sy,sr*1.32,sr*1.32,0,.82);hole(px+S.lx*pw,py+S.ly*ph,S.lr*pw*1.1,S.lr*pw*.62,.46,.7);/* the clean sky just left of the sun, drawn a little wider over both */p.globalCompositeOperation='source-in';{const x0=sx-sr*1.4,x1=Math.max(sx+sr*1.4,px+(S.lx+S.lr*1.2)*pw),b1=sx-sr*1.45,b0=Math.max(px+2,b1-(x1-x0)),nw=top_.naturalWidth;p.drawImage(top_,(b0-px)/pw*nw,0,(b1-b0)/pw*nw,top_.naturalHeight,x0,py,x1-x0,ph)}
   const q=size_(Q,sr*2.2,sr*2.2);Object.assign(Q.style,{left:sx-sr*1.1+'px',top:sy-sr*1.1+'px',width:sr*2.2+'px',height:sr*2.2+'px'});q.drawImage(top_,px-sx+sr*1.1,py-sy+sr*1.1,pw,ph);q.globalCompositeOperation='destination-in';const m=q.createRadialGradient(sr*1.1,sr*1.1,0,sr*1.1,sr*1.1,sr*1.04);m.addColorStop(0,'#000');m.addColorStop(.93,'#000');m.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=m;q.fillRect(0,0,sr*2.2,sr*2.2);
   /* the words: above the sun where there is room, else on the meadow under it */
   const top=Math.max(12,LOGO.getBoundingClientRect().bottom-a.top+4),room=sy-sr-6-top,up=room>=96,k=up?Math.min(KIND==='w'?1.25:1.08,room/134):Math.min(1.08,W/380),fs=Math.min(38*k,W*.095),y0=up?top+Math.max(0,room-134*k)/2:hz+14,cx=W/2;
   H.style.top=y0+'px';H.style.fontSize=fs+'px';
   /* 2027 as places for fireflies */
   const size=Math.min(104*k,W*.3),tw=size*3.2,th=size,o=cv(tw,th),t=o.getContext('2d',{willReadFrequently:true});t.font='800 '+size+'px "Schibsted Grotesk",system-ui,sans-serif';t.textAlign='center';t.textBaseline='middle';t.fillText('2027',tw/2,th/2);const D=t.getImageData(0,0,o.width,o.height).data,step=Math.max(3.6,size/17),F=[];n=7;
   for(let y=step/2;y<o.height;y+=step)for(let x=step/2;x<o.width;x+=step)if(D[((y|0)*o.width+(x|0))*4+3]>140)F.push({x:cx-tw/2+x+(rnd()-.5)*step*.35,y:y0+fs*1.15+y*(o.height/th)+(rnd()-.5)*step*.35,fx:rnd()*W,fy:hz+rnd()*(h-hz)*.7,d:rnd()*.8,s:step*(2.5+rnd()*.9),ph:rnd()*7});
   const free_=[];for(let i=0;i<34;i++)free_.push({x:rnd()*W,y:hz-20+rnd()*(h-hz),s:7+rnd()*11,ph:rnd()*7,v:.5+rnd()});
   const stars=[];for(let i=0;i<70;i++)stars.push({x:rnd()*W,y:rnd()*Math.max(40,hz-60),r:.4+rnd()*.9,ph:rnd()*7});
   /* the sky above the horizon is a window: the sun, its light and its rays come up inside it */
   SK.style.height=hz+'px';Object.assign(rays.style,{left:sx-sr*6+'px',top:sy-sr*6+'px',width:sr*12+'px',height:sr*12+'px'});Object.assign(gw.style,{left:sx-sr*6.5+'px',top:sy-sr*6.5+'px',width:sr*13+'px',height:sr*13+'px'});
   const z=Math.round(Math.max(5,Math.min(90,hz/h*100)));night.style.background=`linear-gradient(rgba(9,11,44,.88),rgba(34,22,66,.66) ${z}%,rgba(22,18,44,.6) ${Math.min(100,z+12)}%,rgba(8,10,30,.5))`;
   const low=y0+fs+size*1.2,v0=up?0:y0-30;Object.assign(veil.style,{top:v0+'px',height:low+40-v0+'px',background:up?'linear-gradient(rgba(22,14,52,.55),rgba(40,18,52,.3) 70%,rgba(20,14,44,0))':'linear-gradient(rgba(20,14,44,0),rgba(20,14,44,.5) 20%,rgba(20,14,44,.45) 75%,rgba(20,14,44,0))'});
   const s_=size_(ST_,W,h);s_.fillStyle='#FFF6DE';for(const s of stars){s_.globalAlpha=.75+.25*Math.sin(s.ph);s_.beginPath();s_.arc(s.x,s.y,s.r,0,7);s_.fill()}
   Z={W,h,e_,sy,sr,hz,F,free_}}
  lay_();const onR=()=>setTimeout(()=>{if(L.isConnected)lay_()},500);addEventListener('resize',onR);
  let t0=performance.now(),out=still?6:7.6,len=still?.9:1.3,done=0,drawn=0;
  const end=ok=>{if(done)return;done=1;removeEventListener('resize',onR);L.remove();playing=0;if(ok)ask()};
  L.onclick=()=>{const t=(performance.now()-t0)/1000;if(t<out){out=t;len=.45}};
  const draw=now=>{if(done)return;if(!on()||at!=='home'||busy||quietDay()||MAP.classList.contains('on')||NS.classList.contains('on'))return end(false);
   const t=(now-t0)/1000,{W,h,e_,sy,sr,hz,F,free_}=Z,a=sm(t/(still?.6:.8)),x=sm((t-out)/len),e=still?1:sm((t-.6)/4.6),dark=1-.8*e,w=still?a:sm((t-1.6)/.9);
   if(x>=1)return end(true);L.style.opacity=a*(1-x);H.style.opacity=veil.style.opacity=w;night.style.opacity=dark;ST_.style.opacity=Math.max(0,dark-.3);
   const up_=(hz+sr*1.1-sy)*(1-e);Q.style.transform=`translate3d(0,${up_}px,0)`;gw.style.transform=`translate3d(0,${up_}px,0)`;gw.style.opacity=e;rays.style.transform=`translate3d(0,${up_}px,0) rotate(${still?0:t*.05}rad)`;rays.style.opacity=.75*e*(1-.35*w);
   /* once the fireflies stand, every other picture is enough */
   if(t<3.6||x>0||(drawn^=1)){g.setTransform(e_,0,0,e_,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,h);g.globalCompositeOperation='lighter';
    for(const f of F){const u=still?1:sm((t-1.1-f.d)/1.6);if(u<=0)continue;const X=f.fx+(f.x-f.fx)*u+Math.sin(u*3.1+f.ph)*26*(1-u),Y=f.fy+(f.y-f.fy)*u-x*26*(.5+f.d),s=f.s*(.8+.2*u);g.globalAlpha=Math.min(1,u*2)*(still?.95:.86+.14*Math.sin(t*2.1+f.ph));g.drawImage(G,X-s/2,Y-s/2,s,s)}
    for(const f of free_){const X=f.x+(still?0:Math.sin(t*.5*f.v+f.ph)*14),Y=f.y-(still?0:t*6*f.v);g.globalAlpha=e*(.45+.3*Math.sin(t*1.3+f.ph));g.drawImage(G,X-f.s/2,Y-f.s/2,f.s,f.s)}
    g.globalAlpha=1}
   raf(draw)};
  draw(t0)}
 /* after it, once: Ember asks. An invitation, never a task */
 function ask(){if(!free())return;const s=seat(),B=el('div','m-nyq',null,'<p>Nouvelle année. On essaie une toute petite habitude ?</p><div><button type="button" class="y">Voir</button><button type="button">Pas maintenant</button></div><i></i>');B.setAttribute('role','group');B.setAttribute('aria-label','Ember demande');M.insertBefore(B,LOGO);
  const W=M.clientWidth,w=B.offsetWidth,left=Math.max(14,Math.min(W-w-14,s.x-w/2)),bh=B.offsetHeight;let top=s.y-s.r*3-bh;if(top<64){top=s.y+s.r*2.4;B.classList.add('under')}B.style.left=left+'px';B.style.top=top+'px';B.lastChild.style.left=Math.max(14,Math.min(w-30,s.x-left-8))+'px';B.classList.add('in');
  let gone=0;const off=()=>{if(gone)return;gone=1;clearInterval(t);M.removeEventListener('pointerdown',pd,true);B.classList.remove('in');setTimeout(()=>B.remove(),300)},pd=e=>{if(!B.contains(e.target))off()};M.addEventListener('pointerdown',pd,true);
  const t=setInterval(()=>{if(!on()||at!=='home'||busy||quietDay()||MAP.classList.contains('on')||NS.classList.contains('on'))off()},250);
  const [yes,no]=B.querySelectorAll('button');yes.onclick=()=>{off();leave(()=>happyFind.go('habits'))};no.onclick=off}
}
/*NYR END*/
begin();
})();
