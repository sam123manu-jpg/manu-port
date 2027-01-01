/* The hero lamp (1 Jan 2027): one big thing that stays in the cabin. Each tap plays the next scene: 1 a letter on the clouds, 2 Ember powers up, 3 she lifts a barbell and eats a cream puff.
   Everything is drawn in room units (the room picture is 1126 high). heroLamp(g, pics, letter) -> {tap, draw(dt), over(x,y)}. Only hints at heroes, never a logo or a face that belongs to somebody. */
function heroLamp(g,pic,letter,RM){
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},out=x=>1-(1-cl(x))**3,back=x=>{x=cl(x)-1;return 1+2.2*x*x*x+1.2*x*x},mix=(a,b,k)=>a+(b-a)*k;
const L={x:330,y:650,s:420},C=[L.x+L.s*.496,L.y+L.s*.268],SKY=[362,262],EX=250,GY=1030,LEN=[0,8.2,8.6,9.6];
let t=0,scene=0,at=0,last=0,shake=0,fired={},P=[],hop={h:0,v:0,q:0},au=null,out0=null,quiet=false,blink=1,nb=2;
const rg=(x,y,r,st,al=1)=>{const q=g.createRadialGradient(x,y,0,x,y,r);for(const[a,b]of st)q.addColorStop(a,b);const o=g.globalAlpha;g.globalAlpha=o*al;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=o},add=f=>{g.globalCompositeOperation='lighter';f();g.globalCompositeOperation='source-over'};
/* ---- sound, only after a tap ---- */
const wake=()=>{if(au){au.resume();return}try{au=new(window.AudioContext||webkitAudioContext)();out0=au.createGain();out0.gain.value=quiet?0:.6;const c=au.createDynamicsCompressor();out0.connect(c);c.connect(au.destination)}catch(e){au=null}};
function tone(f0,f1,d,v,type='sine',cut=0,dl=0,a=.01){if(!au)return;const n=au.currentTime+dl,o=au.createOscillator(),e=au.createGain();o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+d);e.gain.setValueAtTime(0,n);e.gain.linearRampToValueAtTime(v,n+a);e.gain.exponentialRampToValueAtTime(.0001,n+d);let k=o;if(cut){const f=au.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;o.connect(f);k=f}k.connect(e);e.connect(out0);o.start(n);o.stop(n+d+.05)}
function noise(d,f0,f1,v,q=.8,dl=0){if(!au)return;const n=au.sampleRate*d|0,b=au.createBuffer(1,n,au.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.sin(Math.PI*Math.min(1,i/n*1.0))**.7;const s=au.createBufferSource(),f=au.createBiquadFilter(),e=au.createGain(),T=au.currentTime+dl;s.buffer=b;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,T);f.frequency.exponentialRampToValueAtTime(f1,T+d);e.gain.value=v;s.connect(f);f.connect(e);e.connect(out0);s.start(T)}
const thud=()=>{tone(95,34,.5,.8);noise(.22,420,120,.5)};
const once=(k,T,f)=>{if(T>=k&&!fired[k]){fired[k]=1;f()}},jump=v=>{if(!RM){hop.v=v;hop.h=Math.max(hop.h,.1)}};
/* ---- Ember: the app's own drawing ---- */
function ember(x,y,r,o){const gold=o.gold||0,T=t;g.save();g.translate(x,y+r);g.scale(1+hop.q*.5,1-hop.q*.5);g.translate(0,-r);
 const H=r*(mix(2.2,2.7,gold)+.13*Math.sin(T*2.3)+.07*Math.sin(T*5.9)),sw=(R,h,y)=>{if(y>=0)return 0;const u=Math.min(1,-y/h);return(RM?0:1)*u*u*(R*.32*Math.sin(T*1.9)*(1-gold*.7)+R*.12*Math.sin(T*4.7+1))};
 const body=(R,h,y0)=>{g.beginPath();for(const s of[1,-1])for(let i=0;i<=64;i++){const k=s>0?i/64:1-i/64,y=R-(R+h)*k**1.3;let w;if(y>=0)w=Math.sqrt(Math.max(0,R*R-y*y));else{const u=Math.min(1,-y/h);w=R*(1-u**1.5)**1.6*(1+(RM?0:.1*u*Math.sin(T*(s>0?7.1:6.3)+y*.1)))}g.lineTo(sw(R,h,y)+s*w,y0+y)}g.closePath()};
 const grad=(a,b)=>{const q=g.createLinearGradient(0,r,0,-H);a.forEach((c,i)=>q.addColorStop(c[0],c[1]));g.fillStyle=q;g.fill()};
 g.shadowBlur=r*.9;g.shadowColor='rgba(255,110,40,.85)';body(r,H,0);grad([[0,'#EF5527'],[.42,'#FF7B31'],[.8,'rgba(255,150,70,.85)'],[1,'rgba(255,175,90,.3)']]);
 if(gold>.01){const a=g.globalAlpha;g.globalAlpha=a*gold;g.shadowColor='#FFD24F';body(r,H,0);grad([[0,'#FF9A1F'],[.5,'#FFC83A'],[1,'#FFF2B0']]);g.globalAlpha=a}
 g.shadowBlur=r*.5;g.shadowColor='rgba(255,196,100,.9)';body(r*.72,H*.6,r*.14);const q=g.createRadialGradient(0,r*.28,0,0,r*.05,r*1.15);[[0,'#FFFBEC'],[.38,'#FFE6A6'],[.72,'#FFB650'],[1,'rgba(255,150,60,0)']].forEach(c=>q.addColorStop(...c));g.fillStyle=q;g.fill();g.shadowBlur=0;
 const ink='rgba(62,26,8,.95)',ey=r*.1,lx=(o.lx||0)*r*.13+(o.chew?Math.sin(T*16)*r*.02:0),ly=(o.ly||0)*r*.09,F=o.face;for(const s of[-1,1]){rg(s*r*.62+lx*.4,ey+r*.3,r*.22,[[0,'rgba(255,112,96,.45)'],[1,'rgba(255,112,96,0)']]);const X=s*r*.37+lx,Y=ey+ly;g.fillStyle=g.strokeStyle=ink;g.lineCap='round';
  if(F==='calm'){g.lineWidth=r*.1;g.beginPath();g.moveTo(X-r*.19,Y);g.lineTo(X+r*.19,Y);g.stroke();continue}if(F==='joy'){g.lineWidth=r*.11;g.beginPath();g.arc(X,Y+r*.1,r*.21,Math.PI*1.1,Math.PI*1.9);g.stroke();continue}if(F==='push'){g.lineWidth=r*.1;g.beginPath();g.moveTo(X+s*r*.17,Y-r*.14);g.lineTo(X-s*r*.13,Y+r*.01);g.lineTo(X+s*r*.17,Y+r*.15);g.stroke();continue}
  const b=Math.max(.08,blink);g.beginPath();g.ellipse(X,Y,r*.22,r*.265*b,0,Math.PI,0);g.quadraticCurveTo(X,Y+r*.41*b,X-r*.22,Y);g.fill();if(b>.4){g.fillStyle='#FFF8EC';g.beginPath();g.arc(X-r*.06,Y-r*.1*b,r*.066,0,7);g.arc(X+r*.07,Y+r*.08*b,r*.03,0,7);g.fill()}if(F==='hero'){g.strokeStyle=ink;g.lineWidth=r*.1;g.beginPath();g.moveTo(X-s*r*.26,Y-r*.26);g.lineTo(X+s*r*.24,Y-r*.43);g.stroke()}}
 g.strokeStyle=ink;g.lineWidth=r*.06;g.beginPath();const my=ey+r*.33;if(F==='hero'||F==='push'){g.moveTo(-r*.13,my+r*.04);g.lineTo(r*.14,my)}else if(F==='calm'&&!o.chew){g.moveTo(-r*.09+lx,my+r*.03);g.lineTo(r*.09+lx,my+r*.03)}else if(o.chew)g.ellipse(lx,my+r*.02,r*.07,r*(.03+.05*Math.abs(Math.sin(T*8))),0,0,7);else g.arc(lx*.5,my-r*.03,r*(F==='joy'?.14:.1),.25,Math.PI-.25);g.stroke();g.restore()}
const arm=(x0,y0,cx,cy,x1,y1,w)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,'#F7692B');q.addColorStop(1,'#FFC260');g.strokeStyle=q;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(cx,cy,x1,y1);g.stroke()};
/* ---- golden storm ---- */
const spikes=(k,n,sd)=>{const r=60*k;g.beginPath();g.moveTo(-r*.8,r*.35);for(let i=0;i<=n;i++){const u=i/n*2-1,w=.5+.5*Math.sin(t*13+i*2.4+sd),hh=r*(2.5-1.5*u*u+(i%2?.75:0))*(.82+.3*w),X=u*r*1.05+Math.sin(t*9+i+sd)*r*.03;g.quadraticCurveTo(X-r*.1,-hh*.35,X,-hh+r*.5);g.quadraticCurveTo(X+r*.03,-hh*.3,X+r*.11,-hh*.22)}g.lineTo(r*.8,r*.35);g.bezierCurveTo(r*.6,r*1.25,-r*.6,r*1.25,-r*.8,r*.35);g.closePath()};
function aura(y,p){if(p<.01)return;const o=g.globalAlpha;g.save();g.translate(EX,y);g.shadowColor='#FFC23C';g.shadowBlur=40;for(const[k,a,c,s]of[[1.85,.30,'#FFB52E',0],[1.48,.5,'#FFD24F',3],[1.15,.7,'#FFF0A8',7]]){g.globalAlpha=a*p;g.fillStyle=c;spikes(k*(.55+.45*p),9,s);g.fill()}g.restore();g.globalAlpha=o}
const zap=(p)=>{if(RM||p<.2)return;g.save();g.translate(EX,GY);g.strokeStyle='#EAF6FF';g.shadowBlur=12;g.shadowColor='#7FC4FF';const n=Math.floor(t*11);for(let k=0;k<3;k++){const R=i=>{const v=Math.sin((n+k*31)*12.9898+i*78.233)*43758.5453;return v-Math.floor(v)};if(R(0)>.55*p+.1)continue;let x=(R(1)*2-1)*110,y=-30-R(2)*210;g.lineWidth=1.6+R(3)*1.4;g.beginPath();g.moveTo(x,y);for(let i=0;i<4;i++){x+=(R(4+i)-.5)*46;y+=16+R(9+i)*16;g.lineTo(x,y)}g.stroke()}g.restore()};
const ROCK=[[-130,-60,13],[-105,-150,9],[120,-95,11],[98,-190,8],[-62,-235,7],[140,-20,9],[30,-250,6],[-150,-110,7]];
const dust=(x,n,v)=>{if(!RM)for(let i=0;i<n;i++)P.push({x:x+(Math.random()-.5)*120,y:GY+8,vx:(Math.random()-.5)*v,vy:-Math.random()*v*.35,g:60,r:9+Math.random()*16,l:0,m:.7+Math.random()*.6,c:'190,160,125',a:.28})};
function bits(dt){P=P.filter(p=>(p.l+=dt)<p.m);for(const p of P){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const u=p.l/p.m;rg(p.x,p.y,p.r*(1+u),[[0,`rgba(${p.c},${p.a*(1-u)})`],[p.hard?.6:.2,`rgba(${p.c},${p.a*(1-u)*(p.hard?1:.7)})`],[1,`rgba(${p.c},0)`]])}}
const face={lx:0,ly:0,tx:0,ty:0,n:0};
return{wake,get busy(){return scene},mute(q){quiet=q;if(au)out0.gain.value=q?0:.6},
over:(x,y)=>x>L.x+L.s*.1&&x<L.x+L.s*.95&&y>L.y+L.s*.05&&y<L.y+L.s*.98,
tap(x,y){wake();if(scene&&t-at<1.2)return;if(scene||this.over(x,y)){last=last%3+1;scene=last;at=t;fired={};P=[];tone(210,120,.06,.5,'square',1400);tone(900,500,.03,.3,'square',3000);return true}if(Math.hypot(x-EX,y-GY+60)<110){jump(360);tone(660,880,.18,.18)}},
draw(dt){t+=dt;const T=scene?t-at:0,N=LEN[scene];if(scene&&T>N){scene=0;hop.h=0}
 const fin=scene?1-ss(N-.9,N,T):0,dim=(scene===1?.9*ss(.1,.5,T):scene===2?.72*ss(0,.5,T):scene===3?.12*ss(0,.4,T):0)*fin;
 if(t>nb){const u=(t-nb)/.16;blink=u<.5?1-u*1.8:.1+(u-.5)*1.8;if(u>=1){blink=1;nb=t+1.8+Math.random()*3}}
 if(t>face.n){face.tx=Math.random()*1.6-.6;face.ty=Math.random()-.5;face.n=t+1.4+Math.random()*2}
 if(hop.h>0||hop.v>0){hop.v-=dt*1500;hop.h+=hop.v*dt;if(hop.h<=0){hop.h=0;hop.v=0;hop.q=.3}}hop.q*=Math.exp(-dt*9);shake*=Math.exp(-dt*6);
 const gold=scene===2?ss(2.7,2.85,T)*(1-ss(6.9,7.6,T)):0,build=scene===2?ss(.5,2.7,T)*(1-ss(6.7,7.5,T)):0;
 if(scene===1){once(.55,T,()=>{noise(.5,300,1600,.35);tone(60,58,2.6,.5,'sawtooth',260,0,.25);tone(90,87,2.6,.35,'sawtooth',300,0,.25)});once(1.15,T,()=>{[130.8,196,261.6,311.1].forEach((f,i)=>tone(f,f,3.8,.17,'sawtooth',760,i*.02,.5));jump(330)});once(3.2,T,()=>[196,293.7,392,466.2].forEach((f,i)=>tone(f,f,4,.13,'sawtooth',900,i*.02,.5)))}
 if(scene===2){once(.35,T,()=>{tone(55,220,2.4,.5,'sawtooth',500,0,1.6);noise(2.4,160,1500,.4,.6)});once(2.72,T,()=>{thud();noise(1.1,2200,200,.6,.5);[261.6,392,523.3,784].forEach(f=>tone(f,f,1.6,.14,'sawtooth',1800));shake=RM?0:13;dust(EX,16,420)});once(3.3,T,()=>noise(3.2,300,420,.22,.5));if(build>.1&&!gold)shake=RM?0:Math.max(shake,build*2.6)}
 if(scene===3){once(.62,T,()=>{thud();shake=RM?0:14;dust(EX,18,360);hop.q=-.4;if(!RM)jump(150)});for(const k of[2.35,3.35])once(k,T,()=>tone(150,300,.28,.25,'triangle'));for(const k of[4.7,5.5,6.3])once(k,T,()=>{noise(.09,1900,700,.5,1.2);if(!RM)for(let i=0;i<7;i++)P.push({x:EX+70,y:GY-72,vx:(Math.random()-.5)*120,vy:-Math.random()*120,g:520,r:3.5,l:0,m:.6,c:'226,164,86',a:1,hard:1})});once(7.15,T,()=>{noise(.5,300,1500,.3);jump(260)});once(8.25,T,()=>{thud();tone(1500,1470,.5,.08);shake=RM?0:11})}
 g.save();g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 /* sky, and what the lamp writes on it */
 g.drawImage(pic.sky,0,0,1080,1300,80,70,590,700);
 const on=scene===1?(T<.55?0:T<.62?.7:T<.7?.15:T<.78?.9:T<.86?.4:1)*fin:0,sx=SKY[0]+(RM?0:Math.sin(t*.7)*5*on),sy=SKY[1]+(RM?0:Math.cos(t*.53)*3),grow=out((T-.55)/.5);
 if(on)add(()=>{for(const[x,y,r,a]of[[300,250,150,.16],[400,290,160,.16],[350,200,130,.14],[460,220,120,.1],[250,330,120,.1]])rg(x+Math.sin(t*.25+x)*16,y,r,[[0,`rgba(190,205,255,${a*1.6})`],[1,'rgba(150,170,230,0)']],on);rg(sx,sy,185*grow,[[0,'rgba(255,238,190,.95)'],[.68,'rgba(255,224,156,.88)'],[.78,'rgba(255,205,120,.28)'],[1,'rgba(255,190,100,0)']],on)});
 if(scene===1&&T>.95){const k=out((T-.95)/.45);g.save();g.globalAlpha=k*fin;g.translate(sx,sy+5);g.scale(1.25-.25*k,1.25-.25*k);g.fillStyle='#14203F';g.shadowBlur=6;g.shadowColor='#14203F';g.textAlign='center';g.textBaseline='middle';g.font=`900 ${letter.length>1?150:232}px SG`;g.fillText(letter,0,0);g.restore()}
 g.drawImage(pic.room,40,0,720,1126);if(dim>.01){g.globalAlpha=dim;g.drawImage(pic.dark,40,0,720,1126);g.globalAlpha=1}
 if(gold>.01)add(()=>rg(EX,GY-90,560,[[0,'rgba(255,190,70,.5)'],[.5,'rgba(255,150,40,.16)'],[1,'rgba(255,140,30,0)']],gold*(.85+.15*Math.sin(t*17))));
 /* light beam */
 if(on){const l=grow,bx=mix(C[0],sx,l),by=mix(C[1],sy,l);add(()=>{for(const[w,a]of[[1.12,.3],[.96,.42]]){const b=g.createLinearGradient(C[0],C[1],sx,sy);b.addColorStop(0,`rgba(255,232,170,${a*1.3*on})`);b.addColorStop(1,`rgba(255,220,150,${a*.16*on})`);g.fillStyle=b;g.beginPath();g.moveTo(C[0]-44*w,C[1]+38*w);g.lineTo(bx-mix(44,128,l)*w,by+26*l);g.lineTo(bx+mix(44,118,l)*w,by-44*l);g.lineTo(C[0]+46*w,C[1]-44*w);g.closePath();g.fill()}for(let i=0;i<34;i++){const u=(i*.0618+t*.018*(1+i%3))%1,v=Math.sin(i*7.3+t*.35),x=mix(C[0],sx,u)+v*(40+80*u),y=mix(C[1],sy,u)-v*20;rg(x,y,2.4+i%3,[[0,'rgba(255,242,208,.9)'],[1,'rgba(255,230,170,0)']],on*grow*Math.sin(u*Math.PI))}})}
 /* the lamp */
 rg(0,0,1,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,0)']]);g.save();g.translate(L.x+L.s*.53,L.y+L.s*.93);g.scale(1,.2);rg(0,0,L.s*.3,[[0,'rgba(10,6,4,.5)'],[.6,'rgba(10,6,4,.25)'],[1,'rgba(10,6,4,0)']]);g.restore();
 g.drawImage(pic.lamp,L.x,L.y,L.s,L.s);const nt=Math.min(1,dim*1.25);if(nt>.01){g.globalAlpha=nt;g.drawImage(pic.lampn,L.x,L.y,L.s,L.s);g.globalAlpha=1}
 add(()=>rg(C[0],C[1],scene===1?180:130,[[0,'rgba(255,226,160,.85)'],[1,'rgba(255,190,100,0)']],scene===1?on:scene?.12:.34+(RM?0:.16*Math.sin(t*2.2))));
 /* floor: rings and stones of the storm */
 if(build>.01){g.strokeStyle='#FFE282';for(let i=0;i<3;i++){const u=(t*.9+i/3)%1;g.globalAlpha=build*(1-u)*.7;g.lineWidth=3*(1-u)+.6;g.beginPath();g.ellipse(EX,GY,70+190*u,(70+190*u)*.24,0,0,TAU);g.stroke()}g.globalAlpha=1;ROCK.forEach(([x,y,s],i)=>{const k=ss(.1+i*.07,1,build),fall=scene===2?ss(6.8,7.4,T):0,Y=GY+mix(6,y+Math.sin(t*2+i)*7,k*(1-fall*fall));if(k<.02)return;g.save();g.translate(EX+x,Y);g.rotate(t*.6*(i%2?1:-1)+i);const q=g.createLinearGradient(0,-s,0,s);q.addColorStop(0,'#FFDE9A');q.addColorStop(1,'#5A3218');g.fillStyle=q;g.globalAlpha=cl(k*3)*(1-fall);g.beginPath();for(const[a,b]of[[-1,-.3],[-.2,-1],[.9,-.5],[1,.5],[.1,1],[-.8,.7]])g.lineTo(a*s,b*s);g.closePath();g.fill();g.restore()})}
 if(scene===2&&T>2.72&&T<3.5){const u=(T-2.72)/.78;add(()=>{g.strokeStyle=`rgba(255,240,190,${(1-u)*.9})`;g.lineWidth=16*(1-u);g.beginPath();g.ellipse(EX,GY-50,60+520*out(u),40+330*out(u),0,0,TAU);g.stroke()})}
 const r=56+6*gold,ey=GY-r*.95-hop.h-(gold?14*gold+4*Math.sin(t*3)*gold:0),glow=.45;
 g.save();g.translate(EX,GY+4);g.scale(1,.25);add(()=>rg(0,0,r*4,[[0,'rgba(255,160,70,.5)'],[1,'rgba(255,120,40,0)']]));g.restore();add(()=>rg(EX,ey,r*5,[[0,`rgba(255,150,60,${glow})`],[.4,'rgba(255,110,40,.13)'],[1,'rgba(255,90,30,0)']]));
 let F={lx:face.lx,ly:face.ly,face:'open'};const k=1-Math.exp(-dt*12);let tx=face.tx,ty=face.ty;
 if(scene===1){tx=.8;ty=T>.8?-1.3:.1;if(T>1.2&&T<2.4||T>5.6)F.face='joy'}
 if(scene===2)F.face=T<.5?'open':T<2.72?'push':T<7?'hero':'joy';
 /* barbell: falls, goes up twice, flies away, lands outside */
 if(scene===3){const up=T<2.1?0:T<3.1?back((T-2.1)/.5)*(1-ss(2.75,3.05,T)*.45):T<7.1?mix(.55,1,back((T-3.1)/.5)):1;let by;if(T<.62)by=mix(-300,GY-62,(T/.62)**2);else by=mix(GY-62,GY-238,up);if(T>7.15)by-=1500*(T-7.15);
  const hold=T>1.35,hx=EX-6,reach=out((T-1.35)/.45);const bf=T<1.8&&T>.62;if(!bf&&by>-400)g.drawImage(pic.bar,EX-162,by-72,330,151);
  if(hold&&T<7.5){const Y=T>7.15?mix(GY-238,GY-120,out((T-7.15)/.3)):by;arm(EX-36,GY-66,mix(EX-50,EX-74,up),GY-120,mix(EX-50,hx,reach),mix(GY-84,Y+8,reach),23)}
  F.face=T<.62?'open':T<7?'calm':'joy';tx=0;ty=0;if(T<.62){ty=-1.4}F.chew=T>4.75&&T<7;
  ember(EX,ey,r,Object.assign(F,{lx:face.lx,ly:face.ly}));if(bf)g.drawImage(pic.bar,EX-162,by-72,330,151);
  if(T>3.9&&T<7){const a=out((T-3.9)/.4),sz=92*[1,.8,.58,0][T<4.7?0:T<5.5?1:T<6.3?2:3],nb=(T>4.45&&T<4.75||T>5.25&&T<5.55||T>6.05&&T<6.35)?1:0,bx=EX+mix(104,86,nb),yy=GY+mix(-10,mix(-62,-76,nb),a);arm(EX+42,GY-46,EX+64,GY-20,bx-16,yy+24,20);if(sz)g.drawImage(pic.puff,bx-sz/2,yy-sz/2,sz,sz)}
  if(T>8.1&&T<8.25)face.tx=1}
 else{if(build>.01)aura(ey,Math.max(gold,build*.34*(.7+.3*Math.sin(t*21))));ember(EX+(scene===2&&!gold&&build>.05&&!RM?Math.sin(t*70)*build*3:0),ey,r,Object.assign(F,{gold}));zap(Math.max(gold,build*.5))}
 face.lx+=(tx-face.lx)*k;face.ly+=(ty-face.ly)*k;
 if(gold>.3&&!RM&&Math.random()<dt*40)P.push({x:EX+(Math.random()-.5)*190,y:GY,vx:0,vy:-160-Math.random()*220,g:-60,r:3+Math.random()*3,l:0,m:1,c:'255,222,120',a:1,hard:1});
 bits(dt);if(scene===2&&T>2.7&&T<3.1&&!RM){g.fillStyle=`rgba(255,246,214,${.55*(1-(T-2.7)/.4)})`;g.fillRect(-100,-100,2200,1400)}
 g.restore()}}}
if(typeof module!=='undefined')module.exports=heroLamp;
