// "Play my story", the live walk. Built from walk/ (see walk/README.md); don't edit this file.
const FILES={"song.json":"song.97e418ba.json","city.json":"city.233a8e75.json","city-data.json":"city-data.871e5dc8.json","isles.json":"isles.5d1b7a71.json","isles-data.json":"isles-data.5cd49f5c.json","man.json":"man.f6ed993c.json","stars.json":"stars.1f48c0d2.json","crease.png":"crease.d433ee01.png","hair.png":"hair.7e4fb99c.png","caveat.woff2":"caveat.c5e74a40.woff2","song.mp3":"song.831e329f.mp3"};
const first=["song.json","city.json","city-data.json","isles.json","isles-data.json","man.json","stars.json","caveat.woff2"];let early={};
// starts the downloads as soon as a pointer rests on the button; the first opening takes them over
export const warm=(base)=>{for(const f of first)if(!early[f]){early[f]=fetch(base+FILES[f]);early[f].catch(()=>{delete early[f];});}};
const took=(f)=>{const p=early[f];delete early[f];return p;};
export function open(HOST){HOST.took=took;warm(HOST.base);
var __w=(()=>{var Ml=Object.defineProperty;var Bp=Object.getOwnPropertyDescriptor;var Op=Object.getOwnPropertyNames;var kp=Object.prototype.hasOwnProperty;var Hp=(i,t)=>{for(var e in t)Ml(i,e,{get:t[e],enumerable:!0})},Vp=(i,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Op(t))!kp.call(i,s)&&s!==e&&Ml(i,s,{get:()=>t[s],enumerable:!(n=Bp(t,s))||n.enumerable});return i};var Gp=i=>Vp(Ml({},"__esModule",{value:!0}),i);var i1={};Hp(i1,{close:()=>Dp,start:()=>Lp,walk:()=>Up});var Qe=HOST,Ce=i=>Qe.root.querySelector(i),Tn=new AbortController,un=(i,t,e,n={})=>i.addEventListener(t,e,{...n,signal:Tn.signal}),za=i=>Qe.base+FILES[i],Xr=async i=>{let t=await(Qe.took(i)??fetch(za(i)));if(!t.ok)throw new Error(`${i} ${t.status}`);return t},jn=async i=>(await Xr(i)).json();var Eh=`
:host{position:fixed;inset:0;z-index:2147483000;display:block;color-scheme:light;transition:opacity .5s}
:host([hidden]){display:none}
*{box-sizing:border-box}#w{position:absolute;inset:0;overflow:hidden;color:#28233c;font:700 22px/1.15 WalkHand,Caveat,cursive;letter-spacing:normal;text-align:left;-webkit-tap-highlight-color:transparent}
#paper{position:absolute;inset:0;background:#fbf7ed;opacity:0;transition:opacity 1.6s ease .5s}.ready #paper{opacity:1}
/* iPhone Safari (see scripts/under-head.js): the box is page content, and its paper carries on behind the two bars */
:host(.under){position:absolute;inset:var(--walk-top,130px) 0 auto 0;height:var(--under-view);transform:translateZ(0)}:host(.under) #w{overflow:visible}:host(.under) #paper{top:-130px;bottom:-180px}
#scr{position:absolute;inset:0;overflow:hidden scroll;overscroll-behavior:none;scrollbar-width:none;touch-action:pan-y;cursor:grab;outline:none;-webkit-user-select:none;user-select:none;visibility:hidden}#scr::-webkit-scrollbar{display:none}.ready #scr{visibility:visible}.look #scr{touch-action:none}.drag #scr{cursor:grabbing}
canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block;visibility:hidden}.ready canvas{visibility:visible}
button,a.b{font:inherit;color:inherit;background:#fffdf6;border:2px solid #28233c;border-radius:255px 18px 225px 18px/18px 225px 18px 255px;padding:9px 20px 11px;min-height:46px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
button:disabled{opacity:.5}button:hover,a.b:hover{background:#ffe9a8}:focus-visible{outline:3px solid #d8492f;outline-offset:3px}
#ui{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s}.ready #ui{opacity:1}#ui>*{pointer-events:auto}
#foot{position:absolute;left:30px;bottom:30px;display:flex;flex-direction:column;align-items:flex-start;gap:8px;pointer-events:none}#foot>*{pointer-events:auto}
#hint{font-size:26px;background:#fffdf6;border-radius:8px;padding:2px 12px 5px;transition:opacity .4s;pointer-events:none}.on #hint{opacity:0}.tell #hint{opacity:1}
#row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;pointer-events:none!important}#row>*{pointer-events:auto}#look{opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s}.rest #look{opacity:1;visibility:visible}.end #look{opacity:0;visibility:hidden}.look #look{background:#ffe9a8}
#cv{position:absolute;right:26px;top:24px}
#fps{position:absolute;left:30px;top:88px;background:#fffdf6;border-radius:8px;padding:5px 12px 7px;font-size:20px;white-space:nowrap}@media(min-width:761px){.night #fps{left:auto;top:auto;right:30px;bottom:30px}}
#marks{position:absolute;right:20px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column}
#marks button{position:relative;align-self:flex-end;background:none;border:0;padding:0 6px;min-height:0;height:clamp(17px,calc((100vh - 230px)/18),40px);min-width:44px;flex-direction:row-reverse;gap:9px;border-radius:8px}
#marks i{width:13px;height:13px;border:2.5px solid #28233c;border-radius:50%;background:#fffdf6;flex:none}#marks .now i{background:#d8492f}
#marks span{position:absolute;right:28px;white-space:nowrap;pointer-events:none;background:#fffdf6;border-radius:7px;padding:1px 9px 3px;opacity:0;transition:opacity .2s}#marks button:hover span,#marks button:focus-visible span,#marks .now span{opacity:1}
#open{position:absolute;left:0;top:0;background:#ffd95e;opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s;white-space:nowrap;box-shadow:0 0 0 4px #fff6d066,0 0 34px #ffe48c}#open.on{opacity:1;visibility:visible}#open:hover{background:#ffe99a}
#all{display:none}.named #all{display:inline-flex}.night #look{display:none}
#sk{position:absolute;inset:0;overflow:hidden;pointer-events:none!important}#sk button{position:absolute;left:0;top:0;background:none;border:0;padding:0;pointer-events:none;color:#fff3d6;text-shadow:0 0 5px #10143c,0 1px 3px #10143c,0 0 12px #10143c}
#sk .st{width:44px;height:44px;min-height:0;margin:-22px 0 0 -22px;border-radius:50%;justify-content:center}#sk .st span{position:absolute;top:32px;white-space:nowrap;font-size:clamp(14px,2.3vh,20px);opacity:0;transition:opacity .25s}
#sk .hot,#sk .open{z-index:2}#sk .hot span,#sk .open span{opacity:1;font-size:25px}#sk.all .st span,#sk.g0 .st:not(.far) span,#sk.g1 .st:not(.far) span,#sk.g2 .st:not(.far) span,#sk.g3 .st:not(.far) span{opacity:1}
#sk .tt{min-height:0;font-size:clamp(25px,4.4vh,40px);color:#ffd99a;opacity:0;transition:opacity .8s}.named #sk .tt{opacity:1}#sk .tt:last-of-type,#sk .tt:disabled{font-size:23px;color:#ccd4ff}.named #sk .tt.far{opacity:.3}
#star{position:absolute;width:320px;background:#fffdf6;border:2px solid #28233c;border-radius:14px;padding:16px 20px 18px;visibility:hidden;opacity:0;translate:0 10px;transition:opacity .22s,translate .22s,visibility .22s}#star.on{visibility:visible;opacity:1;translate:0 0}
#star b{display:block;font-size:32px;line-height:1;padding-right:40px}#star small{display:inline-block;font-size:20px;margin:8px 0 10px;padding:0 10px 2px;border-radius:9px;background:color-mix(in srgb,var(--c,#ffd27a) 38%,#fffdf6)}#star p{margin:0;font-size:23px}
#star button{position:absolute;right:6px;top:6px;width:44px;height:44px;min-height:0;padding:0;border:0;background:none;justify-content:center;font-size:30px}
#back{position:absolute;left:26px;top:24px;gap:9px}#back svg{width:19px;height:19px;flex:none}
#wait{position:absolute;left:50%;bottom:calc(34px + env(safe-area-inset-bottom,0px));translate:-50% 0;display:grid;justify-items:center;gap:9px;padding:12px 24px 16px;font-size:26px;white-space:nowrap;background:#fffdf6;border:2px solid #28233c;border-radius:255px 18px 225px 18px/18px 225px 18px 255px;opacity:0;animation:in .35s .25s forwards;transition:opacity .4s,visibility .4s}.ready #wait{visibility:hidden;opacity:0;animation:none}.busy #wait{visibility:visible;opacity:1;transition-delay:.3s}.busy #bar{display:none}.busy #hint{opacity:0}@keyframes in{to{opacity:1}}
#bar{width:210px;height:10px;border:2px solid #28233c;border-radius:9px;overflow:hidden}#bar i{display:block;height:100%;width:4%;background:#d8492f;transition:width .3s}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(max-width:760px){#sk .st span{font-size:13.5px;top:29px}#sk .hot span,#sk .open span{font-size:19px}#sk .tt{font-size:25px}#sk .tt:disabled{font-size:17px}#star{left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));width:auto;translate:0 30px;padding:18px 20px 22px}#cv,#back{top:14px;font-size:19px;padding:6px 15px 8px;min-height:44px}#cv{right:12px}#back{left:12px}#fps{left:14px;top:68px;font-size:15px;line-height:1.15;max-width:calc(100vw - 226px);overflow:hidden;padding:4px 9px 5px}#marks{right:2px;top:46%}#marks span{display:none}#foot{left:0;right:0;align-items:center;bottom:calc(22px + env(safe-area-inset-bottom,0px))}}
@media(max-width:388px){#row{flex-wrap:nowrap;gap:6px}#row>*{font-size:19px;padding:7px 11px 9px;min-height:44px;white-space:nowrap}}
@media(max-width:340px){#cv,#back{font-size:17px;padding:6px 9px 8px}#back{gap:4px}}
@media(max-height:480px){#marks{top:calc(50% + 34px)}}
`;var Th=`<div id="w" role="dialog" aria-modal="true" aria-label="Play my story"><div id="paper"></div><canvas aria-label="Islands rise from the sea and join into one planet; a traveller with a red backpack then walks its road, which is painted in watercolour as he goes"></canvas><div id="scr" tabindex="-1"><div id="road"></div></div>
<div class="sr"><h2>Play my story</h2><p>Manipal: B.Tech in IT. Image recognition lab: a model trained on 10,000 images to recognise 100 foods. Learning Tower: four verified AI and machine learning certificates. GMNG: more than one million users, 200,000 of them joined in one month through referrals. XY ADS: $100k a month in ad spend through an exchange built from scratch. The Library: GMAT, and a library for children. The Lisbon MBA, and a summer at MIT Sloan. Sovena: 59 teas reviewed. MR Neo: the whole company AI-native in under two months; skills that found 588 bugs and UX issues. Lará: an AI hotel platform with reply drafts in four languages. Hobby Park: 50 m rifle at national level. At the end of the road, one empty plot: available now for the next stop. Then night falls, and forty-eight skills light up as stars.</p></div>
<div id="ui" inert><div id="sk" inert></div><div id="fps" role="status" aria-live="off">…</div><a class="b" id="cv" href="/cv/">Straight to the CV</a><nav id="marks" aria-label="Stops"></nav>
<div id="foot"><span id="hint">Scroll to raise the islands</span><div id="row"><button id="play" type="button" disabled>Play it with the song</button><button id="look" type="button" aria-pressed="false">Look around</button><button id="all" type="button" aria-pressed="false">Show every name</button></div></div>
<a class="b" id="open" href="/cv/" inert>Open my CV</a>
<div id="star" role="dialog" aria-label="Skill" inert><b></b><small></small><p></p><button type="button" aria-label="Close">×</button></div></div>
<button id="back" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5C12 8 10 10 8 12c2 2.200 4 4 6.500 6.500"/></svg>Back to the city</button>
<div id="wait" role="status"><span>Sharpening the pencils</span><div id="bar"><i></i></div></div>
<audio></audio></div>`;var Ah=Qe.el.shadowRoot??Qe.el.attachShadow({mode:"open"});Ah.innerHTML=`<style>${Eh}</style>${Th}`;Qe.root=Ah.querySelector("#w");Qe.root.querySelector("#back").onclick=()=>Qe.leave();var qp=0,Rh=1,Yp=2;var Bf=1,$p=2,Ui=3,gi=0,yn=1,Yt=2,ji=0,ir=1,Ch=2,Ph=3,Ih=4,xu=5,xs=100,Zp=101,Kp=102,Jp=103,Qp=104,yu=200,_u=201,jp=202,tm=203,ia=204,sa=205,em=206,nm=207,im=208,sm=209,rm=210,am=211,om=212,lm=213,cm=214,ec=0,nc=1,ic=2,or=3,sc=4,rc=5,ac=6,oc=7,Of=0,um=1,hm=2,ts=0,fm=1,dm=2,pm=3,mm=4,gm=5,vm=6,xm=7,Lh="attached",ym="detached",kf=300,lr=301,cr=302,lc=303,cc=304,No=306,bs=1e3,Ms=1001,uc=1002,Cn=1003,_m=1004;var Ba=1005;var We=1006,bl=1007;var kn=1008;var ii=1009,Hf=1010,Vf=1011,ra=1012,Mu=1013,ws=1014,mi=1015,ha=1016,bu=1017,wu=1018,ur=1020,Gf=35902,Wf=1021,Xf=1022,Hn=1023,qf=1024,Yf=1025,sr=1026,hr=1027,$f=1028,Su=1029,Zf=1030,Eu=1031;var Tu=1033,lo=33776,co=33777,uo=33778,ho=33779,hc=35840,fc=35841,dc=35842,pc=35843,mc=36196,gc=37492,vc=37496,xc=37808,yc=37809,_c=37810,Mc=37811,bc=37812,wc=37813,Sc=37814,Ec=37815,Tc=37816,Ac=37817,Rc=37818,Cc=37819,Pc=37820,Ic=37821,fo=36492,Lc=36494,Dc=36495,Kf=36283,Uc=36284,Nc=36285,Fc=36286;var po=2300,zc=2301,wl=2302,Dh=2400,Uh=2401,Nh=2402;var Mm=3200,bm=3201;var wm=0,Sm=1,Le="",On="srgb",_i="srgb-linear",Fo="linear",Me="srgb";var Hs=7680;var Fh=519,Em=512,Tm=513,Am=514,zo=515,Rm=516,Cm=517,Pm=518,Im=519,zh=35044,Jf=35048;var vi="300 es",Fi=2e3,mo=2001,es=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},rn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Bh=1234567,Qr=Math.PI/180,aa=180/Math.PI;function Ps(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(rn[i&255]+rn[i>>8&255]+rn[i>>16&255]+rn[i>>24&255]+"-"+rn[t&255]+rn[t>>8&255]+"-"+rn[t>>16&15|64]+rn[t>>24&255]+"-"+rn[e&63|128]+rn[e>>8&255]+"-"+rn[e>>16&255]+rn[e>>24&255]+rn[n&255]+rn[n>>8&255]+rn[n>>16&255]+rn[n>>24&255]).toLowerCase()}function je(i,t,e){return Math.max(t,Math.min(e,i))}function Au(i,t){return(i%t+t)%t}function Lm(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Dm(i,t,e){return i!==t?(e-i)/(t-i):0}function jr(i,t,e){return(1-e)*i+e*t}function Um(i,t,e,n){return jr(i,t,1-Math.exp(-e*n))}function Nm(i,t=1){return t-Math.abs(Au(i,t*2)-t)}function Fm(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function zm(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Bm(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Om(i,t){return i+Math.random()*(t-i)}function km(i){return i*(.5-Math.random())}function Hm(i){i!==void 0&&(Bh=i);let t=Bh+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Vm(i){return i*Qr}function Gm(i){return i*aa}function Wm(i){return(i&i-1)===0&&i!==0}function Xm(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function qm(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Ym(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),u=r((t+n)/2),c=a((t+n)/2),d=r((t-n)/2),m=a((t-n)/2),h=r((n-t)/2),v=a((n-t)/2);switch(s){case"XYX":i.set(o*c,l*d,l*m,o*u);break;case"YZY":i.set(l*m,o*c,l*d,o*u);break;case"ZXZ":i.set(l*d,l*m,o*c,o*u);break;case"XZX":i.set(o*c,l*v,l*h,o*u);break;case"YXY":i.set(l*h,o*c,l*v,o*u);break;case"ZYZ":i.set(l*v,l*h,o*c,o*u);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function er(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function hn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Ve={DEG2RAD:Qr,RAD2DEG:aa,generateUUID:Ps,clamp:je,euclideanModulo:Au,mapLinear:Lm,inverseLerp:Dm,lerp:jr,damp:Um,pingpong:Nm,smoothstep:Fm,smootherstep:zm,randInt:Bm,randFloat:Om,randFloatSpread:km,seededRandom:Hm,degToRad:Vm,radToDeg:Gm,isPowerOfTwo:Wm,ceilPowerOfTwo:Xm,floorPowerOfTwo:qm,setQuaternionFromProperEuler:Ym,normalize:hn,denormalize:er},Nt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(je(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Jt=class i{constructor(t,e,n,s,r,a,o,l,u){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,u)}set(t,e,n,s,r,a,o,l,u){let c=this.elements;return c[0]=t,c[1]=s,c[2]=o,c[3]=e,c[4]=r,c[5]=l,c[6]=n,c[7]=a,c[8]=u,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],u=n[1],c=n[4],d=n[7],m=n[2],h=n[5],v=n[8],_=s[0],p=s[3],f=s[6],M=s[1],x=s[4],g=s[7],T=s[2],b=s[5],A=s[8];return r[0]=a*_+o*M+l*T,r[3]=a*p+o*x+l*b,r[6]=a*f+o*g+l*A,r[1]=u*_+c*M+d*T,r[4]=u*p+c*x+d*b,r[7]=u*f+c*g+d*A,r[2]=m*_+h*M+v*T,r[5]=m*p+h*x+v*b,r[8]=m*f+h*g+v*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],u=t[7],c=t[8];return e*a*c-e*o*u-n*r*c+n*o*l+s*r*u-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],u=t[7],c=t[8],d=c*a-o*u,m=o*l-c*r,h=u*r-a*l,v=e*d+n*m+s*h;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/v;return t[0]=d*_,t[1]=(s*u-c*n)*_,t[2]=(o*n-s*a)*_,t[3]=m*_,t[4]=(c*e-s*l)*_,t[5]=(s*r-o*e)*_,t[6]=h*_,t[7]=(n*l-u*e)*_,t[8]=(a*e-n*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),u=Math.sin(r);return this.set(n*l,n*u,-n*(l*a+u*o)+a+t,-s*u,s*l,-s*(-u*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Sl.makeScale(t,e)),this}rotate(t){return this.premultiply(Sl.makeRotation(-t)),this}translate(t,e){return this.premultiply(Sl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Sl=new Jt;function Qf(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function oa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function $m(){let i=oa("canvas");return i.style.display="block",i}var Oh={};function Kr(i){i in Oh||(Oh[i]=!0,console.warn(i))}function Zm(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Km(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Jm(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var ce={enabled:!0,workingColorSpace:_i,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===Me&&(i.r=zi(i.r),i.g=zi(i.g),i.b=zi(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===Me&&(i.r=rr(i.r),i.g=rr(i.g),i.b=rr(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Le?Fo:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function zi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function rr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var kh=[.64,.33,.3,.6,.15,.06],Hh=[.2126,.7152,.0722],Vh=[.3127,.329],Gh=new Jt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Wh=new Jt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ce.define({[_i]:{primaries:kh,whitePoint:Vh,transfer:Fo,toXYZ:Gh,fromXYZ:Wh,luminanceCoefficients:Hh,workingColorSpaceConfig:{unpackColorSpace:On},outputColorSpaceConfig:{drawingBufferColorSpace:On}},[On]:{primaries:kh,whitePoint:Vh,transfer:Me,toXYZ:Gh,fromXYZ:Wh,luminanceCoefficients:Hh,outputColorSpaceConfig:{drawingBufferColorSpace:On}}});var Vs,Bc=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Vs===void 0&&(Vs=oa("canvas")),Vs.width=t.width,Vs.height=t.height;let n=Vs.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Vs}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=oa("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=zi(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(zi(e[n]/255)*255):e[n]=zi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Qm=0,go=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Qm++}),this.uuid=Ps(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(El(s[a].image)):r.push(El(s[a]))}else r=El(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function El(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Bc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var jm=0,dn=class i extends es{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Ms,s=Ms,r=We,a=kn,o=Hn,l=ii,u=i.DEFAULT_ANISOTROPY,c=Le){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:jm++}),this.uuid=Ps(),this.name="",this.source=new go(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=u,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Nt(0,0),this.repeat=new Nt(1,1),this.center=new Nt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Jt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==kf)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case bs:t.x=t.x-Math.floor(t.x);break;case Ms:t.x=t.x<0?0:1;break;case uc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case bs:t.y=t.y-Math.floor(t.y);break;case Ms:t.y=t.y<0?0:1;break;case uc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};dn.DEFAULT_IMAGE=null;dn.DEFAULT_MAPPING=kf;dn.DEFAULT_ANISOTROPY=1;var ae=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,u=l[0],c=l[4],d=l[8],m=l[1],h=l[5],v=l[9],_=l[2],p=l[6],f=l[10];if(Math.abs(c-m)<.01&&Math.abs(d-_)<.01&&Math.abs(v-p)<.01){if(Math.abs(c+m)<.1&&Math.abs(d+_)<.1&&Math.abs(v+p)<.1&&Math.abs(u+h+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(u+1)/2,g=(h+1)/2,T=(f+1)/2,b=(c+m)/4,A=(d+_)/4,C=(v+p)/4;return x>g&&x>T?x<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(x),s=b/n,r=A/n):g>T?g<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(g),n=b/s,r=C/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=A/r,s=C/r),this.set(n,s,r,e),this}let M=Math.sqrt((p-v)*(p-v)+(d-_)*(d-_)+(m-c)*(m-c));return Math.abs(M)<.001&&(M=1),this.x=(p-v)/M,this.y=(d-_)/M,this.z=(m-c)/M,this.w=Math.acos((u+h+f-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Oc=class extends es{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ae(0,0,t,e),this.scissorTest=!1,this.viewport=new ae(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:We,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new dn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new go(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Vn=class extends Oc{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},vo=class extends dn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Cn,this.minFilter=Cn,this.wrapR=Ms,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var kc=class extends dn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Cn,this.minFilter=Cn,this.wrapR=Ms,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Xe=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],u=n[s+1],c=n[s+2],d=n[s+3],m=r[a+0],h=r[a+1],v=r[a+2],_=r[a+3];if(o===0){t[e+0]=l,t[e+1]=u,t[e+2]=c,t[e+3]=d;return}if(o===1){t[e+0]=m,t[e+1]=h,t[e+2]=v,t[e+3]=_;return}if(d!==_||l!==m||u!==h||c!==v){let p=1-o,f=l*m+u*h+c*v+d*_,M=f>=0?1:-1,x=1-f*f;if(x>Number.EPSILON){let T=Math.sqrt(x),b=Math.atan2(T,f*M);p=Math.sin(p*b)/T,o=Math.sin(o*b)/T}let g=o*M;if(l=l*p+m*g,u=u*p+h*g,c=c*p+v*g,d=d*p+_*g,p===1-o){let T=1/Math.sqrt(l*l+u*u+c*c+d*d);l*=T,u*=T,c*=T,d*=T}}t[e]=l,t[e+1]=u,t[e+2]=c,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],u=n[s+2],c=n[s+3],d=r[a],m=r[a+1],h=r[a+2],v=r[a+3];return t[e]=o*v+c*d+l*h-u*m,t[e+1]=l*v+c*m+u*d-o*h,t[e+2]=u*v+c*h+o*m-l*d,t[e+3]=c*v-o*d-l*m-u*h,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,u=o(n/2),c=o(s/2),d=o(r/2),m=l(n/2),h=l(s/2),v=l(r/2);switch(a){case"XYZ":this._x=m*c*d+u*h*v,this._y=u*h*d-m*c*v,this._z=u*c*v+m*h*d,this._w=u*c*d-m*h*v;break;case"YXZ":this._x=m*c*d+u*h*v,this._y=u*h*d-m*c*v,this._z=u*c*v-m*h*d,this._w=u*c*d+m*h*v;break;case"ZXY":this._x=m*c*d-u*h*v,this._y=u*h*d+m*c*v,this._z=u*c*v+m*h*d,this._w=u*c*d-m*h*v;break;case"ZYX":this._x=m*c*d-u*h*v,this._y=u*h*d+m*c*v,this._z=u*c*v-m*h*d,this._w=u*c*d+m*h*v;break;case"YZX":this._x=m*c*d+u*h*v,this._y=u*h*d+m*c*v,this._z=u*c*v-m*h*d,this._w=u*c*d-m*h*v;break;case"XZY":this._x=m*c*d-u*h*v,this._y=u*h*d-m*c*v,this._z=u*c*v+m*h*d,this._w=u*c*d+m*h*v;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],u=e[2],c=e[6],d=e[10],m=n+o+d;if(m>0){let h=.5/Math.sqrt(m+1);this._w=.25/h,this._x=(c-l)*h,this._y=(r-u)*h,this._z=(a-s)*h}else if(n>o&&n>d){let h=2*Math.sqrt(1+n-o-d);this._w=(c-l)/h,this._x=.25*h,this._y=(s+a)/h,this._z=(r+u)/h}else if(o>d){let h=2*Math.sqrt(1+o-n-d);this._w=(r-u)/h,this._x=(s+a)/h,this._y=.25*h,this._z=(l+c)/h}else{let h=2*Math.sqrt(1+d-n-o);this._w=(a-s)/h,this._x=(r+u)/h,this._y=(l+c)/h,this._z=.25*h}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(je(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,u=e._z,c=e._w;return this._x=n*c+a*o+s*u-r*l,this._y=s*c+a*l+r*o-n*u,this._z=r*c+a*u+n*l-s*o,this._w=a*c-n*o-s*l-r*u,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let h=1-e;return this._w=h*a+e*this._w,this._x=h*n+e*this._x,this._y=h*s+e*this._y,this._z=h*r+e*this._z,this.normalize(),this}let u=Math.sqrt(l),c=Math.atan2(u,o),d=Math.sin((1-e)*c)/u,m=Math.sin(e*c)/u;return this._w=a*d+this._w*m,this._x=n*d+this._x*m,this._y=s*d+this._y*m,this._z=r*d+this._z*m,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Xh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Xh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,u=2*(a*s-o*n),c=2*(o*e-r*s),d=2*(r*n-a*e);return this.x=e+l*u+a*d-o*c,this.y=n+l*c+o*u-r*d,this.z=s+l*d+r*c-a*u,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Tl.copy(this).projectOnVector(t),this.sub(Tl)}reflect(t){return this.sub(Tl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(je(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Tl=new D,Xh=new Xe,xi=class{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(ti.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(ti.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=ti.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,ti):ti.fromBufferAttribute(r,a),ti.applyMatrix4(t.matrixWorld),this.expandByPoint(ti);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Oa.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Oa.copy(n.boundingBox)),Oa.applyMatrix4(t.matrixWorld),this.union(Oa)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ti),ti.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(qr),ka.subVectors(this.max,qr),Gs.subVectors(t.a,qr),Ws.subVectors(t.b,qr),Xs.subVectors(t.c,qr),Yi.subVectors(Ws,Gs),$i.subVectors(Xs,Ws),hs.subVectors(Gs,Xs);let e=[0,-Yi.z,Yi.y,0,-$i.z,$i.y,0,-hs.z,hs.y,Yi.z,0,-Yi.x,$i.z,0,-$i.x,hs.z,0,-hs.x,-Yi.y,Yi.x,0,-$i.y,$i.x,0,-hs.y,hs.x,0];return!Al(e,Gs,Ws,Xs,ka)||(e=[1,0,0,0,1,0,0,0,1],!Al(e,Gs,Ws,Xs,ka))?!1:(Ha.crossVectors(Yi,$i),e=[Ha.x,Ha.y,Ha.z],Al(e,Gs,Ws,Xs,ka))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ti).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ti).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ci[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ci[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ci[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ci[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ci[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ci[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ci[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ci[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ci),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Ci=[new D,new D,new D,new D,new D,new D,new D,new D],ti=new D,Oa=new xi,Gs=new D,Ws=new D,Xs=new D,Yi=new D,$i=new D,hs=new D,qr=new D,ka=new D,Ha=new D,fs=new D;function Al(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){fs.fromArray(i,r);let o=s.x*Math.abs(fs.x)+s.y*Math.abs(fs.y)+s.z*Math.abs(fs.z),l=t.dot(fs),u=e.dot(fs),c=n.dot(fs);if(Math.max(-Math.max(l,u,c),Math.min(l,u,c))>o)return!1}return!0}var t0=new xi,Yr=new D,Rl=new D,Ss=class{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):t0.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Yr.subVectors(t,this.center);let e=Yr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Yr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Rl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Yr.copy(t.center).add(Rl)),this.expandByPoint(Yr.copy(t.center).sub(Rl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Pi=new D,Cl=new D,Va=new D,Zi=new D,Pl=new D,Ga=new D,Il=new D,xo=class{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Pi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Pi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Pi.copy(this.origin).addScaledVector(this.direction,e),Pi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Cl.copy(t).add(e).multiplyScalar(.5),Va.copy(e).sub(t).normalize(),Zi.copy(this.origin).sub(Cl);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Va),o=Zi.dot(this.direction),l=-Zi.dot(Va),u=Zi.lengthSq(),c=Math.abs(1-a*a),d,m,h,v;if(c>0)if(d=a*l-o,m=a*o-l,v=r*c,d>=0)if(m>=-v)if(m<=v){let _=1/c;d*=_,m*=_,h=d*(d+a*m+2*o)+m*(a*d+m+2*l)+u}else m=r,d=Math.max(0,-(a*m+o)),h=-d*d+m*(m+2*l)+u;else m=-r,d=Math.max(0,-(a*m+o)),h=-d*d+m*(m+2*l)+u;else m<=-v?(d=Math.max(0,-(-a*r+o)),m=d>0?-r:Math.min(Math.max(-r,-l),r),h=-d*d+m*(m+2*l)+u):m<=v?(d=0,m=Math.min(Math.max(-r,-l),r),h=m*(m+2*l)+u):(d=Math.max(0,-(a*r+o)),m=d>0?r:Math.min(Math.max(-r,-l),r),h=-d*d+m*(m+2*l)+u);else m=a>0?-r:r,d=Math.max(0,-(a*m+o)),h=-d*d+m*(m+2*l)+u;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Cl).addScaledVector(Va,m),h}intersectSphere(t,e){Pi.subVectors(t.center,this.origin);let n=Pi.dot(this.direction),s=Pi.dot(Pi)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,u=1/this.direction.x,c=1/this.direction.y,d=1/this.direction.z,m=this.origin;return u>=0?(n=(t.min.x-m.x)*u,s=(t.max.x-m.x)*u):(n=(t.max.x-m.x)*u,s=(t.min.x-m.x)*u),c>=0?(r=(t.min.y-m.y)*c,a=(t.max.y-m.y)*c):(r=(t.max.y-m.y)*c,a=(t.min.y-m.y)*c),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(t.min.z-m.z)*d,l=(t.max.z-m.z)*d):(o=(t.max.z-m.z)*d,l=(t.min.z-m.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Pi)!==null}intersectTriangle(t,e,n,s,r){Pl.subVectors(e,t),Ga.subVectors(n,t),Il.crossVectors(Pl,Ga);let a=this.direction.dot(Il),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Zi.subVectors(this.origin,t);let l=o*this.direction.dot(Ga.crossVectors(Zi,Ga));if(l<0)return null;let u=o*this.direction.dot(Pl.cross(Zi));if(u<0||l+u>a)return null;let c=-o*Zi.dot(Il);return c<0?null:this.at(c/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},$t=class i{constructor(t,e,n,s,r,a,o,l,u,c,d,m,h,v,_,p){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,u,c,d,m,h,v,_,p)}set(t,e,n,s,r,a,o,l,u,c,d,m,h,v,_,p){let f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=l,f[2]=u,f[6]=c,f[10]=d,f[14]=m,f[3]=h,f[7]=v,f[11]=_,f[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/qs.setFromMatrixColumn(t,0).length(),r=1/qs.setFromMatrixColumn(t,1).length(),a=1/qs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),u=Math.sin(s),c=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let m=a*c,h=a*d,v=o*c,_=o*d;e[0]=l*c,e[4]=-l*d,e[8]=u,e[1]=h+v*u,e[5]=m-_*u,e[9]=-o*l,e[2]=_-m*u,e[6]=v+h*u,e[10]=a*l}else if(t.order==="YXZ"){let m=l*c,h=l*d,v=u*c,_=u*d;e[0]=m+_*o,e[4]=v*o-h,e[8]=a*u,e[1]=a*d,e[5]=a*c,e[9]=-o,e[2]=h*o-v,e[6]=_+m*o,e[10]=a*l}else if(t.order==="ZXY"){let m=l*c,h=l*d,v=u*c,_=u*d;e[0]=m-_*o,e[4]=-a*d,e[8]=v+h*o,e[1]=h+v*o,e[5]=a*c,e[9]=_-m*o,e[2]=-a*u,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let m=a*c,h=a*d,v=o*c,_=o*d;e[0]=l*c,e[4]=v*u-h,e[8]=m*u+_,e[1]=l*d,e[5]=_*u+m,e[9]=h*u-v,e[2]=-u,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let m=a*l,h=a*u,v=o*l,_=o*u;e[0]=l*c,e[4]=_-m*d,e[8]=v*d+h,e[1]=d,e[5]=a*c,e[9]=-o*c,e[2]=-u*c,e[6]=h*d+v,e[10]=m-_*d}else if(t.order==="XZY"){let m=a*l,h=a*u,v=o*l,_=o*u;e[0]=l*c,e[4]=-d,e[8]=u*c,e[1]=m*d+_,e[5]=a*c,e[9]=h*d-v,e[2]=v*d-h,e[6]=o*c,e[10]=_*d+m}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(e0,t,n0)}lookAt(t,e,n){let s=this.elements;return An.subVectors(t,e),An.lengthSq()===0&&(An.z=1),An.normalize(),Ki.crossVectors(n,An),Ki.lengthSq()===0&&(Math.abs(n.z)===1?An.x+=1e-4:An.z+=1e-4,An.normalize(),Ki.crossVectors(n,An)),Ki.normalize(),Wa.crossVectors(An,Ki),s[0]=Ki.x,s[4]=Wa.x,s[8]=An.x,s[1]=Ki.y,s[5]=Wa.y,s[9]=An.y,s[2]=Ki.z,s[6]=Wa.z,s[10]=An.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],u=n[12],c=n[1],d=n[5],m=n[9],h=n[13],v=n[2],_=n[6],p=n[10],f=n[14],M=n[3],x=n[7],g=n[11],T=n[15],b=s[0],A=s[4],C=s[8],S=s[12],y=s[1],R=s[5],L=s[9],I=s[13],U=s[2],W=s[6],G=s[10],Q=s[14],X=s[3],at=s[7],K=s[11],rt=s[15];return r[0]=a*b+o*y+l*U+u*X,r[4]=a*A+o*R+l*W+u*at,r[8]=a*C+o*L+l*G+u*K,r[12]=a*S+o*I+l*Q+u*rt,r[1]=c*b+d*y+m*U+h*X,r[5]=c*A+d*R+m*W+h*at,r[9]=c*C+d*L+m*G+h*K,r[13]=c*S+d*I+m*Q+h*rt,r[2]=v*b+_*y+p*U+f*X,r[6]=v*A+_*R+p*W+f*at,r[10]=v*C+_*L+p*G+f*K,r[14]=v*S+_*I+p*Q+f*rt,r[3]=M*b+x*y+g*U+T*X,r[7]=M*A+x*R+g*W+T*at,r[11]=M*C+x*L+g*G+T*K,r[15]=M*S+x*I+g*Q+T*rt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],u=t[13],c=t[2],d=t[6],m=t[10],h=t[14],v=t[3],_=t[7],p=t[11],f=t[15];return v*(+r*l*d-s*u*d-r*o*m+n*u*m+s*o*h-n*l*h)+_*(+e*l*h-e*u*m+r*a*m-s*a*h+s*u*c-r*l*c)+p*(+e*u*d-e*o*h-r*a*d+n*a*h+r*o*c-n*u*c)+f*(-s*o*c-e*l*d+e*o*m+s*a*d-n*a*m+n*l*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],u=t[7],c=t[8],d=t[9],m=t[10],h=t[11],v=t[12],_=t[13],p=t[14],f=t[15],M=d*p*u-_*m*u+_*l*h-o*p*h-d*l*f+o*m*f,x=v*m*u-c*p*u-v*l*h+a*p*h+c*l*f-a*m*f,g=c*_*u-v*d*u+v*o*h-a*_*h-c*o*f+a*d*f,T=v*d*l-c*_*l-v*o*m+a*_*m+c*o*p-a*d*p,b=e*M+n*x+s*g+r*T;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/b;return t[0]=M*A,t[1]=(_*m*r-d*p*r-_*s*h+n*p*h+d*s*f-n*m*f)*A,t[2]=(o*p*r-_*l*r+_*s*u-n*p*u-o*s*f+n*l*f)*A,t[3]=(d*l*r-o*m*r-d*s*u+n*m*u+o*s*h-n*l*h)*A,t[4]=x*A,t[5]=(c*p*r-v*m*r+v*s*h-e*p*h-c*s*f+e*m*f)*A,t[6]=(v*l*r-a*p*r-v*s*u+e*p*u+a*s*f-e*l*f)*A,t[7]=(a*m*r-c*l*r+c*s*u-e*m*u-a*s*h+e*l*h)*A,t[8]=g*A,t[9]=(v*d*r-c*_*r-v*n*h+e*_*h+c*n*f-e*d*f)*A,t[10]=(a*_*r-v*o*r+v*n*u-e*_*u-a*n*f+e*o*f)*A,t[11]=(c*o*r-a*d*r-c*n*u+e*d*u+a*n*h-e*o*h)*A,t[12]=T*A,t[13]=(c*_*s-v*d*s+v*n*m-e*_*m-c*n*p+e*d*p)*A,t[14]=(v*o*s-a*_*s-v*n*l+e*_*l+a*n*p-e*o*p)*A,t[15]=(a*d*s-c*o*s+c*n*l-e*d*l-a*n*m+e*o*m)*A,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,u=r*a,c=r*o;return this.set(u*a+n,u*o-s*l,u*l+s*o,0,u*o+s*l,c*o+n,c*l-s*a,0,u*l-s*o,c*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,u=r+r,c=a+a,d=o+o,m=r*u,h=r*c,v=r*d,_=a*c,p=a*d,f=o*d,M=l*u,x=l*c,g=l*d,T=n.x,b=n.y,A=n.z;return s[0]=(1-(_+f))*T,s[1]=(h+g)*T,s[2]=(v-x)*T,s[3]=0,s[4]=(h-g)*b,s[5]=(1-(m+f))*b,s[6]=(p+M)*b,s[7]=0,s[8]=(v+x)*A,s[9]=(p-M)*A,s[10]=(1-(m+_))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=qs.set(s[0],s[1],s[2]).length(),a=qs.set(s[4],s[5],s[6]).length(),o=qs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],ei.copy(this);let u=1/r,c=1/a,d=1/o;return ei.elements[0]*=u,ei.elements[1]*=u,ei.elements[2]*=u,ei.elements[4]*=c,ei.elements[5]*=c,ei.elements[6]*=c,ei.elements[8]*=d,ei.elements[9]*=d,ei.elements[10]*=d,e.setFromRotationMatrix(ei),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=Fi){let l=this.elements,u=2*r/(e-t),c=2*r/(n-s),d=(e+t)/(e-t),m=(n+s)/(n-s),h,v;if(o===Fi)h=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===mo)h=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=c,l[9]=m,l[13]=0,l[2]=0,l[6]=0,l[10]=h,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Fi){let l=this.elements,u=1/(e-t),c=1/(n-s),d=1/(a-r),m=(e+t)*u,h=(n+s)*c,v,_;if(o===Fi)v=(a+r)*d,_=-2*d;else if(o===mo)v=r*d,_=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*u,l[4]=0,l[8]=0,l[12]=-m,l[1]=0,l[5]=2*c,l[9]=0,l[13]=-h,l[2]=0,l[6]=0,l[10]=_,l[14]=-v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},qs=new D,ei=new $t,e0=new D(0,0,0),n0=new D(1,1,1),Ki=new D,Wa=new D,An=new D,qh=new $t,Yh=new Xe,Pn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],u=s[5],c=s[9],d=s[2],m=s[6],h=s[10];switch(e){case"XYZ":this._y=Math.asin(je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-c,h),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(m,u),this._z=0);break;case"YXZ":this._x=Math.asin(-je(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(o,h),this._z=Math.atan2(l,u)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(je(m,-1,1)),Math.abs(m)<.9999999?(this._y=Math.atan2(-d,h),this._z=Math.atan2(-a,u)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-je(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(m,h),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,u));break;case"YZX":this._z=Math.asin(je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-c,u),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,h));break;case"XZY":this._z=Math.asin(-je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(m,u),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-c,h),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return qh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(qh,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Yh.setFromEuler(this),this.setFromQuaternion(Yh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Pn.DEFAULT_ORDER="XYZ";var yo=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},i0=0,$h=new D,Ys=new Xe,Ii=new $t,Xa=new D,$r=new D,s0=new D,r0=new Xe,Zh=new D(1,0,0),Kh=new D(0,1,0),Jh=new D(0,0,1),Qh={type:"added"},a0={type:"removed"},$s={type:"childadded",child:null},Ll={type:"childremoved",child:null},Gn=class i extends es{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:i0++}),this.uuid=Ps(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new D,e=new Pn,n=new Xe,s=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new $t},normalMatrix:{value:new Jt}}),this.matrix=new $t,this.matrixWorld=new $t,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new yo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ys.setFromAxisAngle(t,e),this.quaternion.multiply(Ys),this}rotateOnWorldAxis(t,e){return Ys.setFromAxisAngle(t,e),this.quaternion.premultiply(Ys),this}rotateX(t){return this.rotateOnAxis(Zh,t)}rotateY(t){return this.rotateOnAxis(Kh,t)}rotateZ(t){return this.rotateOnAxis(Jh,t)}translateOnAxis(t,e){return $h.copy(t).applyQuaternion(this.quaternion),this.position.add($h.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Zh,t)}translateY(t){return this.translateOnAxis(Kh,t)}translateZ(t){return this.translateOnAxis(Jh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ii.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Xa.copy(t):Xa.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),$r.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ii.lookAt($r,Xa,this.up):Ii.lookAt(Xa,$r,this.up),this.quaternion.setFromRotationMatrix(Ii),s&&(Ii.extractRotation(s.matrixWorld),Ys.setFromRotationMatrix(Ii),this.quaternion.premultiply(Ys.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Qh),$s.child=t,this.dispatchEvent($s),$s.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(a0),Ll.child=t,this.dispatchEvent(Ll),Ll.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ii.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ii.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ii),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Qh),$s.child=t,this.dispatchEvent($s),$s.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($r,t,s0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($r,r0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let u=0,c=l.length;u<c;u++){let d=l[u];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,u=this.material.length;l<u;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),u=a(t.textures),c=a(t.images),d=a(t.shapes),m=a(t.skeletons),h=a(t.animations),v=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),u.length>0&&(n.textures=u),c.length>0&&(n.images=c),d.length>0&&(n.shapes=d),m.length>0&&(n.skeletons=m),h.length>0&&(n.animations=h),v.length>0&&(n.nodes=v)}return n.object=s,n;function a(o){let l=[];for(let u in o){let c=o[u];delete c.metadata,l.push(c)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Gn.DEFAULT_UP=new D(0,1,0);Gn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Gn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ni=new D,Li=new D,Dl=new D,Di=new D,Zs=new D,Ks=new D,jh=new D,Ul=new D,Nl=new D,Fl=new D,zl=new ae,Bl=new ae,Ol=new ae,ys=class i{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),ni.subVectors(t,e),s.cross(ni);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){ni.subVectors(s,e),Li.subVectors(n,e),Dl.subVectors(t,e);let a=ni.dot(ni),o=ni.dot(Li),l=ni.dot(Dl),u=Li.dot(Li),c=Li.dot(Dl),d=a*u-o*o;if(d===0)return r.set(0,0,0),null;let m=1/d,h=(u*l-o*c)*m,v=(a*c-o*l)*m;return r.set(1-h-v,v,h)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Di)===null?!1:Di.x>=0&&Di.y>=0&&Di.x+Di.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,Di)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Di.x),l.addScaledVector(a,Di.y),l.addScaledVector(o,Di.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return zl.setScalar(0),Bl.setScalar(0),Ol.setScalar(0),zl.fromBufferAttribute(t,e),Bl.fromBufferAttribute(t,n),Ol.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(zl,r.x),a.addScaledVector(Bl,r.y),a.addScaledVector(Ol,r.z),a}static isFrontFacing(t,e,n,s){return ni.subVectors(n,e),Li.subVectors(t,e),ni.cross(Li).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ni.subVectors(this.c,this.b),Li.subVectors(this.a,this.b),ni.cross(Li).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Zs.subVectors(s,n),Ks.subVectors(r,n),Ul.subVectors(t,n);let l=Zs.dot(Ul),u=Ks.dot(Ul);if(l<=0&&u<=0)return e.copy(n);Nl.subVectors(t,s);let c=Zs.dot(Nl),d=Ks.dot(Nl);if(c>=0&&d<=c)return e.copy(s);let m=l*d-c*u;if(m<=0&&l>=0&&c<=0)return a=l/(l-c),e.copy(n).addScaledVector(Zs,a);Fl.subVectors(t,r);let h=Zs.dot(Fl),v=Ks.dot(Fl);if(v>=0&&h<=v)return e.copy(r);let _=h*u-l*v;if(_<=0&&u>=0&&v<=0)return o=u/(u-v),e.copy(n).addScaledVector(Ks,o);let p=c*v-h*d;if(p<=0&&d-c>=0&&h-v>=0)return jh.subVectors(r,s),o=(d-c)/(d-c+(h-v)),e.copy(s).addScaledVector(jh,o);let f=1/(p+_+m);return a=_*f,o=m*f,e.copy(n).addScaledVector(Zs,a).addScaledVector(Ks,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},jf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ji={h:0,s:0,l:0},qa={h:0,s:0,l:0};function kl(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Rt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=On){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ce.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=ce.workingColorSpace){return this.r=t,this.g=e,this.b=n,ce.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=ce.workingColorSpace){if(t=Au(t,1),e=je(e,0,1),n=je(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=kl(a,r,t+1/3),this.g=kl(a,r,t),this.b=kl(a,r,t-1/3)}return ce.toWorkingColorSpace(this,s),this}setStyle(t,e=On){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=On){let n=jf[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=zi(t.r),this.g=zi(t.g),this.b=zi(t.b),this}copyLinearToSRGB(t){return this.r=rr(t.r),this.g=rr(t.g),this.b=rr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=On){return ce.fromWorkingColorSpace(an.copy(this),t),Math.round(je(an.r*255,0,255))*65536+Math.round(je(an.g*255,0,255))*256+Math.round(je(an.b*255,0,255))}getHexString(t=On){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ce.workingColorSpace){ce.fromWorkingColorSpace(an.copy(this),e);let n=an.r,s=an.g,r=an.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,u,c=(o+a)/2;if(o===a)l=0,u=0;else{let d=a-o;switch(u=c<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return t.h=l,t.s=u,t.l=c,t}getRGB(t,e=ce.workingColorSpace){return ce.fromWorkingColorSpace(an.copy(this),e),t.r=an.r,t.g=an.g,t.b=an.b,t}getStyle(t=On){ce.fromWorkingColorSpace(an.copy(this),t);let e=an.r,n=an.g,s=an.b;return t!==On?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Ji),this.setHSL(Ji.h+t,Ji.s+e,Ji.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ji),t.getHSL(qa);let n=jr(Ji.h,qa.h,e),s=jr(Ji.s,qa.s,e),r=jr(Ji.l,qa.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},an=new Rt;Rt.NAMES=jf;var o0=0,fr=class extends es{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:o0++}),this.uuid=Ps(),this.name="",this.blending=ir,this.side=gi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ia,this.blendDst=sa,this.blendEquation=xs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Rt(0,0,0),this.blendAlpha=0,this.depthFunc=or,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Fh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Hs,this.stencilZFail=Hs,this.stencilZPass=Hs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ir&&(n.blending=this.blending),this.side!==gi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ia&&(n.blendSrc=this.blendSrc),this.blendDst!==sa&&(n.blendDst=this.blendDst),this.blendEquation!==xs&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==or&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Fh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Hs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Hs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Hs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},_o=class extends fr{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Pn,this.combine=Of,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ge=new D,Ya=new Nt,ue=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=zh,this.updateRanges=[],this.gpuType=mi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ya.fromBufferAttribute(this,e),Ya.applyMatrix3(t),this.setXY(e,Ya.x,Ya.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix3(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=er(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=hn(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=er(e,this.array)),e}setX(t,e){return this.normalized&&(e=hn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=er(e,this.array)),e}setY(t,e){return this.normalized&&(e=hn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=er(e,this.array)),e}setZ(t,e){return this.normalized&&(e=hn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=er(e,this.array)),e}setW(t,e){return this.normalized&&(e=hn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=hn(e,this.array),n=hn(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=hn(e,this.array),n=hn(n,this.array),s=hn(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=hn(e,this.array),n=hn(n,this.array),s=hn(s,this.array),r=hn(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==zh&&(t.usage=this.usage),t}};var Mo=class extends ue{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var bo=class extends ue{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Et=class extends ue{constructor(t,e,n){super(new Float32Array(t),e,n)}},l0=0,Bn=new $t,Hl=new Gn,Js=new D,Rn=new xi,Zr=new xi,Ze=new D,de=class i extends es{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:l0++}),this.uuid=Ps(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Qf(t)?bo:Mo)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Jt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Bn.makeRotationFromQuaternion(t),this.applyMatrix4(Bn),this}rotateX(t){return Bn.makeRotationX(t),this.applyMatrix4(Bn),this}rotateY(t){return Bn.makeRotationY(t),this.applyMatrix4(Bn),this}rotateZ(t){return Bn.makeRotationZ(t),this.applyMatrix4(Bn),this}translate(t,e,n){return Bn.makeTranslation(t,e,n),this.applyMatrix4(Bn),this}scale(t,e,n){return Bn.makeScale(t,e,n),this.applyMatrix4(Bn),this}lookAt(t){return Hl.lookAt(t),Hl.updateMatrix(),this.applyMatrix4(Hl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Js).negate(),this.translate(Js.x,Js.y,Js.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Et(n,3))}else{for(let n=0,s=e.count;n<s;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new xi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Rn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ze.addVectors(this.boundingBox.min,Rn.min),this.boundingBox.expandByPoint(Ze),Ze.addVectors(this.boundingBox.max,Rn.max),this.boundingBox.expandByPoint(Ze)):(this.boundingBox.expandByPoint(Rn.min),this.boundingBox.expandByPoint(Rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ss);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){let n=this.boundingSphere.center;if(Rn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Zr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ze.addVectors(Rn.min,Zr.min),Rn.expandByPoint(Ze),Ze.addVectors(Rn.max,Zr.max),Rn.expandByPoint(Ze)):(Rn.expandByPoint(Zr.min),Rn.expandByPoint(Zr.max))}Rn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Ze.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ze));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let u=0,c=o.count;u<c;u++)Ze.fromBufferAttribute(o,u),l&&(Js.fromBufferAttribute(t,u),Ze.add(Js)),s=Math.max(s,n.distanceToSquared(Ze))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ue(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let C=0;C<n.count;C++)o[C]=new D,l[C]=new D;let u=new D,c=new D,d=new D,m=new Nt,h=new Nt,v=new Nt,_=new D,p=new D;function f(C,S,y){u.fromBufferAttribute(n,C),c.fromBufferAttribute(n,S),d.fromBufferAttribute(n,y),m.fromBufferAttribute(r,C),h.fromBufferAttribute(r,S),v.fromBufferAttribute(r,y),c.sub(u),d.sub(u),h.sub(m),v.sub(m);let R=1/(h.x*v.y-v.x*h.y);isFinite(R)&&(_.copy(c).multiplyScalar(v.y).addScaledVector(d,-h.y).multiplyScalar(R),p.copy(d).multiplyScalar(h.x).addScaledVector(c,-v.x).multiplyScalar(R),o[C].add(_),o[S].add(_),o[y].add(_),l[C].add(p),l[S].add(p),l[y].add(p))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let C=0,S=M.length;C<S;++C){let y=M[C],R=y.start,L=y.count;for(let I=R,U=R+L;I<U;I+=3)f(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let x=new D,g=new D,T=new D,b=new D;function A(C){T.fromBufferAttribute(s,C),b.copy(T);let S=o[C];x.copy(S),x.sub(T.multiplyScalar(T.dot(S))).normalize(),g.crossVectors(b,S);let R=g.dot(l[C])<0?-1:1;a.setXYZW(C,x.x,x.y,x.z,R)}for(let C=0,S=M.length;C<S;++C){let y=M[C],R=y.start,L=y.count;for(let I=R,U=R+L;I<U;I+=3)A(t.getX(I+0)),A(t.getX(I+1)),A(t.getX(I+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ue(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let m=0,h=n.count;m<h;m++)n.setXYZ(m,0,0,0);let s=new D,r=new D,a=new D,o=new D,l=new D,u=new D,c=new D,d=new D;if(t)for(let m=0,h=t.count;m<h;m+=3){let v=t.getX(m+0),_=t.getX(m+1),p=t.getX(m+2);s.fromBufferAttribute(e,v),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,p),c.subVectors(a,r),d.subVectors(s,r),c.cross(d),o.fromBufferAttribute(n,v),l.fromBufferAttribute(n,_),u.fromBufferAttribute(n,p),o.add(c),l.add(c),u.add(c),n.setXYZ(v,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(p,u.x,u.y,u.z)}else for(let m=0,h=e.count;m<h;m+=3)s.fromBufferAttribute(e,m+0),r.fromBufferAttribute(e,m+1),a.fromBufferAttribute(e,m+2),c.subVectors(a,r),d.subVectors(s,r),c.cross(d),n.setXYZ(m+0,c.x,c.y,c.z),n.setXYZ(m+1,c.x,c.y,c.z),n.setXYZ(m+2,c.x,c.y,c.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ze.fromBufferAttribute(t,e),Ze.normalize(),t.setXYZ(e,Ze.x,Ze.y,Ze.z)}toNonIndexed(){function t(o,l){let u=o.array,c=o.itemSize,d=o.normalized,m=new u.constructor(l.length*c),h=0,v=0;for(let _=0,p=l.length;_<p;_++){o.isInterleavedBufferAttribute?h=l[_]*o.data.stride+o.offset:h=l[_]*c;for(let f=0;f<c;f++)m[v++]=u[h++]}return new ue(m,c,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],u=t(l,n);e.setAttribute(o,u)}let r=this.morphAttributes;for(let o in r){let l=[],u=r[o];for(let c=0,d=u.length;c<d;c++){let m=u[c],h=t(m,n);l.push(h)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let u=a[o];e.addGroup(u.start,u.count,u.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let u in l)l[u]!==void 0&&(t[u]=l[u]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let u=n[l];t.data.attributes[l]=u.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let u=this.morphAttributes[l],c=[];for(let d=0,m=u.length;d<m;d++){let h=u[d];c.push(h.toJSON(t.data))}c.length>0&&(s[l]=c,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let u in s){let c=s[u];this.setAttribute(u,c.clone(e))}let r=t.morphAttributes;for(let u in r){let c=[],d=r[u];for(let m=0,h=d.length;m<h;m++)c.push(d[m].clone(e));this.morphAttributes[u]=c}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let u=0,c=a.length;u<c;u++){let d=a[u];this.addGroup(d.start,d.count,d.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},tf=new $t,ds=new xo,$a=new Ss,ef=new D,Za=new D,Ka=new D,Ja=new D,Vl=new D,Qa=new D,nf=new D,ja=new D,Ut=class extends Gn{constructor(t=new de,e=new _o){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Qa.set(0,0,0);for(let l=0,u=r.length;l<u;l++){let c=o[l],d=r[l];c!==0&&(Vl.fromBufferAttribute(d,t),a?Qa.addScaledVector(Vl,c):Qa.addScaledVector(Vl.sub(e),c))}e.add(Qa)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),$a.copy(n.boundingSphere),$a.applyMatrix4(r),ds.copy(t.ray).recast(t.near),!($a.containsPoint(ds.origin)===!1&&(ds.intersectSphere($a,ef)===null||ds.origin.distanceToSquared(ef)>(t.far-t.near)**2))&&(tf.copy(r).invert(),ds.copy(t.ray).applyMatrix4(tf),!(n.boundingBox!==null&&ds.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ds)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,u=r.attributes.uv,c=r.attributes.uv1,d=r.attributes.normal,m=r.groups,h=r.drawRange;if(o!==null)if(Array.isArray(a))for(let v=0,_=m.length;v<_;v++){let p=m[v],f=a[p.materialIndex],M=Math.max(p.start,h.start),x=Math.min(o.count,Math.min(p.start+p.count,h.start+h.count));for(let g=M,T=x;g<T;g+=3){let b=o.getX(g),A=o.getX(g+1),C=o.getX(g+2);s=to(this,f,t,n,u,c,d,b,A,C),s&&(s.faceIndex=Math.floor(g/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let v=Math.max(0,h.start),_=Math.min(o.count,h.start+h.count);for(let p=v,f=_;p<f;p+=3){let M=o.getX(p),x=o.getX(p+1),g=o.getX(p+2);s=to(this,a,t,n,u,c,d,M,x,g),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let v=0,_=m.length;v<_;v++){let p=m[v],f=a[p.materialIndex],M=Math.max(p.start,h.start),x=Math.min(l.count,Math.min(p.start+p.count,h.start+h.count));for(let g=M,T=x;g<T;g+=3){let b=g,A=g+1,C=g+2;s=to(this,f,t,n,u,c,d,b,A,C),s&&(s.faceIndex=Math.floor(g/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let v=Math.max(0,h.start),_=Math.min(l.count,h.start+h.count);for(let p=v,f=_;p<f;p+=3){let M=p,x=p+1,g=p+2;s=to(this,a,t,n,u,c,d,M,x,g),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}};function c0(i,t,e,n,s,r,a,o){let l;if(t.side===yn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===gi,o),l===null)return null;ja.copy(o),ja.applyMatrix4(i.matrixWorld);let u=e.ray.origin.distanceTo(ja);return u<e.near||u>e.far?null:{distance:u,point:ja.clone(),object:i}}function to(i,t,e,n,s,r,a,o,l,u){i.getVertexPosition(o,Za),i.getVertexPosition(l,Ka),i.getVertexPosition(u,Ja);let c=c0(i,t,e,n,Za,Ka,Ja,nf);if(c){let d=new D;ys.getBarycoord(nf,Za,Ka,Ja,d),s&&(c.uv=ys.getInterpolatedAttribute(s,o,l,u,d,new Nt)),r&&(c.uv1=ys.getInterpolatedAttribute(r,o,l,u,d,new Nt)),a&&(c.normal=ys.getInterpolatedAttribute(a,o,l,u,d,new D),c.normal.dot(n.direction)>0&&c.normal.multiplyScalar(-1));let m={a:o,b:l,c:u,normal:new D,materialIndex:0};ys.getNormal(Za,Ka,Ja,m.normal),c.face=m,c.barycoord=d}return c}var tn=class i extends de{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],u=[],c=[],d=[],m=0,h=0;v("z","y","x",-1,-1,n,e,t,a,r,0),v("z","y","x",1,-1,n,e,-t,a,r,1),v("x","z","y",1,1,t,n,e,s,a,2),v("x","z","y",1,-1,t,n,-e,s,a,3),v("x","y","z",1,-1,t,e,n,s,r,4),v("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Et(u,3)),this.setAttribute("normal",new Et(c,3)),this.setAttribute("uv",new Et(d,2));function v(_,p,f,M,x,g,T,b,A,C,S){let y=g/A,R=T/C,L=g/2,I=T/2,U=b/2,W=A+1,G=C+1,Q=0,X=0,at=new D;for(let K=0;K<G;K++){let rt=K*R-I;for(let mt=0;mt<W;mt++){let wt=mt*y-L;at[_]=wt*M,at[p]=rt*x,at[f]=U,u.push(at.x,at.y,at.z),at[_]=0,at[p]=0,at[f]=b>0?1:-1,c.push(at.x,at.y,at.z),d.push(mt/A),d.push(1-K/C),Q+=1}}for(let K=0;K<C;K++)for(let rt=0;rt<A;rt++){let mt=m+rt+W*K,wt=m+rt+W*(K+1),Y=m+(rt+1)+W*(K+1),it=m+(rt+1)+W*K;l.push(mt,wt,it),l.push(wt,Y,it),X+=6}o.addGroup(h,X,S),h+=X,m+=Q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function dr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function fn(i){let t={};for(let e=0;e<i.length;e++){let n=dr(i[e]);for(let s in n)t[s]=n[s]}return t}function u0(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function td(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ce.workingColorSpace}var h0={clone:dr,merge:fn},f0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,d0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ke=class extends fr{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=f0,this.fragmentShader=d0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=dr(t.uniforms),this.uniformsGroups=u0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},wo=class extends Gn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new $t,this.projectionMatrix=new $t,this.projectionMatrixInverse=new $t,this.coordinateSystem=Fi}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Qi=new D,sf=new Nt,rf=new Nt,on=class extends wo{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=aa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Qr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return aa*2*Math.atan(Math.tan(Qr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Qi.x,Qi.y).multiplyScalar(-t/Qi.z),Qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Qi.x,Qi.y).multiplyScalar(-t/Qi.z)}getViewSize(t,e){return this.getViewBounds(t,sf,rf),e.subVectors(rf,sf)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Qr*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,u=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/u,s*=a.width/l,n*=a.height/u}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Qs=-90,js=1,Hc=class extends Gn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new on(Qs,js,t,e);s.layers=this.layers,this.add(s);let r=new on(Qs,js,t,e);r.layers=this.layers,this.add(r);let a=new on(Qs,js,t,e);a.layers=this.layers,this.add(a);let o=new on(Qs,js,t,e);o.layers=this.layers,this.add(o);let l=new on(Qs,js,t,e);l.layers=this.layers,this.add(l);let u=new on(Qs,js,t,e);u.layers=this.layers,this.add(u)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let u of e)this.remove(u);if(t===Fi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===mo)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let u of e)this.add(u),u.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,u,c]=this.children,d=t.getRenderTarget(),m=t.getActiveCubeFace(),h=t.getActiveMipmapLevel(),v=t.xr.enabled;t.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,u),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,c),t.setRenderTarget(d,m,h),t.xr.enabled=v,n.texture.needsPMREMUpdate=!0}},So=class extends dn{constructor(t,e,n,s,r,a,o,l,u,c){t=t!==void 0?t:[],e=e!==void 0?e:lr,super(t,e,n,s,r,a,o,l,u,c),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Vc=class extends Vn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new So(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:We}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new tn(5,5,5),r=new Ke({name:"CubemapFromEquirect",uniforms:dr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:yn,blending:ji});r.uniforms.tEquirect.value=e;let a=new Ut(s,r),o=e.minFilter;return e.minFilter===kn&&(e.minFilter=We),new Hc(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},Gl=new D,p0=new D,m0=new Jt,Ni=class{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Gl.subVectors(n,e).cross(p0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Gl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||m0.getNormalMatrix(t),s=this.coplanarPoint(Gl).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},ps=new Ss,eo=new D,Eo=class{constructor(t=new Ni,e=new Ni,n=new Ni,s=new Ni,r=new Ni,a=new Ni){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Fi){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],u=s[4],c=s[5],d=s[6],m=s[7],h=s[8],v=s[9],_=s[10],p=s[11],f=s[12],M=s[13],x=s[14],g=s[15];if(n[0].setComponents(l-r,m-u,p-h,g-f).normalize(),n[1].setComponents(l+r,m+u,p+h,g+f).normalize(),n[2].setComponents(l+a,m+c,p+v,g+M).normalize(),n[3].setComponents(l-a,m-c,p-v,g-M).normalize(),n[4].setComponents(l-o,m-d,p-_,g-x).normalize(),e===Fi)n[5].setComponents(l+o,m+d,p+_,g+x).normalize();else if(e===mo)n[5].setComponents(o,d,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ps.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ps.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ps)}intersectsSprite(t){return ps.center.set(0,0,0),ps.radius=.7071067811865476,ps.applyMatrix4(t.matrixWorld),this.intersectsSphere(ps)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(eo.x=s.normal.x>0?t.max.x:t.min.x,eo.y=s.normal.y>0?t.max.y:t.min.y,eo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(eo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function ed(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function g0(i){let t=new WeakMap;function e(o,l){let u=o.array,c=o.usage,d=u.byteLength,m=i.createBuffer();i.bindBuffer(l,m),i.bufferData(l,u,c),o.onUploadCallback();let h;if(u instanceof Float32Array)h=i.FLOAT;else if(u instanceof Uint16Array)o.isFloat16BufferAttribute?h=i.HALF_FLOAT:h=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)h=i.SHORT;else if(u instanceof Uint32Array)h=i.UNSIGNED_INT;else if(u instanceof Int32Array)h=i.INT;else if(u instanceof Int8Array)h=i.BYTE;else if(u instanceof Uint8Array)h=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)h=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:m,type:h,bytesPerElement:u.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,l,u){let c=l.array,d=l.updateRanges;if(i.bindBuffer(u,o),d.length===0)i.bufferSubData(u,0,c);else{d.sort((h,v)=>h.start-v.start);let m=0;for(let h=1;h<d.length;h++){let v=d[m],_=d[h];_.start<=v.start+v.count+1?v.count=Math.max(v.count,_.start+_.count-v.start):(++m,d[m]=_)}d.length=m+1;for(let h=0,v=d.length;h<v;h++){let _=d[h];i.bufferSubData(u,_.start*c.BYTES_PER_ELEMENT,c,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let c=t.get(o);(!c||c.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let u=t.get(o);if(u===void 0)t.set(o,e(o,l));else if(u.version<o.version){if(u.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,o,l),u.version=o.version}}return{get:s,remove:r,update:a}}var Oe=class i extends de{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),u=o+1,c=l+1,d=t/o,m=e/l,h=[],v=[],_=[],p=[];for(let f=0;f<c;f++){let M=f*m-a;for(let x=0;x<u;x++){let g=x*d-r;v.push(g,-M,0),_.push(0,0,1),p.push(x/o),p.push(1-f/l)}}for(let f=0;f<l;f++)for(let M=0;M<o;M++){let x=M+u*f,g=M+u*(f+1),T=M+1+u*(f+1),b=M+1+u*f;h.push(x,g,b),h.push(g,T,b)}this.setIndex(h),this.setAttribute("position",new Et(v,3)),this.setAttribute("normal",new Et(_,3)),this.setAttribute("uv",new Et(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},v0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,x0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,y0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,_0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,M0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,b0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,w0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,S0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,E0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,T0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,A0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,R0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,C0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,P0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,I0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,L0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,D0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,U0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,N0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,F0=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,z0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,B0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,O0=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,k0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,H0=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,V0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,G0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,W0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,X0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,q0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Y0="gl_FragColor = linearToOutputTexel( gl_FragColor );",$0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Z0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,K0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,J0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Q0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,j0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,tg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,eg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ng=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ig=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,sg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,rg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ag=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,og=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,cg=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,ug=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,hg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,fg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,dg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,pg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,mg=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,gg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,vg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,xg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,yg=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,_g=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Mg=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,bg=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,wg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Sg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Eg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Tg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ag=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Rg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Cg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Pg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ig=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Lg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Dg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ug=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Ng=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Fg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Bg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Og=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,kg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Hg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Vg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Gg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Wg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Xg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,qg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Yg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,$g=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Zg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Kg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Jg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Qg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,jg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,tv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ev=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,nv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,iv=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,sv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,rv=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,av=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ov=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,lv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,cv=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,uv=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,hv=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,fv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,dv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,pv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,mv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,gv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,vv=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,yv=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_v=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Mv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,wv=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Sv=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Ev=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Tv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Av=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rv=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Cv=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Pv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Iv=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lv=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Dv=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Uv=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Nv=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fv=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,zv=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Bv=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ov=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kv=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Hv=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vv=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Gv=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wv=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Xv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,qv=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,$v=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Zv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ee={alphahash_fragment:v0,alphahash_pars_fragment:x0,alphamap_fragment:y0,alphamap_pars_fragment:_0,alphatest_fragment:M0,alphatest_pars_fragment:b0,aomap_fragment:w0,aomap_pars_fragment:S0,batching_pars_vertex:E0,batching_vertex:T0,begin_vertex:A0,beginnormal_vertex:R0,bsdfs:C0,iridescence_fragment:P0,bumpmap_pars_fragment:I0,clipping_planes_fragment:L0,clipping_planes_pars_fragment:D0,clipping_planes_pars_vertex:U0,clipping_planes_vertex:N0,color_fragment:F0,color_pars_fragment:z0,color_pars_vertex:B0,color_vertex:O0,common:k0,cube_uv_reflection_fragment:H0,defaultnormal_vertex:V0,displacementmap_pars_vertex:G0,displacementmap_vertex:W0,emissivemap_fragment:X0,emissivemap_pars_fragment:q0,colorspace_fragment:Y0,colorspace_pars_fragment:$0,envmap_fragment:Z0,envmap_common_pars_fragment:K0,envmap_pars_fragment:J0,envmap_pars_vertex:Q0,envmap_physical_pars_fragment:cg,envmap_vertex:j0,fog_vertex:tg,fog_pars_vertex:eg,fog_fragment:ng,fog_pars_fragment:ig,gradientmap_pars_fragment:sg,lightmap_pars_fragment:rg,lights_lambert_fragment:ag,lights_lambert_pars_fragment:og,lights_pars_begin:lg,lights_toon_fragment:ug,lights_toon_pars_fragment:hg,lights_phong_fragment:fg,lights_phong_pars_fragment:dg,lights_physical_fragment:pg,lights_physical_pars_fragment:mg,lights_fragment_begin:gg,lights_fragment_maps:vg,lights_fragment_end:xg,logdepthbuf_fragment:yg,logdepthbuf_pars_fragment:_g,logdepthbuf_pars_vertex:Mg,logdepthbuf_vertex:bg,map_fragment:wg,map_pars_fragment:Sg,map_particle_fragment:Eg,map_particle_pars_fragment:Tg,metalnessmap_fragment:Ag,metalnessmap_pars_fragment:Rg,morphinstance_vertex:Cg,morphcolor_vertex:Pg,morphnormal_vertex:Ig,morphtarget_pars_vertex:Lg,morphtarget_vertex:Dg,normal_fragment_begin:Ug,normal_fragment_maps:Ng,normal_pars_fragment:Fg,normal_pars_vertex:zg,normal_vertex:Bg,normalmap_pars_fragment:Og,clearcoat_normal_fragment_begin:kg,clearcoat_normal_fragment_maps:Hg,clearcoat_pars_fragment:Vg,iridescence_pars_fragment:Gg,opaque_fragment:Wg,packing:Xg,premultiplied_alpha_fragment:qg,project_vertex:Yg,dithering_fragment:$g,dithering_pars_fragment:Zg,roughnessmap_fragment:Kg,roughnessmap_pars_fragment:Jg,shadowmap_pars_fragment:Qg,shadowmap_pars_vertex:jg,shadowmap_vertex:tv,shadowmask_pars_fragment:ev,skinbase_vertex:nv,skinning_pars_vertex:iv,skinning_vertex:sv,skinnormal_vertex:rv,specularmap_fragment:av,specularmap_pars_fragment:ov,tonemapping_fragment:lv,tonemapping_pars_fragment:cv,transmission_fragment:uv,transmission_pars_fragment:hv,uv_pars_fragment:fv,uv_pars_vertex:dv,uv_vertex:pv,worldpos_vertex:mv,background_vert:gv,background_frag:vv,backgroundCube_vert:xv,backgroundCube_frag:yv,cube_vert:_v,cube_frag:Mv,depth_vert:bv,depth_frag:wv,distanceRGBA_vert:Sv,distanceRGBA_frag:Ev,equirect_vert:Tv,equirect_frag:Av,linedashed_vert:Rv,linedashed_frag:Cv,meshbasic_vert:Pv,meshbasic_frag:Iv,meshlambert_vert:Lv,meshlambert_frag:Dv,meshmatcap_vert:Uv,meshmatcap_frag:Nv,meshnormal_vert:Fv,meshnormal_frag:zv,meshphong_vert:Bv,meshphong_frag:Ov,meshphysical_vert:kv,meshphysical_frag:Hv,meshtoon_vert:Vv,meshtoon_frag:Gv,points_vert:Wv,points_frag:Xv,shadow_vert:qv,shadow_frag:Yv,sprite_vert:$v,sprite_frag:Zv},yt={common:{diffuse:{value:new Rt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Jt},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Jt}},envmap:{envMap:{value:null},envMapRotation:{value:new Jt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Jt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Jt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Jt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Jt},normalScale:{value:new Nt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Jt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Jt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Jt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Jt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Rt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Rt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0},uvTransform:{value:new Jt}},sprite:{diffuse:{value:new Rt(16777215)},opacity:{value:1},center:{value:new Nt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Jt},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0}}},pi={basic:{uniforms:fn([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.fog]),vertexShader:ee.meshbasic_vert,fragmentShader:ee.meshbasic_frag},lambert:{uniforms:fn([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new Rt(0)}}]),vertexShader:ee.meshlambert_vert,fragmentShader:ee.meshlambert_frag},phong:{uniforms:fn([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new Rt(0)},specular:{value:new Rt(1118481)},shininess:{value:30}}]),vertexShader:ee.meshphong_vert,fragmentShader:ee.meshphong_frag},standard:{uniforms:fn([yt.common,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.roughnessmap,yt.metalnessmap,yt.fog,yt.lights,{emissive:{value:new Rt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag},toon:{uniforms:fn([yt.common,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.gradientmap,yt.fog,yt.lights,{emissive:{value:new Rt(0)}}]),vertexShader:ee.meshtoon_vert,fragmentShader:ee.meshtoon_frag},matcap:{uniforms:fn([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,{matcap:{value:null}}]),vertexShader:ee.meshmatcap_vert,fragmentShader:ee.meshmatcap_frag},points:{uniforms:fn([yt.points,yt.fog]),vertexShader:ee.points_vert,fragmentShader:ee.points_frag},dashed:{uniforms:fn([yt.common,yt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ee.linedashed_vert,fragmentShader:ee.linedashed_frag},depth:{uniforms:fn([yt.common,yt.displacementmap]),vertexShader:ee.depth_vert,fragmentShader:ee.depth_frag},normal:{uniforms:fn([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,{opacity:{value:1}}]),vertexShader:ee.meshnormal_vert,fragmentShader:ee.meshnormal_frag},sprite:{uniforms:fn([yt.sprite,yt.fog]),vertexShader:ee.sprite_vert,fragmentShader:ee.sprite_frag},background:{uniforms:{uvTransform:{value:new Jt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ee.background_vert,fragmentShader:ee.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Jt}},vertexShader:ee.backgroundCube_vert,fragmentShader:ee.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ee.cube_vert,fragmentShader:ee.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ee.equirect_vert,fragmentShader:ee.equirect_frag},distanceRGBA:{uniforms:fn([yt.common,yt.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ee.distanceRGBA_vert,fragmentShader:ee.distanceRGBA_frag},shadow:{uniforms:fn([yt.lights,yt.fog,{color:{value:new Rt(0)},opacity:{value:1}}]),vertexShader:ee.shadow_vert,fragmentShader:ee.shadow_frag}};pi.physical={uniforms:fn([pi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Jt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Jt},clearcoatNormalScale:{value:new Nt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Jt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Jt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Jt},sheen:{value:0},sheenColor:{value:new Rt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Jt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Jt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Jt},transmissionSamplerSize:{value:new Nt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Jt},attenuationDistance:{value:0},attenuationColor:{value:new Rt(0)},specularColor:{value:new Rt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Jt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Jt},anisotropyVector:{value:new Nt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Jt}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag};var no={r:0,b:0,g:0},ms=new Pn,Kv=new $t;function Jv(i,t,e,n,s,r,a){let o=new Rt(0),l=r===!0?0:1,u,c,d=null,m=0,h=null;function v(M){let x=M.isScene===!0?M.background:null;return x&&x.isTexture&&(x=(M.backgroundBlurriness>0?e:t).get(x)),x}function _(M){let x=!1,g=v(M);g===null?f(o,l):g&&g.isColor&&(f(g,1),x=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function p(M,x){let g=v(x);g&&(g.isCubeTexture||g.mapping===No)?(c===void 0&&(c=new Ut(new tn(1,1,1),new Ke({name:"BackgroundCubeMaterial",uniforms:dr(pi.backgroundCube.uniforms),vertexShader:pi.backgroundCube.vertexShader,fragmentShader:pi.backgroundCube.fragmentShader,side:yn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(T,b,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(c)),ms.copy(x.backgroundRotation),ms.x*=-1,ms.y*=-1,ms.z*=-1,g.isCubeTexture&&g.isRenderTargetTexture===!1&&(ms.y*=-1,ms.z*=-1),c.material.uniforms.envMap.value=g,c.material.uniforms.flipEnvMap.value=g.isCubeTexture&&g.isRenderTargetTexture===!1?-1:1,c.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Kv.makeRotationFromEuler(ms)),c.material.toneMapped=ce.getTransfer(g.colorSpace)!==Me,(d!==g||m!==g.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,d=g,m=g.version,h=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null)):g&&g.isTexture&&(u===void 0&&(u=new Ut(new Oe(2,2),new Ke({name:"BackgroundMaterial",uniforms:dr(pi.background.uniforms),vertexShader:pi.background.vertexShader,fragmentShader:pi.background.fragmentShader,side:gi,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),Object.defineProperty(u.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(u)),u.material.uniforms.t2D.value=g,u.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,u.material.toneMapped=ce.getTransfer(g.colorSpace)!==Me,g.matrixAutoUpdate===!0&&g.updateMatrix(),u.material.uniforms.uvTransform.value.copy(g.matrix),(d!==g||m!==g.version||h!==i.toneMapping)&&(u.material.needsUpdate=!0,d=g,m=g.version,h=i.toneMapping),u.layers.enableAll(),M.unshift(u,u.geometry,u.material,0,0,null))}function f(M,x){M.getRGB(no,td(i)),n.buffers.color.setClear(no.r,no.g,no.b,x,a)}return{getClearColor:function(){return o},setClearColor:function(M,x=1){o.set(M),l=x,f(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(M){l=M,f(o,l)},render:_,addToRenderList:p}}function Qv(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=m(null),r=s,a=!1;function o(y,R,L,I,U){let W=!1,G=d(I,L,R);r!==G&&(r=G,u(r.object)),W=h(y,I,L,U),W&&v(y,I,L,U),U!==null&&t.update(U,i.ELEMENT_ARRAY_BUFFER),(W||a)&&(a=!1,g(y,R,L,I),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function l(){return i.createVertexArray()}function u(y){return i.bindVertexArray(y)}function c(y){return i.deleteVertexArray(y)}function d(y,R,L){let I=L.wireframe===!0,U=n[y.id];U===void 0&&(U={},n[y.id]=U);let W=U[R.id];W===void 0&&(W={},U[R.id]=W);let G=W[I];return G===void 0&&(G=m(l()),W[I]=G),G}function m(y){let R=[],L=[],I=[];for(let U=0;U<e;U++)R[U]=0,L[U]=0,I[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:L,attributeDivisors:I,object:y,attributes:{},index:null}}function h(y,R,L,I){let U=r.attributes,W=R.attributes,G=0,Q=L.getAttributes();for(let X in Q)if(Q[X].location>=0){let K=U[X],rt=W[X];if(rt===void 0&&(X==="instanceMatrix"&&y.instanceMatrix&&(rt=y.instanceMatrix),X==="instanceColor"&&y.instanceColor&&(rt=y.instanceColor)),K===void 0||K.attribute!==rt||rt&&K.data!==rt.data)return!0;G++}return r.attributesNum!==G||r.index!==I}function v(y,R,L,I){let U={},W=R.attributes,G=0,Q=L.getAttributes();for(let X in Q)if(Q[X].location>=0){let K=W[X];K===void 0&&(X==="instanceMatrix"&&y.instanceMatrix&&(K=y.instanceMatrix),X==="instanceColor"&&y.instanceColor&&(K=y.instanceColor));let rt={};rt.attribute=K,K&&K.data&&(rt.data=K.data),U[X]=rt,G++}r.attributes=U,r.attributesNum=G,r.index=I}function _(){let y=r.newAttributes;for(let R=0,L=y.length;R<L;R++)y[R]=0}function p(y){f(y,0)}function f(y,R){let L=r.newAttributes,I=r.enabledAttributes,U=r.attributeDivisors;L[y]=1,I[y]===0&&(i.enableVertexAttribArray(y),I[y]=1),U[y]!==R&&(i.vertexAttribDivisor(y,R),U[y]=R)}function M(){let y=r.newAttributes,R=r.enabledAttributes;for(let L=0,I=R.length;L<I;L++)R[L]!==y[L]&&(i.disableVertexAttribArray(L),R[L]=0)}function x(y,R,L,I,U,W,G){G===!0?i.vertexAttribIPointer(y,R,L,U,W):i.vertexAttribPointer(y,R,L,I,U,W)}function g(y,R,L,I){_();let U=I.attributes,W=L.getAttributes(),G=R.defaultAttributeValues;for(let Q in W){let X=W[Q];if(X.location>=0){let at=U[Q];if(at===void 0&&(Q==="instanceMatrix"&&y.instanceMatrix&&(at=y.instanceMatrix),Q==="instanceColor"&&y.instanceColor&&(at=y.instanceColor)),at!==void 0){let K=at.normalized,rt=at.itemSize,mt=t.get(at);if(mt===void 0)continue;let wt=mt.buffer,Y=mt.type,it=mt.bytesPerElement,_t=Y===i.INT||Y===i.UNSIGNED_INT||at.gpuType===Mu;if(at.isInterleavedBufferAttribute){let ct=at.data,At=ct.stride,Pt=at.offset;if(ct.isInstancedInterleavedBuffer){for(let Ht=0;Ht<X.locationSize;Ht++)f(X.location+Ht,ct.meshPerAttribute);y.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ct.meshPerAttribute*ct.count)}else for(let Ht=0;Ht<X.locationSize;Ht++)p(X.location+Ht);i.bindBuffer(i.ARRAY_BUFFER,wt);for(let Ht=0;Ht<X.locationSize;Ht++)x(X.location+Ht,rt/X.locationSize,Y,K,At*it,(Pt+rt/X.locationSize*Ht)*it,_t)}else{if(at.isInstancedBufferAttribute){for(let ct=0;ct<X.locationSize;ct++)f(X.location+ct,at.meshPerAttribute);y.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let ct=0;ct<X.locationSize;ct++)p(X.location+ct);i.bindBuffer(i.ARRAY_BUFFER,wt);for(let ct=0;ct<X.locationSize;ct++)x(X.location+ct,rt/X.locationSize,Y,K,rt*it,rt/X.locationSize*ct*it,_t)}}else if(G!==void 0){let K=G[Q];if(K!==void 0)switch(K.length){case 2:i.vertexAttrib2fv(X.location,K);break;case 3:i.vertexAttrib3fv(X.location,K);break;case 4:i.vertexAttrib4fv(X.location,K);break;default:i.vertexAttrib1fv(X.location,K)}}}}M()}function T(){C();for(let y in n){let R=n[y];for(let L in R){let I=R[L];for(let U in I)c(I[U].object),delete I[U];delete R[L]}delete n[y]}}function b(y){if(n[y.id]===void 0)return;let R=n[y.id];for(let L in R){let I=R[L];for(let U in I)c(I[U].object),delete I[U];delete R[L]}delete n[y.id]}function A(y){for(let R in n){let L=n[R];if(L[y.id]===void 0)continue;let I=L[y.id];for(let U in I)c(I[U].object),delete I[U];delete L[y.id]}}function C(){S(),a=!0,r!==s&&(r=s,u(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:S,dispose:T,releaseStatesOfGeometry:b,releaseStatesOfProgram:A,initAttributes:_,enableAttribute:p,disableUnusedAttributes:M}}function jv(i,t,e){let n;function s(u){n=u}function r(u,c){i.drawArrays(n,u,c),e.update(c,n,1)}function a(u,c,d){d!==0&&(i.drawArraysInstanced(n,u,c,d),e.update(c,n,d))}function o(u,c,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,u,0,c,0,d);let h=0;for(let v=0;v<d;v++)h+=c[v];e.update(h,n,1)}function l(u,c,d,m){if(d===0)return;let h=t.get("WEBGL_multi_draw");if(h===null)for(let v=0;v<u.length;v++)a(u[v],c[v],m[v]);else{h.multiDrawArraysInstancedWEBGL(n,u,0,c,0,m,0,d);let v=0;for(let _=0;_<d;_++)v+=c[_]*m[_];e.update(v,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function tx(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(A){return!(A!==Hn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){let C=A===ha&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==ii&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==mi&&!C)}function l(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let u=e.precision!==void 0?e.precision:"highp",c=l(u);c!==u&&(console.warn("THREE.WebGLRenderer:",u,"not supported, using",c,"instead."),u=c);let d=e.logarithmicDepthBuffer===!0,m=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),h=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),x=i.getParameter(i.MAX_VARYING_VECTORS),g=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=v>0,b=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:u,logarithmicDepthBuffer:d,reverseDepthBuffer:m,maxTextures:h,maxVertexTextures:v,maxTextureSize:_,maxCubemapSize:p,maxAttributes:f,maxVertexUniforms:M,maxVaryings:x,maxFragmentUniforms:g,vertexTextures:T,maxSamples:b}}function ex(i){let t=this,e=null,n=0,s=!1,r=!1,a=new Ni,o=new Jt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,m){let h=d.length!==0||m||n!==0||s;return s=m,n=d.length,h},this.beginShadows=function(){r=!0,c(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,m){e=c(d,m,0)},this.setState=function(d,m,h){let v=d.clippingPlanes,_=d.clipIntersection,p=d.clipShadows,f=i.get(d);if(!s||v===null||v.length===0||r&&!p)r?c(null):u();else{let M=r?0:n,x=M*4,g=f.clippingState||null;l.value=g,g=c(v,m,x,h);for(let T=0;T!==x;++T)g[T]=e[T];f.clippingState=g,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function u(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function c(d,m,h,v){let _=d!==null?d.length:0,p=null;if(_!==0){if(p=l.value,v!==!0||p===null){let f=h+_*4,M=m.matrixWorldInverse;o.getNormalMatrix(M),(p===null||p.length<f)&&(p=new Float32Array(f));for(let x=0,g=h;x!==_;++x,g+=4)a.copy(d[x]).applyMatrix4(M,o),a.normal.toArray(p,g),p[g+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,p}}function nx(i){let t=new WeakMap;function e(a,o){return o===lc?a.mapping=lr:o===cc&&(a.mapping=cr),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===lc||o===cc)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let u=new Vc(l.height);return u.fromEquirectangularTexture(i,a),t.set(a,u),a.addEventListener("dispose",s),e(u.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var pr=class extends wo{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let u=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=u*this.view.offsetX,a=r+u*this.view.width,o-=c*this.view.offsetY,l=o-c*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},nr=4,af=[.125,.215,.35,.446,.526,.582],_s=20,Wl=new pr,of=new Rt,Xl=null,ql=0,Yl=0,$l=!1,vs=(1+Math.sqrt(5))/2,tr=1/vs,lf=[new D(-vs,tr,0),new D(vs,tr,0),new D(-tr,0,vs),new D(tr,0,vs),new D(0,vs,-tr),new D(0,vs,tr),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],To=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){Xl=this._renderer.getRenderTarget(),ql=this._renderer.getActiveCubeFace(),Yl=this._renderer.getActiveMipmapLevel(),$l=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=hf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=uf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Xl,ql,Yl),this._renderer.xr.enabled=$l,t.scissorTest=!1,io(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===lr||t.mapping===cr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Xl=this._renderer.getRenderTarget(),ql=this._renderer.getActiveCubeFace(),Yl=this._renderer.getActiveMipmapLevel(),$l=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:We,minFilter:We,generateMipmaps:!1,type:ha,format:Hn,colorSpace:_i,depthBuffer:!1},s=cf(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=cf(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=ix(r)),this._blurMaterial=sx(r,t,e)}return s}_compileMaterial(t){let e=new Ut(this._lodPlanes[0],t);this._renderer.compile(e,Wl)}_sceneToCubeUV(t,e,n,s){let o=new on(90,1,e,n),l=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],c=this._renderer,d=c.autoClear,m=c.toneMapping;c.getClearColor(of),c.toneMapping=ts,c.autoClear=!1;let h=new _o({name:"PMREM.Background",side:yn,depthWrite:!1,depthTest:!1}),v=new Ut(new tn,h),_=!1,p=t.background;p?p.isColor&&(h.color.copy(p),t.background=null,_=!0):(h.color.copy(of),_=!0);for(let f=0;f<6;f++){let M=f%3;M===0?(o.up.set(0,l[f],0),o.lookAt(u[f],0,0)):M===1?(o.up.set(0,0,l[f]),o.lookAt(0,u[f],0)):(o.up.set(0,l[f],0),o.lookAt(0,0,u[f]));let x=this._cubeSize;io(s,M*x,f>2?x:0,x,x),c.setRenderTarget(s),_&&c.render(v,o),c.render(t,o)}v.geometry.dispose(),v.material.dispose(),c.toneMapping=m,c.autoClear=d,t.background=p}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===lr||t.mapping===cr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=hf()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=uf());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new Ut(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;io(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Wl)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=lf[(s-r-1)%lf.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,u=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let c=3,d=new Ut(this._lodPlanes[s],u),m=u.uniforms,h=this._sizeLods[n]-1,v=isFinite(r)?Math.PI/(2*h):2*Math.PI/(2*_s-1),_=r/v,p=isFinite(r)?1+Math.floor(c*_):_s;p>_s&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${_s}`);let f=[],M=0;for(let A=0;A<_s;++A){let C=A/_,S=Math.exp(-C*C/2);f.push(S),A===0?M+=S:A<p&&(M+=2*S)}for(let A=0;A<f.length;A++)f[A]=f[A]/M;m.envMap.value=t.texture,m.samples.value=p,m.weights.value=f,m.latitudinal.value=a==="latitudinal",o&&(m.poleAxis.value=o);let{_lodMax:x}=this;m.dTheta.value=v,m.mipInt.value=x-n;let g=this._sizeLods[s],T=3*g*(s>x-nr?s-x+nr:0),b=4*(this._cubeSize-g);io(e,T,b,3*g,2*g),l.setRenderTarget(e),l.render(d,Wl)}};function ix(i){let t=[],e=[],n=[],s=i,r=i-nr+1+af.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>i-nr?l=af[a-i+nr-1]:a===0&&(l=0),n.push(l);let u=1/(o-2),c=-u,d=1+u,m=[c,c,d,c,d,d,c,c,d,d,c,d],h=6,v=6,_=3,p=2,f=1,M=new Float32Array(_*v*h),x=new Float32Array(p*v*h),g=new Float32Array(f*v*h);for(let b=0;b<h;b++){let A=b%3*2/3-1,C=b>2?0:-1,S=[A,C,0,A+2/3,C,0,A+2/3,C+1,0,A,C,0,A+2/3,C+1,0,A,C+1,0];M.set(S,_*v*b),x.set(m,p*v*b);let y=[b,b,b,b,b,b];g.set(y,f*v*b)}let T=new de;T.setAttribute("position",new ue(M,_)),T.setAttribute("uv",new ue(x,p)),T.setAttribute("faceIndex",new ue(g,f)),t.push(T),s>nr&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function cf(i,t,e){let n=new Vn(i,t,e);return n.texture.mapping=No,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function io(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function sx(i,t,e){let n=new Float32Array(_s),s=new D(0,1,0);return new Ke({name:"SphericalGaussianBlur",defines:{n:_s,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ru(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ji,depthTest:!1,depthWrite:!1})}function uf(){return new Ke({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ru(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ji,depthTest:!1,depthWrite:!1})}function hf(){return new Ke({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ru(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ji,depthTest:!1,depthWrite:!1})}function Ru(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function rx(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,u=l===lc||l===cc,c=l===lr||l===cr;if(u||c){let d=t.get(o),m=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==m)return e===null&&(e=new To(i)),d=u?e.fromEquirectangular(o,d):e.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),d.texture;if(d!==void 0)return d.texture;{let h=o.image;return u&&h&&h.height>0||c&&h&&s(h)?(e===null&&(e=new To(i)),d=u?e.fromEquirectangular(o):e.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),o.addEventListener("dispose",r),d.texture):null}}}return o}function s(o){let l=0,u=6;for(let c=0;c<u;c++)o[c]!==void 0&&l++;return l===u}function r(o){let l=o.target;l.removeEventListener("dispose",r);let u=t.get(l);u!==void 0&&(t.delete(l),u.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function ax(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Kr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function ox(i,t,e,n){let s={},r=new WeakMap;function a(d){let m=d.target;m.index!==null&&t.remove(m.index);for(let v in m.attributes)t.remove(m.attributes[v]);for(let v in m.morphAttributes){let _=m.morphAttributes[v];for(let p=0,f=_.length;p<f;p++)t.remove(_[p])}m.removeEventListener("dispose",a),delete s[m.id];let h=r.get(m);h&&(t.remove(h),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function o(d,m){return s[m.id]===!0||(m.addEventListener("dispose",a),s[m.id]=!0,e.memory.geometries++),m}function l(d){let m=d.attributes;for(let v in m)t.update(m[v],i.ARRAY_BUFFER);let h=d.morphAttributes;for(let v in h){let _=h[v];for(let p=0,f=_.length;p<f;p++)t.update(_[p],i.ARRAY_BUFFER)}}function u(d){let m=[],h=d.index,v=d.attributes.position,_=0;if(h!==null){let M=h.array;_=h.version;for(let x=0,g=M.length;x<g;x+=3){let T=M[x+0],b=M[x+1],A=M[x+2];m.push(T,b,b,A,A,T)}}else if(v!==void 0){let M=v.array;_=v.version;for(let x=0,g=M.length/3-1;x<g;x+=3){let T=x+0,b=x+1,A=x+2;m.push(T,b,b,A,A,T)}}else return;let p=new(Qf(m)?bo:Mo)(m,1);p.version=_;let f=r.get(d);f&&t.remove(f),r.set(d,p)}function c(d){let m=r.get(d);if(m){let h=d.index;h!==null&&m.version<h.version&&u(d)}else u(d);return r.get(d)}return{get:o,update:l,getWireframeAttribute:c}}function lx(i,t,e){let n;function s(m){n=m}let r,a;function o(m){r=m.type,a=m.bytesPerElement}function l(m,h){i.drawElements(n,h,r,m*a),e.update(h,n,1)}function u(m,h,v){v!==0&&(i.drawElementsInstanced(n,h,r,m*a,v),e.update(h,n,v))}function c(m,h,v){if(v===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,m,0,v);let p=0;for(let f=0;f<v;f++)p+=h[f];e.update(p,n,1)}function d(m,h,v,_){if(v===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let f=0;f<m.length;f++)u(m[f]/a,h[f],_[f]);else{p.multiDrawElementsInstancedWEBGL(n,h,0,r,m,0,_,0,v);let f=0;for(let M=0;M<v;M++)f+=h[M]*_[M];e.update(f,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=u,this.renderMultiDraw=c,this.renderMultiDrawInstances=d}function cx(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function ux(i,t,e){let n=new WeakMap,s=new ae;function r(a,o,l){let u=a.morphTargetInfluences,c=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=c!==void 0?c.length:0,m=n.get(o);if(m===void 0||m.count!==d){let S=function(){A.dispose(),n.delete(o),o.removeEventListener("dispose",S)};m!==void 0&&m.texture.dispose();let h=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],M=o.morphAttributes.color||[],x=0;h===!0&&(x=1),v===!0&&(x=2),_===!0&&(x=3);let g=o.attributes.position.count*x,T=1;g>t.maxTextureSize&&(T=Math.ceil(g/t.maxTextureSize),g=t.maxTextureSize);let b=new Float32Array(g*T*4*d),A=new vo(b,g,T,d);A.type=mi,A.needsUpdate=!0;let C=x*4;for(let y=0;y<d;y++){let R=p[y],L=f[y],I=M[y],U=g*T*4*y;for(let W=0;W<R.count;W++){let G=W*C;h===!0&&(s.fromBufferAttribute(R,W),b[U+G+0]=s.x,b[U+G+1]=s.y,b[U+G+2]=s.z,b[U+G+3]=0),v===!0&&(s.fromBufferAttribute(L,W),b[U+G+4]=s.x,b[U+G+5]=s.y,b[U+G+6]=s.z,b[U+G+7]=0),_===!0&&(s.fromBufferAttribute(I,W),b[U+G+8]=s.x,b[U+G+9]=s.y,b[U+G+10]=s.z,b[U+G+11]=I.itemSize===4?s.w:1)}}m={count:d,texture:A,size:new Nt(g,T)},n.set(o,m),o.addEventListener("dispose",S)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let h=0;for(let _=0;_<u.length;_++)h+=u[_];let v=o.morphTargetsRelative?1:1-h;l.getUniforms().setValue(i,"morphTargetBaseInfluence",v),l.getUniforms().setValue(i,"morphTargetInfluences",u)}l.getUniforms().setValue(i,"morphTargetsTexture",m.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",m.size)}return{update:r}}function hx(i,t,e,n){let s=new WeakMap;function r(l){let u=n.render.frame,c=l.geometry,d=t.get(l,c);if(s.get(d)!==u&&(t.update(d),s.set(d,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==u&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,u))),l.isSkinnedMesh){let m=l.skeleton;s.get(m)!==u&&(m.update(),s.set(m,u))}return d}function a(){s=new WeakMap}function o(l){let u=l.target;u.removeEventListener("dispose",o),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:r,dispose:a}}var mr=class extends dn{constructor(t,e,n,s,r,a,o,l,u,c=sr){if(c!==sr&&c!==hr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&c===sr&&(n=ws),n===void 0&&c===hr&&(n=ur),super(null,s,r,a,o,l,c,n,u),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Cn,this.minFilter=l!==void 0?l:Cn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},nd=new dn,ff=new mr(1,1),id=new vo,sd=new kc,rd=new So,df=[],pf=[],mf=new Float32Array(16),gf=new Float32Array(9),vf=new Float32Array(4);function yr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=df[s];if(r===void 0&&(r=new Float32Array(s),df[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function qe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ye(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Bo(i,t){let e=pf[t];e===void 0&&(e=new Int32Array(t),pf[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function fx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function dx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(qe(e,t))return;i.uniform2fv(this.addr,t),Ye(e,t)}}function px(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(qe(e,t))return;i.uniform3fv(this.addr,t),Ye(e,t)}}function mx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(qe(e,t))return;i.uniform4fv(this.addr,t),Ye(e,t)}}function gx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(qe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ye(e,t)}else{if(qe(e,n))return;vf.set(n),i.uniformMatrix2fv(this.addr,!1,vf),Ye(e,n)}}function vx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(qe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ye(e,t)}else{if(qe(e,n))return;gf.set(n),i.uniformMatrix3fv(this.addr,!1,gf),Ye(e,n)}}function xx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(qe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ye(e,t)}else{if(qe(e,n))return;mf.set(n),i.uniformMatrix4fv(this.addr,!1,mf),Ye(e,n)}}function yx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function _x(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(qe(e,t))return;i.uniform2iv(this.addr,t),Ye(e,t)}}function Mx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(qe(e,t))return;i.uniform3iv(this.addr,t),Ye(e,t)}}function bx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(qe(e,t))return;i.uniform4iv(this.addr,t),Ye(e,t)}}function wx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Sx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(qe(e,t))return;i.uniform2uiv(this.addr,t),Ye(e,t)}}function Ex(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(qe(e,t))return;i.uniform3uiv(this.addr,t),Ye(e,t)}}function Tx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(qe(e,t))return;i.uniform4uiv(this.addr,t),Ye(e,t)}}function Ax(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(ff.compareFunction=zo,r=ff):r=nd,e.setTexture2D(t||r,s)}function Rx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||sd,s)}function Cx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||rd,s)}function Px(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||id,s)}function Ix(i){switch(i){case 5126:return fx;case 35664:return dx;case 35665:return px;case 35666:return mx;case 35674:return gx;case 35675:return vx;case 35676:return xx;case 5124:case 35670:return yx;case 35667:case 35671:return _x;case 35668:case 35672:return Mx;case 35669:case 35673:return bx;case 5125:return wx;case 36294:return Sx;case 36295:return Ex;case 36296:return Tx;case 35678:case 36198:case 36298:case 36306:case 35682:return Ax;case 35679:case 36299:case 36307:return Rx;case 35680:case 36300:case 36308:case 36293:return Cx;case 36289:case 36303:case 36311:case 36292:return Px}}function Lx(i,t){i.uniform1fv(this.addr,t)}function Dx(i,t){let e=yr(t,this.size,2);i.uniform2fv(this.addr,e)}function Ux(i,t){let e=yr(t,this.size,3);i.uniform3fv(this.addr,e)}function Nx(i,t){let e=yr(t,this.size,4);i.uniform4fv(this.addr,e)}function Fx(i,t){let e=yr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function zx(i,t){let e=yr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Bx(i,t){let e=yr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Ox(i,t){i.uniform1iv(this.addr,t)}function kx(i,t){i.uniform2iv(this.addr,t)}function Hx(i,t){i.uniform3iv(this.addr,t)}function Vx(i,t){i.uniform4iv(this.addr,t)}function Gx(i,t){i.uniform1uiv(this.addr,t)}function Wx(i,t){i.uniform2uiv(this.addr,t)}function Xx(i,t){i.uniform3uiv(this.addr,t)}function qx(i,t){i.uniform4uiv(this.addr,t)}function Yx(i,t,e){let n=this.cache,s=t.length,r=Bo(e,s);qe(n,r)||(i.uniform1iv(this.addr,r),Ye(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||nd,r[a])}function $x(i,t,e){let n=this.cache,s=t.length,r=Bo(e,s);qe(n,r)||(i.uniform1iv(this.addr,r),Ye(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||sd,r[a])}function Zx(i,t,e){let n=this.cache,s=t.length,r=Bo(e,s);qe(n,r)||(i.uniform1iv(this.addr,r),Ye(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||rd,r[a])}function Kx(i,t,e){let n=this.cache,s=t.length,r=Bo(e,s);qe(n,r)||(i.uniform1iv(this.addr,r),Ye(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||id,r[a])}function Jx(i){switch(i){case 5126:return Lx;case 35664:return Dx;case 35665:return Ux;case 35666:return Nx;case 35674:return Fx;case 35675:return zx;case 35676:return Bx;case 5124:case 35670:return Ox;case 35667:case 35671:return kx;case 35668:case 35672:return Hx;case 35669:case 35673:return Vx;case 5125:return Gx;case 36294:return Wx;case 36295:return Xx;case 36296:return qx;case 35678:case 36198:case 36298:case 36306:case 35682:return Yx;case 35679:case 36299:case 36307:return $x;case 35680:case 36300:case 36308:case 36293:return Zx;case 36289:case 36303:case 36311:case 36292:return Kx}}var Gc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Ix(e.type)}},Wc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Jx(e.type)}},Xc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Zl=/(\w+)(\])?(\[|\.)?/g;function xf(i,t){i.seq.push(t),i.map[t.id]=t}function Qx(i,t,e){let n=i.name,s=n.length;for(Zl.lastIndex=0;;){let r=Zl.exec(n),a=Zl.lastIndex,o=r[1],l=r[2]==="]",u=r[3];if(l&&(o=o|0),u===void 0||u==="["&&a+2===s){xf(e,u===void 0?new Gc(o,i,t):new Wc(o,i,t));break}else{let d=e.map[o];d===void 0&&(d=new Xc(o),xf(e,d)),e=d}}}var ar=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);Qx(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function yf(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var jx=37297,ty=0;function ey(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var _f=new Jt;function ny(i){ce._getMatrix(_f,ce.workingColorSpace,i);let t=`mat3( ${_f.elements.map(e=>e.toFixed(4))} )`;switch(ce.getTransfer(i)){case Fo:return[t,"LinearTransferOETF"];case Me:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Mf(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+ey(i.getShaderSource(t),a)}else return s}function iy(i,t){let e=ny(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function sy(i,t){let e;switch(t){case fm:e="Linear";break;case dm:e="Reinhard";break;case pm:e="Cineon";break;case mm:e="ACESFilmic";break;case vm:e="AgX";break;case xm:e="Neutral";break;case gm:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var so=new D;function ry(){ce.getLuminanceCoefficients(so);let i=so.x.toFixed(4),t=so.y.toFixed(4),e=so.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ay(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Jr).join(`
`)}function oy(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function ly(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Jr(i){return i!==""}function bf(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function wf(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var cy=/^[ \t]*#include +<([\w\d./]+)>/gm;function qc(i){return i.replace(cy,hy)}var uy=new Map;function hy(i,t){let e=ee[t];if(e===void 0){let n=uy.get(t);if(n!==void 0)e=ee[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return qc(e)}var fy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Sf(i){return i.replace(fy,dy)}function dy(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ef(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function py(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Bf?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===$p?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Ui&&(t="SHADOWMAP_TYPE_VSM"),t}function my(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case lr:case cr:t="ENVMAP_TYPE_CUBE";break;case No:t="ENVMAP_TYPE_CUBE_UV";break}return t}function gy(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case cr:t="ENVMAP_MODE_REFRACTION";break}return t}function vy(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Of:t="ENVMAP_BLENDING_MULTIPLY";break;case um:t="ENVMAP_BLENDING_MIX";break;case hm:t="ENVMAP_BLENDING_ADD";break}return t}function xy(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function yy(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=py(e),u=my(e),c=gy(e),d=vy(e),m=xy(e),h=ay(e),v=oy(r),_=s.createProgram(),p,f,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v].filter(Jr).join(`
`),p.length>0&&(p+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v].filter(Jr).join(`
`),f.length>0&&(f+=`
`)):(p=[Ef(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Jr).join(`
`),f=[Ef(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.envMap?"#define "+c:"",e.envMap?"#define "+d:"",m?"#define CUBEUV_TEXEL_WIDTH "+m.texelWidth:"",m?"#define CUBEUV_TEXEL_HEIGHT "+m.texelHeight:"",m?"#define CUBEUV_MAX_MIP "+m.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ts?"#define TONE_MAPPING":"",e.toneMapping!==ts?ee.tonemapping_pars_fragment:"",e.toneMapping!==ts?sy("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ee.colorspace_pars_fragment,iy("linearToOutputTexel",e.outputColorSpace),ry(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Jr).join(`
`)),a=qc(a),a=bf(a,e),a=wf(a,e),o=qc(o),o=bf(o,e),o=wf(o,e),a=Sf(a),o=Sf(o),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,p=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,f=["#define varying in",e.glslVersion===vi?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===vi?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let x=M+p+a,g=M+f+o,T=yf(s,s.VERTEX_SHADER,x),b=yf(s,s.FRAGMENT_SHADER,g);s.attachShader(_,T),s.attachShader(_,b),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function A(R){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(_).trim(),I=s.getShaderInfoLog(T).trim(),U=s.getShaderInfoLog(b).trim(),W=!0,G=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(W=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,T,b);else{let Q=Mf(s,T,"vertex"),X=Mf(s,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+L+`
`+Q+`
`+X)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(I===""||U==="")&&(G=!1);G&&(R.diagnostics={runnable:W,programLog:L,vertexShader:{log:I,prefix:p},fragmentShader:{log:U,prefix:f}})}s.deleteShader(T),s.deleteShader(b),C=new ar(s,_),S=ly(s,_)}let C;this.getUniforms=function(){return C===void 0&&A(this),C};let S;this.getAttributes=function(){return S===void 0&&A(this),S};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(_,jx)),y},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ty++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=T,this.fragmentShader=b,this}var _y=0,Yc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new $c(t),e.set(t,n)),n}},$c=class{constructor(t){this.id=_y++,this.code=t,this.usedTimes=0}};function My(i,t,e,n,s,r,a){let o=new yo,l=new Yc,u=new Set,c=[],d=s.logarithmicDepthBuffer,m=s.vertexTextures,h=s.precision,v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return u.add(S),S===0?"uv":`uv${S}`}function p(S,y,R,L,I){let U=L.fog,W=I.geometry,G=S.isMeshStandardMaterial?L.environment:null,Q=(S.isMeshStandardMaterial?e:t).get(S.envMap||G),X=Q&&Q.mapping===No?Q.image.height:null,at=v[S.type];S.precision!==null&&(h=s.getMaxPrecision(S.precision),h!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",h,"instead."));let K=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,rt=K!==void 0?K.length:0,mt=0;W.morphAttributes.position!==void 0&&(mt=1),W.morphAttributes.normal!==void 0&&(mt=2),W.morphAttributes.color!==void 0&&(mt=3);let wt,Y,it,_t;if(at){let ye=pi[at];wt=ye.vertexShader,Y=ye.fragmentShader}else wt=S.vertexShader,Y=S.fragmentShader,l.update(S),it=l.getVertexShaderID(S),_t=l.getFragmentShaderID(S);let ct=i.getRenderTarget(),At=i.state.buffers.depth.getReversed(),Pt=I.isInstancedMesh===!0,Ht=I.isBatchedMesh===!0,pe=!!S.map,Xt=!!S.matcap,he=!!Q,O=!!S.aoMap,_e=!!S.lightMap,Vt=!!S.bumpMap,Qt=!!S.normalMap,Ot=!!S.displacementMap,me=!!S.emissiveMap,kt=!!S.metalnessMap,E=!!S.roughnessMap,w=S.anisotropy>0,F=S.clearcoat>0,N=S.dispersion>0,B=S.iridescence>0,V=S.sheen>0,j=S.transmission>0,tt=w&&!!S.anisotropyMap,lt=F&&!!S.clearcoatMap,Mt=F&&!!S.clearcoatNormalMap,q=F&&!!S.clearcoatRoughnessMap,nt=B&&!!S.iridescenceMap,st=B&&!!S.iridescenceThicknessMap,ut=V&&!!S.sheenColorMap,ot=V&&!!S.sheenRoughnessMap,ht=!!S.specularMap,gt=!!S.specularColorMap,Gt=!!S.specularIntensityMap,z=j&&!!S.transmissionMap,pt=j&&!!S.thicknessMap,J=!!S.gradientMap,et=!!S.alphaMap,ft=S.alphaTest>0,xt=!!S.alphaHash,qt=!!S.extensions,Be=ts;S.toneMapped&&(ct===null||ct.isXRRenderTarget===!0)&&(Be=i.toneMapping);let sn={shaderID:at,shaderType:S.type,shaderName:S.name,vertexShader:wt,fragmentShader:Y,defines:S.defines,customVertexShaderID:it,customFragmentShaderID:_t,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:h,batching:Ht,batchingColor:Ht&&I._colorsTexture!==null,instancing:Pt,instancingColor:Pt&&I.instanceColor!==null,instancingMorph:Pt&&I.morphTexture!==null,supportsVertexTextures:m,outputColorSpace:ct===null?i.outputColorSpace:ct.isXRRenderTarget===!0?ct.texture.colorSpace:_i,alphaToCoverage:!!S.alphaToCoverage,map:pe,matcap:Xt,envMap:he,envMapMode:he&&Q.mapping,envMapCubeUVHeight:X,aoMap:O,lightMap:_e,bumpMap:Vt,normalMap:Qt,displacementMap:m&&Ot,emissiveMap:me,normalMapObjectSpace:Qt&&S.normalMapType===Sm,normalMapTangentSpace:Qt&&S.normalMapType===wm,metalnessMap:kt,roughnessMap:E,anisotropy:w,anisotropyMap:tt,clearcoat:F,clearcoatMap:lt,clearcoatNormalMap:Mt,clearcoatRoughnessMap:q,dispersion:N,iridescence:B,iridescenceMap:nt,iridescenceThicknessMap:st,sheen:V,sheenColorMap:ut,sheenRoughnessMap:ot,specularMap:ht,specularColorMap:gt,specularIntensityMap:Gt,transmission:j,transmissionMap:z,thicknessMap:pt,gradientMap:J,opaque:S.transparent===!1&&S.blending===ir&&S.alphaToCoverage===!1,alphaMap:et,alphaTest:ft,alphaHash:xt,combine:S.combine,mapUv:pe&&_(S.map.channel),aoMapUv:O&&_(S.aoMap.channel),lightMapUv:_e&&_(S.lightMap.channel),bumpMapUv:Vt&&_(S.bumpMap.channel),normalMapUv:Qt&&_(S.normalMap.channel),displacementMapUv:Ot&&_(S.displacementMap.channel),emissiveMapUv:me&&_(S.emissiveMap.channel),metalnessMapUv:kt&&_(S.metalnessMap.channel),roughnessMapUv:E&&_(S.roughnessMap.channel),anisotropyMapUv:tt&&_(S.anisotropyMap.channel),clearcoatMapUv:lt&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:Mt&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:nt&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:st&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:ot&&_(S.sheenRoughnessMap.channel),specularMapUv:ht&&_(S.specularMap.channel),specularColorMapUv:gt&&_(S.specularColorMap.channel),specularIntensityMapUv:Gt&&_(S.specularIntensityMap.channel),transmissionMapUv:z&&_(S.transmissionMap.channel),thicknessMapUv:pt&&_(S.thicknessMap.channel),alphaMapUv:et&&_(S.alphaMap.channel),vertexTangents:!!W.attributes.tangent&&(Qt||w),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!W.attributes.uv&&(pe||et),fog:!!U,useFog:S.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:At,skinning:I.isSkinnedMesh===!0,morphTargets:W.morphAttributes.position!==void 0,morphNormals:W.morphAttributes.normal!==void 0,morphColors:W.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:mt,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:Be,decodeVideoTexture:pe&&S.map.isVideoTexture===!0&&ce.getTransfer(S.map.colorSpace)===Me,decodeVideoTextureEmissive:me&&S.emissiveMap.isVideoTexture===!0&&ce.getTransfer(S.emissiveMap.colorSpace)===Me,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Yt,flipSided:S.side===yn,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:qt&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(qt&&S.extensions.multiDraw===!0||Ht)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return sn.vertexUv1s=u.has(1),sn.vertexUv2s=u.has(2),sn.vertexUv3s=u.has(3),u.clear(),sn}function f(S){let y=[];if(S.shaderID?y.push(S.shaderID):(y.push(S.customVertexShaderID),y.push(S.customFragmentShaderID)),S.defines!==void 0)for(let R in S.defines)y.push(R),y.push(S.defines[R]);return S.isRawShaderMaterial===!1&&(M(y,S),x(y,S),y.push(i.outputColorSpace)),y.push(S.customProgramCacheKey),y.join()}function M(S,y){S.push(y.precision),S.push(y.outputColorSpace),S.push(y.envMapMode),S.push(y.envMapCubeUVHeight),S.push(y.mapUv),S.push(y.alphaMapUv),S.push(y.lightMapUv),S.push(y.aoMapUv),S.push(y.bumpMapUv),S.push(y.normalMapUv),S.push(y.displacementMapUv),S.push(y.emissiveMapUv),S.push(y.metalnessMapUv),S.push(y.roughnessMapUv),S.push(y.anisotropyMapUv),S.push(y.clearcoatMapUv),S.push(y.clearcoatNormalMapUv),S.push(y.clearcoatRoughnessMapUv),S.push(y.iridescenceMapUv),S.push(y.iridescenceThicknessMapUv),S.push(y.sheenColorMapUv),S.push(y.sheenRoughnessMapUv),S.push(y.specularMapUv),S.push(y.specularColorMapUv),S.push(y.specularIntensityMapUv),S.push(y.transmissionMapUv),S.push(y.thicknessMapUv),S.push(y.combine),S.push(y.fogExp2),S.push(y.sizeAttenuation),S.push(y.morphTargetsCount),S.push(y.morphAttributeCount),S.push(y.numDirLights),S.push(y.numPointLights),S.push(y.numSpotLights),S.push(y.numSpotLightMaps),S.push(y.numHemiLights),S.push(y.numRectAreaLights),S.push(y.numDirLightShadows),S.push(y.numPointLightShadows),S.push(y.numSpotLightShadows),S.push(y.numSpotLightShadowsWithMaps),S.push(y.numLightProbes),S.push(y.shadowMapType),S.push(y.toneMapping),S.push(y.numClippingPlanes),S.push(y.numClipIntersection),S.push(y.depthPacking)}function x(S,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),S.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reverseDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),S.push(o.mask)}function g(S){let y=v[S.type],R;if(y){let L=pi[y];R=h0.clone(L.uniforms)}else R=S.uniforms;return R}function T(S,y){let R;for(let L=0,I=c.length;L<I;L++){let U=c[L];if(U.cacheKey===y){R=U,++R.usedTimes;break}}return R===void 0&&(R=new yy(i,y,S,r),c.push(R)),R}function b(S){if(--S.usedTimes===0){let y=c.indexOf(S);c[y]=c[c.length-1],c.pop(),S.destroy()}}function A(S){l.remove(S)}function C(){l.dispose()}return{getParameters:p,getProgramCacheKey:f,getUniforms:g,acquireProgram:T,releaseProgram:b,releaseShaderCache:A,programs:c,dispose:C}}function by(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function wy(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Tf(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Af(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(d,m,h,v,_,p){let f=i[t];return f===void 0?(f={id:d.id,object:d,geometry:m,material:h,groupOrder:v,renderOrder:d.renderOrder,z:_,group:p},i[t]=f):(f.id=d.id,f.object=d,f.geometry=m,f.material=h,f.groupOrder=v,f.renderOrder=d.renderOrder,f.z=_,f.group=p),t++,f}function o(d,m,h,v,_,p){let f=a(d,m,h,v,_,p);h.transmission>0?n.push(f):h.transparent===!0?s.push(f):e.push(f)}function l(d,m,h,v,_,p){let f=a(d,m,h,v,_,p);h.transmission>0?n.unshift(f):h.transparent===!0?s.unshift(f):e.unshift(f)}function u(d,m){e.length>1&&e.sort(d||wy),n.length>1&&n.sort(m||Tf),s.length>1&&s.sort(m||Tf)}function c(){for(let d=t,m=i.length;d<m;d++){let h=i[d];if(h.id===null)break;h.id=null,h.object=null,h.geometry=null,h.material=null,h.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:c,sort:u}}function Sy(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Af,i.set(n,[a])):s>=r.length?(a=new Af,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function Ey(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new Rt};break;case"SpotLight":e={position:new D,direction:new D,color:new Rt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new Rt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new Rt,groundColor:new Rt};break;case"RectAreaLight":e={color:new Rt,position:new D,halfWidth:new D,halfHeight:new D};break}return i[t.id]=e,e}}}function Ty(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Nt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Ay=0;function Ry(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Cy(i){let t=new Ey,e=Ty(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let u=0;u<9;u++)n.probe.push(new D);let s=new D,r=new $t,a=new $t;function o(u){let c=0,d=0,m=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let h=0,v=0,_=0,p=0,f=0,M=0,x=0,g=0,T=0,b=0,A=0;u.sort(Ry);for(let S=0,y=u.length;S<y;S++){let R=u[S],L=R.color,I=R.intensity,U=R.distance,W=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)c+=L.r*I,d+=L.g*I,m+=L.b*I;else if(R.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(R.sh.coefficients[G],I);A++}else if(R.isDirectionalLight){let G=t.get(R);if(G.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let Q=R.shadow,X=e.get(R);X.shadowIntensity=Q.intensity,X.shadowBias=Q.bias,X.shadowNormalBias=Q.normalBias,X.shadowRadius=Q.radius,X.shadowMapSize=Q.mapSize,n.directionalShadow[h]=X,n.directionalShadowMap[h]=W,n.directionalShadowMatrix[h]=R.shadow.matrix,M++}n.directional[h]=G,h++}else if(R.isSpotLight){let G=t.get(R);G.position.setFromMatrixPosition(R.matrixWorld),G.color.copy(L).multiplyScalar(I),G.distance=U,G.coneCos=Math.cos(R.angle),G.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),G.decay=R.decay,n.spot[_]=G;let Q=R.shadow;if(R.map&&(n.spotLightMap[T]=R.map,T++,Q.updateMatrices(R),R.castShadow&&b++),n.spotLightMatrix[_]=Q.matrix,R.castShadow){let X=e.get(R);X.shadowIntensity=Q.intensity,X.shadowBias=Q.bias,X.shadowNormalBias=Q.normalBias,X.shadowRadius=Q.radius,X.shadowMapSize=Q.mapSize,n.spotShadow[_]=X,n.spotShadowMap[_]=W,g++}_++}else if(R.isRectAreaLight){let G=t.get(R);G.color.copy(L).multiplyScalar(I),G.halfWidth.set(R.width*.5,0,0),G.halfHeight.set(0,R.height*.5,0),n.rectArea[p]=G,p++}else if(R.isPointLight){let G=t.get(R);if(G.color.copy(R.color).multiplyScalar(R.intensity),G.distance=R.distance,G.decay=R.decay,R.castShadow){let Q=R.shadow,X=e.get(R);X.shadowIntensity=Q.intensity,X.shadowBias=Q.bias,X.shadowNormalBias=Q.normalBias,X.shadowRadius=Q.radius,X.shadowMapSize=Q.mapSize,X.shadowCameraNear=Q.camera.near,X.shadowCameraFar=Q.camera.far,n.pointShadow[v]=X,n.pointShadowMap[v]=W,n.pointShadowMatrix[v]=R.shadow.matrix,x++}n.point[v]=G,v++}else if(R.isHemisphereLight){let G=t.get(R);G.skyColor.copy(R.color).multiplyScalar(I),G.groundColor.copy(R.groundColor).multiplyScalar(I),n.hemi[f]=G,f++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=yt.LTC_FLOAT_1,n.rectAreaLTC2=yt.LTC_FLOAT_2):(n.rectAreaLTC1=yt.LTC_HALF_1,n.rectAreaLTC2=yt.LTC_HALF_2)),n.ambient[0]=c,n.ambient[1]=d,n.ambient[2]=m;let C=n.hash;(C.directionalLength!==h||C.pointLength!==v||C.spotLength!==_||C.rectAreaLength!==p||C.hemiLength!==f||C.numDirectionalShadows!==M||C.numPointShadows!==x||C.numSpotShadows!==g||C.numSpotMaps!==T||C.numLightProbes!==A)&&(n.directional.length=h,n.spot.length=_,n.rectArea.length=p,n.point.length=v,n.hemi.length=f,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=g,n.spotShadowMap.length=g,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=g+T-b,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=b,n.numLightProbes=A,C.directionalLength=h,C.pointLength=v,C.spotLength=_,C.rectAreaLength=p,C.hemiLength=f,C.numDirectionalShadows=M,C.numPointShadows=x,C.numSpotShadows=g,C.numSpotMaps=T,C.numLightProbes=A,n.version=Ay++)}function l(u,c){let d=0,m=0,h=0,v=0,_=0,p=c.matrixWorldInverse;for(let f=0,M=u.length;f<M;f++){let x=u[f];if(x.isDirectionalLight){let g=n.directional[d];g.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),g.direction.sub(s),g.direction.transformDirection(p),d++}else if(x.isSpotLight){let g=n.spot[h];g.position.setFromMatrixPosition(x.matrixWorld),g.position.applyMatrix4(p),g.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),g.direction.sub(s),g.direction.transformDirection(p),h++}else if(x.isRectAreaLight){let g=n.rectArea[v];g.position.setFromMatrixPosition(x.matrixWorld),g.position.applyMatrix4(p),a.identity(),r.copy(x.matrixWorld),r.premultiply(p),a.extractRotation(r),g.halfWidth.set(x.width*.5,0,0),g.halfHeight.set(0,x.height*.5,0),g.halfWidth.applyMatrix4(a),g.halfHeight.applyMatrix4(a),v++}else if(x.isPointLight){let g=n.point[m];g.position.setFromMatrixPosition(x.matrixWorld),g.position.applyMatrix4(p),m++}else if(x.isHemisphereLight){let g=n.hemi[_];g.direction.setFromMatrixPosition(x.matrixWorld),g.direction.transformDirection(p),_++}}}return{setup:o,setupView:l,state:n}}function Rf(i){let t=new Cy(i),e=[],n=[];function s(c){u.camera=c,e.length=0,n.length=0}function r(c){e.push(c)}function a(c){n.push(c)}function o(){t.setup(e)}function l(c){t.setupView(e,c)}let u={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:u,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Py(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Rf(i),t.set(s,[o])):r>=a.length?(o=new Rf(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Zc=class extends fr{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Mm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Kc=class extends fr{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Iy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ly=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Dy(i,t,e){let n=new Eo,s=new Nt,r=new Nt,a=new ae,o=new Zc({depthPacking:bm}),l=new Kc,u={},c=e.maxTextureSize,d={[gi]:yn,[yn]:gi,[Yt]:Yt},m=new Ke({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Nt},radius:{value:4}},vertexShader:Iy,fragmentShader:Ly}),h=m.clone();h.defines.HORIZONTAL_PASS=1;let v=new de;v.setAttribute("position",new ue(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Ut(v,m),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Bf;let f=this.type;this.render=function(b,A,C){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||b.length===0)return;let S=i.getRenderTarget(),y=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),L=i.state;L.setBlending(ji),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let I=f!==Ui&&this.type===Ui,U=f===Ui&&this.type!==Ui;for(let W=0,G=b.length;W<G;W++){let Q=b[W],X=Q.shadow;if(X===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;s.copy(X.mapSize);let at=X.getFrameExtents();if(s.multiply(at),r.copy(X.mapSize),(s.x>c||s.y>c)&&(s.x>c&&(r.x=Math.floor(c/at.x),s.x=r.x*at.x,X.mapSize.x=r.x),s.y>c&&(r.y=Math.floor(c/at.y),s.y=r.y*at.y,X.mapSize.y=r.y)),X.map===null||I===!0||U===!0){let rt=this.type!==Ui?{minFilter:Cn,magFilter:Cn}:{};X.map!==null&&X.map.dispose(),X.map=new Vn(s.x,s.y,rt),X.map.texture.name=Q.name+".shadowMap",X.camera.updateProjectionMatrix()}i.setRenderTarget(X.map),i.clear();let K=X.getViewportCount();for(let rt=0;rt<K;rt++){let mt=X.getViewport(rt);a.set(r.x*mt.x,r.y*mt.y,r.x*mt.z,r.y*mt.w),L.viewport(a),X.updateMatrices(Q,rt),n=X.getFrustum(),g(A,C,X.camera,Q,this.type)}X.isPointLightShadow!==!0&&this.type===Ui&&M(X,C),X.needsUpdate=!1}f=this.type,p.needsUpdate=!1,i.setRenderTarget(S,y,R)};function M(b,A){let C=t.update(_);m.defines.VSM_SAMPLES!==b.blurSamples&&(m.defines.VSM_SAMPLES=b.blurSamples,h.defines.VSM_SAMPLES=b.blurSamples,m.needsUpdate=!0,h.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new Vn(s.x,s.y)),m.uniforms.shadow_pass.value=b.map.texture,m.uniforms.resolution.value=b.mapSize,m.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(A,null,C,m,_,null),h.uniforms.shadow_pass.value=b.mapPass.texture,h.uniforms.resolution.value=b.mapSize,h.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(A,null,C,h,_,null)}function x(b,A,C,S){let y=null,R=C.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(R!==void 0)y=R;else if(y=C.isPointLight===!0?l:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let L=y.uuid,I=A.uuid,U=u[L];U===void 0&&(U={},u[L]=U);let W=U[I];W===void 0&&(W=y.clone(),U[I]=W,A.addEventListener("dispose",T)),y=W}if(y.visible=A.visible,y.wireframe=A.wireframe,S===Ui?y.side=A.shadowSide!==null?A.shadowSide:A.side:y.side=A.shadowSide!==null?A.shadowSide:d[A.side],y.alphaMap=A.alphaMap,y.alphaTest=A.alphaTest,y.map=A.map,y.clipShadows=A.clipShadows,y.clippingPlanes=A.clippingPlanes,y.clipIntersection=A.clipIntersection,y.displacementMap=A.displacementMap,y.displacementScale=A.displacementScale,y.displacementBias=A.displacementBias,y.wireframeLinewidth=A.wireframeLinewidth,y.linewidth=A.linewidth,C.isPointLight===!0&&y.isMeshDistanceMaterial===!0){let L=i.properties.get(y);L.light=C}return y}function g(b,A,C,S,y){if(b.visible===!1)return;if(b.layers.test(A.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&y===Ui)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,b.matrixWorld);let I=t.update(b),U=b.material;if(Array.isArray(U)){let W=I.groups;for(let G=0,Q=W.length;G<Q;G++){let X=W[G],at=U[X.materialIndex];if(at&&at.visible){let K=x(b,at,S,y);b.onBeforeShadow(i,b,A,C,I,K,X),i.renderBufferDirect(C,null,I,K,b,X),b.onAfterShadow(i,b,A,C,I,K,X)}}}else if(U.visible){let W=x(b,U,S,y);b.onBeforeShadow(i,b,A,C,I,W,null),i.renderBufferDirect(C,null,I,W,b,null),b.onAfterShadow(i,b,A,C,I,W,null)}}let L=b.children;for(let I=0,U=L.length;I<U;I++)g(L[I],A,C,S,y)}function T(b){b.target.removeEventListener("dispose",T);for(let C in u){let S=u[C],y=b.target.uuid;y in S&&(S[y].dispose(),delete S[y])}}}var Uy={[ec]:nc,[ic]:ac,[sc]:oc,[or]:rc,[nc]:ec,[ac]:ic,[oc]:sc,[rc]:or};function Ny(i,t){function e(){let z=!1,pt=new ae,J=null,et=new ae(0,0,0,0);return{setMask:function(ft){J!==ft&&!z&&(i.colorMask(ft,ft,ft,ft),J=ft)},setLocked:function(ft){z=ft},setClear:function(ft,xt,qt,Be,sn){sn===!0&&(ft*=Be,xt*=Be,qt*=Be),pt.set(ft,xt,qt,Be),et.equals(pt)===!1&&(i.clearColor(ft,xt,qt,Be),et.copy(pt))},reset:function(){z=!1,J=null,et.set(-1,0,0,0)}}}function n(){let z=!1,pt=!1,J=null,et=null,ft=null;return{setReversed:function(xt){if(pt!==xt){let qt=t.get("EXT_clip_control");pt?qt.clipControlEXT(qt.LOWER_LEFT_EXT,qt.ZERO_TO_ONE_EXT):qt.clipControlEXT(qt.LOWER_LEFT_EXT,qt.NEGATIVE_ONE_TO_ONE_EXT);let Be=ft;ft=null,this.setClear(Be)}pt=xt},getReversed:function(){return pt},setTest:function(xt){xt?ct(i.DEPTH_TEST):At(i.DEPTH_TEST)},setMask:function(xt){J!==xt&&!z&&(i.depthMask(xt),J=xt)},setFunc:function(xt){if(pt&&(xt=Uy[xt]),et!==xt){switch(xt){case ec:i.depthFunc(i.NEVER);break;case nc:i.depthFunc(i.ALWAYS);break;case ic:i.depthFunc(i.LESS);break;case or:i.depthFunc(i.LEQUAL);break;case sc:i.depthFunc(i.EQUAL);break;case rc:i.depthFunc(i.GEQUAL);break;case ac:i.depthFunc(i.GREATER);break;case oc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}et=xt}},setLocked:function(xt){z=xt},setClear:function(xt){ft!==xt&&(pt&&(xt=1-xt),i.clearDepth(xt),ft=xt)},reset:function(){z=!1,J=null,et=null,ft=null,pt=!1}}}function s(){let z=!1,pt=null,J=null,et=null,ft=null,xt=null,qt=null,Be=null,sn=null;return{setTest:function(ye){z||(ye?ct(i.STENCIL_TEST):At(i.STENCIL_TEST))},setMask:function(ye){pt!==ye&&!z&&(i.stencilMask(ye),pt=ye)},setFunc:function(ye,Jn,Ai){(J!==ye||et!==Jn||ft!==Ai)&&(i.stencilFunc(ye,Jn,Ai),J=ye,et=Jn,ft=Ai)},setOp:function(ye,Jn,Ai){(xt!==ye||qt!==Jn||Be!==Ai)&&(i.stencilOp(ye,Jn,Ai),xt=ye,qt=Jn,Be=Ai)},setLocked:function(ye){z=ye},setClear:function(ye){sn!==ye&&(i.clearStencil(ye),sn=ye)},reset:function(){z=!1,pt=null,J=null,et=null,ft=null,xt=null,qt=null,Be=null,sn=null}}}let r=new e,a=new n,o=new s,l=new WeakMap,u=new WeakMap,c={},d={},m=new WeakMap,h=[],v=null,_=!1,p=null,f=null,M=null,x=null,g=null,T=null,b=null,A=new Rt(0,0,0),C=0,S=!1,y=null,R=null,L=null,I=null,U=null,W=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,Q=0,X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(X)[1]),G=Q>=1):X.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),G=Q>=2);let at=null,K={},rt=i.getParameter(i.SCISSOR_BOX),mt=i.getParameter(i.VIEWPORT),wt=new ae().fromArray(rt),Y=new ae().fromArray(mt);function it(z,pt,J,et){let ft=new Uint8Array(4),xt=i.createTexture();i.bindTexture(z,xt),i.texParameteri(z,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(z,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let qt=0;qt<J;qt++)z===i.TEXTURE_3D||z===i.TEXTURE_2D_ARRAY?i.texImage3D(pt,0,i.RGBA,1,1,et,0,i.RGBA,i.UNSIGNED_BYTE,ft):i.texImage2D(pt+qt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ft);return xt}let _t={};_t[i.TEXTURE_2D]=it(i.TEXTURE_2D,i.TEXTURE_2D,1),_t[i.TEXTURE_CUBE_MAP]=it(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),_t[i.TEXTURE_2D_ARRAY]=it(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),_t[i.TEXTURE_3D]=it(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ct(i.DEPTH_TEST),a.setFunc(or),Vt(!1),Qt(Rh),ct(i.CULL_FACE),O(ji);function ct(z){c[z]!==!0&&(i.enable(z),c[z]=!0)}function At(z){c[z]!==!1&&(i.disable(z),c[z]=!1)}function Pt(z,pt){return d[z]!==pt?(i.bindFramebuffer(z,pt),d[z]=pt,z===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=pt),z===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=pt),!0):!1}function Ht(z,pt){let J=h,et=!1;if(z){J=m.get(pt),J===void 0&&(J=[],m.set(pt,J));let ft=z.textures;if(J.length!==ft.length||J[0]!==i.COLOR_ATTACHMENT0){for(let xt=0,qt=ft.length;xt<qt;xt++)J[xt]=i.COLOR_ATTACHMENT0+xt;J.length=ft.length,et=!0}}else J[0]!==i.BACK&&(J[0]=i.BACK,et=!0);et&&i.drawBuffers(J)}function pe(z){return v!==z?(i.useProgram(z),v=z,!0):!1}let Xt={[xs]:i.FUNC_ADD,[Zp]:i.FUNC_SUBTRACT,[Kp]:i.FUNC_REVERSE_SUBTRACT};Xt[Jp]=i.MIN,Xt[Qp]=i.MAX;let he={[yu]:i.ZERO,[_u]:i.ONE,[jp]:i.SRC_COLOR,[ia]:i.SRC_ALPHA,[rm]:i.SRC_ALPHA_SATURATE,[im]:i.DST_COLOR,[em]:i.DST_ALPHA,[tm]:i.ONE_MINUS_SRC_COLOR,[sa]:i.ONE_MINUS_SRC_ALPHA,[sm]:i.ONE_MINUS_DST_COLOR,[nm]:i.ONE_MINUS_DST_ALPHA,[am]:i.CONSTANT_COLOR,[om]:i.ONE_MINUS_CONSTANT_COLOR,[lm]:i.CONSTANT_ALPHA,[cm]:i.ONE_MINUS_CONSTANT_ALPHA};function O(z,pt,J,et,ft,xt,qt,Be,sn,ye){if(z===ji){_===!0&&(At(i.BLEND),_=!1);return}if(_===!1&&(ct(i.BLEND),_=!0),z!==xu){if(z!==p||ye!==S){if((f!==xs||g!==xs)&&(i.blendEquation(i.FUNC_ADD),f=xs,g=xs),ye)switch(z){case ir:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ch:i.blendFunc(i.ONE,i.ONE);break;case Ph:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ih:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}else switch(z){case ir:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ch:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Ph:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ih:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}M=null,x=null,T=null,b=null,A.set(0,0,0),C=0,p=z,S=ye}return}ft=ft||pt,xt=xt||J,qt=qt||et,(pt!==f||ft!==g)&&(i.blendEquationSeparate(Xt[pt],Xt[ft]),f=pt,g=ft),(J!==M||et!==x||xt!==T||qt!==b)&&(i.blendFuncSeparate(he[J],he[et],he[xt],he[qt]),M=J,x=et,T=xt,b=qt),(Be.equals(A)===!1||sn!==C)&&(i.blendColor(Be.r,Be.g,Be.b,sn),A.copy(Be),C=sn),p=z,S=!1}function _e(z,pt){z.side===Yt?At(i.CULL_FACE):ct(i.CULL_FACE);let J=z.side===yn;pt&&(J=!J),Vt(J),z.blending===ir&&z.transparent===!1?O(ji):O(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),a.setFunc(z.depthFunc),a.setTest(z.depthTest),a.setMask(z.depthWrite),r.setMask(z.colorWrite);let et=z.stencilWrite;o.setTest(et),et&&(o.setMask(z.stencilWriteMask),o.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),o.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),me(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?ct(i.SAMPLE_ALPHA_TO_COVERAGE):At(i.SAMPLE_ALPHA_TO_COVERAGE)}function Vt(z){y!==z&&(z?i.frontFace(i.CW):i.frontFace(i.CCW),y=z)}function Qt(z){z!==qp?(ct(i.CULL_FACE),z!==R&&(z===Rh?i.cullFace(i.BACK):z===Yp?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):At(i.CULL_FACE),R=z}function Ot(z){z!==L&&(G&&i.lineWidth(z),L=z)}function me(z,pt,J){z?(ct(i.POLYGON_OFFSET_FILL),(I!==pt||U!==J)&&(i.polygonOffset(pt,J),I=pt,U=J)):At(i.POLYGON_OFFSET_FILL)}function kt(z){z?ct(i.SCISSOR_TEST):At(i.SCISSOR_TEST)}function E(z){z===void 0&&(z=i.TEXTURE0+W-1),at!==z&&(i.activeTexture(z),at=z)}function w(z,pt,J){J===void 0&&(at===null?J=i.TEXTURE0+W-1:J=at);let et=K[J];et===void 0&&(et={type:void 0,texture:void 0},K[J]=et),(et.type!==z||et.texture!==pt)&&(at!==J&&(i.activeTexture(J),at=J),i.bindTexture(z,pt||_t[z]),et.type=z,et.texture=pt)}function F(){let z=K[at];z!==void 0&&z.type!==void 0&&(i.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function N(){try{i.compressedTexImage2D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function B(){try{i.compressedTexImage3D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function V(){try{i.texSubImage2D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function j(){try{i.texSubImage3D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function tt(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function lt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Mt(){try{i.texStorage2D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function q(){try{i.texStorage3D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function nt(){try{i.texImage2D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function st(){try{i.texImage3D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function ut(z){wt.equals(z)===!1&&(i.scissor(z.x,z.y,z.z,z.w),wt.copy(z))}function ot(z){Y.equals(z)===!1&&(i.viewport(z.x,z.y,z.z,z.w),Y.copy(z))}function ht(z,pt){let J=u.get(pt);J===void 0&&(J=new WeakMap,u.set(pt,J));let et=J.get(z);et===void 0&&(et=i.getUniformBlockIndex(pt,z.name),J.set(z,et))}function gt(z,pt){let et=u.get(pt).get(z);l.get(pt)!==et&&(i.uniformBlockBinding(pt,et,z.__bindingPointIndex),l.set(pt,et))}function Gt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),c={},at=null,K={},d={},m=new WeakMap,h=[],v=null,_=!1,p=null,f=null,M=null,x=null,g=null,T=null,b=null,A=new Rt(0,0,0),C=0,S=!1,y=null,R=null,L=null,I=null,U=null,wt.set(0,0,i.canvas.width,i.canvas.height),Y.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ct,disable:At,bindFramebuffer:Pt,drawBuffers:Ht,useProgram:pe,setBlending:O,setMaterial:_e,setFlipSided:Vt,setCullFace:Qt,setLineWidth:Ot,setPolygonOffset:me,setScissorTest:kt,activeTexture:E,bindTexture:w,unbindTexture:F,compressedTexImage2D:N,compressedTexImage3D:B,texImage2D:nt,texImage3D:st,updateUBOMapping:ht,uniformBlockBinding:gt,texStorage2D:Mt,texStorage3D:q,texSubImage2D:V,texSubImage3D:j,compressedTexSubImage2D:tt,compressedTexSubImage3D:lt,scissor:ut,viewport:ot,reset:Gt}}function Cf(i,t,e,n){let s=Fy(n);switch(e){case Wf:return i*t;case qf:return i*t;case Yf:return i*t*2;case $f:return i*t/s.components*s.byteLength;case Su:return i*t/s.components*s.byteLength;case Zf:return i*t*2/s.components*s.byteLength;case Eu:return i*t*2/s.components*s.byteLength;case Xf:return i*t*3/s.components*s.byteLength;case Hn:return i*t*4/s.components*s.byteLength;case Tu:return i*t*4/s.components*s.byteLength;case lo:case co:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case uo:case ho:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case fc:case pc:return Math.max(i,16)*Math.max(t,8)/4;case hc:case dc:return Math.max(i,8)*Math.max(t,8)/2;case mc:case gc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case vc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case xc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case yc:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case _c:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Mc:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case bc:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case wc:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Sc:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Ec:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Tc:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Ac:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Rc:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Cc:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Pc:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Ic:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case fo:case Lc:case Dc:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Kf:case Uc:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Nc:case Fc:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Fy(i){switch(i){case ii:case Hf:return{byteLength:1,components:1};case ra:case Vf:case ha:return{byteLength:2,components:1};case bu:case wu:return{byteLength:2,components:4};case ws:case Mu:case mi:return{byteLength:4,components:1};case Gf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function zy(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),u=new Nt,c=new WeakMap,d,m=new WeakMap,h=!1;try{h=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(E,w){return h?new OffscreenCanvas(E,w):oa("canvas")}function _(E,w,F){let N=1,B=kt(E);if((B.width>F||B.height>F)&&(N=F/Math.max(B.width,B.height)),N<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let V=Math.floor(N*B.width),j=Math.floor(N*B.height);d===void 0&&(d=v(V,j));let tt=w?v(V,j):d;return tt.width=V,tt.height=j,tt.getContext("2d").drawImage(E,0,0,V,j),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+B.width+"x"+B.height+") to ("+V+"x"+j+")."),tt}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+B.width+"x"+B.height+")."),E;return E}function p(E){return E.generateMipmaps}function f(E){i.generateMipmap(E)}function M(E){return E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?i.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function x(E,w,F,N,B=!1){if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let V=w;if(w===i.RED&&(F===i.FLOAT&&(V=i.R32F),F===i.HALF_FLOAT&&(V=i.R16F),F===i.UNSIGNED_BYTE&&(V=i.R8)),w===i.RED_INTEGER&&(F===i.UNSIGNED_BYTE&&(V=i.R8UI),F===i.UNSIGNED_SHORT&&(V=i.R16UI),F===i.UNSIGNED_INT&&(V=i.R32UI),F===i.BYTE&&(V=i.R8I),F===i.SHORT&&(V=i.R16I),F===i.INT&&(V=i.R32I)),w===i.RG&&(F===i.FLOAT&&(V=i.RG32F),F===i.HALF_FLOAT&&(V=i.RG16F),F===i.UNSIGNED_BYTE&&(V=i.RG8)),w===i.RG_INTEGER&&(F===i.UNSIGNED_BYTE&&(V=i.RG8UI),F===i.UNSIGNED_SHORT&&(V=i.RG16UI),F===i.UNSIGNED_INT&&(V=i.RG32UI),F===i.BYTE&&(V=i.RG8I),F===i.SHORT&&(V=i.RG16I),F===i.INT&&(V=i.RG32I)),w===i.RGB_INTEGER&&(F===i.UNSIGNED_BYTE&&(V=i.RGB8UI),F===i.UNSIGNED_SHORT&&(V=i.RGB16UI),F===i.UNSIGNED_INT&&(V=i.RGB32UI),F===i.BYTE&&(V=i.RGB8I),F===i.SHORT&&(V=i.RGB16I),F===i.INT&&(V=i.RGB32I)),w===i.RGBA_INTEGER&&(F===i.UNSIGNED_BYTE&&(V=i.RGBA8UI),F===i.UNSIGNED_SHORT&&(V=i.RGBA16UI),F===i.UNSIGNED_INT&&(V=i.RGBA32UI),F===i.BYTE&&(V=i.RGBA8I),F===i.SHORT&&(V=i.RGBA16I),F===i.INT&&(V=i.RGBA32I)),w===i.RGB&&F===i.UNSIGNED_INT_5_9_9_9_REV&&(V=i.RGB9_E5),w===i.RGBA){let j=B?Fo:ce.getTransfer(N);F===i.FLOAT&&(V=i.RGBA32F),F===i.HALF_FLOAT&&(V=i.RGBA16F),F===i.UNSIGNED_BYTE&&(V=j===Me?i.SRGB8_ALPHA8:i.RGBA8),F===i.UNSIGNED_SHORT_4_4_4_4&&(V=i.RGBA4),F===i.UNSIGNED_SHORT_5_5_5_1&&(V=i.RGB5_A1)}return(V===i.R16F||V===i.R32F||V===i.RG16F||V===i.RG32F||V===i.RGBA16F||V===i.RGBA32F)&&t.get("EXT_color_buffer_float"),V}function g(E,w){let F;return E?w===null||w===ws||w===ur?F=i.DEPTH24_STENCIL8:w===mi?F=i.DEPTH32F_STENCIL8:w===ra&&(F=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===ws||w===ur?F=i.DEPTH_COMPONENT24:w===mi?F=i.DEPTH_COMPONENT32F:w===ra&&(F=i.DEPTH_COMPONENT16),F}function T(E,w){return p(E)===!0||E.isFramebufferTexture&&E.minFilter!==Cn&&E.minFilter!==We?Math.log2(Math.max(w.width,w.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?w.mipmaps.length:1}function b(E){let w=E.target;w.removeEventListener("dispose",b),C(w),w.isVideoTexture&&c.delete(w)}function A(E){let w=E.target;w.removeEventListener("dispose",A),y(w)}function C(E){let w=n.get(E);if(w.__webglInit===void 0)return;let F=E.source,N=m.get(F);if(N){let B=N[w.__cacheKey];B.usedTimes--,B.usedTimes===0&&S(E),Object.keys(N).length===0&&m.delete(F)}n.remove(E)}function S(E){let w=n.get(E);i.deleteTexture(w.__webglTexture);let F=E.source,N=m.get(F);delete N[w.__cacheKey],a.memory.textures--}function y(E){let w=n.get(E);if(E.depthTexture&&(E.depthTexture.dispose(),n.remove(E.depthTexture)),E.isWebGLCubeRenderTarget)for(let N=0;N<6;N++){if(Array.isArray(w.__webglFramebuffer[N]))for(let B=0;B<w.__webglFramebuffer[N].length;B++)i.deleteFramebuffer(w.__webglFramebuffer[N][B]);else i.deleteFramebuffer(w.__webglFramebuffer[N]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[N])}else{if(Array.isArray(w.__webglFramebuffer))for(let N=0;N<w.__webglFramebuffer.length;N++)i.deleteFramebuffer(w.__webglFramebuffer[N]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let N=0;N<w.__webglColorRenderbuffer.length;N++)w.__webglColorRenderbuffer[N]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[N]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let F=E.textures;for(let N=0,B=F.length;N<B;N++){let V=n.get(F[N]);V.__webglTexture&&(i.deleteTexture(V.__webglTexture),a.memory.textures--),n.remove(F[N])}n.remove(E)}let R=0;function L(){R=0}function I(){let E=R;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),R+=1,E}function U(E){let w=[];return w.push(E.wrapS),w.push(E.wrapT),w.push(E.wrapR||0),w.push(E.magFilter),w.push(E.minFilter),w.push(E.anisotropy),w.push(E.internalFormat),w.push(E.format),w.push(E.type),w.push(E.generateMipmaps),w.push(E.premultiplyAlpha),w.push(E.flipY),w.push(E.unpackAlignment),w.push(E.colorSpace),w.join()}function W(E,w){let F=n.get(E);if(E.isVideoTexture&&Ot(E),E.isRenderTargetTexture===!1&&E.version>0&&F.__version!==E.version){let N=E.image;if(N===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(N.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(F,E,w);return}}e.bindTexture(i.TEXTURE_2D,F.__webglTexture,i.TEXTURE0+w)}function G(E,w){let F=n.get(E);if(E.version>0&&F.__version!==E.version){Y(F,E,w);return}e.bindTexture(i.TEXTURE_2D_ARRAY,F.__webglTexture,i.TEXTURE0+w)}function Q(E,w){let F=n.get(E);if(E.version>0&&F.__version!==E.version){Y(F,E,w);return}e.bindTexture(i.TEXTURE_3D,F.__webglTexture,i.TEXTURE0+w)}function X(E,w){let F=n.get(E);if(E.version>0&&F.__version!==E.version){it(F,E,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,F.__webglTexture,i.TEXTURE0+w)}let at={[bs]:i.REPEAT,[Ms]:i.CLAMP_TO_EDGE,[uc]:i.MIRRORED_REPEAT},K={[Cn]:i.NEAREST,[_m]:i.NEAREST_MIPMAP_NEAREST,[Ba]:i.NEAREST_MIPMAP_LINEAR,[We]:i.LINEAR,[bl]:i.LINEAR_MIPMAP_NEAREST,[kn]:i.LINEAR_MIPMAP_LINEAR},rt={[Em]:i.NEVER,[Im]:i.ALWAYS,[Tm]:i.LESS,[zo]:i.LEQUAL,[Am]:i.EQUAL,[Pm]:i.GEQUAL,[Rm]:i.GREATER,[Cm]:i.NOTEQUAL};function mt(E,w){if(w.type===mi&&t.has("OES_texture_float_linear")===!1&&(w.magFilter===We||w.magFilter===bl||w.magFilter===Ba||w.magFilter===kn||w.minFilter===We||w.minFilter===bl||w.minFilter===Ba||w.minFilter===kn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(E,i.TEXTURE_WRAP_S,at[w.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,at[w.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,at[w.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,K[w.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,K[w.minFilter]),w.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,rt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Cn||w.minFilter!==Ba&&w.minFilter!==kn||w.type===mi&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let F=t.get("EXT_texture_filter_anisotropic");i.texParameterf(E,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function wt(E,w){let F=!1;E.__webglInit===void 0&&(E.__webglInit=!0,w.addEventListener("dispose",b));let N=w.source,B=m.get(N);B===void 0&&(B={},m.set(N,B));let V=U(w);if(V!==E.__cacheKey){B[V]===void 0&&(B[V]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,F=!0),B[V].usedTimes++;let j=B[E.__cacheKey];j!==void 0&&(B[E.__cacheKey].usedTimes--,j.usedTimes===0&&S(w)),E.__cacheKey=V,E.__webglTexture=B[V].texture}return F}function Y(E,w,F){let N=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(N=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(N=i.TEXTURE_3D);let B=wt(E,w),V=w.source;e.bindTexture(N,E.__webglTexture,i.TEXTURE0+F);let j=n.get(V);if(V.version!==j.__version||B===!0){e.activeTexture(i.TEXTURE0+F);let tt=ce.getPrimaries(ce.workingColorSpace),lt=w.colorSpace===Le?null:ce.getPrimaries(w.colorSpace),Mt=w.colorSpace===Le||tt===lt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Mt);let q=_(w.image,!1,s.maxTextureSize);q=me(w,q);let nt=r.convert(w.format,w.colorSpace),st=r.convert(w.type),ut=x(w.internalFormat,nt,st,w.colorSpace,w.isVideoTexture);mt(N,w);let ot,ht=w.mipmaps,gt=w.isVideoTexture!==!0,Gt=j.__version===void 0||B===!0,z=V.dataReady,pt=T(w,q);if(w.isDepthTexture)ut=g(w.format===hr,w.type),Gt&&(gt?e.texStorage2D(i.TEXTURE_2D,1,ut,q.width,q.height):e.texImage2D(i.TEXTURE_2D,0,ut,q.width,q.height,0,nt,st,null));else if(w.isDataTexture)if(ht.length>0){gt&&Gt&&e.texStorage2D(i.TEXTURE_2D,pt,ut,ht[0].width,ht[0].height);for(let J=0,et=ht.length;J<et;J++)ot=ht[J],gt?z&&e.texSubImage2D(i.TEXTURE_2D,J,0,0,ot.width,ot.height,nt,st,ot.data):e.texImage2D(i.TEXTURE_2D,J,ut,ot.width,ot.height,0,nt,st,ot.data);w.generateMipmaps=!1}else gt?(Gt&&e.texStorage2D(i.TEXTURE_2D,pt,ut,q.width,q.height),z&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,q.width,q.height,nt,st,q.data)):e.texImage2D(i.TEXTURE_2D,0,ut,q.width,q.height,0,nt,st,q.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){gt&&Gt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pt,ut,ht[0].width,ht[0].height,q.depth);for(let J=0,et=ht.length;J<et;J++)if(ot=ht[J],w.format!==Hn)if(nt!==null)if(gt){if(z)if(w.layerUpdates.size>0){let ft=Cf(ot.width,ot.height,w.format,w.type);for(let xt of w.layerUpdates){let qt=ot.data.subarray(xt*ft/ot.data.BYTES_PER_ELEMENT,(xt+1)*ft/ot.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,xt,ot.width,ot.height,1,nt,qt)}w.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,ot.width,ot.height,q.depth,nt,ot.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,J,ut,ot.width,ot.height,q.depth,0,ot.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else gt?z&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,ot.width,ot.height,q.depth,nt,st,ot.data):e.texImage3D(i.TEXTURE_2D_ARRAY,J,ut,ot.width,ot.height,q.depth,0,nt,st,ot.data)}else{gt&&Gt&&e.texStorage2D(i.TEXTURE_2D,pt,ut,ht[0].width,ht[0].height);for(let J=0,et=ht.length;J<et;J++)ot=ht[J],w.format!==Hn?nt!==null?gt?z&&e.compressedTexSubImage2D(i.TEXTURE_2D,J,0,0,ot.width,ot.height,nt,ot.data):e.compressedTexImage2D(i.TEXTURE_2D,J,ut,ot.width,ot.height,0,ot.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):gt?z&&e.texSubImage2D(i.TEXTURE_2D,J,0,0,ot.width,ot.height,nt,st,ot.data):e.texImage2D(i.TEXTURE_2D,J,ut,ot.width,ot.height,0,nt,st,ot.data)}else if(w.isDataArrayTexture)if(gt){if(Gt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pt,ut,q.width,q.height,q.depth),z)if(w.layerUpdates.size>0){let J=Cf(q.width,q.height,w.format,w.type);for(let et of w.layerUpdates){let ft=q.data.subarray(et*J/q.data.BYTES_PER_ELEMENT,(et+1)*J/q.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,et,q.width,q.height,1,nt,st,ft)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,q.width,q.height,q.depth,nt,st,q.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,ut,q.width,q.height,q.depth,0,nt,st,q.data);else if(w.isData3DTexture)gt?(Gt&&e.texStorage3D(i.TEXTURE_3D,pt,ut,q.width,q.height,q.depth),z&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,q.width,q.height,q.depth,nt,st,q.data)):e.texImage3D(i.TEXTURE_3D,0,ut,q.width,q.height,q.depth,0,nt,st,q.data);else if(w.isFramebufferTexture){if(Gt)if(gt)e.texStorage2D(i.TEXTURE_2D,pt,ut,q.width,q.height);else{let J=q.width,et=q.height;for(let ft=0;ft<pt;ft++)e.texImage2D(i.TEXTURE_2D,ft,ut,J,et,0,nt,st,null),J>>=1,et>>=1}}else if(ht.length>0){if(gt&&Gt){let J=kt(ht[0]);e.texStorage2D(i.TEXTURE_2D,pt,ut,J.width,J.height)}for(let J=0,et=ht.length;J<et;J++)ot=ht[J],gt?z&&e.texSubImage2D(i.TEXTURE_2D,J,0,0,nt,st,ot):e.texImage2D(i.TEXTURE_2D,J,ut,nt,st,ot);w.generateMipmaps=!1}else if(gt){if(Gt){let J=kt(q);e.texStorage2D(i.TEXTURE_2D,pt,ut,J.width,J.height)}z&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,nt,st,q)}else e.texImage2D(i.TEXTURE_2D,0,ut,nt,st,q);p(w)&&f(N),j.__version=V.version,w.onUpdate&&w.onUpdate(w)}E.__version=w.version}function it(E,w,F){if(w.image.length!==6)return;let N=wt(E,w),B=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+F);let V=n.get(B);if(B.version!==V.__version||N===!0){e.activeTexture(i.TEXTURE0+F);let j=ce.getPrimaries(ce.workingColorSpace),tt=w.colorSpace===Le?null:ce.getPrimaries(w.colorSpace),lt=w.colorSpace===Le||j===tt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,lt);let Mt=w.isCompressedTexture||w.image[0].isCompressedTexture,q=w.image[0]&&w.image[0].isDataTexture,nt=[];for(let et=0;et<6;et++)!Mt&&!q?nt[et]=_(w.image[et],!0,s.maxCubemapSize):nt[et]=q?w.image[et].image:w.image[et],nt[et]=me(w,nt[et]);let st=nt[0],ut=r.convert(w.format,w.colorSpace),ot=r.convert(w.type),ht=x(w.internalFormat,ut,ot,w.colorSpace),gt=w.isVideoTexture!==!0,Gt=V.__version===void 0||N===!0,z=B.dataReady,pt=T(w,st);mt(i.TEXTURE_CUBE_MAP,w);let J;if(Mt){gt&&Gt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,pt,ht,st.width,st.height);for(let et=0;et<6;et++){J=nt[et].mipmaps;for(let ft=0;ft<J.length;ft++){let xt=J[ft];w.format!==Hn?ut!==null?gt?z&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ft,0,0,xt.width,xt.height,ut,xt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ft,ht,xt.width,xt.height,0,xt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):gt?z&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ft,0,0,xt.width,xt.height,ut,ot,xt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ft,ht,xt.width,xt.height,0,ut,ot,xt.data)}}}else{if(J=w.mipmaps,gt&&Gt){J.length>0&&pt++;let et=kt(nt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,pt,ht,et.width,et.height)}for(let et=0;et<6;et++)if(q){gt?z&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,nt[et].width,nt[et].height,ut,ot,nt[et].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,ht,nt[et].width,nt[et].height,0,ut,ot,nt[et].data);for(let ft=0;ft<J.length;ft++){let qt=J[ft].image[et].image;gt?z&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ft+1,0,0,qt.width,qt.height,ut,ot,qt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ft+1,ht,qt.width,qt.height,0,ut,ot,qt.data)}}else{gt?z&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,ut,ot,nt[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,ht,ut,ot,nt[et]);for(let ft=0;ft<J.length;ft++){let xt=J[ft];gt?z&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ft+1,0,0,ut,ot,xt.image[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ft+1,ht,ut,ot,xt.image[et])}}}p(w)&&f(i.TEXTURE_CUBE_MAP),V.__version=B.version,w.onUpdate&&w.onUpdate(w)}E.__version=w.version}function _t(E,w,F,N,B,V){let j=r.convert(F.format,F.colorSpace),tt=r.convert(F.type),lt=x(F.internalFormat,j,tt,F.colorSpace),Mt=n.get(w),q=n.get(F);if(q.__renderTarget=w,!Mt.__hasExternalTextures){let nt=Math.max(1,w.width>>V),st=Math.max(1,w.height>>V);B===i.TEXTURE_3D||B===i.TEXTURE_2D_ARRAY?e.texImage3D(B,V,lt,nt,st,w.depth,0,j,tt,null):e.texImage2D(B,V,lt,nt,st,0,j,tt,null)}e.bindFramebuffer(i.FRAMEBUFFER,E),Qt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,N,B,q.__webglTexture,0,Vt(w)):(B===i.TEXTURE_2D||B>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&B<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,N,B,q.__webglTexture,V),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ct(E,w,F){if(i.bindRenderbuffer(i.RENDERBUFFER,E),w.depthBuffer){let N=w.depthTexture,B=N&&N.isDepthTexture?N.type:null,V=g(w.stencilBuffer,B),j=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,tt=Vt(w);Qt(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,tt,V,w.width,w.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,tt,V,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,V,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,E)}else{let N=w.textures;for(let B=0;B<N.length;B++){let V=N[B],j=r.convert(V.format,V.colorSpace),tt=r.convert(V.type),lt=x(V.internalFormat,j,tt,V.colorSpace),Mt=Vt(w);F&&Qt(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Mt,lt,w.width,w.height):Qt(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Mt,lt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,lt,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function At(E,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,E),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let N=n.get(w.depthTexture);N.__renderTarget=w,(!N.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),W(w.depthTexture,0);let B=N.__webglTexture,V=Vt(w);if(w.depthTexture.format===sr)Qt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,B,0,V):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,B,0);else if(w.depthTexture.format===hr)Qt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,B,0,V):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,B,0);else throw new Error("Unknown depthTexture format")}function Pt(E){let w=n.get(E),F=E.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==E.depthTexture){let N=E.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),N){let B=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,N.removeEventListener("dispose",B)};N.addEventListener("dispose",B),w.__depthDisposeCallback=B}w.__boundDepthTexture=N}if(E.depthTexture&&!w.__autoAllocateDepthBuffer){if(F)throw new Error("target.depthTexture not supported in Cube render targets");At(w.__webglFramebuffer,E)}else if(F){w.__webglDepthbuffer=[];for(let N=0;N<6;N++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[N]),w.__webglDepthbuffer[N]===void 0)w.__webglDepthbuffer[N]=i.createRenderbuffer(),ct(w.__webglDepthbuffer[N],E,!1);else{let B=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,V=w.__webglDepthbuffer[N];i.bindRenderbuffer(i.RENDERBUFFER,V),i.framebufferRenderbuffer(i.FRAMEBUFFER,B,i.RENDERBUFFER,V)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),ct(w.__webglDepthbuffer,E,!1);else{let N=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,B=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,B),i.framebufferRenderbuffer(i.FRAMEBUFFER,N,i.RENDERBUFFER,B)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ht(E,w,F){let N=n.get(E);w!==void 0&&_t(N.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),F!==void 0&&Pt(E)}function pe(E){let w=E.texture,F=n.get(E),N=n.get(w);E.addEventListener("dispose",A);let B=E.textures,V=E.isWebGLCubeRenderTarget===!0,j=B.length>1;if(j||(N.__webglTexture===void 0&&(N.__webglTexture=i.createTexture()),N.__version=w.version,a.memory.textures++),V){F.__webglFramebuffer=[];for(let tt=0;tt<6;tt++)if(w.mipmaps&&w.mipmaps.length>0){F.__webglFramebuffer[tt]=[];for(let lt=0;lt<w.mipmaps.length;lt++)F.__webglFramebuffer[tt][lt]=i.createFramebuffer()}else F.__webglFramebuffer[tt]=i.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){F.__webglFramebuffer=[];for(let tt=0;tt<w.mipmaps.length;tt++)F.__webglFramebuffer[tt]=i.createFramebuffer()}else F.__webglFramebuffer=i.createFramebuffer();if(j)for(let tt=0,lt=B.length;tt<lt;tt++){let Mt=n.get(B[tt]);Mt.__webglTexture===void 0&&(Mt.__webglTexture=i.createTexture(),a.memory.textures++)}if(E.samples>0&&Qt(E)===!1){F.__webglMultisampledFramebuffer=i.createFramebuffer(),F.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let tt=0;tt<B.length;tt++){let lt=B[tt];F.__webglColorRenderbuffer[tt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,F.__webglColorRenderbuffer[tt]);let Mt=r.convert(lt.format,lt.colorSpace),q=r.convert(lt.type),nt=x(lt.internalFormat,Mt,q,lt.colorSpace,E.isXRRenderTarget===!0),st=Vt(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,st,nt,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+tt,i.RENDERBUFFER,F.__webglColorRenderbuffer[tt])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(F.__webglDepthRenderbuffer=i.createRenderbuffer(),ct(F.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(V){e.bindTexture(i.TEXTURE_CUBE_MAP,N.__webglTexture),mt(i.TEXTURE_CUBE_MAP,w);for(let tt=0;tt<6;tt++)if(w.mipmaps&&w.mipmaps.length>0)for(let lt=0;lt<w.mipmaps.length;lt++)_t(F.__webglFramebuffer[tt][lt],E,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,lt);else _t(F.__webglFramebuffer[tt],E,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0);p(w)&&f(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(j){for(let tt=0,lt=B.length;tt<lt;tt++){let Mt=B[tt],q=n.get(Mt);e.bindTexture(i.TEXTURE_2D,q.__webglTexture),mt(i.TEXTURE_2D,Mt),_t(F.__webglFramebuffer,E,Mt,i.COLOR_ATTACHMENT0+tt,i.TEXTURE_2D,0),p(Mt)&&f(i.TEXTURE_2D)}e.unbindTexture()}else{let tt=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(tt=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(tt,N.__webglTexture),mt(tt,w),w.mipmaps&&w.mipmaps.length>0)for(let lt=0;lt<w.mipmaps.length;lt++)_t(F.__webglFramebuffer[lt],E,w,i.COLOR_ATTACHMENT0,tt,lt);else _t(F.__webglFramebuffer,E,w,i.COLOR_ATTACHMENT0,tt,0);p(w)&&f(tt),e.unbindTexture()}E.depthBuffer&&Pt(E)}function Xt(E){let w=E.textures;for(let F=0,N=w.length;F<N;F++){let B=w[F];if(p(B)){let V=M(E),j=n.get(B).__webglTexture;e.bindTexture(V,j),f(V),e.unbindTexture()}}}let he=[],O=[];function _e(E){if(E.samples>0){if(Qt(E)===!1){let w=E.textures,F=E.width,N=E.height,B=i.COLOR_BUFFER_BIT,V=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,j=n.get(E),tt=w.length>1;if(tt)for(let lt=0;lt<w.length;lt++)e.bindFramebuffer(i.FRAMEBUFFER,j.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,j.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,j.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,j.__webglFramebuffer);for(let lt=0;lt<w.length;lt++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(B|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(B|=i.STENCIL_BUFFER_BIT)),tt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,j.__webglColorRenderbuffer[lt]);let Mt=n.get(w[lt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Mt,0)}i.blitFramebuffer(0,0,F,N,0,0,F,N,B,i.NEAREST),l===!0&&(he.length=0,O.length=0,he.push(i.COLOR_ATTACHMENT0+lt),E.depthBuffer&&E.resolveDepthBuffer===!1&&(he.push(V),O.push(V),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,O)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,he))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),tt)for(let lt=0;lt<w.length;lt++){e.bindFramebuffer(i.FRAMEBUFFER,j.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.RENDERBUFFER,j.__webglColorRenderbuffer[lt]);let Mt=n.get(w[lt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,j.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.TEXTURE_2D,Mt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,j.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.resolveDepthBuffer===!1&&l){let w=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function Vt(E){return Math.min(s.maxSamples,E.samples)}function Qt(E){let w=n.get(E);return E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Ot(E){let w=a.render.frame;c.get(E)!==w&&(c.set(E,w),E.update())}function me(E,w){let F=E.colorSpace,N=E.format,B=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||F!==_i&&F!==Le&&(ce.getTransfer(F)===Me?(N!==Hn||B!==ii)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",F)),w}function kt(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(u.width=E.naturalWidth||E.width,u.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(u.width=E.displayWidth,u.height=E.displayHeight):(u.width=E.width,u.height=E.height),u}this.allocateTextureUnit=I,this.resetTextureUnits=L,this.setTexture2D=W,this.setTexture2DArray=G,this.setTexture3D=Q,this.setTextureCube=X,this.rebindTextures=Ht,this.setupRenderTarget=pe,this.updateRenderTargetMipmap=Xt,this.updateMultisampleRenderTarget=_e,this.setupDepthRenderbuffer=Pt,this.setupFrameBufferTexture=_t,this.useMultisampledRTT=Qt}function By(i,t){function e(n,s=Le){let r,a=ce.getTransfer(s);if(n===ii)return i.UNSIGNED_BYTE;if(n===bu)return i.UNSIGNED_SHORT_4_4_4_4;if(n===wu)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Gf)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Hf)return i.BYTE;if(n===Vf)return i.SHORT;if(n===ra)return i.UNSIGNED_SHORT;if(n===Mu)return i.INT;if(n===ws)return i.UNSIGNED_INT;if(n===mi)return i.FLOAT;if(n===ha)return i.HALF_FLOAT;if(n===Wf)return i.ALPHA;if(n===Xf)return i.RGB;if(n===Hn)return i.RGBA;if(n===qf)return i.LUMINANCE;if(n===Yf)return i.LUMINANCE_ALPHA;if(n===sr)return i.DEPTH_COMPONENT;if(n===hr)return i.DEPTH_STENCIL;if(n===$f)return i.RED;if(n===Su)return i.RED_INTEGER;if(n===Zf)return i.RG;if(n===Eu)return i.RG_INTEGER;if(n===Tu)return i.RGBA_INTEGER;if(n===lo||n===co||n===uo||n===ho)if(a===Me)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===lo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===co)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===uo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ho)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===lo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===co)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===uo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ho)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===hc||n===fc||n===dc||n===pc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===hc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===fc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===dc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===pc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===mc||n===gc||n===vc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===mc||n===gc)return a===Me?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===vc)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===xc||n===yc||n===_c||n===Mc||n===bc||n===wc||n===Sc||n===Ec||n===Tc||n===Ac||n===Rc||n===Cc||n===Pc||n===Ic)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===xc)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===yc)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===_c)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Mc)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===bc)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===wc)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Sc)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ec)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Tc)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ac)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Rc)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Cc)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Pc)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ic)return a===Me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===fo||n===Lc||n===Dc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===fo)return a===Me?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Lc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Dc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Kf||n===Uc||n===Nc||n===Fc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===fo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Uc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Nc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Fc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ur?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Jc=class extends on{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},be=class extends Gn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Oy={type:"move"},ta=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new be,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new be,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new be,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,u=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(u&&t.hand){a=!0;for(let _ of t.hand.values()){let p=e.getJointPose(_,n),f=this._getHandJoint(u,_);p!==null&&(f.matrix.fromArray(p.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=p.radius),f.visible=p!==null}let c=u.joints["index-finger-tip"],d=u.joints["thumb-tip"],m=c.position.distanceTo(d.position),h=.02,v=.005;u.inputState.pinching&&m>h+v?(u.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!u.inputState.pinching&&m<=h-v&&(u.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Oy)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),u!==null&&(u.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new be;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},ky=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Hy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Qc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new dn,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Ke({vertexShader:ky,fragmentShader:Hy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ut(new Oe(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},jc=class extends es{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,u=null,c=null,d=null,m=null,h=null,v=null,_=new Qc,p=e.getContextAttributes(),f=null,M=null,x=[],g=[],T=new Nt,b=null,A=new on;A.viewport=new ae;let C=new on;C.viewport=new ae;let S=[A,C],y=new Jc,R=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let it=x[Y];return it===void 0&&(it=new ta,x[Y]=it),it.getTargetRaySpace()},this.getControllerGrip=function(Y){let it=x[Y];return it===void 0&&(it=new ta,x[Y]=it),it.getGripSpace()},this.getHand=function(Y){let it=x[Y];return it===void 0&&(it=new ta,x[Y]=it),it.getHandSpace()};function I(Y){let it=g.indexOf(Y.inputSource);if(it===-1)return;let _t=x[it];_t!==void 0&&(_t.update(Y.inputSource,Y.frame,u||a),_t.dispatchEvent({type:Y.type,data:Y.inputSource}))}function U(){s.removeEventListener("select",I),s.removeEventListener("selectstart",I),s.removeEventListener("selectend",I),s.removeEventListener("squeeze",I),s.removeEventListener("squeezestart",I),s.removeEventListener("squeezeend",I),s.removeEventListener("end",U),s.removeEventListener("inputsourceschange",W);for(let Y=0;Y<x.length;Y++){let it=g[Y];it!==null&&(g[Y]=null,x[Y].disconnect(it))}R=null,L=null,_.reset(),t.setRenderTarget(f),h=null,m=null,d=null,s=null,M=null,wt.stop(),n.isPresenting=!1,t.setPixelRatio(b),t.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return u||a},this.setReferenceSpace=function(Y){u=Y},this.getBaseLayer=function(){return m!==null?m:h},this.getBinding=function(){return d},this.getFrame=function(){return v},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(f=t.getRenderTarget(),s.addEventListener("select",I),s.addEventListener("selectstart",I),s.addEventListener("selectend",I),s.addEventListener("squeeze",I),s.addEventListener("squeezestart",I),s.addEventListener("squeezeend",I),s.addEventListener("end",U),s.addEventListener("inputsourceschange",W),p.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(T),s.renderState.layers===void 0){let it={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};h=new XRWebGLLayer(s,e,it),s.updateRenderState({baseLayer:h}),t.setPixelRatio(1),t.setSize(h.framebufferWidth,h.framebufferHeight,!1),M=new Vn(h.framebufferWidth,h.framebufferHeight,{format:Hn,type:ii,colorSpace:t.outputColorSpace,stencilBuffer:p.stencil})}else{let it=null,_t=null,ct=null;p.depth&&(ct=p.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,it=p.stencil?hr:sr,_t=p.stencil?ur:ws);let At={colorFormat:e.RGBA8,depthFormat:ct,scaleFactor:r};d=new XRWebGLBinding(s,e),m=d.createProjectionLayer(At),s.updateRenderState({layers:[m]}),t.setPixelRatio(1),t.setSize(m.textureWidth,m.textureHeight,!1),M=new Vn(m.textureWidth,m.textureHeight,{format:Hn,type:ii,depthTexture:new mr(m.textureWidth,m.textureHeight,_t,void 0,void 0,void 0,void 0,void 0,void 0,it),stencilBuffer:p.stencil,colorSpace:t.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:m.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),u=null,a=await s.requestReferenceSpace(o),wt.setContext(s),wt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function W(Y){for(let it=0;it<Y.removed.length;it++){let _t=Y.removed[it],ct=g.indexOf(_t);ct>=0&&(g[ct]=null,x[ct].disconnect(_t))}for(let it=0;it<Y.added.length;it++){let _t=Y.added[it],ct=g.indexOf(_t);if(ct===-1){for(let Pt=0;Pt<x.length;Pt++)if(Pt>=g.length){g.push(_t),ct=Pt;break}else if(g[Pt]===null){g[Pt]=_t,ct=Pt;break}if(ct===-1)break}let At=x[ct];At&&At.connect(_t)}}let G=new D,Q=new D;function X(Y,it,_t){G.setFromMatrixPosition(it.matrixWorld),Q.setFromMatrixPosition(_t.matrixWorld);let ct=G.distanceTo(Q),At=it.projectionMatrix.elements,Pt=_t.projectionMatrix.elements,Ht=At[14]/(At[10]-1),pe=At[14]/(At[10]+1),Xt=(At[9]+1)/At[5],he=(At[9]-1)/At[5],O=(At[8]-1)/At[0],_e=(Pt[8]+1)/Pt[0],Vt=Ht*O,Qt=Ht*_e,Ot=ct/(-O+_e),me=Ot*-O;if(it.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(me),Y.translateZ(Ot),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),At[10]===-1)Y.projectionMatrix.copy(it.projectionMatrix),Y.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{let kt=Ht+Ot,E=pe+Ot,w=Vt-me,F=Qt+(ct-me),N=Xt*pe/E*kt,B=he*pe/E*kt;Y.projectionMatrix.makePerspective(w,F,N,B,kt,E),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function at(Y,it){it===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(it.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let it=Y.near,_t=Y.far;_.texture!==null&&(_.depthNear>0&&(it=_.depthNear),_.depthFar>0&&(_t=_.depthFar)),y.near=C.near=A.near=it,y.far=C.far=A.far=_t,(R!==y.near||L!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),R=y.near,L=y.far),A.layers.mask=Y.layers.mask|2,C.layers.mask=Y.layers.mask|4,y.layers.mask=A.layers.mask|C.layers.mask;let ct=Y.parent,At=y.cameras;at(y,ct);for(let Pt=0;Pt<At.length;Pt++)at(At[Pt],ct);At.length===2?X(y,A,C):y.projectionMatrix.copy(A.projectionMatrix),K(Y,y,ct)};function K(Y,it,_t){_t===null?Y.matrix.copy(it.matrixWorld):(Y.matrix.copy(_t.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(it.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(it.projectionMatrix),Y.projectionMatrixInverse.copy(it.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=aa*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(m===null&&h===null))return l},this.setFoveation=function(Y){l=Y,m!==null&&(m.fixedFoveation=Y),h!==null&&h.fixedFoveation!==void 0&&(h.fixedFoveation=Y)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(y)};let rt=null;function mt(Y,it){if(c=it.getViewerPose(u||a),v=it,c!==null){let _t=c.views;h!==null&&(t.setRenderTargetFramebuffer(M,h.framebuffer),t.setRenderTarget(M));let ct=!1;_t.length!==y.cameras.length&&(y.cameras.length=0,ct=!0);for(let Pt=0;Pt<_t.length;Pt++){let Ht=_t[Pt],pe=null;if(h!==null)pe=h.getViewport(Ht);else{let he=d.getViewSubImage(m,Ht);pe=he.viewport,Pt===0&&(t.setRenderTargetTextures(M,he.colorTexture,m.ignoreDepthValues?void 0:he.depthStencilTexture),t.setRenderTarget(M))}let Xt=S[Pt];Xt===void 0&&(Xt=new on,Xt.layers.enable(Pt),Xt.viewport=new ae,S[Pt]=Xt),Xt.matrix.fromArray(Ht.transform.matrix),Xt.matrix.decompose(Xt.position,Xt.quaternion,Xt.scale),Xt.projectionMatrix.fromArray(Ht.projectionMatrix),Xt.projectionMatrixInverse.copy(Xt.projectionMatrix).invert(),Xt.viewport.set(pe.x,pe.y,pe.width,pe.height),Pt===0&&(y.matrix.copy(Xt.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),ct===!0&&y.cameras.push(Xt)}let At=s.enabledFeatures;if(At&&At.includes("depth-sensing")){let Pt=d.getDepthInformation(_t[0]);Pt&&Pt.isValid&&Pt.texture&&_.init(t,Pt,s.renderState)}}for(let _t=0;_t<x.length;_t++){let ct=g[_t],At=x[_t];ct!==null&&At!==void 0&&At.update(ct,it,u||a)}rt&&rt(Y,it),it.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:it}),v=null}let wt=new ed;wt.setAnimationLoop(mt),this.setAnimationLoop=function(Y){rt=Y},this.dispose=function(){}}},gs=new Pn,Vy=new $t;function Gy(i,t){function e(p,f){p.matrixAutoUpdate===!0&&p.updateMatrix(),f.value.copy(p.matrix)}function n(p,f){f.color.getRGB(p.fogColor.value,td(i)),f.isFog?(p.fogNear.value=f.near,p.fogFar.value=f.far):f.isFogExp2&&(p.fogDensity.value=f.density)}function s(p,f,M,x,g){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(p,f):f.isMeshToonMaterial?(r(p,f),d(p,f)):f.isMeshPhongMaterial?(r(p,f),c(p,f)):f.isMeshStandardMaterial?(r(p,f),m(p,f),f.isMeshPhysicalMaterial&&h(p,f,g)):f.isMeshMatcapMaterial?(r(p,f),v(p,f)):f.isMeshDepthMaterial?r(p,f):f.isMeshDistanceMaterial?(r(p,f),_(p,f)):f.isMeshNormalMaterial?r(p,f):f.isLineBasicMaterial?(a(p,f),f.isLineDashedMaterial&&o(p,f)):f.isPointsMaterial?l(p,f,M,x):f.isSpriteMaterial?u(p,f):f.isShadowMaterial?(p.color.value.copy(f.color),p.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(p,f){p.opacity.value=f.opacity,f.color&&p.diffuse.value.copy(f.color),f.emissive&&p.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(p.map.value=f.map,e(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,e(f.alphaMap,p.alphaMapTransform)),f.bumpMap&&(p.bumpMap.value=f.bumpMap,e(f.bumpMap,p.bumpMapTransform),p.bumpScale.value=f.bumpScale,f.side===yn&&(p.bumpScale.value*=-1)),f.normalMap&&(p.normalMap.value=f.normalMap,e(f.normalMap,p.normalMapTransform),p.normalScale.value.copy(f.normalScale),f.side===yn&&p.normalScale.value.negate()),f.displacementMap&&(p.displacementMap.value=f.displacementMap,e(f.displacementMap,p.displacementMapTransform),p.displacementScale.value=f.displacementScale,p.displacementBias.value=f.displacementBias),f.emissiveMap&&(p.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,p.emissiveMapTransform)),f.specularMap&&(p.specularMap.value=f.specularMap,e(f.specularMap,p.specularMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest);let M=t.get(f),x=M.envMap,g=M.envMapRotation;x&&(p.envMap.value=x,gs.copy(g),gs.x*=-1,gs.y*=-1,gs.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(gs.y*=-1,gs.z*=-1),p.envMapRotation.value.setFromMatrix4(Vy.makeRotationFromEuler(gs)),p.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=f.reflectivity,p.ior.value=f.ior,p.refractionRatio.value=f.refractionRatio),f.lightMap&&(p.lightMap.value=f.lightMap,p.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,p.lightMapTransform)),f.aoMap&&(p.aoMap.value=f.aoMap,p.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,p.aoMapTransform))}function a(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,f.map&&(p.map.value=f.map,e(f.map,p.mapTransform))}function o(p,f){p.dashSize.value=f.dashSize,p.totalSize.value=f.dashSize+f.gapSize,p.scale.value=f.scale}function l(p,f,M,x){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.size.value=f.size*M,p.scale.value=x*.5,f.map&&(p.map.value=f.map,e(f.map,p.uvTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,e(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function u(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.rotation.value=f.rotation,f.map&&(p.map.value=f.map,e(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,e(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function c(p,f){p.specular.value.copy(f.specular),p.shininess.value=Math.max(f.shininess,1e-4)}function d(p,f){f.gradientMap&&(p.gradientMap.value=f.gradientMap)}function m(p,f){p.metalness.value=f.metalness,f.metalnessMap&&(p.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,p.metalnessMapTransform)),p.roughness.value=f.roughness,f.roughnessMap&&(p.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,p.roughnessMapTransform)),f.envMap&&(p.envMapIntensity.value=f.envMapIntensity)}function h(p,f,M){p.ior.value=f.ior,f.sheen>0&&(p.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),p.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(p.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,p.sheenColorMapTransform)),f.sheenRoughnessMap&&(p.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,p.sheenRoughnessMapTransform))),f.clearcoat>0&&(p.clearcoat.value=f.clearcoat,p.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(p.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,p.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(p.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===yn&&p.clearcoatNormalScale.value.negate())),f.dispersion>0&&(p.dispersion.value=f.dispersion),f.iridescence>0&&(p.iridescence.value=f.iridescence,p.iridescenceIOR.value=f.iridescenceIOR,p.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(p.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,p.iridescenceMapTransform)),f.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),f.transmission>0&&(p.transmission.value=f.transmission,p.transmissionSamplerMap.value=M.texture,p.transmissionSamplerSize.value.set(M.width,M.height),f.transmissionMap&&(p.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,p.transmissionMapTransform)),p.thickness.value=f.thickness,f.thicknessMap&&(p.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=f.attenuationDistance,p.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(p.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(p.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=f.specularIntensity,p.specularColor.value.copy(f.specularColor),f.specularColorMap&&(p.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,p.specularColorMapTransform)),f.specularIntensityMap&&(p.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,p.specularIntensityMapTransform))}function v(p,f){f.matcap&&(p.matcap.value=f.matcap)}function _(p,f){let M=t.get(f).light;p.referencePosition.value.setFromMatrixPosition(M.matrixWorld),p.nearDistance.value=M.shadow.camera.near,p.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Wy(i,t,e,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,x){let g=x.program;n.uniformBlockBinding(M,g)}function u(M,x){let g=s[M.id];g===void 0&&(v(M),g=c(M),s[M.id]=g,M.addEventListener("dispose",p));let T=x.program;n.updateUBOMapping(M,T);let b=t.render.frame;r[M.id]!==b&&(m(M),r[M.id]=b)}function c(M){let x=d();M.__bindingPointIndex=x;let g=i.createBuffer(),T=M.__size,b=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,g),i.bufferData(i.UNIFORM_BUFFER,T,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,x,g),g}function d(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function m(M){let x=s[M.id],g=M.uniforms,T=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let b=0,A=g.length;b<A;b++){let C=Array.isArray(g[b])?g[b]:[g[b]];for(let S=0,y=C.length;S<y;S++){let R=C[S];if(h(R,b,S,T)===!0){let L=R.__offset,I=Array.isArray(R.value)?R.value:[R.value],U=0;for(let W=0;W<I.length;W++){let G=I[W],Q=_(G);typeof G=="number"||typeof G=="boolean"?(R.__data[0]=G,i.bufferSubData(i.UNIFORM_BUFFER,L+U,R.__data)):G.isMatrix3?(R.__data[0]=G.elements[0],R.__data[1]=G.elements[1],R.__data[2]=G.elements[2],R.__data[3]=0,R.__data[4]=G.elements[3],R.__data[5]=G.elements[4],R.__data[6]=G.elements[5],R.__data[7]=0,R.__data[8]=G.elements[6],R.__data[9]=G.elements[7],R.__data[10]=G.elements[8],R.__data[11]=0):(G.toArray(R.__data,U),U+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,R.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(M,x,g,T){let b=M.value,A=x+"_"+g;if(T[A]===void 0)return typeof b=="number"||typeof b=="boolean"?T[A]=b:T[A]=b.clone(),!0;{let C=T[A];if(typeof b=="number"||typeof b=="boolean"){if(C!==b)return T[A]=b,!0}else if(C.equals(b)===!1)return C.copy(b),!0}return!1}function v(M){let x=M.uniforms,g=0,T=16;for(let A=0,C=x.length;A<C;A++){let S=Array.isArray(x[A])?x[A]:[x[A]];for(let y=0,R=S.length;y<R;y++){let L=S[y],I=Array.isArray(L.value)?L.value:[L.value];for(let U=0,W=I.length;U<W;U++){let G=I[U],Q=_(G),X=g%T,at=X%Q.boundary,K=X+at;g+=at,K!==0&&T-K<Q.storage&&(g+=T-K),L.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=g,g+=Q.storage}}}let b=g%T;return b>0&&(g+=T-b),M.__size=g,M.__cache={},this}function _(M){let x={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(x.boundary=4,x.storage=4):M.isVector2?(x.boundary=8,x.storage=8):M.isVector3||M.isColor?(x.boundary=16,x.storage=12):M.isVector4?(x.boundary=16,x.storage=16):M.isMatrix3?(x.boundary=48,x.storage=48):M.isMatrix4?(x.boundary=64,x.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),x}function p(M){let x=M.target;x.removeEventListener("dispose",p);let g=a.indexOf(x.__bindingPointIndex);a.splice(g,1),i.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function f(){for(let M in s)i.deleteBuffer(s[M]);a=[],s={},r={}}return{bind:l,update:u,dispose:f}}var Ao=class{constructor(t={}){let{canvas:e=$m(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:u=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:m=!1}=t;this.isWebGLRenderer=!0;let h;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");h=n.getContextAttributes().alpha}else h=a;let v=new Uint32Array(4),_=new Int32Array(4),p=null,f=null,M=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=On,this.toneMapping=ts,this.toneMappingExposure=1;let g=this,T=!1,b=0,A=0,C=null,S=-1,y=null,R=new ae,L=new ae,I=null,U=new Rt(0),W=0,G=e.width,Q=e.height,X=1,at=null,K=null,rt=new ae(0,0,G,Q),mt=new ae(0,0,G,Q),wt=!1,Y=new Eo,it=!1,_t=!1,ct=new $t,At=new $t,Pt=new D,Ht=new ae,pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Xt=!1;function he(){return C===null?X:1}let O=n;function _e(P,k){return e.getContext(P,k)}try{let P={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:u,powerPreference:c,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",et,!1),e.addEventListener("webglcontextrestored",ft,!1),e.addEventListener("webglcontextcreationerror",xt,!1),O===null){let k="webgl2";if(O=_e(k,P),O===null)throw _e(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let Vt,Qt,Ot,me,kt,E,w,F,N,B,V,j,tt,lt,Mt,q,nt,st,ut,ot,ht,gt,Gt,z;function pt(){Vt=new ax(O),Vt.init(),gt=new By(O,Vt),Qt=new tx(O,Vt,t,gt),Ot=new Ny(O,Vt),Qt.reverseDepthBuffer&&m&&Ot.buffers.depth.setReversed(!0),me=new cx(O),kt=new by,E=new zy(O,Vt,Ot,kt,Qt,gt,me),w=new nx(g),F=new rx(g),N=new g0(O),Gt=new Qv(O,N),B=new ox(O,N,me,Gt),V=new hx(O,B,N,me),ut=new ux(O,Qt,E),q=new ex(kt),j=new My(g,w,F,Vt,Qt,Gt,q),tt=new Gy(g,kt),lt=new Sy,Mt=new Py(Vt),st=new Jv(g,w,F,Ot,V,h,l),nt=new Dy(g,V,Qt),z=new Wy(O,me,Qt,Ot),ot=new jv(O,Vt,me),ht=new lx(O,Vt,me),me.programs=j.programs,g.capabilities=Qt,g.extensions=Vt,g.properties=kt,g.renderLists=lt,g.shadowMap=nt,g.state=Ot,g.info=me}pt();let J=new jc(g,O);this.xr=J,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let P=Vt.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){let P=Vt.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return X},this.setPixelRatio=function(P){P!==void 0&&(X=P,this.setSize(G,Q,!1))},this.getSize=function(P){return P.set(G,Q)},this.setSize=function(P,k,$=!0){if(J.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=P,Q=k,e.width=Math.floor(P*X),e.height=Math.floor(k*X),$===!0&&(e.style.width=P+"px",e.style.height=k+"px"),this.setViewport(0,0,P,k)},this.getDrawingBufferSize=function(P){return P.set(G*X,Q*X).floor()},this.setDrawingBufferSize=function(P,k,$){G=P,Q=k,X=$,e.width=Math.floor(P*$),e.height=Math.floor(k*$),this.setViewport(0,0,P,k)},this.getCurrentViewport=function(P){return P.copy(R)},this.getViewport=function(P){return P.copy(rt)},this.setViewport=function(P,k,$,Z){P.isVector4?rt.set(P.x,P.y,P.z,P.w):rt.set(P,k,$,Z),Ot.viewport(R.copy(rt).multiplyScalar(X).round())},this.getScissor=function(P){return P.copy(mt)},this.setScissor=function(P,k,$,Z){P.isVector4?mt.set(P.x,P.y,P.z,P.w):mt.set(P,k,$,Z),Ot.scissor(L.copy(mt).multiplyScalar(X).round())},this.getScissorTest=function(){return wt},this.setScissorTest=function(P){Ot.setScissorTest(wt=P)},this.setOpaqueSort=function(P){at=P},this.setTransparentSort=function(P){K=P},this.getClearColor=function(P){return P.copy(st.getClearColor())},this.setClearColor=function(){st.setClearColor.apply(st,arguments)},this.getClearAlpha=function(){return st.getClearAlpha()},this.setClearAlpha=function(){st.setClearAlpha.apply(st,arguments)},this.clear=function(P=!0,k=!0,$=!0){let Z=0;if(P){let H=!1;if(C!==null){let dt=C.texture.format;H=dt===Tu||dt===Eu||dt===Su}if(H){let dt=C.texture.type,St=dt===ii||dt===ws||dt===ra||dt===ur||dt===bu||dt===wu,It=st.getClearColor(),Lt=st.getClearAlpha(),Zt=It.r,jt=It.g,Dt=It.b;St?(v[0]=Zt,v[1]=jt,v[2]=Dt,v[3]=Lt,O.clearBufferuiv(O.COLOR,0,v)):(_[0]=Zt,_[1]=jt,_[2]=Dt,_[3]=Lt,O.clearBufferiv(O.COLOR,0,_))}else Z|=O.COLOR_BUFFER_BIT}k&&(Z|=O.DEPTH_BUFFER_BIT),$&&(Z|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",et,!1),e.removeEventListener("webglcontextrestored",ft,!1),e.removeEventListener("webglcontextcreationerror",xt,!1),lt.dispose(),Mt.dispose(),kt.dispose(),w.dispose(),F.dispose(),V.dispose(),Gt.dispose(),z.dispose(),j.dispose(),J.dispose(),J.removeEventListener("sessionstart",vh),J.removeEventListener("sessionend",xh),us.stop()};function et(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function ft(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;let P=me.autoReset,k=nt.enabled,$=nt.autoUpdate,Z=nt.needsUpdate,H=nt.type;pt(),me.autoReset=P,nt.enabled=k,nt.autoUpdate=$,nt.needsUpdate=Z,nt.type=H}function xt(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function qt(P){let k=P.target;k.removeEventListener("dispose",qt),Be(k)}function Be(P){sn(P),kt.remove(P)}function sn(P){let k=kt.get(P).programs;k!==void 0&&(k.forEach(function($){j.releaseProgram($)}),P.isShaderMaterial&&j.releaseShaderCache(P))}this.renderBufferDirect=function(P,k,$,Z,H,dt){k===null&&(k=pe);let St=H.isMesh&&H.matrixWorld.determinant()<0,It=Np(P,k,$,Z,H);Ot.setMaterial(Z,St);let Lt=$.index,Zt=1;if(Z.wireframe===!0){if(Lt=B.getWireframeAttribute($),Lt===void 0)return;Zt=2}let jt=$.drawRange,Dt=$.attributes.position,fe=jt.start*Zt,Ee=(jt.start+jt.count)*Zt;dt!==null&&(fe=Math.max(fe,dt.start*Zt),Ee=Math.min(Ee,(dt.start+dt.count)*Zt)),Lt!==null?(fe=Math.max(fe,0),Ee=Math.min(Ee,Lt.count)):Dt!=null&&(fe=Math.max(fe,0),Ee=Math.min(Ee,Dt.count));let Ae=Ee-fe;if(Ae<0||Ae===1/0)return;Gt.setup(H,Z,It,$,Lt);let xn,ve=ot;if(Lt!==null&&(xn=N.get(Lt),ve=ht,ve.setIndex(xn)),H.isMesh)Z.wireframe===!0?(Ot.setLineWidth(Z.wireframeLinewidth*he()),ve.setMode(O.LINES)):ve.setMode(O.TRIANGLES);else if(H.isLine){let Bt=Z.linewidth;Bt===void 0&&(Bt=1),Ot.setLineWidth(Bt*he()),H.isLineSegments?ve.setMode(O.LINES):H.isLineLoop?ve.setMode(O.LINE_LOOP):ve.setMode(O.LINE_STRIP)}else H.isPoints?ve.setMode(O.POINTS):H.isSprite&&ve.setMode(O.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)ve.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(Vt.get("WEBGL_multi_draw"))ve.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let Bt=H._multiDrawStarts,Ri=H._multiDrawCounts,xe=H._multiDrawCount,Qn=Lt?N.get(Lt).bytesPerElement:1,ks=kt.get(Z).currentProgram.getUniforms();for(let En=0;En<xe;En++)ks.setValue(O,"_gl_DrawID",En),ve.render(Bt[En]/Qn,Ri[En])}else if(H.isInstancedMesh)ve.renderInstances(fe,Ae,H.count);else if($.isInstancedBufferGeometry){let Bt=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Ri=Math.min($.instanceCount,Bt);ve.renderInstances(fe,Ae,Ri)}else ve.render(fe,Ae)};function ye(P,k,$){P.transparent===!0&&P.side===Yt&&P.forceSinglePass===!1?(P.side=yn,P.needsUpdate=!0,Fa(P,k,$),P.side=gi,P.needsUpdate=!0,Fa(P,k,$),P.side=Yt):Fa(P,k,$)}this.compile=function(P,k,$=null){$===null&&($=P),f=Mt.get($),f.init(k),x.push(f),$.traverseVisible(function(H){H.isLight&&H.layers.test(k.layers)&&(f.pushLight(H),H.castShadow&&f.pushShadow(H))}),P!==$&&P.traverseVisible(function(H){H.isLight&&H.layers.test(k.layers)&&(f.pushLight(H),H.castShadow&&f.pushShadow(H))}),f.setupLights();let Z=new Set;return P.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let dt=H.material;if(dt)if(Array.isArray(dt))for(let St=0;St<dt.length;St++){let It=dt[St];ye(It,$,H),Z.add(It)}else ye(dt,$,H),Z.add(dt)}),x.pop(),f=null,Z},this.compileAsync=function(P,k,$=null){let Z=this.compile(P,k,$);return new Promise(H=>{function dt(){if(Z.forEach(function(St){kt.get(St).currentProgram.isReady()&&Z.delete(St)}),Z.size===0){H(P);return}setTimeout(dt,10)}Vt.get("KHR_parallel_shader_compile")!==null?dt():setTimeout(dt,10)})};let Jn=null;function Ai(P){Jn&&Jn(P)}function vh(){us.stop()}function xh(){us.start()}let us=new ed;us.setAnimationLoop(Ai),typeof self<"u"&&us.setContext(self),this.setAnimationLoop=function(P){Jn=P,J.setAnimationLoop(P),P===null?us.stop():us.start()},J.addEventListener("sessionstart",vh),J.addEventListener("sessionend",xh),this.render=function(P,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),J.enabled===!0&&J.isPresenting===!0&&(J.cameraAutoUpdate===!0&&J.updateCamera(k),k=J.getCamera()),P.isScene===!0&&P.onBeforeRender(g,P,k,C),f=Mt.get(P,x.length),f.init(k),x.push(f),At.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),Y.setFromProjectionMatrix(At),_t=this.localClippingEnabled,it=q.init(this.clippingPlanes,_t),p=lt.get(P,M.length),p.init(),M.push(p),J.enabled===!0&&J.isPresenting===!0){let dt=g.xr.getDepthSensingMesh();dt!==null&&_l(dt,k,-1/0,g.sortObjects)}_l(P,k,0,g.sortObjects),p.finish(),g.sortObjects===!0&&p.sort(at,K),Xt=J.enabled===!1||J.isPresenting===!1||J.hasDepthSensing()===!1,Xt&&st.addToRenderList(p,P),this.info.render.frame++,it===!0&&q.beginShadows();let $=f.state.shadowsArray;nt.render($,P,k),it===!0&&q.endShadows(),this.info.autoReset===!0&&this.info.reset();let Z=p.opaque,H=p.transmissive;if(f.setupLights(),k.isArrayCamera){let dt=k.cameras;if(H.length>0)for(let St=0,It=dt.length;St<It;St++){let Lt=dt[St];_h(Z,H,P,Lt)}Xt&&st.render(P);for(let St=0,It=dt.length;St<It;St++){let Lt=dt[St];yh(p,P,Lt,Lt.viewport)}}else H.length>0&&_h(Z,H,P,k),Xt&&st.render(P),yh(p,P,k);C!==null&&(E.updateMultisampleRenderTarget(C),E.updateRenderTargetMipmap(C)),P.isScene===!0&&P.onAfterRender(g,P,k),Gt.resetDefaultState(),S=-1,y=null,x.pop(),x.length>0?(f=x[x.length-1],it===!0&&q.setGlobalState(g.clippingPlanes,f.state.camera)):f=null,M.pop(),M.length>0?p=M[M.length-1]:p=null};function _l(P,k,$,Z){if(P.visible===!1)return;if(P.layers.test(k.layers)){if(P.isGroup)$=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(k);else if(P.isLight)f.pushLight(P),P.castShadow&&f.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||Y.intersectsSprite(P)){Z&&Ht.setFromMatrixPosition(P.matrixWorld).applyMatrix4(At);let St=V.update(P),It=P.material;It.visible&&p.push(P,St,It,$,Ht.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||Y.intersectsObject(P))){let St=V.update(P),It=P.material;if(Z&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),Ht.copy(P.boundingSphere.center)):(St.boundingSphere===null&&St.computeBoundingSphere(),Ht.copy(St.boundingSphere.center)),Ht.applyMatrix4(P.matrixWorld).applyMatrix4(At)),Array.isArray(It)){let Lt=St.groups;for(let Zt=0,jt=Lt.length;Zt<jt;Zt++){let Dt=Lt[Zt],fe=It[Dt.materialIndex];fe&&fe.visible&&p.push(P,St,fe,$,Ht.z,Dt)}}else It.visible&&p.push(P,St,It,$,Ht.z,null)}}let dt=P.children;for(let St=0,It=dt.length;St<It;St++)_l(dt[St],k,$,Z)}function yh(P,k,$,Z){let H=P.opaque,dt=P.transmissive,St=P.transparent;f.setupLightsView($),it===!0&&q.setGlobalState(g.clippingPlanes,$),Z&&Ot.viewport(R.copy(Z)),H.length>0&&Na(H,k,$),dt.length>0&&Na(dt,k,$),St.length>0&&Na(St,k,$),Ot.buffers.depth.setTest(!0),Ot.buffers.depth.setMask(!0),Ot.buffers.color.setMask(!0),Ot.setPolygonOffset(!1)}function _h(P,k,$,Z){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[Z.id]===void 0&&(f.state.transmissionRenderTarget[Z.id]=new Vn(1,1,{generateMipmaps:!0,type:Vt.has("EXT_color_buffer_half_float")||Vt.has("EXT_color_buffer_float")?ha:ii,minFilter:kn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ce.workingColorSpace}));let dt=f.state.transmissionRenderTarget[Z.id],St=Z.viewport||R;dt.setSize(St.z,St.w);let It=g.getRenderTarget();g.setRenderTarget(dt),g.getClearColor(U),W=g.getClearAlpha(),W<1&&g.setClearColor(16777215,.5),g.clear(),Xt&&st.render($);let Lt=g.toneMapping;g.toneMapping=ts;let Zt=Z.viewport;if(Z.viewport!==void 0&&(Z.viewport=void 0),f.setupLightsView(Z),it===!0&&q.setGlobalState(g.clippingPlanes,Z),Na(P,$,Z),E.updateMultisampleRenderTarget(dt),E.updateRenderTargetMipmap(dt),Vt.has("WEBGL_multisampled_render_to_texture")===!1){let jt=!1;for(let Dt=0,fe=k.length;Dt<fe;Dt++){let Ee=k[Dt],Ae=Ee.object,xn=Ee.geometry,ve=Ee.material,Bt=Ee.group;if(ve.side===Yt&&Ae.layers.test(Z.layers)){let Ri=ve.side;ve.side=yn,ve.needsUpdate=!0,Mh(Ae,$,Z,xn,ve,Bt),ve.side=Ri,ve.needsUpdate=!0,jt=!0}}jt===!0&&(E.updateMultisampleRenderTarget(dt),E.updateRenderTargetMipmap(dt))}g.setRenderTarget(It),g.setClearColor(U,W),Zt!==void 0&&(Z.viewport=Zt),g.toneMapping=Lt}function Na(P,k,$){let Z=k.isScene===!0?k.overrideMaterial:null;for(let H=0,dt=P.length;H<dt;H++){let St=P[H],It=St.object,Lt=St.geometry,Zt=Z===null?St.material:Z,jt=St.group;It.layers.test($.layers)&&Mh(It,k,$,Lt,Zt,jt)}}function Mh(P,k,$,Z,H,dt){P.onBeforeRender(g,k,$,Z,H,dt),P.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),H.onBeforeRender(g,k,$,Z,P,dt),H.transparent===!0&&H.side===Yt&&H.forceSinglePass===!1?(H.side=yn,H.needsUpdate=!0,g.renderBufferDirect($,k,Z,H,P,dt),H.side=gi,H.needsUpdate=!0,g.renderBufferDirect($,k,Z,H,P,dt),H.side=Yt):g.renderBufferDirect($,k,Z,H,P,dt),P.onAfterRender(g,k,$,Z,H,dt)}function Fa(P,k,$){k.isScene!==!0&&(k=pe);let Z=kt.get(P),H=f.state.lights,dt=f.state.shadowsArray,St=H.state.version,It=j.getParameters(P,H.state,dt,k,$),Lt=j.getProgramCacheKey(It),Zt=Z.programs;Z.environment=P.isMeshStandardMaterial?k.environment:null,Z.fog=k.fog,Z.envMap=(P.isMeshStandardMaterial?F:w).get(P.envMap||Z.environment),Z.envMapRotation=Z.environment!==null&&P.envMap===null?k.environmentRotation:P.envMapRotation,Zt===void 0&&(P.addEventListener("dispose",qt),Zt=new Map,Z.programs=Zt);let jt=Zt.get(Lt);if(jt!==void 0){if(Z.currentProgram===jt&&Z.lightsStateVersion===St)return wh(P,It),jt}else It.uniforms=j.getUniforms(P),P.onBeforeCompile(It,g),jt=j.acquireProgram(It,Lt),Zt.set(Lt,jt),Z.uniforms=It.uniforms;let Dt=Z.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Dt.clippingPlanes=q.uniform),wh(P,It),Z.needsLights=zp(P),Z.lightsStateVersion=St,Z.needsLights&&(Dt.ambientLightColor.value=H.state.ambient,Dt.lightProbe.value=H.state.probe,Dt.directionalLights.value=H.state.directional,Dt.directionalLightShadows.value=H.state.directionalShadow,Dt.spotLights.value=H.state.spot,Dt.spotLightShadows.value=H.state.spotShadow,Dt.rectAreaLights.value=H.state.rectArea,Dt.ltc_1.value=H.state.rectAreaLTC1,Dt.ltc_2.value=H.state.rectAreaLTC2,Dt.pointLights.value=H.state.point,Dt.pointLightShadows.value=H.state.pointShadow,Dt.hemisphereLights.value=H.state.hemi,Dt.directionalShadowMap.value=H.state.directionalShadowMap,Dt.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Dt.spotShadowMap.value=H.state.spotShadowMap,Dt.spotLightMatrix.value=H.state.spotLightMatrix,Dt.spotLightMap.value=H.state.spotLightMap,Dt.pointShadowMap.value=H.state.pointShadowMap,Dt.pointShadowMatrix.value=H.state.pointShadowMatrix),Z.currentProgram=jt,Z.uniformsList=null,jt}function bh(P){if(P.uniformsList===null){let k=P.currentProgram.getUniforms();P.uniformsList=ar.seqWithValue(k.seq,P.uniforms)}return P.uniformsList}function wh(P,k){let $=kt.get(P);$.outputColorSpace=k.outputColorSpace,$.batching=k.batching,$.batchingColor=k.batchingColor,$.instancing=k.instancing,$.instancingColor=k.instancingColor,$.instancingMorph=k.instancingMorph,$.skinning=k.skinning,$.morphTargets=k.morphTargets,$.morphNormals=k.morphNormals,$.morphColors=k.morphColors,$.morphTargetsCount=k.morphTargetsCount,$.numClippingPlanes=k.numClippingPlanes,$.numIntersection=k.numClipIntersection,$.vertexAlphas=k.vertexAlphas,$.vertexTangents=k.vertexTangents,$.toneMapping=k.toneMapping}function Np(P,k,$,Z,H){k.isScene!==!0&&(k=pe),E.resetTextureUnits();let dt=k.fog,St=Z.isMeshStandardMaterial?k.environment:null,It=C===null?g.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:_i,Lt=(Z.isMeshStandardMaterial?F:w).get(Z.envMap||St),Zt=Z.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,jt=!!$.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),Dt=!!$.morphAttributes.position,fe=!!$.morphAttributes.normal,Ee=!!$.morphAttributes.color,Ae=ts;Z.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(Ae=g.toneMapping);let xn=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,ve=xn!==void 0?xn.length:0,Bt=kt.get(Z),Ri=f.state.lights;if(it===!0&&(_t===!0||P!==y)){let zn=P===y&&Z.id===S;q.setState(Z,P,zn)}let xe=!1;Z.version===Bt.__version?(Bt.needsLights&&Bt.lightsStateVersion!==Ri.state.version||Bt.outputColorSpace!==It||H.isBatchedMesh&&Bt.batching===!1||!H.isBatchedMesh&&Bt.batching===!0||H.isBatchedMesh&&Bt.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&Bt.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&Bt.instancing===!1||!H.isInstancedMesh&&Bt.instancing===!0||H.isSkinnedMesh&&Bt.skinning===!1||!H.isSkinnedMesh&&Bt.skinning===!0||H.isInstancedMesh&&Bt.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Bt.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Bt.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Bt.instancingMorph===!1&&H.morphTexture!==null||Bt.envMap!==Lt||Z.fog===!0&&Bt.fog!==dt||Bt.numClippingPlanes!==void 0&&(Bt.numClippingPlanes!==q.numPlanes||Bt.numIntersection!==q.numIntersection)||Bt.vertexAlphas!==Zt||Bt.vertexTangents!==jt||Bt.morphTargets!==Dt||Bt.morphNormals!==fe||Bt.morphColors!==Ee||Bt.toneMapping!==Ae||Bt.morphTargetsCount!==ve)&&(xe=!0):(xe=!0,Bt.__version=Z.version);let Qn=Bt.currentProgram;xe===!0&&(Qn=Fa(Z,k,H));let ks=!1,En=!1,Gr=!1,Re=Qn.getUniforms(),di=Bt.uniforms;if(Ot.useProgram(Qn.program)&&(ks=!0,En=!0,Gr=!0),Z.id!==S&&(S=Z.id,En=!0),ks||y!==P){Ot.buffers.depth.getReversed()?(ct.copy(P.projectionMatrix),Km(ct),Jm(ct),Re.setValue(O,"projectionMatrix",ct)):Re.setValue(O,"projectionMatrix",P.projectionMatrix),Re.setValue(O,"viewMatrix",P.matrixWorldInverse);let Xi=Re.map.cameraPosition;Xi!==void 0&&Xi.setValue(O,Pt.setFromMatrixPosition(P.matrixWorld)),Qt.logarithmicDepthBuffer&&Re.setValue(O,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&Re.setValue(O,"isOrthographic",P.isOrthographicCamera===!0),y!==P&&(y=P,En=!0,Gr=!0)}if(H.isSkinnedMesh){Re.setOptional(O,H,"bindMatrix"),Re.setOptional(O,H,"bindMatrixInverse");let zn=H.skeleton;zn&&(zn.boneTexture===null&&zn.computeBoneTexture(),Re.setValue(O,"boneTexture",zn.boneTexture,E))}H.isBatchedMesh&&(Re.setOptional(O,H,"batchingTexture"),Re.setValue(O,"batchingTexture",H._matricesTexture,E),Re.setOptional(O,H,"batchingIdTexture"),Re.setValue(O,"batchingIdTexture",H._indirectTexture,E),Re.setOptional(O,H,"batchingColorTexture"),H._colorsTexture!==null&&Re.setValue(O,"batchingColorTexture",H._colorsTexture,E));let Wr=$.morphAttributes;if((Wr.position!==void 0||Wr.normal!==void 0||Wr.color!==void 0)&&ut.update(H,$,Qn),(En||Bt.receiveShadow!==H.receiveShadow)&&(Bt.receiveShadow=H.receiveShadow,Re.setValue(O,"receiveShadow",H.receiveShadow)),Z.isMeshGouraudMaterial&&Z.envMap!==null&&(di.envMap.value=Lt,di.flipEnvMap.value=Lt.isCubeTexture&&Lt.isRenderTargetTexture===!1?-1:1),Z.isMeshStandardMaterial&&Z.envMap===null&&k.environment!==null&&(di.envMapIntensity.value=k.environmentIntensity),En&&(Re.setValue(O,"toneMappingExposure",g.toneMappingExposure),Bt.needsLights&&Fp(di,Gr),dt&&Z.fog===!0&&tt.refreshFogUniforms(di,dt),tt.refreshMaterialUniforms(di,Z,X,Q,f.state.transmissionRenderTarget[P.id]),ar.upload(O,bh(Bt),di,E)),Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(ar.upload(O,bh(Bt),di,E),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&Re.setValue(O,"center",H.center),Re.setValue(O,"modelViewMatrix",H.modelViewMatrix),Re.setValue(O,"normalMatrix",H.normalMatrix),Re.setValue(O,"modelMatrix",H.matrixWorld),Z.isShaderMaterial||Z.isRawShaderMaterial){let zn=Z.uniformsGroups;for(let Xi=0,qi=zn.length;Xi<qi;Xi++){let Sh=zn[Xi];z.update(Sh,Qn),z.bind(Sh,Qn)}}return Qn}function Fp(P,k){P.ambientLightColor.needsUpdate=k,P.lightProbe.needsUpdate=k,P.directionalLights.needsUpdate=k,P.directionalLightShadows.needsUpdate=k,P.pointLights.needsUpdate=k,P.pointLightShadows.needsUpdate=k,P.spotLights.needsUpdate=k,P.spotLightShadows.needsUpdate=k,P.rectAreaLights.needsUpdate=k,P.hemisphereLights.needsUpdate=k}function zp(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(P,k,$){kt.get(P.texture).__webglTexture=k,kt.get(P.depthTexture).__webglTexture=$;let Z=kt.get(P);Z.__hasExternalTextures=!0,Z.__autoAllocateDepthBuffer=$===void 0,Z.__autoAllocateDepthBuffer||Vt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Z.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(P,k){let $=kt.get(P);$.__webglFramebuffer=k,$.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(P,k=0,$=0){C=P,b=k,A=$;let Z=!0,H=null,dt=!1,St=!1;if(P){let Lt=kt.get(P);if(Lt.__useDefaultFramebuffer!==void 0)Ot.bindFramebuffer(O.FRAMEBUFFER,null),Z=!1;else if(Lt.__webglFramebuffer===void 0)E.setupRenderTarget(P);else if(Lt.__hasExternalTextures)E.rebindTextures(P,kt.get(P.texture).__webglTexture,kt.get(P.depthTexture).__webglTexture);else if(P.depthBuffer){let Dt=P.depthTexture;if(Lt.__boundDepthTexture!==Dt){if(Dt!==null&&kt.has(Dt)&&(P.width!==Dt.image.width||P.height!==Dt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");E.setupDepthRenderbuffer(P)}}let Zt=P.texture;(Zt.isData3DTexture||Zt.isDataArrayTexture||Zt.isCompressedArrayTexture)&&(St=!0);let jt=kt.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(jt[k])?H=jt[k][$]:H=jt[k],dt=!0):P.samples>0&&E.useMultisampledRTT(P)===!1?H=kt.get(P).__webglMultisampledFramebuffer:Array.isArray(jt)?H=jt[$]:H=jt,R.copy(P.viewport),L.copy(P.scissor),I=P.scissorTest}else R.copy(rt).multiplyScalar(X).floor(),L.copy(mt).multiplyScalar(X).floor(),I=wt;if(Ot.bindFramebuffer(O.FRAMEBUFFER,H)&&Z&&Ot.drawBuffers(P,H),Ot.viewport(R),Ot.scissor(L),Ot.setScissorTest(I),dt){let Lt=kt.get(P.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+k,Lt.__webglTexture,$)}else if(St){let Lt=kt.get(P.texture),Zt=k||0;O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,Lt.__webglTexture,$||0,Zt)}S=-1},this.readRenderTargetPixels=function(P,k,$,Z,H,dt,St){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let It=kt.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&St!==void 0&&(It=It[St]),It){Ot.bindFramebuffer(O.FRAMEBUFFER,It);try{let Lt=P.texture,Zt=Lt.format,jt=Lt.type;if(!Qt.textureFormatReadable(Zt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Qt.textureTypeReadable(jt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=P.width-Z&&$>=0&&$<=P.height-H&&O.readPixels(k,$,Z,H,gt.convert(Zt),gt.convert(jt),dt)}finally{let Lt=C!==null?kt.get(C).__webglFramebuffer:null;Ot.bindFramebuffer(O.FRAMEBUFFER,Lt)}}},this.readRenderTargetPixelsAsync=async function(P,k,$,Z,H,dt,St){if(!(P&&P.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let It=kt.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&St!==void 0&&(It=It[St]),It){let Lt=P.texture,Zt=Lt.format,jt=Lt.type;if(!Qt.textureFormatReadable(Zt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Qt.textureTypeReadable(jt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(k>=0&&k<=P.width-Z&&$>=0&&$<=P.height-H){Ot.bindFramebuffer(O.FRAMEBUFFER,It);let Dt=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,Dt),O.bufferData(O.PIXEL_PACK_BUFFER,dt.byteLength,O.STREAM_READ),O.readPixels(k,$,Z,H,gt.convert(Zt),gt.convert(jt),0);let fe=C!==null?kt.get(C).__webglFramebuffer:null;Ot.bindFramebuffer(O.FRAMEBUFFER,fe);let Ee=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await Zm(O,Ee,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,Dt),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,dt),O.deleteBuffer(Dt),O.deleteSync(Ee),dt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(P,k=null,$=0){P.isTexture!==!0&&(Kr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),k=arguments[0]||null,P=arguments[1]);let Z=Math.pow(2,-$),H=Math.floor(P.image.width*Z),dt=Math.floor(P.image.height*Z),St=k!==null?k.x:0,It=k!==null?k.y:0;E.setTexture2D(P,0),O.copyTexSubImage2D(O.TEXTURE_2D,$,0,0,St,It,H,dt),Ot.unbindTexture()},this.copyTextureToTexture=function(P,k,$=null,Z=null,H=0){P.isTexture!==!0&&(Kr("WebGLRenderer: copyTextureToTexture function signature has changed."),Z=arguments[0]||null,P=arguments[1],k=arguments[2],H=arguments[3]||0,$=null);let dt,St,It,Lt,Zt,jt,Dt,fe,Ee,Ae=P.isCompressedTexture?P.mipmaps[H]:P.image;$!==null?(dt=$.max.x-$.min.x,St=$.max.y-$.min.y,It=$.isBox3?$.max.z-$.min.z:1,Lt=$.min.x,Zt=$.min.y,jt=$.isBox3?$.min.z:0):(dt=Ae.width,St=Ae.height,It=Ae.depth||1,Lt=0,Zt=0,jt=0),Z!==null?(Dt=Z.x,fe=Z.y,Ee=Z.z):(Dt=0,fe=0,Ee=0);let xn=gt.convert(k.format),ve=gt.convert(k.type),Bt;k.isData3DTexture?(E.setTexture3D(k,0),Bt=O.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(E.setTexture2DArray(k,0),Bt=O.TEXTURE_2D_ARRAY):(E.setTexture2D(k,0),Bt=O.TEXTURE_2D),O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,k.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,k.unpackAlignment);let Ri=O.getParameter(O.UNPACK_ROW_LENGTH),xe=O.getParameter(O.UNPACK_IMAGE_HEIGHT),Qn=O.getParameter(O.UNPACK_SKIP_PIXELS),ks=O.getParameter(O.UNPACK_SKIP_ROWS),En=O.getParameter(O.UNPACK_SKIP_IMAGES);O.pixelStorei(O.UNPACK_ROW_LENGTH,Ae.width),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Ae.height),O.pixelStorei(O.UNPACK_SKIP_PIXELS,Lt),O.pixelStorei(O.UNPACK_SKIP_ROWS,Zt),O.pixelStorei(O.UNPACK_SKIP_IMAGES,jt);let Gr=P.isDataArrayTexture||P.isData3DTexture,Re=k.isDataArrayTexture||k.isData3DTexture;if(P.isRenderTargetTexture||P.isDepthTexture){let di=kt.get(P),Wr=kt.get(k),zn=kt.get(di.__renderTarget),Xi=kt.get(Wr.__renderTarget);Ot.bindFramebuffer(O.READ_FRAMEBUFFER,zn.__webglFramebuffer),Ot.bindFramebuffer(O.DRAW_FRAMEBUFFER,Xi.__webglFramebuffer);for(let qi=0;qi<It;qi++)Gr&&O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,kt.get(P).__webglTexture,H,jt+qi),P.isDepthTexture?(Re&&O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,kt.get(k).__webglTexture,H,Ee+qi),O.blitFramebuffer(Lt,Zt,dt,St,Dt,fe,dt,St,O.DEPTH_BUFFER_BIT,O.NEAREST)):Re?O.copyTexSubImage3D(Bt,H,Dt,fe,Ee+qi,Lt,Zt,dt,St):O.copyTexSubImage2D(Bt,H,Dt,fe,Ee+qi,Lt,Zt,dt,St);Ot.bindFramebuffer(O.READ_FRAMEBUFFER,null),Ot.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else Re?P.isDataTexture||P.isData3DTexture?O.texSubImage3D(Bt,H,Dt,fe,Ee,dt,St,It,xn,ve,Ae.data):k.isCompressedArrayTexture?O.compressedTexSubImage3D(Bt,H,Dt,fe,Ee,dt,St,It,xn,Ae.data):O.texSubImage3D(Bt,H,Dt,fe,Ee,dt,St,It,xn,ve,Ae):P.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,H,Dt,fe,dt,St,xn,ve,Ae.data):P.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,H,Dt,fe,Ae.width,Ae.height,xn,Ae.data):O.texSubImage2D(O.TEXTURE_2D,H,Dt,fe,dt,St,xn,ve,Ae);O.pixelStorei(O.UNPACK_ROW_LENGTH,Ri),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,xe),O.pixelStorei(O.UNPACK_SKIP_PIXELS,Qn),O.pixelStorei(O.UNPACK_SKIP_ROWS,ks),O.pixelStorei(O.UNPACK_SKIP_IMAGES,En),H===0&&k.generateMipmaps&&O.generateMipmap(Bt),Ot.unbindTexture()},this.copyTextureToTexture3D=function(P,k,$=null,Z=null,H=0){return P.isTexture!==!0&&(Kr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),$=arguments[0]||null,Z=arguments[1]||null,P=arguments[2],k=arguments[3],H=arguments[4]||0),Kr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(P,k,$,Z,H)},this.initRenderTarget=function(P){kt.get(P).__webglFramebuffer===void 0&&E.setupRenderTarget(P)},this.initTexture=function(P){P.isCubeTexture?E.setTextureCube(P,0):P.isData3DTexture?E.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?E.setTexture2DArray(P,0):E.setTexture2D(P,0),Ot.unbindTexture()},this.resetState=function(){b=0,A=0,C=null,Ot.reset(),Gt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Fi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=ce._getDrawingBufferColorSpace(t),e.unpackColorSpace=ce._getUnpackColorSpace()}};var la=class extends Gn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Pn,this.environmentIntensity=1,this.environmentRotation=new Pn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Pf=new D,If=new ae,Lf=new ae,Xy=new D,Df=new $t,ro=new D,Kl=new Ss,Uf=new $t,Jl=new xo,Ro=class extends Ut{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Lh,this.bindMatrix=new $t,this.bindMatrixInverse=new $t,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new xi),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,ro),this.boundingBox.expandByPoint(ro)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Ss),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,ro),this.boundingSphere.expandByPoint(ro)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Kl.copy(this.boundingSphere),Kl.applyMatrix4(s),t.ray.intersectsSphere(Kl)!==!1&&(Uf.copy(s).invert(),Jl.copy(t.ray).applyMatrix4(Uf),!(this.boundingBox!==null&&Jl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Jl)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new ae,e=this.geometry.attributes.skinWeight;for(let n=0,s=e.count;n<s;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Lh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===ym?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,s=this.geometry;If.fromBufferAttribute(s.attributes.skinIndex,t),Lf.fromBufferAttribute(s.attributes.skinWeight,t),Pf.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let r=0;r<4;r++){let a=Lf.getComponent(r);if(a!==0){let o=If.getComponent(r);Df.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),e.addScaledVector(Xy.copy(Pf).applyMatrix4(Df),a)}}return e.applyMatrix4(this.bindMatrixInverse)}},ca=class extends Gn{constructor(){super(),this.isBone=!0,this.type="Bone"}},Es=class extends dn{constructor(t=null,e=1,n=1,s,r,a,o,l,u=Cn,c=Cn,d,m){super(null,a,o,l,u,c,s,r,d,m),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Nf=new $t,qy=new $t,Co=class i{constructor(t=[],e=[]){this.uuid=Ps(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new $t)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new $t;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:qy;Nf.multiplyMatrices(o,e[r]),Nf.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new Es(e,t,t,Hn,mi);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let s=this.bones[e];if(s.name===t)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,s=t.bones.length;n<s;n++){let r=t.bones[n],a=e[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new ca),this.bones.push(a),this.boneInverses.push(new $t().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let s=0,r=e.length;s<r;s++){let a=e[s];t.bones.push(a.uuid);let o=n[s];t.boneInverses.push(o.toArray())}return t}},ke=class extends ue{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}};var _n=class extends dn{constructor(t,e,n,s,r,a,o,l,u){super(t,e,n,s,r,a,o,l,u),this.isCanvasTexture=!0,this.needsUpdate=!0}},si=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,u;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),u=n[s]-a,u<0)o=s+1;else if(u>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let c=n[s],m=n[s+1]-c,h=(a-c)/m;return(s+h)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new Nt:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new D,s=[],r=[],a=[],o=new D,l=new $t;for(let h=0;h<=t;h++){let v=h/t;s[h]=this.getTangentAt(v,new D)}r[0]=new D,a[0]=new D;let u=Number.MAX_VALUE,c=Math.abs(s[0].x),d=Math.abs(s[0].y),m=Math.abs(s[0].z);c<=u&&(u=c,n.set(1,0,0)),d<=u&&(u=d,n.set(0,1,0)),m<=u&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let h=1;h<=t;h++){if(r[h]=r[h-1].clone(),a[h]=a[h-1].clone(),o.crossVectors(s[h-1],s[h]),o.length()>Number.EPSILON){o.normalize();let v=Math.acos(je(s[h-1].dot(s[h]),-1,1));r[h].applyMatrix4(l.makeRotationAxis(o,v))}a[h].crossVectors(s[h],r[h])}if(e===!0){let h=Math.acos(je(r[0].dot(r[t]),-1,1));h/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(h=-h);for(let v=1;v<=t;v++)r[v].applyMatrix4(l.makeRotationAxis(s[v],h*v)),a[v].crossVectors(s[v],r[v])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Po=class extends si{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Nt){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),u=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let c=Math.cos(this.aRotation),d=Math.sin(this.aRotation),m=l-this.aX,h=u-this.aY;l=m*c-h*d+this.aX,u=m*d+h*c+this.aY}return n.set(l,u)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},tu=class extends Po{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Cu(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,u){s(a,o,u*(o-r),u*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,u,c,d){let m=(a-r)/u-(o-r)/(u+c)+(o-a)/c,h=(o-a)/c-(l-a)/(c+d)+(l-o)/d;m*=c,h*=c,s(a,o,m,h)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var ao=new D,Ql=new Cu,jl=new Cu,tc=new Cu,Ts=class extends si{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new D){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let u,c;this.closed||o>0?u=s[(o-1)%r]:(ao.subVectors(s[0],s[1]).add(s[0]),u=ao);let d=s[o%r],m=s[(o+1)%r];if(this.closed||o+2<r?c=s[(o+2)%r]:(ao.subVectors(s[r-1],s[r-2]).add(s[r-1]),c=ao),this.curveType==="centripetal"||this.curveType==="chordal"){let h=this.curveType==="chordal"?.5:.25,v=Math.pow(u.distanceToSquared(d),h),_=Math.pow(d.distanceToSquared(m),h),p=Math.pow(m.distanceToSquared(c),h);_<1e-4&&(_=1),v<1e-4&&(v=_),p<1e-4&&(p=_),Ql.initNonuniformCatmullRom(u.x,d.x,m.x,c.x,v,_,p),jl.initNonuniformCatmullRom(u.y,d.y,m.y,c.y,v,_,p),tc.initNonuniformCatmullRom(u.z,d.z,m.z,c.z,v,_,p)}else this.curveType==="catmullrom"&&(Ql.initCatmullRom(u.x,d.x,m.x,c.x,this.tension),jl.initCatmullRom(u.y,d.y,m.y,c.y,this.tension),tc.initCatmullRom(u.z,d.z,m.z,c.z,this.tension));return n.set(Ql.calc(l),jl.calc(l),tc.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new D().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Ff(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function Yy(i,t){let e=1-i;return e*e*t}function $y(i,t){return 2*(1-i)*i*t}function Zy(i,t){return i*i*t}function ea(i,t,e,n){return Yy(i,t)+$y(i,e)+Zy(i,n)}function Ky(i,t){let e=1-i;return e*e*e*t}function Jy(i,t){let e=1-i;return 3*e*e*i*t}function Qy(i,t){return 3*(1-i)*i*i*t}function jy(i,t){return i*i*i*t}function na(i,t,e,n,s){return Ky(i,t)+Jy(i,e)+Qy(i,n)+jy(i,s)}var eu=class extends si{constructor(t=new Nt,e=new Nt,n=new Nt,s=new Nt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new Nt){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(na(t,s.x,r.x,a.x,o.x),na(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},nu=class extends si{constructor(t=new D,e=new D,n=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new D){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(na(t,s.x,r.x,a.x,o.x),na(t,s.y,r.y,a.y,o.y),na(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},iu=class extends si{constructor(t=new Nt,e=new Nt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Nt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Nt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},su=class extends si{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ru=class extends si{constructor(t=new Nt,e=new Nt,n=new Nt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Nt){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(ea(t,s.x,r.x,a.x),ea(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Io=class extends si{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(ea(t,s.x,r.x,a.x),ea(t,s.y,r.y,a.y),ea(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},au=class extends si{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Nt){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],u=s[a],c=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return n.set(Ff(o,l.x,u.x,c.x,d.x),Ff(o,l.y,u.y,c.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new Nt().fromArray(s))}return this}},t_=Object.freeze({__proto__:null,ArcCurve:tu,CatmullRomCurve3:Ts,CubicBezierCurve:eu,CubicBezierCurve3:nu,EllipseCurve:Po,LineCurve:iu,LineCurve3:su,QuadraticBezierCurve:ru,QuadraticBezierCurve3:Io,SplineCurve:au});var Lo=class i extends de{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],a=[],o=[],l=[],u=new D,c=new Nt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,m=3;d<=e;d++,m+=3){let h=n+d/e*s;u.x=t*Math.cos(h),u.y=t*Math.sin(h),a.push(u.x,u.y,u.z),o.push(0,0,1),c.x=(a[m]/t+1)/2,c.y=(a[m+1]/t+1)/2,l.push(c.x,c.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new Et(a,3)),this.setAttribute("normal",new Et(o,3)),this.setAttribute("uv",new Et(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ri=class i extends de{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let u=this;s=Math.floor(s),r=Math.floor(r);let c=[],d=[],m=[],h=[],v=0,_=[],p=n/2,f=0;M(),a===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(c),this.setAttribute("position",new Et(d,3)),this.setAttribute("normal",new Et(m,3)),this.setAttribute("uv",new Et(h,2));function M(){let g=new D,T=new D,b=0,A=(e-t)/n;for(let C=0;C<=r;C++){let S=[],y=C/r,R=y*(e-t)+t;for(let L=0;L<=s;L++){let I=L/s,U=I*l+o,W=Math.sin(U),G=Math.cos(U);T.x=R*W,T.y=-y*n+p,T.z=R*G,d.push(T.x,T.y,T.z),g.set(W,A,G).normalize(),m.push(g.x,g.y,g.z),h.push(I,1-y),S.push(v++)}_.push(S)}for(let C=0;C<s;C++)for(let S=0;S<r;S++){let y=_[S][C],R=_[S+1][C],L=_[S+1][C+1],I=_[S][C+1];(t>0||S!==0)&&(c.push(y,R,I),b+=3),(e>0||S!==r-1)&&(c.push(R,L,I),b+=3)}u.addGroup(f,b,0),f+=b}function x(g){let T=v,b=new Nt,A=new D,C=0,S=g===!0?t:e,y=g===!0?1:-1;for(let L=1;L<=s;L++)d.push(0,p*y,0),m.push(0,y,0),h.push(.5,.5),v++;let R=v;for(let L=0;L<=s;L++){let U=L/s*l+o,W=Math.cos(U),G=Math.sin(U);A.x=S*G,A.y=p*y,A.z=S*W,d.push(A.x,A.y,A.z),m.push(0,y,0),b.x=W*.5+.5,b.y=G*.5*y+.5,h.push(b.x,b.y),v++}for(let L=0;L<s;L++){let I=T+L,U=R+L;g===!0?c.push(U,U+1,I):c.push(U+1,U,I),C+=3}u.addGroup(f,C,g===!0?1:2),f+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Do=class i extends ri{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ou=class i extends de{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],a=[];o(s),u(n),c(),this.setAttribute("position",new Et(r,3)),this.setAttribute("normal",new Et(r.slice(),3)),this.setAttribute("uv",new Et(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(M){let x=new D,g=new D,T=new D;for(let b=0;b<e.length;b+=3)h(e[b+0],x),h(e[b+1],g),h(e[b+2],T),l(x,g,T,M)}function l(M,x,g,T){let b=T+1,A=[];for(let C=0;C<=b;C++){A[C]=[];let S=M.clone().lerp(g,C/b),y=x.clone().lerp(g,C/b),R=b-C;for(let L=0;L<=R;L++)L===0&&C===b?A[C][L]=S:A[C][L]=S.clone().lerp(y,L/R)}for(let C=0;C<b;C++)for(let S=0;S<2*(b-C)-1;S++){let y=Math.floor(S/2);S%2===0?(m(A[C][y+1]),m(A[C+1][y]),m(A[C][y])):(m(A[C][y+1]),m(A[C+1][y+1]),m(A[C+1][y]))}}function u(M){let x=new D;for(let g=0;g<r.length;g+=3)x.x=r[g+0],x.y=r[g+1],x.z=r[g+2],x.normalize().multiplyScalar(M),r[g+0]=x.x,r[g+1]=x.y,r[g+2]=x.z}function c(){let M=new D;for(let x=0;x<r.length;x+=3){M.x=r[x+0],M.y=r[x+1],M.z=r[x+2];let g=p(M)/2/Math.PI+.5,T=f(M)/Math.PI+.5;a.push(g,1-T)}v(),d()}function d(){for(let M=0;M<a.length;M+=6){let x=a[M+0],g=a[M+2],T=a[M+4],b=Math.max(x,g,T),A=Math.min(x,g,T);b>.9&&A<.1&&(x<.2&&(a[M+0]+=1),g<.2&&(a[M+2]+=1),T<.2&&(a[M+4]+=1))}}function m(M){r.push(M.x,M.y,M.z)}function h(M,x){let g=M*3;x.x=t[g+0],x.y=t[g+1],x.z=t[g+2]}function v(){let M=new D,x=new D,g=new D,T=new D,b=new Nt,A=new Nt,C=new Nt;for(let S=0,y=0;S<r.length;S+=9,y+=6){M.set(r[S+0],r[S+1],r[S+2]),x.set(r[S+3],r[S+4],r[S+5]),g.set(r[S+6],r[S+7],r[S+8]),b.set(a[y+0],a[y+1]),A.set(a[y+2],a[y+3]),C.set(a[y+4],a[y+5]),T.copy(M).add(x).add(g).divideScalar(3);let R=p(T);_(b,y+0,M,R),_(A,y+2,x,R),_(C,y+4,g,R)}}function _(M,x,g,T){T<0&&M.x===1&&(a[x]=M.x-1),g.x===0&&g.z===0&&(a[x]=T/2/Math.PI+.5)}function p(M){return Math.atan2(M.z,-M.x)}function f(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.details)}};var yi=class i extends ou{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var gr=class i extends de{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),u=0,c=[],d=new D,m=new D,h=[],v=[],_=[],p=[];for(let f=0;f<=n;f++){let M=[],x=f/n,g=0;f===0&&a===0?g=.5/e:f===n&&l===Math.PI&&(g=-.5/e);for(let T=0;T<=e;T++){let b=T/e;d.x=-t*Math.cos(s+b*r)*Math.sin(a+x*o),d.y=t*Math.cos(a+x*o),d.z=t*Math.sin(s+b*r)*Math.sin(a+x*o),v.push(d.x,d.y,d.z),m.copy(d).normalize(),_.push(m.x,m.y,m.z),p.push(b+g,1-x),M.push(u++)}c.push(M)}for(let f=0;f<n;f++)for(let M=0;M<e;M++){let x=c[f][M+1],g=c[f][M],T=c[f+1][M],b=c[f+1][M+1];(f!==0||a>0)&&h.push(x,g,b),(f!==n-1||l<Math.PI)&&h.push(g,T,b)}this.setIndex(h),this.setAttribute("position",new Et(v,3)),this.setAttribute("normal",new Et(_,3)),this.setAttribute("uv",new Et(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var vr=class i extends de{constructor(t=new Io(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new D,l=new D,u=new Nt,c=new D,d=[],m=[],h=[],v=[];_(),this.setIndex(v),this.setAttribute("position",new Et(d,3)),this.setAttribute("normal",new Et(m,3)),this.setAttribute("uv",new Et(h,2));function _(){for(let x=0;x<e;x++)p(x);p(r===!1?e:0),M(),f()}function p(x){c=t.getPointAt(x/e,c);let g=a.normals[x],T=a.binormals[x];for(let b=0;b<=s;b++){let A=b/s*Math.PI*2,C=Math.sin(A),S=-Math.cos(A);l.x=S*g.x+C*T.x,l.y=S*g.y+C*T.y,l.z=S*g.z+C*T.z,l.normalize(),m.push(l.x,l.y,l.z),o.x=c.x+n*l.x,o.y=c.y+n*l.y,o.z=c.z+n*l.z,d.push(o.x,o.y,o.z)}}function f(){for(let x=1;x<=e;x++)for(let g=1;g<=s;g++){let T=(s+1)*(x-1)+(g-1),b=(s+1)*x+(g-1),A=(s+1)*x+g,C=(s+1)*(x-1)+g;v.push(T,b,C),v.push(b,A,C)}}function M(){for(let x=0;x<=e;x++)for(let g=0;g<=s;g++)u.x=x/e,u.y=g/s,h.push(u.x,u.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new t_[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function oo(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function e_(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var xr=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},lu=class extends xr{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Dh,endingEnd:Dh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Uh:r=t,o=2*e-n;break;case Nh:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Uh:a=t,l=2*n-e;break;case Nh:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let u=(n-e)*.5,c=this.valueSize;this._weightPrev=u/(e-o),this._weightNext=u/(l-n),this._offsetPrev=r*c,this._offsetNext=a*c}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,u=l-o,c=this._offsetPrev,d=this._offsetNext,m=this._weightPrev,h=this._weightNext,v=(n-e)/(s-e),_=v*v,p=_*v,f=-m*p+2*m*_-m*v,M=(1+m)*p+(-1.5-2*m)*_+(-.5+m)*v+1,x=(-1-h)*p+(1.5+h)*_+.5*v,g=h*p-h*_;for(let T=0;T!==o;++T)r[T]=f*a[c+T]+M*a[u+T]+x*a[l+T]+g*a[d+T];return r}},cu=class extends xr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,u=l-o,c=(n-e)/(s-e),d=1-c;for(let m=0;m!==o;++m)r[m]=a[u+m]*d+a[l+m]*c;return r}},uu=class extends xr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ai=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=oo(e,this.TimeBufferType),this.values=oo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:oo(t.times,Array),values:oo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new uu(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new cu(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new lu(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case po:e=this.InterpolantFactoryMethodDiscrete;break;case zc:e=this.InterpolantFactoryMethodLinear;break;case wl:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return po;case this.InterpolantFactoryMethodLinear:return zc;case this.InterpolantFactoryMethodSmooth:return wl}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&e_(s))for(let o=0,l=s.length;o!==l;++o){let u=s[o];if(isNaN(u)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,u),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===wl,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,u=t[o],c=t[o+1];if(u!==c&&(o!==1||u!==t[0]))if(s)l=!0;else{let d=o*n,m=d-n,h=d+n;for(let v=0;v!==n;++v){let _=e[d+v];if(_!==e[m+v]||_!==e[h+v]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let d=o*n,m=a*n;for(let h=0;h!==n;++h)e[m+h]=e[d+h]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,u=0;u!==n;++u)e[l+u]=e[o+u];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};ai.prototype.TimeBufferType=Float32Array;ai.prototype.ValueBufferType=Float32Array;ai.prototype.DefaultInterpolation=zc;var As=class extends ai{constructor(t,e,n){super(t,e,n)}};As.prototype.ValueTypeName="bool";As.prototype.ValueBufferType=Array;As.prototype.DefaultInterpolation=po;As.prototype.InterpolantFactoryMethodLinear=void 0;As.prototype.InterpolantFactoryMethodSmooth=void 0;var hu=class extends ai{};hu.prototype.ValueTypeName="color";var fu=class extends ai{};fu.prototype.ValueTypeName="number";var du=class extends xr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),u=t*o;for(let c=u+o;u!==c;u+=4)Xe.slerpFlat(r,0,a,u-o,a,u,l);return r}},Uo=class extends ai{InterpolantFactoryMethodLinear(t){return new du(this.times,this.values,this.getValueSize(),t)}};Uo.prototype.ValueTypeName="quaternion";Uo.prototype.InterpolantFactoryMethodSmooth=void 0;var Rs=class extends ai{constructor(t,e,n){super(t,e,n)}};Rs.prototype.ValueTypeName="string";Rs.prototype.ValueBufferType=Array;Rs.prototype.DefaultInterpolation=po;Rs.prototype.InterpolantFactoryMethodLinear=void 0;Rs.prototype.InterpolantFactoryMethodSmooth=void 0;var pu=class extends ai{};pu.prototype.ValueTypeName="vector";var zf={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(this.files[i]=t)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},mu=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,u=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(c){o++,r===!1&&s.onStart!==void 0&&s.onStart(c,a,o),r=!0},this.itemEnd=function(c){a++,s.onProgress!==void 0&&s.onProgress(c,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(c){s.onError!==void 0&&s.onError(c)},this.resolveURL=function(c){return l?l(c):c},this.setURLModifier=function(c){return l=c,this},this.addHandler=function(c,d){return u.push(c,d),this},this.removeHandler=function(c){let d=u.indexOf(c);return d!==-1&&u.splice(d,2),this},this.getHandler=function(c){for(let d=0,m=u.length;d<m;d+=2){let h=u[d],v=u[d+1];if(h.global&&(h.lastIndex=0),h.test(c))return v}return null}}},n_=new mu,ua=class{constructor(t){this.manager=t!==void 0?t:n_,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};ua.DEFAULT_MATERIAL_NAME="__DEFAULT";var gu=class extends ua{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=zf.get(t);if(a!==void 0)return r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0),a;let o=oa("img");function l(){c(),zf.add(t,this),e&&e(this),r.manager.itemEnd(t)}function u(d){c(),s&&s(d),r.manager.itemError(t),r.manager.itemEnd(t)}function c(){o.removeEventListener("load",l,!1),o.removeEventListener("error",u,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",u,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(t),o.src=t,o}};var Cs=class extends ua{constructor(t){super(t)}load(t,e,n,s){let r=new dn,a=new gu(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}};var en=class extends de{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Pu="\\[\\]\\.:\\/",i_=new RegExp("["+Pu+"]","g"),Iu="[^"+Pu+"]",s_="[^"+Pu.replace("\\.","")+"]",r_=/((?:WC+[\/:])*)/.source.replace("WC",Iu),a_=/(WCOD+)?/.source.replace("WCOD",s_),o_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Iu),l_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Iu),c_=new RegExp("^"+r_+a_+o_+l_+"$"),u_=["material","materials","bones","map"],vu=class{constructor(t,e,n){let s=n||Ie.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Ie=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(i_,"")}static parseTrackName(t){let e=c_.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);u_.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let u=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let c=0;c<t.length;c++)if(t[c].name===u){u=c;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(u!==void 0){if(t[u]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[u]}}let a=t[s];if(a===void 0){let u=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+u+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ie.Composite=vu;Ie.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ie.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ie.prototype.GetterByBindingType=[Ie.prototype._getValue_direct,Ie.prototype._getValue_array,Ie.prototype._getValue_arrayElement,Ie.prototype._getValue_toArray];Ie.prototype.SetterByBindingTypeAndVersioning=[[Ie.prototype._setValue_direct,Ie.prototype._setValue_direct_setNeedsUpdate,Ie.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ie.prototype._setValue_array,Ie.prototype._setValue_array_setNeedsUpdate,Ie.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ie.prototype._setValue_arrayElement,Ie.prototype._setValue_arrayElement_setNeedsUpdate,Ie.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ie.prototype._setValue_fromArray,Ie.prototype._setValue_fromArray_setNeedsUpdate,Ie.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var h1=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var Lu=23;function Du(i,t,e){let n=e?640:1408,s=e?264:208,r=e?98:116,a=document.createElement("canvas");a.width=n,a.height=s*Lu;let o=a.getContext("2d");o.fillStyle="#000",o.fillRect(0,0,n,a.height),o.textBaseline="middle",i.forEach((c,d)=>{let m=c.text.split(" "),h=()=>o.measureText(c.text).width,v=r,_,p=1.12;o.font=`700 ${v}px WalkHand`;let f=e?Math.max(1,Math.ceil(h()/534)):1;for(;v>34;v-=4,p+=.05){o.font=`700 ${v}px WalkHand`;let M=o.measureText(" ").width;_=[[]];let x=0;if(m.forEach((g,T)=>{let b=o.measureText(g).width;x+b>Math.min(n-60,f>1?h()/f*p:9e9)&&_.at(-1).length&&(_.push([]),x=0),_.at(-1).push([g,x,b,T]),x+=b+M}),_.length*v*.92<s-16&&_.length<=(e?3:1)&&Math.max(..._.map(g=>g.at(-1)[1]+g.at(-1)[2]))<n-40)break}_.forEach((M,x)=>{let g=M.at(-1),T=(n-(g[1]+g[2]))/2,b=d*s+s/2+(x-(_.length-1)/2)*v*.88;for(let[A,C,,S]of M)o.fillStyle=`rgb(255,${Math.round(S*255/12)},0)`,o.fillText(A,T+C,b)})});let l=new _n(a);l.colorSpace=Le,l.generateMipmaps=!0,l.minFilter=kn,l.anisotropy=4;let u=t.uniforms;return u.tW.value=l,(c,d,m,h=1,v=0)=>{let _=-1;for(let T=0;T<i.length;T++)c>=i[T].w[0]-.12&&(_=T);if(_<0){u.uWI.value.z=0;return}let p=i[_],f=(i[_+1]?.w[0]??p.w.at(-1)+3)-.12,M=0;for(let T=0;T<p.w.length;T++)M=Math.max(M,T+Math.min(1,Math.max(0,(c-p.w[T]+.12)/.28))*1.35);u.uWI.value.set(_,M,Math.min(1,Math.max(0,(Math.min(f,p.w.at(-1)+2.4)-c)/.3)));let x=e?.9:h*Math.min(.62,1.12/d,1-480/innerWidth),g=x*d*s/n;u.uWR.value.set(.5+v-x/2,(e?.8:.885)-g/2+m,x,g)}}var br=130,He=72,fa=11,_r=.085,da=.75,pa=3.6,Mr=.041,ma=1.3,ad=-fa*Math.sin(da)-pa*Math.sin(ma),ga=i=>fa*Math.sin(i*_r+da)+pa*Math.sin(i*Mr+ma)+ad,ko=i=>fa*_r*Math.cos(i*_r+da)+pa*Mr*Math.cos(i*Mr+ma),Uu=.25,Is=[0];for(let i=1;i<1600;i++){let t=ko(-(i-.5)*Uu);Is.push(Is[i-1]+Uu*Math.sqrt(1+t*t))}var wr=i=>{if(i<=0)return-i/Math.sqrt(1+ko(0)**2);let t=0,e=Is.length-1;for(;e-t>1;){let n=t+e>>1;Is[n]>i?e=n:t=n}return-(t+(i-Is[t])/(Is[e]-Is[t]))*Uu},Ft=(i,t=0)=>{let e=wr(i),n=ko(e),s=Math.sqrt(1+n*n);return{x:ga(e)+t/s,z:e-t*n/s,head:Math.atan(n)}},Nu=(i,t)=>{let e=t;for(let n=0;n<3;n++){let s=ko(e);e+=((i-ga(e))*s+(t-e))/(1+s*s)}return{z:e,d:Math.hypot(i-ga(e),t-e)}},Fu=`
  float cxOf(float z){ return ${fa.toFixed(2)}*sin(z*${_r}+${da}) + ${pa.toFixed(2)}*sin(z*${Mr}+${ma}) + ${ad.toFixed(5)}; }
  float cxD(float z){ return ${(fa*_r).toFixed(5)}*cos(z*${_r}+${da}) + ${(pa*Mr).toFixed(5)}*cos(z*${Mr}+${ma}); }
  vec2 road(vec2 p){ float t = p.y; for (int i = 0; i < 3; i++) { float q = cxD(t); t += ((p.x - cxOf(t))*q + (p.y - t))/(1. + q*q); } vec2 v = p - vec2(cxOf(t), t); return vec2(length(v)*sign(v.x), t); }`,h_=i=>Ve.smoothstep(i,19,44),Mi=(i,t)=>h_(Nu(i,t).d)*(2.2+1.7*Math.sin(i*.11+1.7)*Math.cos(t*.083)+1*Math.sin(t*.17+i*.05));function f_(i=256){let t=(()=>{let c=7;return()=>(c=c*16807%2147483647)/2147483647})(),e=c=>{let d=new Float32Array(c*c).map(t);return(m,h)=>{let v=m*c,_=h*c,p=Math.floor(v),f=Math.floor(_),M=v-p,x=_-f;M=M*M*(3-2*M),x=x*x*(3-2*x);let g=(T,b)=>d[(b+c)%c*c+(T+c)%c];return(g(p,f)*(1-M)+g(p+1,f)*M)*(1-x)+(g(p,f+1)*(1-M)+g(p+1,f+1)*M)*x}},n=c=>{let d=c.map(e),m=0;return c.forEach((h,v)=>m+=.55**v),(h,v)=>d.reduce((_,p,f)=>_+p(h,v)*.55**f,0)/m},s=n([64,128]),r=n([4,8,16,32,64]),a=n([5,10,20,40,80]),o=new Uint8Array(i*i*4),l=(c,d)=>Math.max(0,Math.min(255,((c-.5)*d+.5)*255));for(let c=0;c<i;c++)for(let d=0;d<i;d++){let m=(c*i+d)*4,h=d/i,v=c/i;o[m]=l(s(h,v)*.75+t()*.25,1.5),o[m+1]=l(r(h,v),2),o[m+2]=l(a(h,v),2),o[m+3]=t()*255}let u=new Es(o,i,i);return u.wrapS=u.wrapT=bs,u.minFilter=kn,u.magFilter=We,u.generateMipmaps=!0,u.needsUpdate=!0,u}var od=["#c9502f","#6a3fb5","#e7a52c","#2f9c86","#2f78c4","#b02a4c","#ec6f3a"].map(i=>{let t=new Rt(i).convertLinearToSRGB();return new D(t.r,t.g,t.b)}),vt={tN:{value:null},uWind:{value:null},uTime:{value:0},uMan:{value:new D},uSun:{value:new D(-.55,.62,.35).normalize()},uPath:{value:new ae(0,0,0,0)},uBlots:{value:Array.from({length:10},()=>new D(0,0,-9))},uBoard:{value:new ae(0,0,0,-99)},uLight:{value:new Rt("#fff1cf")},uShade:{value:new Rt("#8f8fc4")},uHaze:{value:new Rt("#dfe6ee")},uDusk:{value:0},uBleed:{value:new ae(0,0,0,0)},uBC:{value:new D},uBD:{value:Array.from({length:7},()=>new D(0,1,0))},uBK:{value:od},uRigid:{value:0},uWake:{value:0},uEnd:{value:-1e5},uIsl:{value:1},uR:{value:br},uGlobe:{value:0},uAll:{value:0},uFar:{value:110},uShadow:{value:null},uShadowM:{value:new $t},uShadowOn:{value:1}},d_=`
  uniform vec3 uMan; uniform float uR; uniform sampler2D uWind; uniform float uTime;
  varying vec3 vFlat; varying vec3 vN; varying float vDist;
  uniform float uGlobe; varying vec3 vUp; varying vec3 vW;
  // the flat drawing is laid round a ball that touches the ground under him: x runs over its side, z along its middle
  vec3 bend(vec3 p){ float a = p.x/uR, b = (p.z - uMan.z)/uR, a0 = uMan.x/uR, h = uR + p.y; vec3 u = vec3(sin(a), cos(a)*cos(b), cos(a)*sin(b)); float c = cos(a0), s = sin(a0); u = vec3(u.x*c - u.y*s, u.x*s + u.y*c, u.z); vUp = u; return vec3(u.x*h + uMan.x, u.y*h - uR, u.z*h + uMan.z); }
  // a step o in the bent world, given back as a step in the flat drawing at p: for brush dabs that have to face the camera
  vec3 lay(vec3 p, vec3 o){ if (uGlobe < .001) return o; float a = p.x/uR, b = (p.z - uMan.z)/uR, a0 = uMan.x/uR, ca = cos(a0), sa = sin(a0); o = vec3(o.x*ca + o.y*sa, -o.x*sa + o.y*ca, o.z); return vec3(dot(o, vec3(cos(a), -sin(a)*cos(b), -sin(a)*sin(b))), dot(o, vec3(sin(a), cos(a)*cos(b), cos(a)*sin(b))), dot(o, vec3(0., -sin(b), cos(b)))/max(cos(a), .12)); }
  vec2 windAt(vec2 p){ return (texture2D(uWind, p / 32.).rg - .5) * 2.; }
`,p_=`
  layout(location = 0) out vec4 oCol; layout(location = 1) out vec4 oGeo;
  uniform sampler2D tN; uniform vec3 uMan, uSun, uLight, uShade, uHaze; uniform vec4 uPath; uniform float uWake; uniform vec3 uBlots[10]; uniform vec4 uBoard; uniform float uTime, uDusk, uShadowOn, uIsl, uGlobe, uAll, uFar; varying vec3 vUp; varying vec3 vW;
  uniform highp sampler2DShadow uShadow; uniform mat4 uShadowM;
  varying vec3 vFlat; varying vec3 vN; varying float vDist;
  ${Fu}
  vec3 cloud(vec3 p, float k){ vec3 a = texture(tN, p.xz*k).gba, b = texture(tN, p.xy*k + .37).gba, c = texture(tN, p.zy*k + .71).gba; vec3 w = abs(normalize(vN)); w /= w.x+w.y+w.z; return a*w.y + b*w.z + c*w.x; }
  // five islands: along the road each has a middle and a half length; they grow until they touch
  float land(vec2 p){ if (uIsl > .999) return 1.; float f = 999.; vec2 I[5]; I[0] = vec2(-21.5, -29.2); I[1] = vec2(-6.1, -72.5); I[2] = vec2(-15.5, -113.7); I[3] = vec2(-4.4, -153.3); I[4] = vec2(-18.3, -185.1);
    float n = (texture(tN, p*.021).g - .5)*9. + (texture(tN, p*.09).b - .5)*2.4;
    for (int i = 0; i < 5; i++) f = min(f, length(p - I[i])); f = min(f, max(abs(road(p).x) + 2., length(p - vec2(-12., -100.)) - uIsl*uIsl*620.));
    return uIsl*uIsl*230. + uIsl*22. - 2. - f + n*.9; }
  // how far the paint has come: 0 bare paper, 1 painted; it spreads over the ground and climbs what stands on it
  float paintAt(vec3 p, float climb){
    float n = (texture(tN, p.xz*.045).g - .5)*5. + (texture(tN, vec2(p.x+p.z, p.y*1.3)*.11).b - .5)*2.6;
    vec2 r = road(p.xz); float z = clamp(r.y, uPath.y, uPath.x); vec2 q = r.y == z ? vec2(r.x, 0.) : vec2(p.x - cxOf(z), p.z - z); float h = max(p.y, 0.)*climb;
    float m = uPath.z + uWake*smoothstep(13., 24., r.y - uPath.y) - length(q*vec2(mix(.62, .16, smoothstep(0., 34., r.y - uPath.y)), 1.)) - h + n; // where he has been, the paint reaches the hills
    for (int i = 0; i < 10; i++) m = max(m, uBlots[i].z - length(p.xz - uBlots[i].xy) - h*.6 + n*.35);
    m = max(m, uBoard.w - length(p.xz - uBoard.xy) + n*.6); // the grass around the CV stays painted while he walks past it
    m = max(m, uAll*34. - 17. + n*1.6 - p.y*.25);
    return clamp(m*.45 + .5, 0., 1.);
  }
  #ifdef FREE
  float ball(){ return 1.; }
  #else
  float ball(){ return uGlobe < .01 ? 1. : mix(1., smoothstep(-.18, .42, dot(normalize(vUp), uSun)), uGlobe); }
  #endif
  float sunlit(vec3 p, vec3 n){
    if (uShadowOn < .5) return ball();
    vec4 s = uShadowM * vec4(vW + n*.07, 1.); vec3 c = s.xyz*.5 + .5; if (c.x < .01 || c.x > .99 || c.y < .01 || c.y > .99 || c.z > .999) return ball();
    vec2 w = (texture(tN, p.xz*.35 + p.y*.2).gb - .5)*.0045; float a = 0.; c.xy += w;
    a += texture(uShadow, vec3(c.xy + vec2(.0009, .0004), c.z - .0012)); a += texture(uShadow, vec3(c.xy + vec2(-.0004, .0009), c.z - .0012));
    a += texture(uShadow, vec3(c.xy + vec2(-.0009, -.0004), c.z - .0012)); a += texture(uShadow, vec3(c.xy + vec2(.0004, -.0009), c.z - .0012)); return a*.25*ball();
  }
  // a wash: light passages are thinned towards the paper, shade is a second transparent coat of blue-violet
  // seen whole, the ball's own ground takes its grain from the ball, so that nothing is squeezed together at its sides
  vec3 grain(float k){ vec3 u = normalize(vUp), p = u*72., w = u*u; w *= w; w /= w.x + w.y + w.z; return texture(tN, p.xz*k).rgb*w.y + texture(tN, p.xy*k + .37).rgb*w.z + texture(tN, p.zy*k + .71).rgb*w.x; }
  vec3 wash(vec3 base, vec3 n, float lit, float vary){
    vec3 c = cloud(vFlat, .13); vec3 fine = cloud(vFlat, .55);
    #ifdef SOIL
    if (uGlobe > .001) { c = grain(.13).gbr; fine = grain(.55).gbr; }
    #endif
    base = mix(base, base*vec3(1.1, .97, .82), (c.x - .4)*vary*1.2); base = mix(base, base*vec3(.86, .98, 1.14), clamp(.55 - c.y, 0., 1.)*vary*1.3);
    vec3 thin = 1. - (1. - base)*(.70 + .3*fine.x);
    vec3 light = thin * mix(vec3(1.), uLight, .55 + .4*uDusk);
    #ifdef RIDER
    vec3 dark = base * uShade * (.94 + .3*fine.y) + vec3(.035, .015, .05);
    #else
    vec3 dark = base * mix(uShade, vec3(.50, .66, .80), smoothstep(.02, .14, base.g - max(base.r*.86, base.b))*smoothstep(.24, .36, base.g)*smoothstep(.0, .2, uDusk)*.85) * (.94 + .3*fine.y) + vec3(.035, .015, .05);
    #endif
    return mix(dark, light, lit);
  }
  uniform vec4 uBleed; uniform vec3 uBC, uBD[7], uBK[7];
  // wet into wet: from where each island landed its colour creeps over the ball and mixes with its neighbours'
  vec3 bleed(vec3 c){
    vec3 d = normalize(vW - uBC); float n1 = texture(tN, d.xy*.55 + .2).g + texture(tN, d.zy*.61 + .5).b - 1., n2 = texture(tN, d.xz*2.3).b + texture(tN, d.yz*2.9).g - 1.; vec3 acc = vec3(0.); float ws = 0., rim = 0.;
    for (int i = 0; i < 7; i++) { float e = uBleed.x - acos(clamp(dot(d, uBD[i]), -1., 1.)) + n1*.55 + n2*.24; float w = smoothstep(0., .16, e)*exp(-max(uBleed.x - e, 0.)*5.5); acc += uBK[i]*w; ws += w; rim = max(rim, smoothstep(.05, .0, abs(e - .03))); }
    if (ws < .001) return c; vec3 p = acc/ws; float k = clamp(ws*9., 0., 1.)*uBleed.y, l = dot(c, vec3(.3, .59, .11)); p = 1. - (1. - p)*(1.02 - .50*l); p *= .66 + .62*l; return mix(c, p*(1. - .25*rim), k); }
  void put(vec3 col, float wet, float id, vec3 n){
    if (uBleed.y > .001 && id > .07 && id < .599) col = bleed(col);
    #if !defined(FREE) && !defined(KEEP) && !defined(RIDER)
    if (uIsl < .999 && land(vFlat.xz) < 0.) discard;
    #endif
     oCol = vec4(clamp(col, 0., 1.), wet); oGeo = vec4(id, n.x*.5 + .5, n.z*.5 + .5, clamp(vDist/uFar, 0., 1.)); }
`,m_=(i={})=>({...vt,...i});function le({vert:i="",frag:t,uniforms:e={},defines:n={},side:s=gi,pars:r="",fpars:a="",shadowFrag:o="",free:l=""}){let u=h=>`${h?`#define DEPTH
`:""}${d_}${r}
    #include <common>
    #ifdef FREE
    #define BENT vW
    uniform float uOff;
    #else
    #define BENT bent
    uniform float uRigid;
    #endif
    #include <skinning_pars_vertex>
    void main(){
      vec3 transformed = position; vec3 objectNormal = normal;
      #ifdef USE_SKINNING
      vec3 pre = position;
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      ${n.GARMENT?"transformed.y -= aE.z; transformed += objectNormal * aE.y * mix(.38, .1, smoothstep(2.4, 3.4, position.y));":""}
      #include <skinning_vertex>
      #endif
      mat4 M = modelMatrix;
      #ifdef USE_INSTANCING
      M = modelMatrix * instanceMatrix;
      #endif
      vec4 w = M * vec4(transformed, 1.); vec3 wn = normalize(mat3(M) * objectNormal); vec3 local = transformed;
      ${i}
      vFlat = w.xyz; vN = wn;
      #ifdef FREE
      vFlat = local*.5 + vec3(uOff, 0., uOff*.7); vUp = normalize(mat3(modelMatrix)*vec3(0., 1., 0.)); vW = w.xyz;
      #else
      vW = ${h?"uGlobe > .001 ? bend(w.xyz) : w.xyz":"bend(w.xyz)"}; ${h?"":"vec3 bent = vW; if (uGlobe < .001) vW = w.xyz;"}
      #ifdef RIDER
      if (uRigid > .5) { vW = w.xyz; vUp = normalize(mat3(modelMatrix)*vec3(0., 1., 0.)); vFlat = vec3(position.x*.2, 1., position.z*.2 + position.y*.2); ${h?"":"bent = vW;"} }
      #endif
      #endif
      ${l}
      vec4 mv = viewMatrix * vec4(${h?"vW":"BENT"}, 1.); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,c=m_(e),d=new Ke({glslVersion:vi,uniforms:c,defines:{...n},side:s,vertexShader:u(!1),fragmentShader:`precision highp float;
${p_}${a}
void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; ${t} }`}),m=new Ke({glslVersion:vi,uniforms:c,defines:{...n},side:Yt,vertexShader:u(!0),fragmentShader:`precision highp float;
uniform sampler2D tN; varying vec3 vFlat; varying vec3 vN; varying float vDist; ${o?a:""} out vec4 o;
void main(){ ${o} o = vec4(1.); }`});return d.userData.depth=m,d}var g_=`precision highp float; out vec4 o; varying vec2 vUv;
  uniform sampler2D tC, tG, tN; uniform vec2 uRes; uniform float uPx, uDraw, uDusk, uFlat, uEdge; uniform vec3 uPaper; uniform sampler2D tW; uniform vec2 uPan; uniform vec4 uWR; uniform vec3 uWI; uniform vec3 uInk; uniform sampler2D tP; uniform float uBrush, uRun; uniform vec2 uPS; uniform vec4 uHit; uniform vec3 uBK[7]; uniform float uHitW;
  float h1(float n){ return fract(sin(n*127.1 + 3.7)*43758.55); }
  void main(){
    vec2 f = vUv*uRes/uPx;                                      // position on the sheet, in units of a 900-high picture
    vec4 tooth = texture(tN, f/300.), slow = texture(tN, (f + uPan)/1500. + .13), mid = texture(tN, (f + uPan)/620. + .41);
    vec2 px = uPx/uRes; vec4 g0 = texture(tG, vUv); float far = g0.a*110.;
    // the hand is not a ruler: edges wander a little
    vec2 wob = ((slow.gb - .5)*5. + (mid.bg - .5)*5. + (tooth.gb - .5)*2.2) * px * mix(1., .55, smoothstep(6., 60., far)) * (1. - uFlat);
    vec2 uv = clamp(vUv + wob, vec2(.001), vec2(.999)); vec4 c = texture(tC, uv), g = texture(tG, uv);
    float line = 0., pool = 0.; vec3 inner = c.rgb; vec2 D[4]; D[0] = vec2(1., .35); D[1] = vec2(-.35, 1.); D[2] = vec2(-1., -.35); D[3] = vec2(.35, -1.);
    for (int i = 0; i < 4; i++) {
      vec2 a = D[i]*px*.95, b = D[i]*px*4.2; vec4 ga = texture(tG, uv + a), gb = texture(tG, uv + b); vec3 ca = texture(tC, uv + a).rgb;
      float dn = abs(ga.y - g.y) + abs(ga.z - g.z); float dz = max(0., ga.a - g.a)/max(.02, g.a);
      line = max(line, max(step(.012, abs(ga.x - g.x))*.95, max(smoothstep(.16, .4, dn)*.8, smoothstep(.06, .16, dz))));
      line = max(line, smoothstep(.1, .3, length(ca - c.rgb))*.6);
      pool += step(.012, abs(gb.x - g.x))*step(g.a - .002, gb.a)*.25 + smoothstep(.2, .5, abs(gb.y - g.y) + abs(gb.z - g.z))*.10;
    }
    vec3 paper = uPaper * (.965 + .05*tooth.r + .02*(slow.b - .5));
    // wet into wet: far things and open skies let their neighbours in
    vec3 near1 = textureLod(tC, uv + (mid.gb - .5)*px*26., 3.2).rgb, near2 = textureLod(tC, uv + (slow.bg - .5)*px*60., 5.).rgb;
    float run = clamp(.10 + .42*smoothstep(18., 75., far) + .5*smoothstep(.62, .8, mid.b)*.5, 0., .72); if (g.x < .001) run = .25;
    vec3 C = mix(c.rgb, mix(near1, near2, .35*smoothstep(20., 80., far)), run*(1. - .55*line)*(1. - uFlat));
    // how thick the pigment lies here
    float dens = 1. + (mid.g - .5)*.85 + (slow.g - .5)*.55 + (tooth.r - .5)*.62 + pool*.85*smoothstep(90., 20., far);
    // backruns: water creeping into a drying wash leaves a dark, crinkled rim
    float back = slow.b + (mid.g - .5)*.35; float rim = smoothstep(.035, .0, abs(back - .66)); dens += rim*mix(.12, .3, step(.05, g.x)); dens = mix(dens, 1., uFlat);
    vec3 P = clamp(C - (C - C*C)*(dens - 1.), 0., 1.); P = mix(P, C*C*(3. - 2.*C), .12);
    float dry = smoothstep(.70, .82, tooth.r*.5 + mid.r*.2 + mid.b*.45)*smoothstep(.45, .9, dot(C, vec3(.33))); P = mix(P, vec3(1.), dry*.35*(1. - uFlat));
    float leafy = step(.19, g.x)*step(g.x, .285); float gap = line*smoothstep(.54, .64, mid.g)*step(.001, g.x)*smoothstep(70., 25., far)*(1. - leafy); P = mix(P, mix(P, vec3(1.), .5), gap*.7*(1. - uFlat)*(1. - .8*uDusk));
    // the pencil underneath
    float grain = smoothstep(.25, .7, tooth.r + (mid.r - .5)*.4); float seen = smoothstep(0., .12, uDraw*1.25 - .1 - slow.g*.75 - length(vUv - vec2(.5, .45))*.35);
    float lum = dot(c.rgb, vec3(.3, .59, .11)); float ha = sin((f.x*.86 + f.y*.5)*1.15 + (mid.g - .5)*5.), hb = sin((f.x*.5 - f.y*.86)*1.2 + (mid.b - .5)*5.);
    float fade = smoothstep(95., 25., far); float hatch = (smoothstep(.35, .9, ha)*smoothstep(.62, .3, lum)*.5 + smoothstep(.4, .9, hb)*smoothstep(.38, .15, lum)*.4)*step(.001, g.x);
    float lead = clamp(line*mix(.55, .95, fade)*(.55 + .6*grain) + hatch*grain*fade, 0., 1.)*seen;
    vec3 graphite = vec3(.27, .27, .33); vec3 sketch = mix(paper, graphite, lead*.72);
    // where the wash has reached, with a hard dark rim where it stopped to dry
    float w = c.a + (mid.g - .5)*.12*step(.001, c.a)*step(c.a, .999); // the colour runs off down the sheet, in drips, and leaves the drawing
    float kept = 1.; if (uRun > 0.) { float dr = texture(tN, vec2(f.x/2600., .37)).g*.5 + smoothstep(.36, .72, texture(tN, vec2(f.x/1900., .71)).b)*.20 + smoothstep(.40, .70, texture(tN, vec2(f.x/1000., .23)).g)*.14 + (mid.g - .5)*.04; kept = clamp((1. - vUv.y + .42 + dr - uRun*2.1)*7. + .5, 0., 1.); w = min(w, kept); }
    float on = smoothstep(.47, .53, w); float tide = smoothstep(.47, .54, w)*smoothstep(.74, .55, w);
    // the sheet's own border stays paper; paint stops raggedly before it
    vec2 e = min(vUv, 1. - vUv)*uRes/uPx; float m = min(e.x, e.y) - uEdge + (mid.g - .5)*uEdge*.9 + (tooth.b - .5)*uEdge*.25; float sheet = uEdge < .5 ? 1. : smoothstep(-.8, .8, m); float brim = uEdge < .5 ? 0. : smoothstep(7., 0., m)*sheet;
    // the blow: the islands' wet colours burst out from behind the planet, over the sky, and off the picture onto bare paper
    float spill = 0.;
    if (uHit.w > .001) {
      vec2 d = (vUv - uHit.xy)*uRes/uPx/900.; float r = length(d), an = atan(d.y, d.x)/6.28318 + ((slow.b - .5)*.16 + (mid.g - .5)*.07)*min(r, 1.); float fing = textureLod(tN, vec2(an*2., .13), 0.).g*.5 + textureLod(tN, vec2(an*9., .61), 0.).b*.5; float edge = uHit.z*(.56 + 1.35*smoothstep(.36, .66, fing)) - r + (mid.g - .5)*.16 + (slow.b - .5)*.10 + (tooth.r - .5)*.012;
      float cov = smoothstep(0., .012, edge), rimB = smoothstep(.030, .0, edge)*cov; float q = fract(an + (mid.b - .5)*.22 + (slow.g - .5)*.30 + .55)*5.; int a0 = int(q); vec3 pig = mix(uBK[a0], uBK[a0 == 4 ? 0 : a0 + 1], smoothstep(.25, .75, fract(q)));
      float back1 = smoothstep(.066, .060, g.x); float thin = .56 + .50*mid.g + .12*tooth.r - .30*smoothstep(.0, .6, edge); vec3 wet = 1. - (1. - pig)*(thin + .35*rimB); float kk = cov*uHit.w*back1; P = mix(P, wet*mix(P, vec3(1.), g.x > .001 ? .72 : .45), kk*.9);
      spill = cov*smoothstep(.46, .62, fing + (mid.r - .5)*.2)*uHitW;
      vec3 drop = vec3(0.); float da = 0.; for (int i = 0; i < 30; i++) { float fi = float(i), A = h1(fi)*6.28318, D = .50 + .75*h1(fi + 40.), S = .0035 + .030*pow(h1(fi + 80.), 3.5); vec2 ax = vec2(cos(A), sin(A)*.62), c2 = ax*D; ax = normalize(ax); vec2 v2 = d - c2; float al = dot(v2, ax), ac = dot(v2, vec2(-ax.y, ax.x)); al *= al < 0. ? .38 : 1.; float e2 = S - length(vec2(al, ac)) + (mid.g - .5)*S*1.5 + (tooth.g - .5)*S*.6; float o2 = smoothstep(0., .0022, e2)*step(D*.52, uHit.z); if (o2 > da) { da = o2; drop = 1. - (1. - uBK[i % 5])*(.62 + .5*smoothstep(.006, .0, e2)); } }
      da *= uHitW*max(back1, 1. - sheet); P = mix(P, drop, da); if (sheet < 1.) P = mix(mix(wet, drop, da), P, sheet); spill = max(spill, da)*smoothstep(.47, .53, kept); }
    on *= max(sheet, spill); sheet = max(sheet, spill); P = clamp(P - (P - P*P)*(tide*.8 + brim*.45), 0., 1.);
    vec3 painted = paper * mix(P, P*mix(vec3(1.), graphite, .55), lead*.30*(1. - uFlat)*(1. - .5*uDusk));
    if (uFlat > .5) painted = C;
    sketch = mix(paper, sketch, sheet);
    vec3 col = mix(sketch, painted, on);
    // the sung words, brushed on one at a time: uWI = which line, how many words so far, how much of it still shows
    if (uWI.z > .001) { vec2 q = (vUv + wob*.5 - uWR.xy)/uWR.zw; if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { vec3 t = texture(tW, vec2(q.x, 1. - (uWI.x + 1. - q.y)/WORDROWS)).rgb; float idx = floor(t.g/max(t.r, .02)*12. + .5); float on2 = smoothstep(0., 1., uWI.y - idx - (1. - tooth.b)*.35);
      float a = smoothstep(.25, .6, t.r)*on2*uWI.z; float dryb = mix(1., smoothstep(.12, .42, tooth.r*.6 + mid.g*.5), .35); vec3 ink = uInk*(.92 + .3*mid.b); col = mix(col, mix(col*ink*1.1, ink, .82), a*dryb); } }
    if (uBrush < 1.) { vec2 b = vec2(vUv.x + (vUv.y - .5)*.22, vUv.y - (vUv.x - .5)*.10)*vec2(uRes.x/uRes.y, 1.); float row = b.y*5.2 + (slow.g - .5)*.35, id = floor(row), fr = fract(row) - .5; float ran = fract(sin(id*41.7)*917.3), dir = 1.; float len = uBrush*(uRes.x/uRes.y + 1.7) - .55 - ran*.42 - (1. - vUv.y)*.18;
      float bristle = texture(tN, vec2(b.x*.018 + id*.3, b.y*2.6)).b*.55 + texture(tN, vec2(b.x*.03 + id*.7, b.y*9.)).g*.45; float edge = len - b.x + (bristle - .5)*.62 - fr*fr*.45; float k = smoothstep(-.008, .008, edge + (tooth.r*.6 + mid.r*.3 - .62)*.34*smoothstep(.30, .0, edge)); float rim = smoothstep(.035, .0, abs(edge - .012))*k;
      vec3 ph = texture(tP, (vUv - .5)*uPS + .5).rgb; col = mix(ph, clamp(col - (col - col*col)*rim*.5, 0., 1.), k); }
    o = vec4(col, 1.); }`,Oo=class{constructor(t,{phone:e}){this.r=t,this.phone=e,this.scene=new la,this.scene.matrixWorldAutoUpdate=!0,vt.tN.value=f_(),this.q=new Ut(new Oe(2,2),new Ke({glslVersion:vi,depthTest:!1,depthWrite:!1,vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",fragmentShader:g_.replace("WORDROWS",Lu.toFixed(1)),uniforms:{tC:{value:null},tG:{value:null},tN:vt.tN,uRes:{value:new Nt},uPx:{value:1},uDraw:{value:0},uDusk:vt.uDusk,uFlat:{value:0},uEdge:{value:18},uPan:{value:new Nt},tP:{value:null},uBrush:{value:1},uRun:{value:0},uPS:{value:new Nt(1,1)},uHit:{value:new ae},uHitW:{value:0},uBK:{value:od},tW:{value:null},uWR:{value:new ae(0,0,1,1)},uWI:{value:new D(0,0,0)},uInk:{value:new Rt(.13,.12,.25)},uPaper:{value:new Rt().setRGB(.985,.968,.93,_i)}}})),this.q.frustumCulled=!1,this.qs=new la,this.qs.add(this.q),this.qc=new pr;let n=e?1024:2048;this.sun=new pr(-32,32,32,-32,1,130),this.sunRT=new Vn(n,n,{depthTexture:new mr(n,n)}),this.sunRT.depthTexture.compareFunction=zo,this.sunRT.depthTexture.minFilter=this.sunRT.depthTexture.magFilter=We,vt.uShadow.value=this.sunRT.depthTexture,this.casters=[],this.lead=new Nt(0,-1)}size(t,e,n){this.r.setPixelRatio(1);let s=Math.round(t*n),r=Math.round(e*n);this.r.setSize(s,r,!1),this.rt?.dispose(),this.rt=new Vn(s,r,{count:2,samples:4,type:ii,magFilter:We,minFilter:We}),this.rt.textures[0].minFilter=kn,this.rt.textures[0].generateMipmaps=!0;let a=this.q.material.uniforms;a.tC.value=this.rt.textures[0],a.tG.value=this.rt.textures[1],a.uRes.value.set(s,r),a.uPx.value=Math.min(r/900,s/620),a.uEdge.value=t>760?20:11}get uniforms(){return this.q.material.uniforms}add(t,e=!0){return this.scene.add(t),t.traverse(n=>{n.isMesh&&e&&n.material.userData.depth&&this.casters.push(n)}),t}render(t,e=!1){this.n=(this.n||0)+1,e||this.n<8||this.n%2?this.shadows():this.scene.updateMatrixWorld(),this.r.setRenderTarget(this.rt),this.r.clear(),this.r.render(this.scene,t),this.r.setRenderTarget(null),this.r.render(this.qs,this.qc)}shadows(){let t=this.sun,e=vt.uMan.value,n=this.box;n?(t.left=t.bottom=-n.r,t.right=t.top=n.r,t.far=4*n.r):(t.left=t.bottom=-32,t.right=t.top=32,t.far=130),t.updateProjectionMatrix(),t.position.copy(vt.uSun.value).multiplyScalar(n?2*n.r:60).add(n?n.c:e),n||(t.position.x+=this.lead.x*9,t.position.z+=this.lead.y*9),t.position.x=Math.round(t.position.x*20)/20,t.lookAt(t.position.x-vt.uSun.value.x*60,t.position.y-vt.uSun.value.y*60,t.position.z-vt.uSun.value.z*60),t.updateMatrixWorld(),vt.uShadowM.value.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this.scene.updateMatrixWorld();let s=new Set(this.casters),r=[];this.scene.traverse(o=>{o.isMesh&&(!s.has(o)||o.userData.noShadow?o.visible&&(o.visible=!1,r.push(o)):(o.userData.m=o.material,o.material=o.material.userData.depth))}),this.r.setRenderTarget(this.sunRT),this.r.clear();let a=vt.uShadow.value;vt.uShadow.value=null,this.r.render(this.scene,t),vt.uShadow.value=a;for(let o of this.casters)o.userData.m&&(o.material=o.userData.m,o.userData.m=null);for(let o of r)o.visible=!0}};function ld(){let i={...vt,uTop:{value:new Rt},uMid:{value:new Rt},uLow:{value:new Rt},uFar:{value:new Rt},uFar2:{value:new Rt},uAmt:{value:0},uCity:{value:0},uCalm:{value:0},uHills:{value:1},uInv:{value:new $t},uCam:{value:new D},uDip:{value:0},uNight:{value:0},uInkRun:{value:0},uSet:{value:0},uSunCol:{value:new Rt},uHalo:{value:new ae(0,0,-1,0)}},t=new Ut(new Oe(2,2),new Ke({glslVersion:vi,uniforms:i,depthTest:!1,depthWrite:!1,vertexShader:"varying vec3 vR; uniform mat4 uInv; uniform vec3 uCam; void main(){ vec4 p = uInv * vec4(position.xy, 1., 1.); vR = p.xyz/p.w - uCam; gl_Position = vec4(position.xy, 1., 1.); }",fragmentShader:`precision highp float; layout(location=0) out vec4 oCol; layout(location=1) out vec4 oGeo; varying vec3 vR; uniform sampler2D tN; uniform vec3 uTop, uMid, uLow, uFar, uFar2, uSun, uSunCol; uniform vec4 uHalo; uniform float uAmt, uCalm, uCity, uHills, uTime, uDip, uNight, uInkRun, uSet;
    // the sky closes behind him: past 1.2 radians each pattern is stretched a little, so that it meets itself without a seam
    float rnd1(float a, float k){ float s = 6.28319*k; return a*k + sign(a)*max(abs(a) - 1.2, 0.)*(max(floor(s + .5), 1.) - s)/3.88319; }
    float ridge(float a, float k, float o){ return texture(tN, vec2(rnd1(a, k) + o, o)).g*.6 + texture(tN, vec2(rnd1(a, k*3.1) + o, o + .3)).b*.3; }
    void main(){ vec3 r = normalize(vR); float a = atan(r.x, -r.z), el = asin(r.y) + uDip;
      vec2 q = vec2(a*.32, el*.75); float n1 = texture(tN, vec2(rnd1(a, .16), q.y*.5) + vec2(uTime*.0006, 0.)).g, n2 = texture(tN, vec2(rnd1(a, .4), q.y*1.25) + vec2(uTime*.0011, .2)).b, n3 = texture(tN, vec2(rnd1(a, 1.088), q.y*3.4)).g;
      float t = clamp(el*1.55 + (n1 - .5)*.28, 0., 1.);
      vec3 c = mix(uLow, uMid, smoothstep(.0, .34, t)); c = mix(c, uTop, smoothstep(.26, .85, t));
      // night comes down the sheet as one wash of ink, dark along its wet front
      if (uInkRun > 0.) { float f = el + uDip*.5 - (1.02 - 1.55*uInkRun) + (n1 - .5)*.42 + (n2 - .5)*.16, k = smoothstep(0., .16, f); vec3 nc = mix(vec3(.50, .33, .60), vec3(.17, .18, .47), smoothstep(-.02, .22, el)); nc = mix(nc, vec3(.07, .085, .28), smoothstep(.16, .62, el)); nc *= 1. - .30*smoothstep(.10, .0, abs(f - .03))*(1. - uInkRun*uInkRun); c = mix(c, nc, k); }
      c = 1. - (1. - c)*(.80 + .42*n1);
      float cl = n1*.62 + n2*.36 + n3*.14 - abs(el - .33)*.42; float k = smoothstep(.555, .60, cl); float under = smoothstep(.55, .72, cl)*smoothstep(.5, .3, n3 + (el - .33)*1.2);
      vec3 cloudC = mix(vec3(1., .99, .97), mix(uTop, uLow, .55), under*.55); cloudC = mix(cloudC, mix(uMid, uLow, .62)*1.06, .62*uCity); c = mix(c, cloudC, k*.93*(1. - uCalm));
      float sd = acos(clamp(dot(r, normalize(vec3(uSun.x*.9, .17 + uSun.z*.12 - uSet, -1.))), -1., 1.)) + smoothstep(-.25, .25, uSun.z)*1.5 + uNight*2.; c = mix(c, uSunCol, smoothstep(.75, .05, sd)*.55); c = mix(c, vec3(1., .985, .94), smoothstep(.072, .064, sd + (n3 - .5)*.008));
      c = mix(c, c*vec3(.86, .88, 1.), uNight*n2);
      // the river of light across the night: colour lifted out of the ink while it was wet, a dark drift along its middle,
      // and white paint flicked off a brush, finest and thickest where the river runs
      if (uNight > 0.) { vec3 P0 = vec3(.10, .47, -.877), T0 = normalize(vec3(.80, .52, .40)), N0 = normalize(cross(P0, T0)); T0 = cross(N0, P0); float d = dot(r, N0), al = atan(dot(r, T0), dot(r, P0)); float m1 = texture(tN, vec2(rnd1(al, .33), d*.7)).g, m2 = texture(tN, vec2(rnd1(al, .95), d*2.1 + .4)).b, m3 = texture(tN, vec2(rnd1(al, 2.6), d*5.2)).g; d += (m1 - .5)*.20 + (m2 - .5)*.07;
        float wide = exp(-d*d*20.), mid = exp(-d*d*75.), rift = smoothstep(.46, .66, m2*.6 + m3*.4 + .10*mid)*exp(-(d - .015)*(d - .015)*260.), up = smoothstep(-.02, .22, el)*uNight;
        c = mix(c, vec3(.28, .36, .72), wide*(.30 + .35*m1)*up); c = mix(c, vec3(.58, .48, .80), mid*(.30 + .50*m2)*up); c = mix(c, vec3(.93, .80, .86), mid*mid*smoothstep(.42, .75, m1*.5 + m3*.5)*.62*up); c = mix(c, vec3(.13, .13, .37), rift*.62*up);
        for (int i = 0; i < 4; i++) { float k = i == 0 ? 26. : i == 1 ? 11. : i == 2 ? 58. : 5.; vec2 g = vec2(rnd1(a, k), el*k), f = fract(g) - .5; vec4 h = texture(tN, (floor(g) + .5)*vec2(.0131, .0277)*(float(i) + 1.)); vec2 o = (h.xw - .5)*.7; float sz = (i == 0 ? .034 : i == 1 ? .024 : i == 2 ? .052 : .015)*(.45 + 1.1*h.w), few = i == 0 ? .54 - .10*wide : i == 1 ? .58 : i == 2 ? .66 - .24*wide : .50; float s = smoothstep(sz, sz*.45, length(f - o))*step(few, h.w)*(.45 + .55*h.y); c = mix(c, mix(vec3(1., .97, .90), vec3(.80, .88, 1.), step(.5, h.x)), s*up); } }
      float id = 0.; float wet = clamp((uAmt*2.4 - abs(el)*1.7 - n1*.75 - abs(a)*.25)*1.6 + .5, 0., 1.);
      float h2 = .055 + ridge(a, .42, .13)*.15 - uCity*.03; float h1 = .015 + ridge(a, .7, .57)*.12 - uCity*.02;
      float col = floor(a*46.), bh = texture(tN, vec2(col*.137, .5)).a; h1 = mix(h1, .02 + bh*bh*.13*smoothstep(1.3, .0, abs(a - .3)) , uCity);
      h1 = mix(-1.6, h1, uHills); h2 = mix(-1.6, h2, uHills);
      if (el < h2) { c = mix(uFar2, mix(uFar2, uLow, .65), smoothstep(.10, -.02, el - h2 + .10)); id = .02; }
      if (el < h1) { c = mix(uFar, mix(uFar, uLow, .6), smoothstep(.0, -.10, el - h1 + .02)); id = .04;
        // people are still up: a few lit windows in the far city
        if (uNight > 0. && bh > .30) { vec2 wq = vec2(fract(a*46.)*3., el*150.), wf = fract(wq) - .5; float wh = texture(tN, vec2(col*.071 + floor(wq.x)*.213, floor(wq.y)*.0371)).a; c = mix(c, vec3(1., .80, .48), uNight*uCity*step(.655, wh)*step(abs(wf.x), .26)*step(abs(wf.y), .30)*smoothstep(-.004, .010, h1 - el)*(.55 + .45*n3)); } }
      // while the CV is lit, its light soaks into the evening behind it, in soft uneven rays
      if (uHalo.w > 0.) { vec3 H = uHalo.xyz, X = normalize(cross(H, vec3(0., 1., 0.))), Y = cross(X, H); float g = acos(clamp(dot(r, H), -1., 1.)), an = atan(dot(r, Y), dot(r, X)); float ray = texture(tN, vec2(an*.95493*.5, .31)).g*.6 + texture(tN, vec2(an*.95493*1.5, .77)).b*.4; float k = uHalo.w*clamp(.95*exp(-g*g*9.) + .66*smoothstep(.38, .72, ray + (n3 - .5)*.16 + (n2 - .5)*.10)*exp(-g*3.0), 0., .96); c = mix(c, mix(vec3(1., .70, .40), vec3(1., .93, .72), smoothstep(.35, .9, k)), k*(id > .01 ? .55 : 1.)); }
      oCol = vec4(c, wet); oGeo = vec4(id, .5, .5, 1.); }`}));return t.frustumCulled=!1,t.renderOrder=-10,t.userData.u=i,t}var Sr=async i=>{let t=Uint8Array.from(atob(i),e=>e.charCodeAt(0));return new Response(new Blob([t]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer()};var cd=11,ne=()=>(cd=cd*16807%2147483647)/2147483647,Ho=i=>i[Math.floor(ne()*i.length)],Vo=i=>{let t=new Rt(i).convertLinearToSRGB();return[t.r,t.g,t.b]},zu=(i,t,e)=>{for(let[n,s,r]of e)i.setAttribute(n,new ke(Float32Array.from(t.flatMap(r)),s));return i.instanceCount=t.length,i},Bu=i=>{let t=new en,e=i.index?i.toNonIndexed():i;return t.setAttribute("position",e.attributes.position),t.setAttribute("normal",e.attributes.normal),e.attributes.uv&&t.setAttribute("uv",e.attributes.uv),t},Ue={value:0},hd="mat3 rot(vec3 a, float r){ a = normalize(a); float c = cos(r), s = sin(r), k = 1. - c; return mat3(c+a.x*a.x*k, a.y*a.x*k+a.z*s, a.z*a.x*k-a.y*s, a.x*a.y*k-a.z*s, c+a.y*a.y*k, a.z*a.y*k+a.x*s, a.x*a.z*k+a.y*s, a.y*a.z*k-a.x*s, c+a.z*a.z*k); }";function fd(i){let t=new tn(.62,.035,.62),e=new ri(.2,.22,.17,10,1);e.translate(0,-.1,0);let n=new ri(.02,.035,.3,5);n.translate(.31,-.14,.31);let s=new ri(.03,.03,.05,6);s.translate(0,.03,0);let r=[],a=[],o=[];for(let[m,h]of[[t,0],[e,0],[n,1],[s,1]]){let v=m.toNonIndexed();r.push(...v.attributes.position.array),a.push(...v.attributes.normal.array);for(let _=0;_<v.attributes.position.count;_++)o.push(h)}let l=new en;l.setAttribute("position",new Et(r,3)),l.setAttribute("normal",new Et(a,3)),l.setAttribute("aK",new Et(o,1));let u=Array.from({length:26},()=>{let m=14+ne()*8,h=ne()<.86?-1:1,v=h*(4.2+ne()*5.4),_=Ft(m,v);return{p:[_.x,1.7,_.z],v:[(-h*.4+ne()-.5)*1.5,8.2+ne()*3.6,(ne()-.5)*2],a:[ne()-.5,ne()*.4,ne()-.5,4+ne()*7],d:ne()*.75}});zu(l,u,[["iP",4,m=>[...m.p,m.d]],["iV",3,m=>m.v],["iA",4,m=>m.a]]);let c=le({side:Yt,uniforms:{uT:Ue},pars:`attribute vec4 iP, iA; attribute vec3 iV; attribute float aK; varying float vK; uniform float uT; ${hd}`,fpars:"varying float vK;",vert:`float t = uT - 17.0 - iP.w, G = 9.8, y0 = iP.y, f = .09; float tl = (iV.y + sqrt(iV.y*iV.y + 2.*G*(y0 - f)))/G; float tt = clamp(t, 0., tl), y = y0 + iV.y*tt - .5*G*tt*tt; vec2 h = iV.xz*tt; float spin = iA.w*tt;
      if (t > tl) { float v1 = (G*tl - iV.y)*.34, t1 = 2.*v1/G, b = t - tl; y = f; if (b < t1) y = f + v1*b - .5*G*b*b; else { float v2 = v1*.34, t2 = 2.*v2/G, b2 = b - t1; if (b2 < t2) y = f + v2*b2 - .5*G*b2*b2; } h += iV.xz*.35*(1. - exp(-b*3.)); }
      float flat1 = smoothstep(tl - .12, tl + .35, t); mat3 Q = rot(iA.xyz, spin*(1. - flat1)); float see = step(0., t); vec3 q = Q*(position*1.05)*see; w = vec4(q + vec3(iP.x + h.x, y, iP.z + h.y), 1.); if (see < .5) w.y = -50.; wn = Q*normal; vK = aK;`,frag:"vec3 b = mix(vec3(.20, .22, .38), vec3(.95, .70, .24), step(.5, vK)); float lit = smoothstep(-.1, .4, dot(n, uSun)); put(wash(b, n, lit, .5), max(paintAt(vFlat, .1), .6), .515 + .02*vK, n);"}),d=new Ut(l,c);return d.frustumCulled=!1,i.add(d),d}function dd(i,t,e){let n=document.createElement("canvas");n.width=n.height=1024;let s=n.getContext("2d"),r=(h,v,_,p,f,M=0)=>{s.fillStyle=f,s.beginPath(),s.ellipse(h,v,_,p,M,0,7),s.fill()},a=["#cfe6ea","#fbe3c0","#f7d3d0","#dfe8c8","#e4dcf2"],o=[()=>{r(0,8,62,58,"#cf3b35"),r(-20,-14,14,20,"#ea7a6a",.5),s.fillStyle="#5d8c43";for(let h=0;h<5;h++)s.save(),s.translate(0,-44),s.rotate(h*6.28/5),s.beginPath(),s.ellipse(0,14,7,20,0,0,7),s.fill(),s.restore()},()=>{r(0,0,72,48,"#f2c838",-.4),r(-18,-14,24,10,"#fbe38a",-.4)},()=>{r(0,0,76,66,"#fffdf6",.3),r(6,2,30,29,"#f2a52f"),r(-2,-6,9,8,"#fbd07a")},()=>{s.fillStyle="#4e8d4a",s.beginPath(),s.arc(0,-34,88,.15,2.99),s.fill(),s.fillStyle="#e4564c",s.beginPath(),s.arc(0,-34,72,.15,2.99),s.fill();for(let[h,v]of[[-34,-8],[-8,12],[24,-4],[4,-14],[40,-16]])r(h,v,4,7,"#3a2530")},()=>{r(0,0,70,70,"#c98a4b"),r(0,-3,64,62,"#ea8fae"),r(0,0,24,24,"#f7d3d0");for(let h=0;h<16;h++)s.save(),s.rotate(h*2.4),s.fillStyle=["#fff","#f6cf4a","#62a7c8"][h%3],s.fillRect(34+h%4*6,-3,14,6),s.restore()},()=>{s.fillStyle="#e87f30",s.beginPath(),s.moveTo(-60,52),s.quadraticCurveTo(-30,-40,34,-44),s.quadraticCurveTo(56,-20,40,-6),s.closePath(),s.fill(),r(48,-52,12,26,"#5f9a4a",.7),r(34,-60,9,24,"#76ad54",.1)},()=>{for(let[h,v]of[[-30,-20],[0,-24],[30,-20],[-16,6],[16,6],[0,34]])r(h,v,22,22,"#6f4a94"),r(h-6,v-7,6,6,"#a88ac6");s.fillStyle="#6b4a35",s.fillRect(-4,-66,8,24)},()=>{s.fillStyle="#d99a4e",s.beginPath(),s.moveTo(-64,-50),s.lineTo(64,-50),s.lineTo(0,74),s.fill(),s.fillStyle="#f3c757",s.beginPath(),s.moveTo(-52,-34),s.lineTo(52,-34),s.lineTo(0,66),s.fill();for(let[h,v]of[[-20,-16],[18,-12],[0,20]])r(h,v,13,13,"#c43f33")},()=>{r(0,-24,70,38,"#d8954b"),s.fillStyle="#6da04c",s.fillRect(-72,-14,144,14),s.fillStyle="#7a4430",s.fillRect(-68,0,136,20),s.fillStyle="#f2c14e",s.fillRect(-70,-4,140,8),s.fillStyle="#d8954b",s.fillRect(-66,20,132,26);for(let h of[-34,-8,22])r(h,-40,6,4,"#fbeed0")},()=>{r(0,0,50,70,"#4f7d3e"),r(0,2,40,60,"#cddd80"),r(0,16,22,22,"#8a5a36")},()=>{r(0,24,80,26,"#fffdf6"),r(0,10,66,26,"#f7e6c6");for(let h=0;h<7;h++)s.strokeStyle="#d9a24a",s.lineWidth=7,s.beginPath(),s.arc(-36+h*12,4,20,3.4,6),s.stroke();r(0,-14,20,14,"#c9412f")},()=>{r(0,10,58,40,"#fffdf6"),s.fillStyle="#f08a6e",s.beginPath(),s.ellipse(0,-10,64,28,0,0,7),s.fill(),s.strokeStyle="#fbd2c2",s.lineWidth=6;for(let h of[-30,-8,14,36])s.beginPath(),s.moveTo(h,-34),s.lineTo(h-12,14),s.stroke()}];for(let h=0;h<16;h++){let v=h%4*256,_=Math.floor(h/4)*256;s.fillStyle="#fffdf8",s.fillRect(v,_,256,256),s.fillStyle=a[h%5],s.fillRect(v+18,_+18,220,190),s.save(),s.translate(v+128,_+113),s.scale(1.05,1.05),o[h%o.length](),s.restore()}let l=new _n(n);l.colorSpace=Le,l.anisotropy=4;let u=Array.from({length:100},(h,v)=>{let _=ne()*6.28,p=2+ne()*5;return{a:[t.x+e.x*(9+ne()*7)+Math.cos(_)*p,1.2+ne()*6.5,t.z+e.z*(9+ne()*7)+Math.sin(_)*p],d:18.75+v/100*2.05,u:v%16,s:ne()*6.28,o:[(ne()-.5)*3,1+ne()*3,(ne()-.5)*3]}}),c=zu(Bu(new Oe(.72,.72,4,1)),u,[["iA",4,h=>[...h.a,h.d]],["iB",4,h=>[...h.o,h.u]],["iR",1,h=>h.s]]),d=le({side:Yt,uniforms:{uT:Ue,tM:{value:l},uLens:{value:t},uAxis:{value:e}},pars:`attribute vec4 iA, iB; attribute float iR; varying vec2 vUv; uniform float uT; uniform vec3 uLens, uAxis; ${hd}`,fpars:"varying vec2 vUv; uniform sampler2D tM;",vert:`float t = (uT - iA.w)/1.35, k = clamp(t, 0., 1.), e = k*k*(3. - 2.*k)*.35 + k*k*k*.65; vec3 md = uLens + uAxis*3.4 + iB.xyz*.5; vec3 c = mix(mix(iA.xyz + iB.xyz*.4, md, e), mix(md, uLens, e), e); c.y += sin(k*3.14)*iB.y*.5; float s = smoothstep(0., .14, k)*(1. - smoothstep(.93, 1., k))*mix(1., .55, e);
      mat3 Q = rot(vec3(.3, 1., .2), iR + k*5.)*rot(vec3(1., 0., .3), sin(k*9. + iR)*.6); vec3 l = position; l.z += .09*sin(l.x*4. + k*14. + iR); w = vec4(c + Q*(l*s), 1.); if (k <= 0. || k >= 1.) w.y = -60.; wn = Q*normal; vUv = (vec2(mod(iB.w, 4.), 3. - floor(iB.w/4.)) + uv)/4.;`,frag:"vec3 b = texture(tM, vUv).rgb; put(b*mix(uShade*1.1, vec3(1.), .82), 1., .55, n);"}),m=new Ut(c,d);return m.frustumCulled=!1,i.add(m),m}function pd(i,t){let e=["#e0564a","#f0b43c","#3f7fc0","#5aa06a","#8a6cc0","#f2efe6","#e88a4a","#2f5f8f","#d9688e"],n=["#8d5a3c","#b9734a","#d9a077","#6d4430","#c98a5e"],s=[],r=(c,d,m,h)=>{let v=Ft(c,d);s.push({p:[v.x,Mi(v.x,v.z),v.z],t:m,s:.86+ne()*.22,a:Vo(Ho(e)),k:Vo(Ho(n)),r:[ne(),h,ne(),ne()]})};for(let c=0;c<18;c++)r(16+ne()*8,-(3.8+ne()*5),16.2+ne()*.5,.75);let a=t?260:460;for(let c=0;c<a;c++){let d=ne()<.86?1:-1,m=57+Math.sqrt(ne())*18,h=3.6+ne()*ne()*(d>0?13:9);if(m>62.5&&m<66.5&&d>0&&h<7.6||m>77&&m<81.5&&d<0&&h<7.4)continue;let v=Ft(m,d*h),_=Ft(72,14.5),p=Math.hypot(v.x-_.x,v.z-_.z);p<6.6||r(m,d*h,24.5+p*.055+ne()*.35,1)}for(let c=0;c<16;c++)r(102.4+ne()*5.4,4.7+ne()*3,30.2+ne()*.7,.8),s.at(-1).s*=.6;s.sort((c,d)=>d.p[2]-c.p[2]);let o=zu(Bu(new Oe(1.5,2.7)),s,[["iP",4,c=>[...c.p,c.t]],["iC",4,c=>[...c.a,c.s]],["iK",3,c=>c.k],["iR",4,c=>c.r]]),l=le({side:Yt,uniforms:{uT:Ue},pars:"attribute vec4 iP, iC, iR; attribute vec3 iK; varying vec3 vC, vK; varying vec2 vQ; varying vec4 vR; uniform float uT;",fpars:`varying vec3 vC, vK; varying vec2 vQ; varying vec4 vR; float seg(vec2 p, vec2 a, vec2 b){ vec2 u = p - a, v = b - a; return length(u - v*clamp(dot(u, v)/dot(v, v), 0., 1.)); }
      // 1 skin, 2 shirt, 3 trousers, 4 hair
      float man(vec2 p){ p.x *= vR.w < .5 ? 1. : -1.; p += (texture(tN, p*.12 + vR.xz).gb - .5)*.09; float up = vR.z; vec2 h = vec2(.03, 1.86); if (length((p - h - vec2(0., .06))*vec2(1., .92)) < .165 && (p.y > h.y + .03 || vR.x > .55)) return 4.; if (length((p - h)*vec2(1.08, .9)) < .155) return 1.;
        vec2 e1 = up > .3 ? vec2(-.44, 1.98) : vec2(-.36, 1.22), e2 = up > .62 ? vec2(.42, 2.06) : vec2(.38, 1.30), g1 = up > .3 ? vec2(-.36, 2.34) : vec2(-.26, .98), g2 = up > .62 ? vec2(.28, 2.40) : vec2(.24, 1.02);
        if (seg(p, e1, g1) < .055 || seg(p, e2, g2) < .055) return 1.; if (seg(p, vec2(-.2, 1.58), e1) < .078 || seg(p, vec2(.2, 1.58), e2) < .078) return 2.;
        if (abs(p.x) < .235 - .04*smoothstep(1.5, .95, p.y) && p.y > .88 && p.y < 1.66 - abs(p.x)*.25) return 2.; if (seg(p, vec2(-.1, .92), vec2(-.15, .06)) < .095 || seg(p, vec2(.1, .92), vec2(.17, .06)) < .095) return 3.; return 0.; }`,vert:`float age = uT - iP.w, g = clamp(age/.45, 0., 1.); float pop = g <= 0. ? 0. : 1. - pow(1. - g, 3.)*cos(g*7.); float ph = fract(uTime*(1.1 + iR.x*.5) + iR.x*7.), hop = max(0., ph*(1. - ph)*4.)*.34*iR.y*step(.25, iR.w); vec3 R = vec3(viewMatrix[0][0], 0., viewMatrix[2][0]); R = normalize(R);
      vec2 q = (position.xy + vec2(0., 1.35)); vQ = q; q *= iC.w*pop; q.x += q.y*.05*sin(uTime*3. + iR.x*20.)*iR.y; w = vec4(iP.xyz + R*q.x + vec3(0., q.y + hop*pop, 0.), 1.); wn = vec3(0., 1., 0.); vC = iC.rgb; vK = iK; vR = iR; vR.y = fract(iP.x*3.7 + iP.z*1.9);`,shadowFrag:"if (man(vQ) < .5) discard;",frag:"float k = man(vQ); if (k < .5) discard; vec3 b = k < 1.5 ? vK : k < 2.5 ? vC : k < 3.5 ? mix(vec3(.25, .30, .48), vec3(.55, .48, .42), step(.6, vR.x)) : vec3(.18, .14, .20); float lit = smoothstep(.35, -.25, vQ.x*sign(-uSun.x) + (texture(tN, vQ*.2 + vR.xy).g - .5)*.5)*mix(1., sunlit(vFlat, vec3(0., 1., 0.)), .5); put(wash(b, vec3(0., 1., 0.), lit, .5), max(paintAt(vFlat, .1), .0), .40 + .05*vR.y + (k > 3.5 ? .014 : 0.), vec3(0., 1., 0.));"}),u=new Ut(o,l);return u.frustumCulled=!1,i.add(u),u}var ud=["#3f7fc0","#e0607a","#f0a93c","#5aa06a","#8a6cc0","#e8743c"];function md(i){let e=new Float32Array(880).fill(0),n=new Float32Array(660),s=Bu(new yi(1,1)),r=new ke(e,4),a=new ke(n,3),o=new ke(new Float32Array(660),3);for(let p of[r,a,o])p.setUsage(Jf);s.setAttribute("iP",r),s.setAttribute("iC",a),s.setAttribute("iV",o),s.instanceCount=220;let l=le({pars:"attribute vec4 iP; attribute vec3 iC, iV; varying vec3 vC;",fpars:"varying vec3 vC;",vert:"float sp = length(iV); vec3 d = sp > .1 ? iV/sp : vec3(0., 1., 0.); vec3 q = position*iP.w; q += d*dot(q, d)*min(sp*.07, 1.1); w = vec4(iP.xyz + q, 1.); wn = normal; vC = iC;",frag:"float lit = smoothstep(-.2, .3, dot(n, uSun)); put(mix(vC*.85, 1. - (1. - vC)*.6, lit), 1., .62, n);"}),u=new Ut(s,l);u.frustumCulled=!1,i.add(u);let c=[],d=0,m=vt.uBlots.value.map(()=>({r:0,R:0,age:0,fade:1})),h=0,v=p=>{p.i=d,d=(d+1)%220;for(let f=c.length-1;f>=0;f--)c[f].i===p.i&&c.splice(f,1);c.push(p),n.set(p.c,p.i*3)},_=(p,f,M,x)=>{let g=m[h],T=vt.uBlots.value[h];h=(h+1)%(m.length-1),T.set(p,f,0),g.R=M,g.age=0,g.fade=1;let b=Math.round(7+M*2.4);for(let A=0;A<b;A++){let C=ne()*6.28,S=(.6+ne())*(.9+M*.32);v({x:p,y:.08,z:f,vx:Math.cos(C)*S,vy:2.2+ne()*3.2,vz:Math.sin(C)*S,s:.03+ne()*.07,c:x,big:0})}};return{mesh:u,splash:(p,f,M,x=Vo(Ho(ud)))=>_(p,f,M,x),drop(p,f,M,x=.55){v({x:p,z:f,y:.5*20*x*x+.1,vx:0,vy:0,vz:0,s:.09+M*.035,c:Vo(Ho(ud)),big:M,g:20})},step(p,f){for(let M=c.length-1;M>=0;M--){let x=c[M];if(x.vy-=(x.g||9.8)*p,x.x+=x.vx*p,x.y+=x.vy*p,x.z+=x.vz*p,x.y<0){x.big&&_(x.x,x.z,x.big,x.c),e[x.i*4+3]=0,c.splice(M,1);continue}e.set([x.x,x.y,x.z,x.s],x.i*4),o.array.set([x.vx,x.vy,x.vz],x.i*3)}u.visible=c.length>0&&vt.uGlobe.value===0,r.needsUpdate=a.needsUpdate=o.needsUpdate=u.visible,m.forEach((M,x)=>{if(!M.R||x===m.length-1)return;M.age+=p;let g=vt.uBlots.value[x],T=f-g.y>30||g.y-f>26?1:0;M.fade=Math.max(0,M.fade-T*p*.8);let b=1-Math.exp(-M.age*3.4);g.z=M.R*(b+.1*Math.exp(-M.age*4)*Math.sin(M.age*16))*M.fade-(1-M.fade)*6,M.fade<=0&&(M.R=0,g.z=-9)})},reset(){m.forEach((p,f)=>{p.R=0,vt.uBlots.value[f].z=-9}),c.length=0,e.fill(0),r.needsUpdate=!0}}}function gd(){let e=new Float32Array(8192),n=new Float32Array(4096*2),s=new Uint8Array(4096*4).fill(128),r=new Es(s,64,64);return r.wrapS=r.wrapT=bs,r.minFilter=r.magFilter=We,r.needsUpdate=!0,vt.uWind.value=r,{push:(o,l,u,c,d,m=0)=>{let v=Math.ceil(d*2),_=Math.floor(o*2),p=Math.floor(l*2);for(let f=-v;f<=v;f++)for(let M=-v;M<=v;M++){let x=(_+M+.5)/2-o,g=(p+f+.5)/2-l,T=Math.hypot(x,g)/d;if(T>1)continue;let b=(1-T*T)**2,A=((p+f)%64+64)%64*64+((_+M)%64+64)%64,C=T>.05?1/(T*d):0;e[A*2]+=(u+x*C*m)*b,e[A*2+1]+=(c+g*C*m)*b}},step(o,l){let u=Math.min(o,.033),c=Math.sin(l*.23)*.7,d=Math.exp(-3.2*u);for(let m=0,h=0;m<64;m++)for(let v=0;v<64;v++,h++){let _=Math.sin((v+m*.6)/64*12.566-l*1.5)*.5+Math.sin((v*2-m)/64*6.283+l*.9)*.5,p=2.6*_*_*(.6+c*.4),f=1.2*_;for(let M=0;M<2;M++){let x=h*2+M;e[x]=(e[x]+(-46*n[x]+(M?f:p)*3.2)*u)*d,n[x]+=e[x]*u;let g=128+n[x]*127;s[h*4+M]=g<0?0:g>255?255:g}}r.needsUpdate=!0}}}var Go=.56,ns=[{id:"manipal",s:22,side:-1,off:14.5,big:"B.Tech, IT",small:"Manipal Institute of Technology"},{id:"vision-lab",s:37,side:-1,off:13,big:"100 foods",small:"recognised by my CNN, trained on 10,000 images"},{id:"learning-tower",s:51,side:1,off:12.5,big:"4 certificates",small:"verified AI and ML, one floor each"},{id:"gmng",s:72,side:1,off:14.5,big:"1M+ users",small:"200,000 joined in one month through referrals"},{id:"xy-ads",s:86,side:-1,off:13.5,big:"$100k a month",small:"ad spend through an exchange built from scratch"},{id:"library",s:100,side:1,off:13,big:"A pause",small:"GMAT, and a library for children"},{id:"lisbon-mba",s:119,side:-1,off:13.5,big:"The Lisbon MBA",small:"and a summer at MIT Sloan"},{id:"sovena",s:134,side:-1,off:13,big:"59 teas",small:"sell the moment, not the health claim"},{id:"mr-neo",s:151,side:1,off:14,big:"AI-native in < 2 months",small:"the whole company"},{id:"lara-hotel",s:169,side:1,off:15,big:"4 languages",small:"an AI hotel platform, 4 live scenarios"},{id:"hobby-park",s:184,side:-1,off:13.5,big:"50 m rifle",small:"shot at national level"},{id:"post-office",s:198,side:1,off:13,big:"Say hello",small:"this is where the letters go"}];if(innerWidth<760)for(let[i,t]of[["manipal",12.4],["learning-tower",10.6],["xy-ads",11.8],["mr-neo",10.9]])ns.find(e=>e.id===i).off=t;var v_={id:"next",s:233,side:1,big:"Available now",small:"for the next stop",wet:"smoothstep(61.9, 63.1, uT)"},vd=5,Tt=()=>(vd=vd*16807%2147483647)/2147483647,Tr=i=>i[Math.floor(Tt()*i.length)],yd="float lampOn(vec2 p){ return smoothstep(.05, .15, uDusk)*(1. - smoothstep(20., 25., uMan.z - p.y)); }",_d=i=>i.s+1,Md=i=>i.side*5.2,x_=ns.filter(i=>i.s>110&&i.id!=="post-office"),y_=ns.map(i=>{let t=Ft(_d(i),Md(i));return[t.x,t.z]}),xd=(i,t)=>Math.max(0,Math.min(t,i));function bd(){let i=Math.PI*He,t=i*2,e=150,n=300,s=new Oe(i,t,e,n);s.rotateX(-Math.PI/2);let r=le({defines:{SOIL:""},uniforms:{uFresh:{value:wr(224)}},fpars:"uniform float uEnd, uFresh; "+yd+`const vec2 LP[12] = vec2[12](${y_.map(o=>`vec2(${o[0].toFixed(2)}, ${o[1].toFixed(2)})`).join(", ")});`,pars:Fu+"float gh(vec2 p){ float d = abs(road(p).x); float k = smoothstep(19., 44., d)*(1. - .75*uGlobe); return k*(2.2 + 1.7*sin(p.x*.11+1.7)*cos(p.y*.083) + 1.*sin(p.y*.17 + p.x*.05)); }",vert:"w.y = gh(w.xz); { float e = .4; wn = normalize(vec3(gh(w.xz - vec2(e, 0.)) - gh(w.xz + vec2(e, 0.)), 2.*e, gh(w.xz - vec2(0., e)) - gh(w.xz + vec2(0., e)))); }",frag:`
      vec2 rd = road(vFlat.xz); float x = rd.x*mix(1., .55, uGlobe), z = rd.y*1.12;
      float wide = mix(1., .16, smoothstep(110., 600., uFar)); vec3 k = texture(tN, vFlat.xz*.07*wide).rgb, k2 = texture(tN, vFlat.xz*.31*wide).rgb, k3 = texture(tN, vFlat.xz*.021*wide + .4).rgb; if (uGlobe > .001) { k = grain(.07*wide); k2 = grain(.31*wide); k3 = grain(.021*wide); } float ax = abs(x) + (k2.g - .5)*.34 + (k.b - .5)*.3;
      vec3 grass = mix(vec3(.62, .74, .34), vec3(.40, .60, .33), smoothstep(.35, .65, k.g)); grass = mix(grass, vec3(.78, .78, .38), smoothstep(.55, .75, k3.g)*.7); grass = mix(grass, vec3(.30, .52, .38), smoothstep(.62, .75, k2.b)*.35);
      vec3 clay = mix(vec3(.90, .69, .46), vec3(.80, .52, .35), smoothstep(.3, .75, k.g)); clay = mix(clay, vec3(.95, .80, .58), smoothstep(.55, .72, k2.g)*.5);
      float rut = exp(-pow((abs(x) - .85)/.24, 2.)); clay *= 1. - .10*rut*(.4 + k2.b);
      float rowz = z*.95 + floor(ax*2.6)*.5; float bl = floor(rowz); float jit = fract(sin(bl*12.98 + floor(x*1.4)*78.2)*43758.5); vec3 stone = mix(vec3(.93, .87, .75), vec3(.82, .76, .70), jit);
      float here = step(uEnd + (k2.g - .5)*3.4, rd.y); float way = step(ax, 2.35)*here, pave = step(ax, 3.2)*(1. - way)*here; vec3 base = mix(grass, stone, pave); base = mix(base, clay, way);
      float id = .1 + way*.05 + pave*(.03 + .014*mod(bl, 2.)); float lit = sunlit(vFlat, n); float wet = paintAt(vFlat, .0);
      vec3 c = wash(base, n, lit, 1.); c *= mix(vec3(1.), vec3(.80, .72, .74), smoothstep(.34, .0, ax - 3.2)*step(3.2, ax)*.7);
      // his own steps leave the ground a little wet
      if (uIsl < .999) { float L = land(vFlat.xz); if (L < 0.) discard; if (L < 2.6 + k.g*3.) c = mix(vec3(.47, .36, .29), c, smoothstep(.6, 2.6 + k.g*3., L)); }
      if (uBoard.z > 0.) { vec2 v = vFlat.xz - uBoard.xy; c = mix(c, 1. - (1. - c)*(1. - vec3(.80, .58, .20)), .95*uBoard.z*smoothstep(7.4, .6, length(v*vec2(.80, 1.)) + (k2.g - .5)*2.6)); }
      if (uDusk > .05) { float g = 0.; for (int i = 0; i < 12; i++) { vec2 v = vFlat.xz - LP[i]; float d = dot(v, v); if (d < 60.) g = max(g, smoothstep(7.2, .4, sqrt(d) + (k2.g - .5)*2.4)*lampOn(LP[i])); } c = mix(c, 1. - (1. - c)*(1. - vec3(.62, .44, .12)), g*.85*smoothstep(.05, .5, uDusk)); }
      // paint put down on the blank paper past the end of the road is fresh and bright, whatever the hour
      c = mix(c, mix(base*1.04, vec3(.66, .80, .40), .45)*(.88 + .24*k2.b), .74*(1. - way)*(1. - pave)*smoothstep(0., 7., uFresh - rd.y + (k.g - .5)*6.));
      put(c, wet, id, vec3(0., 1., 0.));`}),a=new Ut(s,r);return a.frustumCulled=!1,a.receive=!0,a.userData.reach=(o,l)=>{let u=t/n,c=xd(n/2-Math.ceil(o/u),n),d=xd(n/2+Math.ceil(l/u),n);s.setDrawRange(c*e*6,(d-c)*e*6)},a.userData.follow=o=>{a.position.set(0,0,Math.round(o/(t/n))*(t/n))},a}async function wd(i){let[t,e]=await Promise.all([jn("city.json"),jn("city-data.json")]),n=await Sr(e.join("")),s={},r=o=>`float K = floor(vC.a*255. + .5); vec3 base = vC.rgb; float lit = smoothstep(.02, .30, dot(n, uSun) + (cloud(vFlat, .4).x - .5)*.22)*sunlit(vFlat, n); float wet = paintAt(vFlat, uClimb); if (uLevel > -50.) wet = max(clamp((uLevel - vFlat.y)*.6 + (texture(tN, vec2(vFlat.x + vFlat.z, vFlat.y)*.12).g - .5)*1.6 + .5, 0., 1.), 0.);
      float id = uId + (K > .5 ? .035 : 0.); vec3 c;
      if (K < .5) { c = wash(mix(base, vec3(dot(base, vec3(.33))), -.18), n, lit, .8); }
      else if (K < 1.5) { vec3 k = cloud(vFlat, .22); vec3 gl = mix(vec3(.30, .46, .62), vec3(.62, .78, .86), smoothstep(.3, .75, k.x + vFlat.y*.02)); gl = mix(gl, vec3(.95, .74, .42), uDusk*smoothstep(.35, .5, fract(sin(dot(floor(vFlat*1.1), vec3(12.9, 78.2, 37.7)))*43758.5))); c = gl*mix(uShade, vec3(1.), .55 + .45*lit); c = 1. - (1. - c)*(.7 + .5*k.y); float up = clamp((uGlow - vFlat.y)*1.6, 0., 1.); c = mix(c, vec3(1., .86, .50)*(.86 + .22*k.x), up*.88); }
      else c = mix(base, vec3(1., .93, .74), .35)*(1. - .0*uDusk);
      c *= mix(.82, 1., smoothstep(-.1, 1.3, vFlat.y + (cloud(vFlat, .5).y - .5)*.8));
      put(c, wet, id, n);`,a=0;for(let o of ns){let l=t[o.id];if(!l)continue;let u=new de,c=new Int16Array(n,l.p,l.v*4);u.setAttribute("position",new ue(Float32Array.from({length:l.v*3},(x,g)=>c[(g/3|0)*4+g%3]/l.S),3));let d=new Int8Array(n,l.n,l.v*4);u.setAttribute("normal",new ue(Float32Array.from({length:l.v*3},(x,g)=>d[(g/3|0)*4+g%3]/127),3)),u.setAttribute("aC",new ue(new Uint8Array(n,l.c,l.v*4),4,!0)),u.setIndex(new ue(new Uint32Array(n,l.x,l.i),1));let m={value:.3+a%7*.08},h={value:o.id==="learning-tower"?.42:.3},v={value:-99},_={value:-9};a++;let p=le({defines:{KEEP:""},pars:"attribute vec4 aC; varying vec4 vC;",fpars:"varying vec4 vC; uniform float uId, uClimb, uLevel, uGlow;",vert:"vC = aC;",frag:r(),uniforms:{uId:m,uClimb:h,uLevel:v,uGlow:_}}),f=new be,M=Ft(o.s,o.side*o.off);f.add(new Ut(u,p));for(let x of l.tex){let g=new de;g.setAttribute("position",new Et(x.p,3)),g.setAttribute("normal",new Et(x.n,3)),g.setAttribute("uv",new Et(x.u,2));let T=await new Cs().loadAsync(x.img);T.colorSpace=Le,T.generateMipmaps=!0,T.anisotropy=4,f.add(new Ut(g,le({defines:{KEEP:""},side:Yt,pars:"varying vec2 vUv;",vert:"vUv = uv;",fpars:"varying vec2 vUv; uniform sampler2D tM; uniform float uClimb;",uniforms:{tM:{value:T},uClimb:h},frag:"vec4 t = texture(tM, vUv); if (t.a < .4) discard; put(mix(t.rgb, t.rgb*uShade, .25*(1. - uDusk)), paintAt(vFlat, uClimb), .93, n);"})))}f.scale.setScalar(Go),f.position.set(M.x,.04,M.z),f.rotation.y=M.head-o.side*.95,f.updateMatrixWorld(!0),i.add(f),s[o.id]={grp:f,st:o,x:M.x,z:M.z,yaw:M.head-o.side*.95,meta:l,uClimb:h,uLevel:v,uGlow:_}}return s}var Ou="attribute vec3 iPos; attribute vec4 iS; attribute vec3 iCol; attribute vec3 iN; varying vec3 vCol; varying vec2 vQ; varying vec2 vR2; varying float vId;";function Wo(i,{wet:t="paintAt(vFlat, .5)",uniforms:e={},fpars:n=""}={}){let s=new en;s.setAttribute("position",new Et([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),s.setAttribute("normal",new Et([0,0,1,0,0,1,0,0,1,0,0,1],3)),s.setIndex([0,1,2,0,2,3]);let r=(l,u,c)=>s.setAttribute(l,new ke(Float32Array.from(i.flatMap(c)),u));r("iPos",3,l=>l.p),r("iS",4,l=>[l.w,l.h,l.r,l.sw??.3]),r("iCol",3,l=>l.c),r("iN",3,l=>l.n),s.instanceCount=i.length;let a=le({side:Yt,uniforms:e,pars:Ou,fpars:"varying vec3 vCol; varying vec2 vQ; varying vec2 vR2; varying float vId; "+n,vert:`vec3 base = iPos; vec2 wd = windAt(base.xz); float t = uTime*1.3 + base.x*.7 + base.z*.5; base.xz += (wd*.9 + vec2(sin(t), cos(t*.8))*.035)*iS.w;
      vec2 q = position.xy*iS.xy; float r = iS.z + sin(t*1.1)*.05*iS.w; q = mat2(cos(r), sin(r), -sin(r), cos(r))*q; vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
      w = vec4(base + lay(base, R*q.x + Up*q.y), 1.); wn = normalize(iN); vCol = iCol; vQ = position.xy; vR2 = fract(iPos.xz*7.13 + iPos.yx*3.7); vId = .2 + .06*fract(iPos.x*3.1 + iPos.z*1.7);`,shadowFrag:"float e = length(vQ) + (texture(tN, vQ*.21 + vR2).b - .5)*1.0; if (e > .82) discard;",frag:`float e = length(vQ) + (texture(tN, vQ*.21 + vR2).b - .5)*1.0 + (texture(tN, vQ*.6 + vR2).g - .5)*.35; if (e > .82) discard;
      float lit = smoothstep(-.25, .45, dot(n*(gl_FrontFacing ? 1. : -1.), uSun) + (texture(tN, vQ*.17 + vR2.yx).g - .5)*.9); lit *= mix(1., sunlit(vFlat, uSun), .55); vec3 c = wash(vCol, vec3(0., 1., 0.), lit, 1.2); put(c, ${t}, vId, vec3(0., 1., 0.));`}),o=new Ut(s,a);return o.frustumCulled=!1,o}var va=i=>{let t=new Rt(i);return t.convertLinearToSRGB(),[t.r,t.g,t.b]};function Er(i,t,e,{sway:n=0,vary:s=.8}={}){let r=0;i=i.map(c=>c.index?c.toNonIndexed():c),i.forEach(c=>r+=c.attributes.position.count);let a=new Float32Array(r*3),o=new Float32Array(r*3),l=0;for(let c of i)a.set(c.attributes.position.array,l),o.set(c.attributes.normal.array,l),l+=c.attributes.position.count*3;let u=new de;return u.setAttribute("position",new ue(a,3)),u.setAttribute("normal",new ue(o,3)),new Ut(u,__(t,e,s))}var __=(i,t,e=.8,n=Yt)=>{let s={value:new D(...va(i))},r=le({side:n,uniforms:{uCol:s,uId:{value:t}},fpars:"uniform vec3 uCol; uniform float uId;",frag:`float lit = smoothstep(.0, .3, dot(n, uSun) + (cloud(vFlat, .6).x - .5)*.25)*sunlit(vFlat, n); put(wash(uCol, n, lit, ${e.toFixed(2)}), paintAt(vFlat, .4), uId, n);`});return r.userData.col=s,r},Wn=Ft(129,-28);function Sd(i,t){let e=[],n=[],s=[],r=[],a=[],o=[],l=(g,T,b=8)=>Math.hypot(g-Wn.x,T-Wn.z)<13||ns.some(A=>{let C=Ft(A.s,A.side*A.off);return Math.hypot(g-C.x,T-C.z)<b}),u=(g,T,b,A=6)=>{let C=new Ts(g.map(R=>new D(...R))),S=new vr(C,8,1,A),y=S.attributes.position;for(let R=0;R<=8;R++){let L=C.getPointAt(R/8),I=(T+(b-T)*(R/8))*(.9+Tt()*.2);for(let U=0;U<=A;U++){let W=R*(A+1)+U;y.setXYZ(W,L.x+(y.getX(W)-L.x)*I,L.y+(y.getY(W)-L.y)*I,L.z+(y.getZ(W)-L.z)*I)}}return S},c=["#7fa04a","#5f8f4a","#93ad4c","#4f7f52","#a9b355"],d=(g,T,b,A=c,C=1)=>{let S=Mi(g,T),y=(Tt()-.5)*.5,R=[g+y,S+b*.62,T+(Tt()-.5)*.4];n.push(u([[g,S-.1,T],[g+y*.2,S+b*.3,T],R],b*.035,b*.018));for(let I=0;I<3;I++){let U=Tt()*6.28;n.push(u([[g+y*.5,S+b*(.36+I*.06),T],[g+y+Math.cos(U)*b*.12,S+b*.55,T+Math.sin(U)*b*.12],[g+y+Math.cos(U)*b*.24,S+b*.7,T+Math.sin(U)*b*.24]],b*.016,b*.006,4))}let L=t?20:34;for(let I=0;I<L;I++){let U=Tt()*6.28,W=Math.acos(1-1.7*Tt()),G=.55+.45*Math.cbrt(Tt()),Q=Math.sin(W)*Math.cos(U),X=Math.cos(W),at=Math.sin(W)*Math.sin(U),K=b*(.1+Tt()*.09);e.push({p:[R[0]+Q*G*b*.33*C,R[1]+b*.08+X*G*b*.27,R[2]+at*G*b*.33*C],w:K*1.25,h:K,r:Tt()*6.28,c:va(Tr(A)),n:[Q,X+.25,at],sw:.5})}},m=(g,T,b)=>{let A=Mi(g,T),C=Tt()*6.28,S=Math.cos(C)*b*.16,y=Math.sin(C)*b*.16,R=[g+S,A+b,T+y];n.push(u([[g,A-.1,T],[g+S*.15,A+b*.4,T+y*.15],[g+S*.6,A+b*.8,T+y*.6],R],b*.032,b*.018));let L=11;for(let I=0;I<L;I++){let U=I/L*6.28+Tt()*.4,W=b*(.4+Tt()*.1),G=.1+Tt()*.22,Q=[Math.cos(U),Math.sin(U)],X=[],at=9;for(let wt=0;wt<=at;wt++){let Y=wt/at;X.push(new D(R[0]+Q[0]*W*Y,R[1]+b*G*Math.sin(Y*2)*.9-b*.3*Y*Y,R[2]+Q[1]*W*Y))}let K=[],rt=[];for(let wt=0;wt<at;wt++)for(let Y of[-1,1]){let it=X[wt],_t=X[wt+1],ct=W*.23*Math.sin(Math.PI*Math.min(1,(wt+.6)/at)**.7)+.03,At=[it.x-Q[1]*Y*ct+Q[0]*ct*.5,it.y-ct*.45,it.z+Q[0]*Y*ct+Q[1]*ct*.5],Pt=Y>0?[it.x,it.y,it.z,_t.x,_t.y,_t.z,...At]:[it.x,it.y,it.z,...At,_t.x,_t.y,_t.z];K.push(...Pt);for(let Ht=0;Ht<3;Ht++)rt.push(Q[0]*.3-Q[1]*Y*.5,.8,Q[1]*.3+Q[0]*Y*.5)}let mt=new de;mt.setAttribute("position",new Et(K,3)),mt.setAttribute("normal",new Et(rt,3)),o.push(mt)}},h=(g,T,b,A=c)=>{let C=Mi(g,T);for(let S=0;S<9;S++){let y=Tt()*6.28,R=Math.cos(y)*Tt(),L=Math.sin(y)*Tt(),I=Tt();e.push({p:[g+R*b,C+b*.25+I*b*.55,T+L*b],w:b*(.45+Tt()*.3),h:b*(.35+Tt()*.25),r:Tt()*6.28,c:va(Tr(A)),n:[R,I+.3,L],sw:.35})}},v=["#e58a92","#d96f86","#efb0a4","#c95f7d"],_=["#e8b23f","#d99a3a","#c7a845"],p=(g,T,b,...A)=>{let C=Ft(T,b);l(C.x,C.z,9)||g(C.x,C.z,...A)};for(let[g,T,b]of[[8,-13,6.4],[10.5,-16.5,7.2],[13,12,6.6],[30,-22,7.2],[33,-19,6],[24,17,6.8],[44,20,6.4],[2,11,6.2]])p(m,g,T,b);for(let[g,T,b,A]of[[59.5,-10.5,4.8,v],[61,24,5.6,c],[59.5,-14,5.2,c],[79,-17,5,_],[93,20,5.6,c],[108,-10,5,_],[110.5,-13.5,5.8,c],[111,11,5,v],[128,19,5.4,c],[142,18,5.2,c],[158,10,5,v],[160,13.5,5.8,c],[159,-12,5.2,_],[177,-20,5.4,c],[191,20,5.4,c],[208,-10,5,c],[211,12,5.2,v]])p(d,g,T,b,A);for(let g=0;g<(t?34:60);g++){let T=-10+Tt()*230,b=Tt()<.5?-1:1,A=26+Tt()*26;p(d,T,b*A,3.8+Tt()*2.6)}for(let g=0;g<(t?34:64);g++){let T=-6+Tt()*224,b=Tt()<.5?-1:1,A=4.6+Tt()*Tt()*9;p(h,T,b*A,.35+Tt()*.45,Tt()<.2?v:c)}let f=["#e0607a","#f2c14e","#fbf4e4","#8f7fd0","#ef8a5a"];for(let g=0;g<(t?620:1300);g++){let T=Math.floor(Tt()*58)*3.9-6,b=T+(Tt()-.5)*3.4,A=Math.sin(T*7.7)<0?-1:1,C=3.5+(Math.sin(T*3.1)*.5+.5)*6+Tt()*2.6,S=Ft(b,A*C);if(l(S.x,S.z,6.5))continue;let y=.045+Tt()*.05;e.push({p:[S.x,.24+Tt()*.22,S.z],w:y,h:y,r:Tt()*6,c:va(f[Math.floor((Math.sin(T*.9)*.5+.5)*2.2+Tt()*2.7)%5]),n:[0,1,0],sw:.8})}for(let g of x_){let{x:T,z:b,head:A}=Ft(_d(g),Md(g)),C=-Math.cos(A)*g.side,S=Math.sin(A)*g.side;s.push(u([[T,0,b],[T,1.7,b],[T,3.6,b],[T+C*.25,4.25,b+S*.25],[T+C*.8,4.3,b+S*.8]],.08,.045,6));let y=new Do(.3,.25,10);y.translate(T+C*.8,4.22,b+S*.8),s.push(y);let R=new gr(.12,8,6);R.translate(T+C*.8,4.06,b+S*.8),r.push(R)}for(let g=0;g<200;g++){let T=-5+Tt()*215,b=Tt()<.5?-1:1,A=Tt()<.35?Tt()*2.2:3.4+Tt()*12,{x:C,z:S}=Ft(T,b*A);if(l(C,S,7))continue;let y=A<2.3?.03+Tt()*.05:.08+Tt()*.24,R=new yi(y,1);R.scale(1.2+Tt()*.5,.6+Tt()*.3,1),R.rotateY(Tt()*6),R.translate(C,y*.25,S),a.push(R)}let M={};for(let[g,T]of[[n,0],[o,1]])for(let b of g){b.computeBoundingBox();let A=Math.floor((b.boundingBox.min.z+b.boundingBox.max.z)/2/26);(M[A]??=[[],[]])[T].push(b)}let x=Object.entries(M).map(([g,[T,b]])=>{let A=new be;return T.length&&A.add(Er(T,"#8a6248",.27)),b.length&&A.add(Er(b,"#6d9a4c",.23,{vary:1.2})),i.add(A),[A,g*26+26,g*26]});return i.add(Er(s,"#3d3a52",.95)),i.add(new Ut(Er(r,"#ffe9b0",.97).geometry,le({frag:"float on = lampOn(vFlat.xz); put(mix(vec3(.80, .78, .74), vec3(1., .93, .66), on), max(paintAt(vFlat, .4), on), .97, n);",fpars:yd}))),i.add(Er(a,"#a99a94",.19)),i.add(Wo(e)),i.add(M_(t),!1),x}function Ed(i,t){let e=[],n=He,s=Ft(0),r=t?420:760,a=new D,o=new D,l=new D,u=new D,c=["#7fa04a","#5f8f4a","#93ad4c","#4f7f52","#6f9a48","#a9b355"],d=["#e58a92","#e8b23f","#d96f86"],m=["#e0607a","#f2c14e","#fbf4e4","#8f7fd0"],h=(_,p)=>{let f=Math.atan2(_.z,_.y)*n+s.z,M=Math.atan2(_.x,Math.hypot(_.y,_.z))*n;return[M,p+.25*Mi(M,f),f]},v=[[18,-128],[27,-62]];for(let _=0;_<r;_++){let p=1-2*(_+.5)/r,f=Math.sqrt(1-p*p),M=_*2.39996+Tt()*.5;a.set(p,Math.cos(M)*f,Math.sin(M)*f);let[x,,g]=h(a,0),T=Nu(x,g);if(Math.abs(T.d)<21||v.some(R=>Math.hypot(x-R[0],g-R[1])<15)||Math.hypot(x-s.x,g-s.z)<48)continue;o.set(-a.y,a.x,0).normalize(),l.crossVectors(a,o);let b=Math.sin(a.y*5+1)*Math.cos(a.z*6+a.x*4)>-.25,A=Tt()<.07?d:c,C=b?3.4+Tt()*2.8:0,S=Tr(A),y=(R,L,I,U,W,G)=>{u.copy(a).addScaledVector(o,R/n).addScaledVector(l,L/n).normalize(),e.push({p:h(u,I),w:U,h:U*.8,r:Tt()*6.28,c:va(W),n:G,sw:.2})};if(b)for(let R=0;R<(t?9:14);R++){let L=Tt()*6.28,I=Tt(),U=C*.36*Math.sqrt(1-I*I*.8);y(Math.cos(L)*U,Math.sin(L)*U,C*(.28+I*.62),C*(.17+Tt()*.09),Tt()<.6?S:Tr(A),[Math.cos(L)*.6,.4+I,Math.sin(L)*.6])}else for(let R=0;R<7;R++){let L=Tt()*6.28,I=1+Tt()*4.5,U=Tt()<.55;y(Math.cos(L)*I,Math.sin(L)*I,U?.5:.35,U?.7+Tt()*.7:.28+Tt()*.2,Tr(U?c:m),[0,1,0])}}return i.add(Wo(e))}function M_(i){let t=new en,e=[],n=[],s=[],r=6;for(let c=0;c<r;c++){let d=c/r*6.28+.4,m=Math.cos(d)*.16,h=Math.sin(d)*.16,v=.26+c%3*.09,_=.022,p=-Math.sin(d)*_,f=Math.cos(d)*_,M=[Math.cos(d)*.04,0,Math.sin(d)*.04],x=[M[0]+m*.35,v*.6,M[2]+h*.35],g=[M[0]+m,v,M[2]+h],T=[[M[0]-p,0,M[2]-f],[M[0]+p,0,M[2]+f],[x[0]+p*.8,x[1],x[2]+f*.8],[x[0]-p*.8,x[1],x[2]-f*.8],g];for(let b of[0,1,2,0,2,3,3,2,4])e.push(...T[b]),n.push(0,1,0)}t.setAttribute("position",new Et(e,3)),t.setAttribute("normal",new Et(n,3));let a=[],o=i?6500:15e3;for(let c=0;c<o;c++){let d=-8+Tt()*222,m=Tt()<.5?-1:1,h=3.2+Tt()*Tt()*17;if(Math.sin(d*1.1)*Math.cos(h*1.1+d*.7)<.05&&h>4)continue;let _=Ft(d,m*h);a.push(_.x,_.z,.6+Tt()*.9+(h<4?.3:0),Tt())}t.setAttribute("iG",new ke(Float32Array.from(a),4)),t.instanceCount=a.length/4;let l=le({side:Yt,pars:"attribute vec4 iG; varying float vR1; varying float vH;",fpars:"varying float vR1; varying float vH;",vert:"float a = iG.w*6.28; mat2 ro = mat2(cos(a), sin(a), -sin(a), cos(a)); vec3 p = position*iG.z; p.xz = ro*p.xz; float hh = p.y*p.y*2.4; vec2 wd = windAt(iG.xy); float t = uTime*1.6 + iG.x + iG.y*.6; p.xz += (wd*2.2 + vec2(sin(t), cos(t*.7))*.09)*hh; p.y -= dot(wd, wd)*hh*.8; w = vec4(p + vec3(iG.x, 0., iG.y), 1.); wn = vec3(0., 1., 0.); vR1 = iG.w; vH = position.y;",frag:"vec3 b = mix(vec3(.36, .56, .28), vec3(.66, .76, .32), vR1); b = mix(b*.86, b, smoothstep(0., .3, vH)); put(wash(b, vec3(0.,1.,0.), sunlit(vFlat, vec3(0.,1.,0.)), 1.), paintAt(vFlat, .3), .22, vec3(0.,1.,0.));"}),u=new Ut(t,l);return u.frustumCulled=!1,u}function Td(i,t=4.35){let e=[],n=[];for(let s of[...ns,v_]){if(!s.big)continue;let r=s.s-6.5,{x:a,z:o,head:l}=Ft(r,s.side*t),u=document.createElement("canvas");u.width=768,u.height=440;let c=u.getContext("2d");c.fillStyle="#fffaf0",c.fillRect(0,0,768,440),c.fillStyle="#28233c",c.textAlign="center",c.textBaseline="middle";let d=150;for(c.font=`700 ${d}px WalkHand`;c.measureText(s.big).width>690;)c.font=`700 ${d-=6}px WalkHand`;c.fillText(s.big,384,160),c.strokeStyle="#d9543f",c.lineWidth=8,c.lineCap="round",c.beginPath(),c.moveTo(150,246),c.bezierCurveTo(300,234,470,256,618,240),c.stroke(),c.font="700 50px WalkHand";let m=s.small.split(" "),h=[""];for(let g of m){let T=(h.at(-1)+" "+g).trim();c.measureText(T).width>660?h.push(g):h[h.length-1]=T}h.forEach((g,T)=>c.fillText(g,384,306+T*56+(h.length===1?18:0)));let v=new _n(u);v.colorSpace=Le,v.anisotropy=8;let _=new Ut(new Oe(2.5,1.43,14,8),le({side:Yt,pars:"varying vec2 vUv;",vert:"vUv = uv;",fpars:"varying vec2 vUv; uniform sampler2D tM; uniform float uT;",uniforms:{tM:{value:v},uT:Ue},frag:`put(texture(tM, vUv).rgb*mix(uShade*1.15, vec3(1.), .8), ${s.wet??"paintAt(vFlat, .25)"}, .99, vec3(0., 0., 1.));`})),p=new be;p.position.set(a,0,o);let f=l-s.side*.34;p.rotation.y=f,_.position.set(0,2.55,.13),p.add(_);let M=_.clone();M.rotation.y=Math.PI,M.position.z=-.1,p.add(M),i.add(p),n.push({st:s,grp:p,sheet:_,s:r});for(let g of[-.95,.95]){let T=new ri(.055,.07,3.2,7);T.translate(g,1.55,0),T.rotateY(f),T.translate(a,0,o),e.push(T)}let x=new tn(2.72,1.64,.07);x.translate(0,2.55,.02),x.rotateY(f),x.translate(a,0,o),e.push(x)}return i.add(Er(e,"#9a6a48",.91)),n}var xa=new D;function Xn(i,t,e,n,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;xa.copy(t),xa[n]=0,xa.normalize();let u=.5*a/(a+o),c=1-xa.angleTo(i)/l;return Math.sign(xa[e])===1?c*u:o/(a+o)+u+u*(1-c)}var ya=class extends tn{constructor(t=1,e=1,n=1,s=2,r=.1){if(s=s*2+1,r=Math.min(t/2,e/2,n/2,r),super(1,1,1,s,s,s),s===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let o=new D,l=new D,u=new D(t,e,n).divideScalar(2).subScalar(r),c=this.attributes.position.array,d=this.attributes.normal.array,m=this.attributes.uv.array,h=c.length/6,v=new D,_=.5/s;for(let p=0,f=0;p<c.length;p+=3,f+=2)switch(o.fromArray(c,p),l.copy(o),l.x-=Math.sign(l.x)*_,l.y-=Math.sign(l.y)*_,l.z-=Math.sign(l.z)*_,l.normalize(),c[p+0]=u.x*Math.sign(o.x)+l.x*r,c[p+1]=u.y*Math.sign(o.y)+l.y*r,c[p+2]=u.z*Math.sign(o.z)+l.z*r,d[p+0]=l.x,d[p+1]=l.y,d[p+2]=l.z,Math.floor(p/h)){case 0:v.set(1,0,0),m[f+0]=Xn(v,l,"z","y",r,n),m[f+1]=1-Xn(v,l,"y","z",r,e);break;case 1:v.set(-1,0,0),m[f+0]=1-Xn(v,l,"z","y",r,n),m[f+1]=1-Xn(v,l,"y","z",r,e);break;case 2:v.set(0,1,0),m[f+0]=1-Xn(v,l,"x","z",r,t),m[f+1]=Xn(v,l,"z","x",r,n);break;case 3:v.set(0,-1,0),m[f+0]=1-Xn(v,l,"x","z",r,t),m[f+1]=1-Xn(v,l,"z","x",r,n);break;case 4:v.set(0,0,1),m[f+0]=1-Xn(v,l,"x","y",r,t),m[f+1]=1-Xn(v,l,"y","x",r,e);break;case 5:v.set(0,0,-1),m[f+0]=Xn(v,l,"x","y",r,t),m[f+1]=1-Xn(v,l,"y","x",r,e);break}}};var b_=2.5,Rr=b_/17.25,Ar=[{suit:"male_casualsuit04",cols:["#4f86bd","#34486e"],bag:"#d8492f"},{suit:"male_casualsuit03",cols:["#a9c8ea","#6f6a66"],bag:"#7a4a33"},{suit:"male_casualsuit02",cols:["#5b4a44","#e2cba2"],bag:"#8a5632"},{suit:"male_casualsuit05",cols:["#efe8da","#6f8052","#efe8da","#3a3a44"],bag:null},{suit:"male_casualsuit05",cols:["#fbf6ea","#2f3a5c","#fbf6ea","#2a3354"],bag:null}],Xo=i=>{let t=new Rt(i).convertLinearToSRGB();return new D(t.r,t.g,t.b)};async function Ad(){let i=await jn("man.json"),t=await Sr(i.data),e=i.bones.length,n=i.bones.map(L=>{let I=new ca;return I.name=L.name,I}),s=Object.fromEntries(i.bones.map((L,I)=>[L.name,I]));i.bones.forEach((L,I)=>{let U=new D(...L.head);L.parent&&(n[s[L.parent]].add(n[I]),U.sub(new D(...i.bones[s[L.parent]].head))),n[I].position.copy(U)});let r=new be,a=new be;r.add(a),a.add(n[0]),a.updateMatrixWorld(!0);let o=new Co(n),l=n[0].position.y,u=await new Cs().loadAsync(za("crease.png"));u.colorSpace=Le;let c=await new Cs().loadAsync(za("hair.png"));c.colorSpace=Le;let d={};for(let L of i.parts){let I=new de,U=new Int16Array(t,L.p,L.v*3),W=new Int16Array(t,L.n,L.v*3);I.setAttribute("position",new ue(Float32Array.from(U,G=>G/1e3),3)),I.setAttribute("normal",new ue(Float32Array.from(W,G=>G/32767),3)),I.setAttribute("skinIndex",new ue(new Uint16Array(new Uint8Array(t,L.si,L.v*4)),4)),I.setAttribute("skinWeight",new ue(new Uint8Array(t,L.sw,L.v*4),4,!0)),I.setAttribute("aE",new ue(new Uint8Array(t,L.e,L.v*4),4,!0)),L.u!==null&&I.setAttribute("uv",new ue(new Uint16Array(t,L.u,L.v*2),2,!0)),I.setIndex(new ue(new Uint16Array(t,L.x,L.i),1)),d[L.name]=I}let m=(L,I)=>le({side:Yt,defines:{GARMENT:1,RIDER:1},pars:"attribute vec4 aE; varying vec3 vRest; varying float vComp; varying float vBack;",fpars:"varying vec3 vRest; varying float vComp; varying float vBack; uniform vec3 uC[4]; uniform sampler2D tCrease; uniform float uCut, uDir, uId;",vert:"vRest = position; vComp = aE.x*255.; vBack = smoothstep(.35, -.25, normal.z);",uniforms:{uC:{value:[0,1,2,3].map(U=>Xo(L[Math.min(U,L.length-1)]))},tCrease:{value:u},uCut:{value:99},uDir:{value:I},uId:{value:.7+I*.01}},shadowFrag:"if ((vRest.y - uCut)*uDir > 0.) discard;",frag:`float edge = vRest.y + (texture(tN, vRest.xy*.09).g - .5)*3.; if ((edge - uCut)*uDir > 0.) discard; float top = floor(vComp + .5)*.5; vec3 base = uC[int(clamp(vComp + .5, 0., 3.))];
      vec2 cz = texture(tCrease, vec2((vRest.x + 5.6)/11.2, (vRest.y + 8.3)/15.4)).rg*(.35 + .65*vBack); float lit = smoothstep(-.02, .22, dot(n, uSun) + (texture(tN, vRest.xy*.08).g - .5)*.35)*mix(1., sunlit(vFlat + uSun*.12, n), .7); lit *= 1. - cz.r*.8; vec3 c = wash(base, n, lit, .35); c = mix(c, 1. - (1. - base)*.45, cz.g*lit*.6);
      c *= mix(vec3(.62, .55, .72), vec3(1.), smoothstep(.0, .7, abs((edge - uCut)*uDir))); put(c, 1., uId + top*.03, n);`}),h=(L,I,U={})=>le({side:Yt,defines:{RIDER:1},uniforms:{uCol:{value:Xo(L)},uId:{value:I},tM:{value:c}},pars:"varying vec2 vUv;",vert:U.hair?"vUv = uv;":"vUv = vec2(0.);",fpars:"varying vec2 vUv; uniform vec3 uCol; uniform float uId; uniform sampler2D tM;",shadowFrag:U.hair?"if (texture(tM, vUv).a < .4) discard;":"",frag:`${U.hair?"vec4 h = texture(tM, vUv); if (h.a < .4) discard;":""} float lit = smoothstep(-.05, .3, dot(n, uSun) + (cloud(vFlat - uMan, .5).x - .5)*.3)*mix(1., sunlit(vFlat + uSun*.12, n), .7); vec3 c = wash(uCol, n, lit, .4); ${U.hair?"c *= .8 + .6*h.r;":""} put(c, 1., uId, n);`}),v=(L,I)=>{let U=new Ro(L,I);return U.bind(o,new $t),U.bindMode="attached",U.frustumCulled=!1,a.add(U),U};v(d.body,h("#b9734a",.8)),v(d.hair,h("#2f2230",.84,{hair:!0})),v(d.shoes,h("#4a3a3a",.86));let _=Ar.map(L=>v(d[L.suit],m(L.cols,1))),p=new be,f=h(Ar[0].bag,.9),M=h("#8a2f2a",.92),x=new Ut(new ya(3,3.6,1.35,5,.6),f);x.position.set(0,-.6,-1.75);let g=new Ut(new ya(2.1,1.35,.6,4,.28),h("#c23f2b",.905));g.position.set(0,-1.35,-2.5),p.add(x,g);for(let L of[-1,1])p.add(new Ut(new vr(new Ts([[.8,.9,-1.2],[.95,1.75,-.4],[1.05,1.5,.6],[1.1,.2,.95],[1,-1.9,.4],[.9,-2.2,-1.1]].map(([I,U,W])=>new D(I*L,U,W))),30,.17,6),M));n[s.Spine1].add(p),a.position.y=i.rigY,r.scale.setScalar(Rr);let T=new Int16Array(t,i.gait,i.N*e*4),b=new Int16Array(t,i.stand,e*4),A=new Xe,C=new Xe,S=new Xe,y={y:0,v:0,r:0,rv:0,last:0},R=Math.max(...i.low);return{root:r,rig:a,bones:n,stride:i.stride*Rr,pose(L,I){let U=(L%1+1)%1*i.N,W=Math.floor(U)%i.N,G=(W+1)%i.N,Q=U-Math.floor(U);for(let K=0;K<e;K++){let rt=(W*e+K)*4,mt=(G*e+K)*4,wt=K*4;A.set(T[rt],T[rt+1],T[rt+2],T[rt+3]).normalize(),C.set(T[mt],T[mt+1],T[mt+2],T[mt+3]).normalize(),A.slerp(C,Q),S.set(b[wt],b[wt+1],b[wt+2],b[wt+3]).normalize(),S.slerp(A,I),n[K].quaternion.copy(S)}let X=i.hip[W]+(i.hip[G]-i.hip[W])*Q;n[0].position.y=l*0+i.standY+(X-i.standY)*I;let at=i.low[W]+(i.low[G]-i.low[W])*Q;a.position.y=i.rigY-(at+.92)*I*.9},spring(L,I,U){let W=Math.max(1,Math.round(L/.008));for(let G=0;G<W;G++){let Q=L/W;y.v+=(-190*(y.y-I)-13*y.v)*Q,y.y+=y.v*Q,y.rv+=(-120*(y.r-U)-11*y.rv)*Q,y.r+=y.rv*Q}p.position.y=(y.y-I)*1.6,p.rotation.x=Ve.clamp(y.r,-.25,.25)+.02},dress(L){let I=Math.min(Ar.length-1,Math.floor(L)),U=L-I,W=-9.5+18.5*U;_.forEach((K,rt)=>{let mt=rt===I||rt===I+1&&U>.004;if(K.visible=mt,!mt)return;let wt=K.material.uniforms;wt.uDir.value=rt===I?-1:1,wt.uId.value=rt===I?.7:.73,wt.uCut.value=U<=.004?-99:W});let G=Ar[I],Q=Ar[Math.min(I+1,Ar.length-1)],X=Ve.smoothstep(U,.55,.9);f.uniforms.uCol.value.copy(Xo(G.bag||Q.bag||"#8a5632")).lerp(Xo(Q.bag||G.bag||"#8a5632"),X);let at=(G.bag?1-X:0)+(Q.bag?X:0);p.visible=at>.02,p.scale.setScalar(Math.max(.02,at))}}}var Rd=77,se=()=>(Rd=Rd*16807%2147483647)/2147483647,Cd=Ve.clamp,F1=Ve.smoothstep,qo=i=>{let t=new Rt(i).convertLinearToSRGB();return[t.r,t.g,t.b]},bi=(i,t,e,n=[])=>{let s=new en,r=i.index?i.toNonIndexed():i;for(let a of["position","normal","uv",...n])r.attributes[a]&&s.setAttribute(a,r.attributes[a]);for(let[a,o,l]of e)s.setAttribute(a,new ke(Float32Array.from(t.flatMap(l)),o));return s.instanceCount=t.length,s},is="mat3 rot(vec3 a, float r){ a = normalize(a); float c = cos(r), s = sin(r), k = 1. - c; return mat3(c+a.x*a.x*k, a.y*a.x*k+a.z*s, a.z*a.x*k-a.y*s, a.x*a.y*k-a.z*s, c+a.y*a.y*k, a.z*a.y*k+a.x*s, a.x*a.z*k+a.y*s, a.y*a.z*k-a.x*s, c+a.z*a.z*k); }",_a="float ease(float k){ return k*k*(3. - 2.*k); }";function Bi(i,t,e="paintAt(vFlat, .4)",n={}){let s=[],r=[],a=[];for(let[l,u,c,d,m,h,v,_=0,p=0]of i){let f=new tn(l,u,c).toNonIndexed();f.rotateX(p),f.rotateY(_),f.translate(d,m,h),s.push(...f.attributes.position.array),r.push(...f.attributes.normal.array);let M=qo(v);for(let x=0;x<f.attributes.position.count;x++)a.push(...M)}let o=new de;return o.setAttribute("position",new Et(s,3)),o.setAttribute("normal",new Et(r,3)),o.setAttribute("aC",new Et(a,3)),new Ut(o,le({side:Yt,uniforms:n,pars:"attribute vec3 aC; varying vec3 vC;",fpars:`varying vec3 vC; ${n.uT?"uniform float uT;":""}`,vert:"vC = aC;",frag:`float lit = smoothstep(.0, .3, dot(n, uSun) + (cloud(vFlat, .6).x - .5)*.25)*sunlit(vFlat, n); put(wash(vC, n, lit, .7), ${e}, ${t.toFixed(3)} + .03*fract(dot(vC, vec3(3.1, 7.7, 5.3))), n);`}))}var Cr=(i,t,e,n=0,s=0)=>{let r=Ft(t,e);return i.position.set(r.x,n,r.z),i.rotation.y=r.head+s,i},ku=(i,t,e)=>{let n=document.createElement("canvas");n.width=i,n.height=t,e(n.getContext("2d"),i,t);let s=new _n(n);return s.colorSpace=Le,s.anisotropy=4,s};function Pd(i,t,e){let n=(h,v,_)=>{let p=Ft(h,v);return new D(p.x,_,p.z)},s=[],r=(h,v,_)=>(h.traverse(p=>{p.frustumCulled=!1}),i.add(h),s.push([h,v,_]),h);{let h=new ri(.4,.4,.125,16),v=[];for(let p=0;p<100;p++){let f=p%10,M=Math.floor(p/10),x=Ft(84.2+f%5*1.12+(f>4?.5:0),(f>4?-7.4:-6.1)+(e?1.1:0));v.push({p:[x.x+(se()-.5)*.09,.07+M*.128,x.z+(se()-.5)*.09],t:27.5+M*.19+f*.021+se()*.03,r:se()*6.28,a:se()})}let _=le({uniforms:{uT:Ue},pars:`attribute vec4 iP, iA; varying float vR; varying vec3 vL; uniform float uT; ${is}`,fpars:"varying float vR; varying vec3 vL;",vert:"float T = sqrt(2.*11./9.8), t = uT - iP.w, y = t < 0. ? 11. - 4.9*max(t + T, 0.)*max(t + T, 0.) : .16*abs(sin(t*13.))*exp(-t*7.); float see = step(-T, t); float sp = t < 0. ? t*(3. + 4.*iA.y) : .10*sin(t*24.)*exp(-t*7.); mat3 Q = rot(vec3(cos(iA.x), 0., sin(iA.x)), sp); w = vec4(iP.xyz + vec3(0., y, 0.) + Q*(position*see), 1.); if (see < .5) w.y = -60.; wn = Q*normal; vR = iA.y; vL = position;",frag:"vec3 b = mix(vec3(.97, .76, .26), vec3(.88, .58, .17), smoothstep(.27, .31, length(vL.xz))*step(.055, abs(vL.y))*.55 + .25*vR); float lit = smoothstep(-.05, .3, dot(n, uSun)); vec3 c = wash(b, n, lit, .5); c = mix(c, vec3(1., .96, .78), smoothstep(.80, .95, dot(n, normalize(uSun + vec3(0., 0., .6))))*.7); put(c, max(paintAt(vFlat, .1), .7), .52 + .04*vR, n);"});r(new Ut(bi(h,v,[["iP",4,p=>[...p.p,p.t]],["iA",4,p=>[p.r,p.a,0,0]]]),_),40,98)}{let h=new Oe(.62,.44,6,1);h.rotateX(-Math.PI/2);let v=Ft(100,9.2),_=["#c4452e","#2f6f9e","#e0a030","#4f8a57","#7a5aa6","#d9688e"],p=[];for(let M=0;M<34;M++){let x=Ft(102+se()*6,4.3+se()*4);p.push({a:[v.x+(se()-.5)*1.6,1.4+se()*1.6,v.z+(se()-.5)*1.6],b:[x.x,.3,x.z],t:30+M/34*1.5,r:se()*6.28,c:qo(_[M%6]),o:[(se()-.5)*7,3+se()*3.4,(se()-.5)*7]})}let f=le({side:Yt,uniforms:{uT:Ue},pars:`attribute vec4 iA, iB; attribute vec3 iC, iO; varying vec3 vC; varying vec2 vU; varying float vTop; uniform float uT; ${is}${_a}`,fpars:"varying vec3 vC; varying vec2 vU; varying float vTop;",vert:"float k = clamp((uT - iA.w)/2.1, 0., 1.), e = ease(k), air = 4.*k*(1. - k), s = smoothstep(0., .10, k); vec3 c = mix(iA.xyz, iB.xyz, e) + iO*air*.8; float fl = mix(.20, .28 + .75*sin(uT*17. + iB.w*5.), smoothstep(0., .25, air)); vec3 q = position; float sx = sign(q.x); q.y += abs(q.x)*sin(fl); q.x = q.x*cos(fl); mat3 Q = rot(vec3(0., 1., 0.), iB.w + e*2.)*rot(vec3(1., 0., 0.), -.5*air); w = vec4(c + Q*(q*1.25*s), 1.); if (k <= 0.) w.y = -60.; wn = Q*normalize(vec3(-sx*sin(fl), cos(fl), 0.)); vC = iC; vU = uv;",frag:"bool page = gl_FrontFacing; vec3 b = page ? vec3(.985, .97, .92) : vC; if (page) { b = mix(b, vec3(.52, .50, .60), .5*step(.62, fract(vU.y*7.))*step(.07, abs(vU.x - .5))*step(abs(vU.x - .5), .42)); b *= 1. - .35*smoothstep(.035, .0, abs(vU.x - .5)); } float lit = smoothstep(-.2, .3, dot(n, uSun)); put(wash(b, n, lit, .3), 1., page ? .56 : .59, n);"});r(new Ut(bi(h,p,[["iA",4,M=>[...M.a,M.t]],["iB",4,M=>[...M.b,M.r]],["iC",3,M=>M.c],["iO",3,M=>M.o]]),f),60,116)}let a=new be;{let h="#f2b521",v="#fbf3df",_="#3a3344",p="#7fb0c4",f=[[2.05,1.05,5.4,0,1.02,0,h],[2.09,.12,5.5,0,.52,0,_],[2,.92,5.3,0,1.98,0,v],[2.16,.16,5.7,0,2.5,0,v],[1.3,.2,3.6,0,2.67,0,"#e9dcc0"],[1.5,.34,3.6,0,.36,0,_],[.06,.06,1.9,0,3.15,-.4,_,0,.42],[.9,.05,.08,0,3.52,-1.25,_]];for(let x of[-1,1])for(let g=0;g<6;g++)f.push([.05,.66,.66,x*1.01,2,-2.1+g*.84,p]);for(let x of[-1,1]){for(let g of[-.62,0,.62])f.push([.5,.68,.05,g,2,x*2.67,p]);f.push([.34,.34,.08,0,1.12,x*2.72,v],[.9,.28,.06,0,2.74,x*2.5,"#2c2a3c"]);for(let g of[-.7,.7])for(let T of[.95,1.55])f.push([.12,.5,.5,g,.27,x*T,"#55505e"])}a.add(Bi(f,.62));let M=new Ut(new Oe(.8,.24),le({pars:"varying vec2 vU;",fpars:"varying vec2 vU; uniform sampler2D tM;",vert:"vU = uv;",uniforms:{tM:{value:ku(256,76,(x,g,T)=>{x.fillStyle="#2c2a3c",x.fillRect(0,0,g,T),x.fillStyle="#ffe08a",x.font="700 62px WalkHand",x.textAlign="center",x.textBaseline="middle",x.fillText("28  Lisboa",g/2,T/2)})}},frag:"put(texture(tM, vU).rgb, paintAt(vFlat, .4), .97, n);"}));M.position.set(0,2.74,2.54),a.add(M),r(a,74,136)}{let h=[];for(let v=99;v<133;v+=1){let _=Ft(v,-7),p=Ft(v+1,-7),f=Math.atan2(p.x-_.x,p.z-_.z),M=Math.hypot(p.x-_.x,p.z-_.z)+.04,x=(_.x+p.x)/2,g=(_.z+p.z)/2,T=Math.cos(f),b=-Math.sin(f);for(let A of[-.7,.7])h.push([.09,.09,M,x+T*A,.05,g+b*A,"#6d6672",f])}r(Bi(h,.17),74,136)}let o="max(paintAt(vFlat, .4), smoothstep(.0, 1., (uT - 35.1)*7. - vFlat.y + (cloud(vFlat, .5).x - .5)*3.))",l=t[5];if(l){let h=new be,v=l.grp.children[0].geometry;h.add(new Ut(v,le({defines:{KEEP:""},side:Yt,pars:"attribute vec4 aC; varying vec4 vC;",fpars:"varying vec4 vC; uniform float uT;",vert:"vC = aC;",frag:"float K = floor(vC.a*255. + .5); vec3 base = vC.rgb; float lit = .55 + .45*smoothstep(.02, .30, dot(n, uSun) + (cloud(vFlat, .3).x - .5)*.25)*sunlit(vFlat, n); vec3 c = wash(mix(base, vec3(dot(base, vec3(.33))), -.22), n, lit, 1.); if (K > .5) c = mix(vec3(.28, .44, .60), vec3(.66, .80, .88), cloud(vFlat, .3).x)*mix(uShade, vec3(1.), .5 + .5*lit); put(c, "+o+", .44 + .02*step(.5, K), n);",uniforms:{uT:Ue}})));let _=.44;h.scale.setScalar(_),h.rotation.y=Wn.head-1.5,h.position.set(Wn.x,Mi(Wn.x,Wn.z)-.55-l.pc.top*_,Wn.z),r(h,84,146);let p=l.M.L,f=[],M=new D;if(p){h.updateMatrixWorld(!0);for(let x=0;x<p.length;x+=10){M.set(p[x],p[x+1],p[x+2]).applyMatrix4(h.matrixWorld);let g=Cd(p[x+3]*.55,.5,1.7)*.4,T=new Rt(p[x+7],p[x+8],p[x+9]).convertLinearToSRGB();f.push({p:[M.x,M.y,M.z],w:g,h:g*.8,r:se()*6.28,c:[T.r*.72,T.g*.8,T.b*.62],n:[p[x+6],Math.abs(p[x+5])+.3,-p[x+4]],sw:.3})}r(Wo(f,{wet:o,uniforms:{uT:Ue},fpars:"uniform float uT;"}),84,146)}}{let h=Cr(new be,143,e?-6:-6.6,0,.42),v=[];for(let g=0;g<3;g++)v.push([8.5,.3+g*.42,.52,0,.15+g*.21,.5-g*.52,["#a8744a","#b5814f","#9a6840"][g]]);h.add(Bi(v,.68)),r(h,100,148),h.updateMatrixWorld(!0);let _=["#4f8f55","#e2a52c","#c9503a","#4a7fb5","#8a63a8"],p=[],f=new D;for(let g=0;g<59;g++){let T=g%5,b=Math.floor(g/5),A=b%4,C=Math.floor(b/4);f.set((T-2)*1.68+(A-1.5)*.385,.3+C*.42+.27,.5-C*.52).applyMatrix4(h.matrixWorld);let S=Math.floor(se()*3),y=Ft(137.6+se()*(2.6-S*.6)+S*.3,(e?-7.2:-7.8)+se()*(2.6-S*.6)+S*.3);p.push({a:[y.x,.24+S*.36,y.z],b:[f.x,f.y,f.z],t:37.9+se()*1.7,c:qo(_[T]),r:[se()-.5,se()-.5,se()-.5,1+se()*5]})}let M=h.rotation.y,x=le({uniforms:{uT:Ue},pars:`attribute vec4 iA, iR; attribute vec3 iB, iC; varying vec3 vC, vL; uniform float uT; ${is}${_a}`,fpars:"varying vec3 vC, vL;",vert:`float k = clamp((uT - iA.w)/.72, 0., 1.), hop = 4.*k*(1. - k); vec3 c = mix(iA.xyz, iB, k); c.y += hop*2.1; float q1 = uT - iA.w - .72, sq = q1 > 0. ? .16*exp(-q1*9.)*cos(q1*26.) : 0.; mat3 Q = rot(vec3(0., 1., 0.), ${M.toFixed(4)})*rot(iR.xyz + vec3(.01), iR.w*(1. - ease(k)) + 6.2832*ease(k)*step(.5, fract(iR.w))); vec3 p = position*vec3(1. + sq*.5, 1. - sq, 1. + sq*.5); w = vec4(c + Q*p, 1.); wn = Q*normal; vC = iC; vL = position;`,frag:"vec3 b = abs(vL.y) < .11 ? vec3(.97, .94, .86) : vL.y > .20 ? vC*.72 : vC; float lit = smoothstep(-.02, .3, dot(n, uSun)); put(mix(b*mix(uShade*1.25, vec3(1.), .62 + .3*lit), b, .25)*(vN.y > .5 ? 1.1 : 1.), paintAt(vFlat, .2), .53 + .05*fract(dot(vC, vec3(3.1, 7.7, 5.3))), n);"});r(new Ut(bi(new tn(.34,.52,.34,1,1,1),p,[["iA",4,g=>[...g.a,g.t]],["iB",3,g=>g.b],["iC",3,g=>g.c],["iR",4,g=>g.r]]),x),100,148)}{let h=Cr(new be,157,e?-8.2:-9.4,0,.42);h.add(Bi([[5.75,4.4,.12,0,2.75,-.1,"#c99a62"],[.16,5,.16,-2.95,2.5,-.1,"#7c5638"],[.16,5,.16,2.95,2.5,-.1,"#7c5638"],[6.06,.14,.2,0,4.98,-.1,"#7c5638"]],.8)),r(h,122,182),h.updateMatrixWorld(!0);let v={5:"afgcd",8:"abcdefg"},_=(b,A)=>{let C=A-3,S=Math.floor(b/10),y=b-S*10;if(C<0||C>14||y>7)return!1;let R=v["588"[S]];return R.includes("a")&&C<2||R.includes("g")&&C>5&&C<9||R.includes("d")&&C>12||R.includes("f")&&y<2&&C<8||R.includes("b")&&y>5&&C<8||R.includes("e")&&y<2&&C>6||R.includes("c")&&y>5&&C>6},p=[],f=new D,M=Ft(151,11.5),x=["#d8492f","#c93f2c","#e2603f"],g=["#fbe9a6","#f6dc86","#fdf0c0"];for(let b=0;b<21;b++)for(let A=0;A<28;A++){f.set((A-13.5)*.198,2.75+(10-b)*.198,0).applyMatrix4(h.matrixWorld);let C=se();p.push({a:[M.x+(se()-.5)*5,1.5+se()*6.5,M.z+(se()-.5)*5],b:[f.x,f.y,f.z],t:43.45+C*.95,c:qo((_(A,b)?x:g)[Math.floor(se()*3)]),r:se()*6.28})}let T=le({side:Yt,uniforms:{uT:Ue},pars:`attribute vec4 iA, iB; attribute vec3 iC; varying vec3 vC; uniform float uT; ${is}${_a}`,fpars:"varying vec3 vC;",vert:`float k = clamp((uT - iA.w)/1.15, 0., 1.), e = ease(k), air = 4.*k*(1. - k); vec3 c = mix(iA.xyz, iB.xyz, e); c.y += air*(3.4 + 2.2*sin(iB.w*3.)); c.x += air*1.6*sin(iB.w*5. + k*5.); c.z += air*1.6*cos(iB.w*4. + k*4.); mat3 Q = rot(vec3(0., 1., 0.), ${h.rotation.y.toFixed(4)})*rot(vec3(sin(iB.w), .6, cos(iB.w)), (1. - e)*(7. + iB.w)); float s = smoothstep(0., .12, k)*mix(1.75, 1., smoothstep(.75, 1., k)); vec3 p = position; p.z += .02*sin(iB.w*9.); w = vec4(c + Q*(p*s), 1.); if (k <= 0.) w.y = -60.; wn = Q*normal; vC = iC;`,frag:"float lit = smoothstep(-.3, .3, dot(n, uSun)); put(mix(vC*mix(uShade*1.15, vec3(1.), .55 + .25*lit), vC, .4), 1., .55 + .03*vC.b, n);"});r(new Ut(bi(new Oe(.178,.178),p,[["iA",4,b=>[...b.a,b.t]],["iB",4,b=>[...b.b,b.r]],["iC",3,b=>b.c]]),T),122,182)}{let h=ku(1024,512,p=>["Olá","Hello","Bonjour","Guten Tag"].forEach((f,M)=>{let x=M%2*512,g=Math.floor(M/2)*256;p.save(),p.translate(x,g),p.fillStyle="#000",p.fillRect(0,0,512,256),p.fillStyle=["#f7c948","#fff7e6","#f29a7e","#9ccfd8"][M],p.beginPath(),p.roundRect(22,18,468,166,70),p.fill(),p.beginPath();let T=M%2?380:130;p.moveTo(T-34,176),p.lineTo(T+34,176),p.lineTo(T+(M%2?46:-46),244),p.fill(),p.fillStyle="#28233c",p.font="700 118px WalkHand",p.textAlign="center",p.textBaseline="middle",p.fillText(f,256,98),p.restore()})),v=(e?[[172,7.6,4.2,46.9],[174,8.4,6.7,47.2],[175,4.4,5.4,47.5],[177,5.2,8.2,47.8]]:[[171,9.6,4,46.9],[172,12.4,6.6,47.2],[174,7.2,5.6,47.5],[174,9.8,8.2,47.8]]).map(([p,f,M,x],g)=>{let T=Ft(p,f);return{p:[T.x,M,T.z],t:x,i:g}}),_=le({side:Yt,uniforms:{uT:Ue,tM:{value:h}},pars:"attribute vec4 iP; attribute float iI; varying vec2 vU; uniform float uT;",fpars:"varying vec2 vU; uniform sampler2D tM;",shadowFrag:"if (vDist > -1e6) discard;",vert:"float q = uT - iP.w, s = q <= 0. ? 0. : 1. - exp(-q*9.)*cos(q*17.); vec3 R = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])); float tl = .05*sin(uTime*1.4 + iI*2.); vec2 p = (position.xy + vec2(0., .7))*s*1.25; p = vec2(p.x*cos(tl) - p.y*sin(tl), p.x*sin(tl) + p.y*cos(tl)); w = vec4(iP.xyz + R*p.x + vec3(0., p.y - .7, 0.), 1.); if (s <= 0.) w.y = -60.; wn = vec3(0., 0., 1.); vU = (vec2(mod(iI, 2.), 1. - floor(iI/2.)) + uv)/2.;",frag:"vec4 t = texture(tM, vU); if (t.r + t.g + t.b < .22) discard; put(t.rgb*mix(uShade*1.2, vec3(1.), .84), 1., .985, n);"});r(new Ut(bi(new Oe(2.8,1.4),v,[["iP",4,p=>[...p.p,p.t]],["iI",1,p=>[p.i]]]),_),134,184)}let u=[49.65,49.94,50.23,50.42,50.81],c=Cr(new be,186.5,e?5.2:6.2,0,-.34),d=new be;{c.add(Bi([[.12,2,.12,-.75,1,-.12,"#7c5638"],[.12,2,.12,.75,1,-.12,"#7c5638"],[1.75,.12,.1,0,1.12,-.12,"#7c5638"]],.82));let h=ku(512,512,p=>{p.fillStyle="#fdf8ea",p.fillRect(0,0,512,512);for(let f=0;f<9;f++)p.beginPath(),p.arc(256,256,236-f*26,0,7),p.fillStyle=f<4?"#fdf8ea":"#2c2a3c",p.fill(),p.lineWidth=4,p.strokeStyle=f<4?"#2c2a3c":"#fdf8ea",p.stroke()}),_=le({side:Yt,uniforms:{uT:Ue,tM:{value:h}},pars:"varying vec2 vU;",fpars:"varying vec2 vU; uniform sampler2D tM; uniform float uT;",vert:"vU = uv;",frag:`vec3 b = texture(tM, vU).rgb; ${[[.012,.02],[-.03,.012],[.03,-.022],[-.008,-.036],[.002,.006]].map(([p,f],M)=>`{ float d = length(vU - vec2(${(.5+p*1.5).toFixed(4)}, ${(.5+f*1.5).toFixed(4)})), a = uT - ${u[M].toFixed(2)}; if (a > 0.) { b = mix(b, vec3(.95, .55, .25), smoothstep(.030, .024, d)); b = mix(b, vec3(.99, .97, .9), smoothstep(.019, .015, d)); b = mix(b, vec3(1., .80, .35), smoothstep(.02, .0, abs(d - a*.9))*exp(-a*6.)); } }`).join(" ")} float lit = smoothstep(-.2, .3, dot(n, uSun)); put(b*mix(uShade*1.15, vec3(1.), .55 + .3*lit), paintAt(vFlat, .3), .90, n);`});d.position.set(0,2.15,0),d.add(new Ut(new Lo(1.24,44),_)),c.add(d),r(c,150,200)}{let h=[],v=Ft(198,10.2);for(let p=0;p<46;p++){let f=Ft(222+se()*26,(se()-.55)*34),M=Ft(200+se()*8,(se()-.5)*7);h.push({a:[v.x+(se()-.5)*3,2.2+se()*2.5,v.z+(se()-.5)*3],m:[M.x,5+se()*5,M.z],b:[f.x,17+se()*13,f.z],t:51.3+p/46*2.6,r:se()*6.28})}let _=le({side:Yt,uniforms:{uT:Ue},pars:`attribute vec4 iA, iB; attribute vec3 iM; varying vec2 vU; uniform float uT; ${is}`,fpars:"varying vec2 vU;",vert:"float k = clamp((uT - iA.w)/4.2, 0., 1.), e = k*(1.5 - .5*k); vec3 c = mix(mix(iA.xyz, iM, e), mix(iM, iB.xyz, e), e); c.y += .5*sin(k*20. + iB.w); mat3 Q = rot(vec3(0., 1., 0.), iB.w + k*3.)*rot(vec3(1., 0., .3), .7 + .5*sin(k*24. + iB.w)); vec3 p = position; p.z += .10*sin(p.x*4. + uT*9. + iB.w); w = vec4(c + Q*(p*smoothstep(0., .08, k)), 1.); if (k <= 0. || k >= 1.) w.y = -60.; wn = Q*normal; vU = uv;",frag:"vec2 u = vU - .5; float fold = abs(u.y - (.5 - abs(u.x)*1.05 - .02)); vec3 b = vec3(.99, .97, .90); b = mix(b, vec3(.55, .50, .62), smoothstep(.035, .012, fold)*step(0., u.y)); b = mix(b, vec3(.85, .28, .22), smoothstep(.085, .07, length((u - vec2(0., .02))*vec2(1.45, 1.)))); float edge = max(abs(u.x) - .455, abs(u.y) - .43); b = mix(b, mod(floor((u.x + u.y)*11.), 2.) < 1. ? vec3(.80, .27, .25) : vec3(.27, .42, .70), step(0., edge)); put(b*mix(uShade*1.25, vec3(1.), .7), 1., .57, n);"});r(new Ut(bi(new Oe(.86,.58,5,1),h,[["iA",4,p=>[...p.a,p.t]],["iB",4,p=>[...p.b,p.r]],["iM",3,p=>p.m]]),_),168,260)}let m=[[16.6,18,.4,n(22,-11,4)],[27.7,29,.45,n(86,-9,4)],[41.7,42.9,.45,n(151,10,4)],[35.7,36.8,.35,new D(Wn.x,Mi(Wn.x,Wn.z)+3,Wn.z)],[39.2,40.4,.5,n(143,-5,2)],[44.6,45.9,.8,n(157,-7,3)],[46.8,48.4,.3,n(175,5,5)],[49.7,50.8,.45,n(186.5,4,2.4)]];return{all:s,glance:m,step(h,v,_){for(let[x,g,T]of s)x.visible=v>g&&v<T+(_?30:0);let p=Cd((h-32.3)/5.6,0,1),f=127-23*p*p*(3-2*p);Cr(a,f,-7),a.position.y=.02+.012*Math.sin(f*9),a.rotation.z=.008*Math.sin(f*5);let M=0;for(let x of u){let g=h-x;g>0&&(M+=.16*Math.exp(-g*5)*Math.sin(g*26))}d.rotation.x=-M}}}var Id=4801,pn=()=>(Id=Id*16807%2147483647)/2147483647,V1=Ve.clamp,Pr=Ve.smoothstep,w_=i=>{let t=new Rt(i).convertLinearToSRGB();return[t.r,t.g,t.b]},Ld=230,S_=[["MR Neo","Product Manager, AI Strategy","2026 to now","AI-native in < 2 months"],["XY ADS","Product Manager, Product & Platform","2023 to 2025","$100k a month"],["GMNG","Product Manager","2021 to 2023","1M+ users"],["The Lisbon MBA","and a summer at MIT Sloan","2026",""],["B.Tech, IT","Manipal Institute of Technology","2016 to 2020",""]];function E_(){let e=()=>{let d=document.createElement("canvas");return d.width=1024,d.height=1536,d.getContext("2d")},n=e(),s=e(),r="#28233c",a="#5b5670";n.fillStyle="#fffaf0",n.fillRect(0,0,1024,1536),s.fillStyle="#000",s.fillRect(0,0,1024,1536),n.textBaseline="alphabetic";let o=(d,m,h,v,_)=>{n.strokeStyle=v,n.lineWidth=_,n.lineCap="round",n.beginPath(),n.moveTo(d,h+4),n.bezierCurveTo(d+(m-d)*.3,h-6,d+(m-d)*.7,h+9,m,h),n.stroke()},l=(d,m,h,v,_,p,f)=>{n.font=`700 ${v}px WalkHand`,n.fillStyle=_,n.textAlign=f?"right":"left",n.fillText(d,m,h,p);let M=Math.min(n.measureText(d).width,p??1e9);return n.textAlign="left",M};l("Manu Pratap Singh",60,176,176,r,908),l("Product Manager, AI Strategy",64,272,90,r,900),o(62,958,318,"#d8492f",12);let u=444,c=0;for(let[d,m,h,v]of S_){if(l(d,62,u,104,r,v?440:624),v){let p=v.length>16?72:92,f=(n.font=`700 ${p}px WalkHand`,Math.min(n.measureText(v).width,480)),M=958,x=M-f;l(v,M,u-2,p,r,480,!0);let g=s.createLinearGradient(x-22,0,M+18,0),T=b=>`rgb(${Math.round(b*255)},255,0)`;g.addColorStop(0,T(c*.3+.02)),g.addColorStop(1,T(c*.3+.27)),s.fillStyle=g,s.beginPath(),s.moveTo(x-20,u-p*.62),s.bezierCurveTo(x+f*.3,u-p*.74,x+f*.7,u-p*.6,M+16,u-p*.7),s.lineTo(M+12,u+p*.2),s.bezierCurveTo(x+f*.7,u+p*.28,x+f*.3,u+p*.14,x-24,u+p*.24),s.fill(),c++}l(m,64,u+66,60,a,620),l(h,958,u+66,60,a,260,!0),u+=186}return o(62,958,u-62,"#d9cfbd",6),l("Also",62,u+14,66,a),l("Lará, Sovena, DHL Express",190,u+14,74,r,764),l("48 skills",62,u+112,92,"#5b3fa0"),l("look up when night falls",350,u+108,66,a,604),[n,s].map(d=>{let m=new _n(d.canvas);return m.colorSpace=Le,m.anisotropy=8,m})}var T_={O:[0,0,0,.16,0,0],A:[-.5,-.5,0,.5,1.08,.5],N:[-.36,-.36,0,.74,.78,.38],P:[-.36,-.5,.04,.6,.74,.42],Q:[-.5,-.36,-.04,.6,.74,.42],C:[.5,.5,0,.66,-1,.3],B:[.5,-.5,1.12,.34,0,.12],D:[-.5,.5,-1.12,.34,0,.12],p:[0,-.5,.1,-.2,.24,.24],q:[-.5,0,-.1,-.2,.24,.24],r:[.5,0,.1,-.2,-.24,.24],s:[0,.5,-.1,-.2,-.24,.24]};function A_(){let i="OpB OBr ODq OsD ONP OPp NAP OqQ OQN NQA OrC OCs".split(" "),t=[],e=[],n=[],s=[];for(let a of i)for(let o of a){let l=T_[o];t.push(l[0],l[1],0),e.push(l[2],l[3],l[4]),n.push(l[5]),s.push(0,0,1)}let r=new de;return r.setAttribute("position",new Et(t,3)),r.setAttribute("normal",new Et(s,3)),r.setAttribute("aK",new Et(e,3)),r.setAttribute("aD",new Et(n,1)),r}function Dd(i,t,e){let n=[],s=[],r=(g,T,b)=>(g.traverse(A=>{A.frustumCulled=!1}),i.add(g),s.push([g,T,b]),g),a=(g,T,b)=>{let A=Ft(g,T);return new D(A.x,b,A.z)},u=E_(),c=Cr(new be,214,e?-5.6:-7.2,0,e?.24:.34);c.add(Bi([[4.5,6.6,.1,0,4.15,-.12,"#d9b27c"],[.2,7.7,.2,-2.22,3.8,-.14,"#7c5638"],[.2,7.7,.2,2.22,3.8,-.14,"#7c5638"],[4.75,.17,.4,0,4.15-3.34,.02,"#7c5638"],[4.75,.17,.24,0,4.15+3.34,-.12,"#7c5638"]],.8)),c.add(Bi([-1.4,0,1.4].flatMap(g=>[[.07,.75,.07,g,4.15+3.72,-.05,"#3d3a52"],[.07,.07,.95,g,4.15+4.06,.4,"#3d3a52"],[.52,.2,.34,g,4.15+3.98,.9,"#3d3a52"]]),.8));for(let g of[-1.4,0,1.4]){let T=new Ut(new tn(.44,.08,.26),le({uniforms:{uT:Ue},fpars:"uniform float uT;",frag:"put(mix(vec3(.62, .60, .66), vec3(1., .94, .70), smoothstep(58.7, 59.1, uT)), 1., .97, n);"}));T.position.set(g,4.15+3.86,.9),c.add(T)}n.push(r(c,186,260)),c.updateMatrixWorld(!0);{let g=[],T=new D;for(let C=0;C<24;C++){let S=C%4,y=Math.floor(C/4),R=C%2?1:-1,L=57.15+y*.3+S*.075,I=53.75+C*7%24*.062,U=t(I);T.set((S-1.5)*1.04,4.15+(2.5-y)*1.04,0).applyMatrix4(c.matrixWorld);let W=new D((S-1.5)*1.9,4.15+(2.5-y)*1.3+1.6,6.5).applyMatrix4(c.matrixWorld),G=a(U-17,R*(.6+pn()*5),3.4+pn()*3),Q=a(U+4+pn()*5,R*(1+pn()*(e?3:6)),7+pn()*3.5),X=a(222+pn()*8,R*(2+pn()*(e?5:11)),11+pn()*6);g.push({a:G.toArray(),m:Q.toArray(),q:X.toArray(),n:W.toArray(),b:T.toArray(),t0:I,t1:L,c:S,r:y,k:pn()})}let b=c.rotation.y,A=le({side:Yt,uniforms:{uT:Ue,tM:{value:u[0]},tH:{value:u[1]}},pars:`attribute vec3 aK, iM, iQ, iS; attribute float aD; attribute vec4 iA, iB, iU; varying vec2 vU; varying float vK; uniform float uT; ${is}${_a}
      vec3 path(float k){ vec3 a = mix(iA.xyz, iM, k), b = mix(iM, iQ, k), c = mix(iQ, iB.xyz, k), d = mix(iB.xyz, iS, k); a = mix(a, b, k); b = mix(b, c, k); c = mix(c, d, k); a = mix(a, b, k); b = mix(b, c, k); return mix(a, b, k); }`,fpars:"varying vec2 vU; varying float vK; uniform sampler2D tM, tH; uniform float uT;",vert:`float k = clamp((uT - iA.w)/(iB.w - iA.w), 0., 1.), e = 1. - pow(1. - k, 1.3), gone = step(uT, iA.w); vec3 c = path(e), f = path(e + .01) - path(e - .01); f.y *= .55; f = normalize(f + vec3(1e-5)); vec3 R = normalize(cross(vec3(0., 1., 0.), f)), Up = cross(f, R);
        float bank = .45*sin(uT*1.7 + iU.z*9.); { vec3 r2 = R*cos(bank) + Up*sin(bank); Up = Up*cos(bank) - R*sin(bank); R = r2; }
        float u = clamp((uT - iB.w + .10)/.62, 0., 1.), o = ease(clamp(u*1.5 - aD, 0., 1.)); vec3 p = aK; p.y += abs(aK.x)*(.12 + .62*sin(uT*10.5 + iU.z*6.283))*(1. - smoothstep(.9, 1., k));
        float z = mix(.92, .52, smoothstep(.72, 1., k)); vec3 bird = c + (R*p.x + Up*p.y + f*p.z)*z; vec3 X = vec3(${Math.cos(b).toFixed(5)}, 0., ${(-Math.sin(b)).toFixed(5)}), Z = vec3(${Math.sin(b).toFixed(5)}, 0., ${Math.cos(b).toFixed(5)});
        vec3 flat1 = iS + (X*position.x + vec3(0., position.y, 0.))*${1.04.toFixed(2)}; w = vec4(mix(bird, flat1, o) + Z*.30*sin(3.1416*o)*length(position.xy), 1.); if (gone > .5) w.y = -60.; wn = Z; vU = vec2((iU.x + position.x + .5)/4., 1. - (iU.y + .5 - position.y)/6.); vK = o;`,frag:"vec3 q = normalize(cross(dFdx(vFlat), dFdy(vFlat))); if (dot(q, cameraPosition - vFlat) < 0.) q = -q; vec3 b = gl_FrontFacing ? texture(tM, vU).rgb : vec3(1., .965, .90); vec2 mk = texture(tH, vU).rg; b *= mix(vec3(1.), vec3(1., .83, .24), smoothstep(.4, .6, mk.g)*smoothstep(0., .02, (uT - 58.95)/1.1 - mk.r/max(mk.g, .01))*float(gl_FrontFacing)); float lit = smoothstep(-.35, .75, dot(q, uSun) + q.y*.35); vec3 c = b*mix(uShade*1.35 + .10, mix(vec3(1.), uLight, .35), .30 + .70*lit); c = mix(c, b*vec3(1., .985, .96), smoothstep(.8, 1., vK)*mix(.80, 1., smoothstep(58.7, 59.1, uT))); put(c, 1., .945, mix(q, vec3(0., 0., 1.), smoothstep(.9, 1., vK)));"});n.push(r(new Ut(bi(A_(),g,[["iA",4,C=>[...C.a,C.t0]],["iB",4,C=>[...C.n,C.t1]],["iM",3,C=>C.m],["iQ",3,C=>C.q],["iS",3,C=>C.b],["iU",4,C=>[C.c,C.r,C.k,0]]],["aK","aD"]),A),186,260))}let d=e?{a:227,b:237,l:2.9,r:9}:{a:227.5,b:239,l:3.7,r:14},m=e?[231.2,5]:[(d.a+d.b)/2-.6,(d.l+d.r)/2-.4];{let g=[[d.a,d.l],[d.b,d.l],[d.b,d.r],[d.a,d.r],[d.a,d.l]],T=[],b=0;for(let y=0;y<4;y++){let[R,L]=g[y],[I,U]=g[y+1],W=Math.round(Math.hypot(I-R,U-L)/.86);for(let G=0;G<W;G++){let Q=(G+.5)/W,X=Ft(R+(I-R)*Q,L+(U-L)*Q),at=Ft(R+(I-R)*(Q+.02),L+(U-L)*(Q+.02));T.push([X.x,X.z,Math.atan2(at.x-X.x,at.z-X.z),b++])}}let A=new tn(.11,.02,.54),C=le({uniforms:{uT:Ue},pars:`attribute vec4 iP; uniform float uT; ${is}`,vert:`float s = clamp((uT - 59.5 - iP.w*${(2.5/b).toFixed(4)})*9., 0., 1.); w = vec4(vec3(iP.x, .035, iP.y) + rot(vec3(0., 1., 0.), iP.z)*(position*vec3(1., 1., s)), 1.); if (s <= 0.) w.y = -60.; wn = normal;`,frag:"put(mix(vec3(.93, .36, .22), vec3(.74, .22, .17), cloud(vFlat, .4).x), 1., .165, vec3(0., 1., 0.));"});r(new Ut(bi(A,T,[["iP",4,y=>y]]),C),196,280);let S=[];for(let y=0;y<4;y++){let R=Ft(...g[y]);S.push([.12,1.15,.12,R.x,.5,R.z,"#8a5f3e",R.head],[.5,.3,.03,R.x+.29*Math.cos(R.head),.9,R.z-.29*Math.sin(R.head),"#e0533a",R.head])}r(Bi(S,.84,"smoothstep(59.3, 60.2, uT)",{uT:Ue}),196,280)}let h=64.42,v=Ft(...m),_=new Ut(new yi(.17,2),le({frag:"float lit = smoothstep(-.2, .4, dot(n, uSun)); put(mix(vec3(.80, .22, .16), vec3(1., .52, .32), lit), 1., .62, n);"}));r(_,196,280);{let g=["#e8604a","#f4b93c","#fff3da","#9a86e0","#f08a5c","#e87a9a"].map(w_),T=[];for(let R=0;R<(e?620:1250);R++){let L=213+pn()*34,I=(pn()-.47)*(e?26:36);if(Math.abs(I)<2.7&&L<Ld)continue;let U=Ft(L,I);T.push({p:[U.x,U.z],h:.34+pn()*.42,r:pn()*6.28,c:g[Math.floor((Math.sin(L*.9)*Math.cos(I*.8)*.5+.5)*3+pn()*3)%6]})}let b=[],A=[],C=(R,...L)=>{for(let I of L)b.push(...I),A.push(R)};C(0,[-.012,0,0],[.012,0,0],[.008,1,0],[-.012,0,0],[.008,1,0],[-.008,1,0]);for(let[R,L]of[[.6,.62],[2.9,.5],[4.6,.72]]){let I=Math.cos(R),U=Math.sin(R);C(0,[-U*.02,0,I*.02],[U*.02,0,-I*.02],[I*.24,L,U*.24])}for(let R=0;R<5;R++){let L=R/5*6.283,I=L+.5,U=L-.5,W=.17;C(1,[0,1,0],[Math.cos(U)*W*.72,1.06,Math.sin(U)*W*.72],[Math.cos(L)*W,1.05,Math.sin(L)*W],[0,1,0],[Math.cos(L)*W,1.05,Math.sin(L)*W],[Math.cos(I)*W*.72,1.06,Math.sin(I)*W*.72])}for(let R=0;R<5;R++){let L=R/5*6.283,I=L+1.2566;C(2,[0,1.075,0],[Math.cos(L)*.05,1.065,Math.sin(L)*.05],[Math.cos(I)*.05,1.065,Math.sin(I)*.05])}let S=new de;S.setAttribute("position",new Et(b,3)),S.setAttribute("normal",new Et(b.map((R,L)=>L%3===1?1:0),3)),S.setAttribute("aP",new Et(A,1));let y=le({side:Yt,pars:"attribute vec4 iP; attribute vec3 iC; attribute float iH, aP; varying vec3 vC; uniform vec3 uBlots[10];",fpars:"varying vec3 vC;",vert:"float b = -9.; for (int i = 0; i < 10; i++) b = max(b, uBlots[i].z - length(iP.xy - uBlots[i].xy)); float g = smoothstep(.0, 1.3, b), s = g*(1. + .5*sin(g*3.1416)); float ca = cos(iP.z), sa = sin(iP.z); vec3 p = position*vec3(1., iH, 1.); if (aP > .5) { p.xz *= smoothstep(.45, 1., g)*(1.15 + iP.w*.7); float q = .55 + .4*iP.w; p.z += (p.y - iH)*q; p.y += position.z*-.45*q; } p.xz = mat2(ca, sa, -sa, ca)*p.xz; vec2 wd = windAt(iP.xy); float tt = uTime*1.5 + iP.x + iP.y*.6; p.xz += (wd*1.6 + vec2(sin(tt), cos(tt*.7))*.07)*p.y*p.y*2.; w = vec4(vec3(iP.x, 0., iP.y) + p*s, 1.); if (g <= 0.) w.y = -60.; wn = vec3(0., 1., 0.); vC = aP < .5 ? vec3(.40, .58, .30) : aP < 1.5 ? iC : vec3(.98, .80, .32);",frag:"put(mix(wash(vC, vec3(0., 1., 0.), 1., .5), vC*(.86 + .3*cloud(vFlat, .8).x), .72), 1., .22 + .3*step(.5, vC.r), vec3(0., 1., 0.));"});r(new Ut(bi(S,T,[["iP",4,R=>[...R.p,R.r,pn()]],["iH",1,R=>[R.h]],["iC",3,R=>R.c]],["aP"]),y),196,300)}let p=a(211.6,e?-5:-6.2,0),f=wr(Ld),M=wr(300),x=[[-2.08,4.15-3.12],[2.08,4.15-3.12],[2.08,4.15+3.12],[-2.08,4.15+3.12]].map(([g,T])=>new D(g,T,0).applyMatrix4(c.matrixWorld));return{all:s,easel:a(214,e?-5.6:-7.2,3.9),aim:a(214,-7.2,3.1),plot:a(e?231:232,e?4.6:6.4,.4),box:x,glance:[[56.2,61.2,.96,a(214,-5.6,3.9),.5,1.3],[60.4,64.6,.96,a(232,9.5,.2),2.4]],step(g,T){for(let[A,C,S]of s)A.visible=T>C&&T<S;if(g>62.4)for(let A of n)A.visible=!1;let b=g-h;if(_.visible=b<0&&b>-1.1,_.visible){_.position.set(v.x,11*b*b+.1,v.z);let A=1+Math.min(1.1,-b*1.4);_.scale.set(1/Math.sqrt(A),A,1/Math.sqrt(A))}{let A=Pr(g,58.6,59.3)*(1-Pr(g,61.4,63.2));vt.uBoard.value.set(p.x,p.z,A,g<57||g>65?-99:11*Pr(g,57,58.6)-24*Pr(g,61.8,64.6))}return vt.uBlots.value[9].set(v.x,v.z,b>0?3.5*(1-Math.exp(-b*2.2))+.4*Math.exp(-b*4)*Math.sin(b*16):-9),vt.uEnd.value=f+(M-f)*Pr(g,82.7,86.4),Pr(g,82.4,86.4)}}}var X1=Ve.clamp,R_=["Tools","AI","Product","Technical","Learning next"],Hu=["#ff9c7c","#fff0d2","#ffd272","#97dcf4","#cdd3ff"],C_=["#f2583f","#fff0dc","#ffbe45","#4fb6e2","#cdd3ff"],Vu=i=>{let t=new Rt(i).convertLinearToSRGB();return[t.r,t.g,t.b]};function Ud(i,t,e){let n=t.stars,s=n.length,r={...vt,uRef:{value:new $t},uVP:{value:new $t},uT:{value:0},uAsp:{value:1.6},uS:{value:.02},uPick:{value:new Nt(-1,-1)},uOnly:{value:-1}},a=e.filter(K=>K[0]>66.9&&K[0]<75).map(K=>K[0]),o=n.map((K,rt)=>rt).filter(K=>n[K][1]<4).sort((K,rt)=>(K*29+11)%53-(rt*29+11)%53),l=new Array(s);o.forEach((K,rt)=>l[K]=a[Math.floor(rt/o.length*a.length)]+rt%3*.05),n.forEach((K,rt)=>{K[1]>3&&(l[rt]=75.4+rt%4*.22)});let u=(K,rt)=>{let mt=new en;mt.setAttribute("position",new Et([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),mt.setIndex([0,1,2,0,2,3]);for(let[wt,Y]of rt)mt.setAttribute(wt,new ke(new Float32Array(K*Y),Y));return mt.instanceCount=K,mt},c="uniform mat4 uRef, uVP; uniform float uAsp, uT, uS, uTime, uOnly; vec4 sky(vec2 q){ vec4 v = uRef*vec4(q, 1., 1.); return uVP*vec4(v.xyz/v.w, 0.); }",d=u(s,[["iP",4],["iC",4],["iM",1]]),m=`attribute vec4 iP, iC; attribute float iM; varying vec2 vQ; varying vec3 vC; varying float vSeed, vK, vOff, vM, vOpen; uniform vec2 uPick; ${c}
    void main(){ float k = clamp((uT - iP.w + .62)/.62, 0., 1.), up = 1. - (1. - k)*(1. - k); vec2 a = vec2(iP.x*.12, -.86), q = mix(a, iP.xy, up); q.x += sin(up*3.1416)*(fract(iP.z*7.7) - .5)*.35; float a2 = max(uT - iP.w, 0.), pop = k < 1. ? .42 : 1. + .75*exp(-a2*4.)*cos(a2*9.);
      float hot = abs(uPick.x - float(gl_InstanceID)) < .5 || abs(uPick.y - float(gl_InstanceID)) < .5 ? 1. : 0.; vOpen = abs(uPick.y - float(gl_InstanceID)) < .5 ? 1. : 0.; vOff = uOnly < -.5 || uOnly > 8. || abs(uOnly - iC.w) < .5 ? 0. : 1.; vM = iM; float s = uS*sqrt(iM)*pop*(1. + .42*hot)*(1. + .07*sin(uTime*(1.1 + iP.z) + iP.z*40.));
      vec4 c = sky(q); vQ = position.xy*SIZE; vC = iC.rgb; vSeed = iP.z; vK = k; gl_Position = k <= 0. ? vec4(2., 2., 2., 1.) : vec4(c.xy + position.xy*vec2(s/uAsp, s)*SIZE*2.*c.w, 0., c.w); }`,h=(K,rt,mt=m,wt={})=>new Ke({glslVersion:vi,uniforms:r,depthTest:!1,depthWrite:!1,transparent:!1,defines:{SIZE:K},vertexShader:mt,side:Yt,fragmentShader:`precision highp float; layout(location=0) out vec4 oCol; layout(location=1) out vec4 oGeo; uniform sampler2D tN; uniform float uTime; varying vec2 vQ; varying vec3 vC; varying float vSeed, vK, vOff, vM, vOpen; void main(){ oGeo = vec4(0.); ${rt} }`,blending:xu,blendSrc:ia,blendDst:sa,blendSrcAlpha:yu,blendDstAlpha:_u,...wt}),v=new Ut(d,h("8.5","float r = length(vQ)/8.5, m = texture(tN, vQ*.016 + vSeed).g; float h = (.66*exp(-r*r*46.) + .30*exp(-r*r*8.)*(.62 + .76*m))*smoothstep(1., .72, r)*min(vM, 1.25); oCol = vec4(mix(vC, vec3(1.), .35*exp(-r*r*46.)), h*mix(1., .15, vOff)*(vK < .999 ? .5 : 1.));")),_=new Ut(d,h("5.6",`float m = texture(tN, vQ*.07 + vSeed*3.).b - .5; vec2 p = vQ + (texture(tN, vQ*.05 + vSeed).gb - .5)*.22; float r = length(p), px = max(fwidth(vQ.x), 1e-3); vec2 a = abs(p);
    #define RAY(x, y, L, W) (W*pow(max(1. - (y)/(L), 0.), 1.6) - (x))
    float e = .78 + m*.16 - r, ray = max(RAY(a.x, a.y, 5.2, .30), RAY(a.y, a.x, 3.7, .27)); if (vM > .95) { vec2 b = abs(vec2(p.x + p.y, p.x - p.y))*.7071; ray = max(ray, max(RAY(b.x, b.y, 2.1, .20), RAY(b.y, b.x, 2.1, .20))); } if (vK < .999) ray = -1.;
    float ka = smoothstep(-px, px*.6, e), kb = smoothstep(-px*.8, px*.8, ray)*smoothstep(5.4, 2.0, r); float k = max(ka, kb*.92); vec3 c = mix(vC, vec3(1., .985, .94), max(ka*.94, smoothstep(2.6, .6, r)*.8)); c = mix(c, vec3(.30, .32, .58), vOff*.7);
    if (vOpen > .5) { float an = atan(p.y, p.x), rr = 3.3 + .16*sin(an*2. + 1.) + m*.2, ring = smoothstep(.15 + px, .15, abs(r - rr))*step(.10, texture(tN, vec2(an*.3, .2)).r); if (ring > k) { k = ring; c = mix(vC, vec3(1.), .25); } }
    if (k < .004) discard; oCol = vec4(c, k);`)),p=t.lines,f=u(p.length,[["iA",4],["iC",4]]),M=new Ut(f,h("1.","float m = texture(tN, vec2(vQ.x*.45 + vSeed, vSeed*3.)).b, t = texture(tN, vec2(vQ.x*2.3 + vSeed, vQ.y*.12 + vSeed)).r; if (vK <= 0. || (vM > .5 && fract(vQ.x*34.) > .56)) discard; float w = .42 + .5*m, px = fwidth(vQ.y); float k = smoothstep(w + px, w - px, abs(vQ.y))*smoothstep(.86, .60, t); oCol = vec4(mix(vC, vec3(1.), .18), k*vK*mix(.95, .16, vOff));",`attribute vec4 iA, iC; varying vec2 vQ; varying vec3 vC; varying float vSeed, vK, vOff, vM, vOpen; uniform vec2 uPick; ${c}
    void main(){ float ord = fract(iC.w), g = floor(iC.w), k = clamp((uT - 77.0 - g*.28 - ord*2.2)/.5, 0., 1.); bool mine = uOnly > 8. || abs(uOnly - g) < .5; vOff = uOnly > -.5 && !mine ? 1. : 0.; vM = step(3.5, g); vOpen = 0.; vec4 a = sky(iA.xy), b = sky(iA.zw); vec2 A = a.xy/a.w*vec2(uAsp, 1.), B = b.xy/b.w*vec2(uAsp, 1.), d = B - A; float len = length(d); d /= max(len, 1e-4); float gap = min(uS*1.9, len*.24); A += d*gap; B -= d*gap; vec2 p = mix(A, B, (position.x*.5 + .5)*k) + vec2(-d.y, d.x)*position.y*uS*(mine ? .34 : .27); vQ = vec2((position.x*.5 + .5)*len*k, position.y); vC = iC.rgb; vSeed = fract(iA.x*3.7 + iA.w*5.1); vK = k <= 0. ? 0. : mine ? 1. : .85; gl_Position = a.w <= 0. || b.w <= 0. ? vec4(2., 2., 2., 1.) : vec4(p/vec2(uAsp, 1.), 0., 1.); }`)),x=[];for(let[K,rt,mt]of t.washes)for(let wt=1;wt<K.length-1;wt++)x.push([K[0],rt,mt],[K[wt],rt,mt],[K[wt+1],rt,mt]);let g=new de;g.setAttribute("position",new Et(new Float32Array(x.length*3),3)),g.setAttribute("iC",new Et(x.flatMap(([,K,rt])=>[...Vu(C_[K]),K+rt*.9]),4));let T=new Ut(g,h("1.","float a = texture(tN, vQ*.42 + .2).g, b = texture(tN, vQ*1.7).b, c = texture(tN, vQ*.9 + .6).g; float k = vK*(.13 + .27*smoothstep(.34, .72, a))*(.66 + .68*b); float edge = vK*2.2 - 1.2*c - .3; oCol = vec4(vC, k*vM*smoothstep(0., .12, edge)*mix(1., .15, vOff)*(vOpen > .5 ? 1.7 : 1.));",`attribute vec4 iC; varying vec2 vQ; varying vec3 vC; varying float vSeed, vK, vOff, vM, vOpen; ${c}
    void main(){ float g = floor(iC.w); vM = fract(iC.w)/.9; vK = clamp((uT - 78.0 - g*.30)/2.4, 0., 1.); vOff = uOnly > -.5 && uOnly < 8. && abs(uOnly - g) > .5 ? 1. : 0.; vOpen = abs(uOnly - g) < .5 ? 1. : 0.; vSeed = 0.; vC = iC.rgb; vQ = position.xy*vec2(uAsp, 1.); vec4 c = sky(position.xy); gl_Position = vec4(c.xy, 0., c.w); if (vK <= 0.) gl_Position = vec4(2., 2., 2., 1.); }`)),b=new be;[T,v,M,_].forEach((K,rt)=>{K.frustumCulled=!1,K.renderOrder=-9+rt,b.add(K)}),i.scene.add(b),b.visible=!1;let A=[],C=[],S="",y=[],R=[],L=0,I=new ae,U=new $t,W=new $t,G=new $t,Q=(K,rt,mt,wt,Y)=>{let it=Math.max(...K.map(At=>At[1])),_t=Math.min(Math.max(25,Y*.044),40),ct=1;for(let[At,Pt,Ht,pe]of[...K.map(([Xt,he])=>[Xt,he,12,12]),...rt.map(([Xt,he],O)=>[Xt,he,R_[O].length*_t*.22,_t*.62])])for(let[Xt,he,O]of mt)At*wt+Ht>Xt&&At*wt-Ht<he&&Pt<it&&(ct=Math.min(ct,(it-(O+pe+4)/Y)/(it-Pt)));return ct=Math.max(ct,.6),([At,Pt])=>[At*2-1,1-(it-(it-Pt)*ct)*2]},X=(K,rt=[],mt=1,wt=1)=>{let Y=K.aspect<.8;r.uVP.value.identity(),r.uRef.value.multiplyMatrices(W.extractRotation(K.matrixWorld),K.projectionMatrixInverse);let it=Y?5:3,_t=n.map(_e=>[_e[it],_e[it+1]]),ct=Y?t.tall:t.wide,At=Q(_t,ct,rt,mt,wt);if(A=_t.map(At),C=ct.map(At),S===(S=`${Y}${A[0]}${C[0]}`))return;y=[];let Pt=d.attributes.iP,Ht=d.attributes.iC,pe=d.attributes.iM;n.forEach((_e,Vt)=>{Pt.setXYZW(Vt,A[Vt][0],A[Vt][1],Vt*37%53/53,l[Vt]),Ht.setXYZW(Vt,...Vu(Hu[_e[1]]),_e[1]),pe.setX(Vt,_e[2])}),Pt.needsUpdate=Ht.needsUpdate=pe.needsUpdate=!0;let Xt=f.attributes.iA,he=f.attributes.iC;p.forEach(([_e,Vt,Qt,Ot],me)=>{Xt.setXYZW(me,...A[_e],...A[Vt]),he.setXYZW(me,...Vu(Hu[Qt]),Qt+Ot*.98)}),Xt.needsUpdate=he.needsUpdate=!0;let O=g.attributes.position;x.forEach(([_e],Vt)=>O.setXYZ(Vt,A[_e][0],A[_e][1],0)),O.needsUpdate=!0},at=([K,rt],mt,wt)=>(I.set(K,rt,1,1).applyMatrix4(r.uRef.value),I.set(I.x/I.w,I.y/I.w,I.z/I.w,0).applyMatrix4(r.uVP.value),I.w>0?[(I.x/I.w*.5+.5)*mt,(.5-I.y/I.w*.5)*wt]:[-999,-999]);return{root:b,lay:X,names:n.map(K=>({name:K[0],group:K[1],where:K[7],color:Hu[K[1]]})),land:l,get at(){return y},get titles(){return R},get version(){return L},get size(){return r.uS.value},pick:r.uPick.value,only:K=>{r.uOnly.value=K},step(K,rt,mt,wt){b.visible=K>66.2,b.visible&&(r.uT.value=K,r.uAsp.value=rt.aspect,r.uS.value=rt.aspect<.8?.006*Math.min(1,rt.aspect/.46):.0088,G.multiplyMatrices(rt.projectionMatrix,U.extractRotation(rt.matrixWorldInverse)),!(G.equals(r.uVP.value)&&y.length&&y.w===mt&&y.h===wt)&&(r.uVP.value.copy(G),y=A.map(Y=>at(Y,mt,wt)),y.w=mt,y.h=wt,R=C.map(Y=>at(Y,mt,wt)),L++))},hit(K,rt,mt,wt=26){let Y=-1,it=wt;return y.forEach(([_t,ct],At)=>{if(mt<l[At])return;let Pt=Math.hypot(_t-K,ct-rt);Pt<it&&(it=Pt,Y=At)}),Y}}}var te=D,Yn=Xe,ln=$t,ci=Ve.smoothstep,Yo=Ve.lerp,ss=Ve.clamp,Nd=21,oe=()=>(Nd=Nd*16807%2147483647)/2147483647,Ne=.5,Ma=-7*Ne,Fd=9.8,Oi=i=>{let t=new Rt(i).convertLinearToSRGB();return[t.r,t.g,t.b]},nn=new te(4,Ma+He+13,0),Ds=Ft(0),P_=-100,I_=(P_-Ds.z)/He,L_=1.2,$o=new Yn().setFromAxisAngle(new te(1,0,0),L_).multiply(new Yn().setFromAxisAngle(new te(0,1,0),-Math.PI/2)).multiply(new Yn().setFromAxisAngle(new te(1,0,0),-I_)).multiply(new Yn().setFromAxisAngle(new te(0,0,1),Ds.x/He)),Bd=new ln().makeTranslation(nn.x,nn.y,nn.z).multiply(new ln().makeRotationFromQuaternion($o)).multiply(new ln().makeTranslation(-Ds.x,He,-Ds.z)),In=Bd.clone().invert(),Zo=$o.clone().invert(),ba=(i,t)=>{let e=i/He,n=(t-Ds.z)/He;return new te(Math.sin(e),Math.cos(e)*Math.cos(n),Math.cos(e)*Math.sin(n))},D_=(i,t,e,n=0)=>{let s=ba(i,t),r=ba(i,t-.5).sub(ba(i,t+.5));r.addScaledVector(s,-r.dot(s)).normalize();let a=new te().crossVectors(r,s),o=new ln().makeBasis(r,s,a),l=s.clone().multiplyScalar(He-n),u=new ln().makeTranslation(l.x+Ds.x,l.y-He,l.z+Ds.z).multiply(o).multiply(new ln().makeRotationY(e));return Bd.clone().multiply(u)},qn=[{n:"i0",s:37,top:2,rock:"#a9563c"},{n:"i1",s:86,top:9,rock:"#7f8a96"},{n:"i2",s:135,top:16,rock:"#cdbf9f"},{n:"i3",s:184,top:24,rock:"#a69c8f"},{n:"i4",s:222,top:32,rock:"#c6c6bb"},{n:"mit",at:[18,-128],top:6,rock:"#a9ab9c"},{n:"happy",at:[27,-62],top:3,rock:"#8f8468"}],Ls=i=>2.45+[0,.25,.5,.75,1,.6,.35][i],U_=2.9,zd=4.9,li=7.3,ki=[],Od=(i,t)=>{let[,,e,n,s]=ki[i],r=t-s-.4;return{dome:n*ci(t,s-1,s+.3)*(1-ci(t,s+.4,s+1.5)),ring:e+26*Math.max(r,0),high:r>0?n*.95*Math.exp(-r*.5)*ci(r,0,.3):0}},Ir=(i,t,e,n=e)=>{let s=0,r=0;for(let a=0;a<ki.length;a++){let o=ki[a],l=Od(a,e),u=Math.hypot(i-o[0],t-o[1]),c=Math.max(u-o[2],0)/17;s=Math.max(s,l.dome*Math.exp(-c*c)),r+=l.high*(Math.exp(-(((u-l.ring)/7)**2))-.42*Math.exp(-(((u-l.ring+13)/9)**2)))}return s+r+.28*Math.sin(i*.11+n*1.3)+.22*Math.sin(t*.15-n*1.1)};async function kd(i,t=!1){let[e,n]=await Promise.all([jn("isles.json"),jn("isles-data.json")]),s=await Sr(n.join("")),r=new be;i.add(r);let a={value:qn.map(()=>new ln)},o={value:new te(0,-1,0)},l={value:0},u={value:qn.map(()=>0)},c={value:0},d=E=>le({...E,defines:{FREE:"",...E.defines||{}},uniforms:{uOff:{value:0},...E.uniforms||{}}}),m=(E,w,F=r,N=!0)=>{let B=new Ut(E,w);return B.frustumCulled=!1,B.matrixAutoUpdate=!1,F.add(B),N&&i.casters.push(B),B},h=E=>d({side:Yt,uniforms:{uOff:{value:E}},pars:"attribute vec4 aC; varying vec4 vC;",fpars:"varying vec4 vC;",vert:"vC = aC;",frag:`float K = floor(vC.a*255. + .5); vec3 base = vC.rgb; float lit = smoothstep(.02, .30, dot(n, uSun) + (cloud(vFlat, .3).x - .5)*.25)*sunlit(vFlat, n); vec3 c = wash(mix(base, vec3(dot(base, vec3(.33))), -.22), n, lit, 1.);
    if (K > .5) c = mix(vec3(.28, .44, .60), vec3(.66, .80, .88), cloud(vFlat, .3).x)*mix(uShade, vec3(1.), .5 + .5*lit); put(c, paintAt(vFlat, 0.), .30 + .05*floor(uOff_(vFlat)) , n);`.replace(".05*floor(uOff_(vFlat))","0.")}),v=(E,w,F)=>{let N=F.BYTES_PER_ELEMENT,B=new F(w);if(N===1)B.set(new F(s,E,w));else{let V=new Uint8Array(s,E,w*2);for(let j=0;j<w;j++)B[j]=V[j]|V[w+j]<<8}return B},_=E=>{let w=E.v,F=new de,N=new Float32Array(w*3),B=new Float32Array(w*3),V=new Uint8Array(w*4),j=new Uint16Array(E.i),tt=E.o;for(let q=0;q<3;q++,tt+=w*2){let nt=v(tt,w,Int16Array),st=0;for(let ut=0;ut<w;ut++)N[ut*3+q]=(st+=nt[ut])/64}for(let q=0;q<3;q++,tt+=w){let nt=v(tt,w,Int8Array);for(let st=0;st<w;st++)B[st*3+q]=nt[st]/127}for(let q=0;q<4;q++,tt+=w){let nt=v(tt,w,Uint8Array);for(let st=0;st<w;st++)V[st*4+q]=nt[st]}let lt=v(tt,E.i,Uint16Array),Mt=0;for(let q=0;q<E.i;q++)j[q]=Mt-lt[q],j[q]===Mt&&Mt++;if(tt+=E.i*2,E.l){E.L=new Float32Array(E.l*10);for(let q=0;q<10;q++){let nt=q<4?Int16Array:q<7?Int8Array:Uint8Array,st=v(tt,E.l,nt);for(let ut=0;ut<E.l;ut++)E.L[ut*10+q]=st[ut]/(q<4?64:q<7?127:255);tt+=E.l*nt.BYTES_PER_ELEMENT}}return F.setAttribute("position",new ue(N,3)),F.setAttribute("normal",new ue(B,3)),F.setAttribute("aC",new ue(V,4,!0)),F.setIndex(new ue(j,1)),F},p=E=>d({side:Yt,uniforms:{uOff:{value:E}},pars:"attribute vec3 aC; varying vec3 vC;",fpars:"varying vec3 vC;",vert:"vC = aC;",frag:"vec3 k = cloud(vFlat, .05), k2 = cloud(vFlat, .21); float lit = smoothstep(-.05, .45, dot(n, uSun) + (k2.x - .5)*.35)*sunlit(vFlat, n); float band = sin(vFlat.y*1.15 + (k.x - .5)*7.); vec3 b = vC*(1. + .16*smoothstep(.2, .9, band) - .22*smoothstep(.75, 1., -band)); b = mix(b, vec3(.27, .38, .30), smoothstep(.55, .8, k.y)*.45); put(wash(b, n, lit, 1.3), paintAt(vFlat, 0.), .13 + .01*step(.6, k2.y), n);"}),f=(E,w,F)=>{let N=[],B=[],V=[],j=new te,tt=new te,lt=new te,Mt=(nt,st,ut,ot)=>{lt.crossVectors(j.subVectors(st,nt),tt.subVectors(ut,nt)).normalize();let ht=.86+oe()*.28;for(let gt of[nt,st,ut]){N.push(gt.x,gt.y,gt.z),B.push(lt.x,lt.y,lt.z);for(let Gt=0;Gt<3;Gt++)V.push(Yo(w[Gt],F[Gt],ss(ot*1.5,0,1))*ht)}};for(let nt=0;nt+1<E.length;nt++){let st=E[nt],ut=E[nt+1],ot=st.length;for(let ht=0;ht<ot;ht++){let gt=(ht+1)%ot,Gt=nt/E.length;oe()<.5?(Mt(st[ht],st[gt],ut[ht],Gt),Mt(st[gt],ut[gt],ut[ht],Gt)):(Mt(st[ht],st[gt],ut[gt],Gt),Mt(st[ht],ut[gt],ut[ht],Gt))}}let q=new de;return q.setAttribute("position",new Et(N,3)),q.setAttribute("normal",new Et(B,3)),q.setAttribute("aC",new Et(V,3)),q},M=Oi("#4b4653"),x=30,g=[],T=[];qn.forEach((E,w)=>{let F=e[E.n],N=_(F),B=new be;B.matrixAutoUpdate=!1,r.add(B);let V=N.attributes.position.array,j=new Array(x).fill(4);for(let ht=0;ht<V.length;ht+=3)if(V[ht+1]<-6){let gt=Math.atan2(V[ht+2],V[ht]),Gt=(Math.round(gt/6.2832*x)%x+x)%x;j[Gt]=Math.max(j[Gt],Math.hypot(V[ht],V[ht+2]))}let tt=-7.5,lt=E.top-He/Ne,Mt=13,q=[];for(let ht=0;ht<=Mt;ht++){let gt=(ht/Mt)**1.12,Gt=Yo(tt,lt,gt),z=ht===Mt?0:(1-gt)**.86*(1+.1*Math.sin(gt*9+w))*(ht?1.05:1);q.push(j.map((pt,J)=>{let et=(J+(ht?(oe()-.5)*.7:0))/x*6.2832,ft=Yo(pt,(pt+j[(J+1)%x]+j[(J+x-1)%x])/3,Math.min(1,ht/3))*z*(ht?.86+oe()*.26:1);return new te(Math.cos(et)*ft,Gt+(ht&&ht<Mt?(oe()-.5)*7:0),Math.sin(et)*ft)}))}let nt=h(w*37),st=m(N,nt,B),ut=m(f(q,Oi(E.rock),M),p(w*53),B);if(F.l){let ht=F.L,gt=new en;gt.setAttribute("position",new Et([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),gt.setAttribute("normal",new Et([0,0,1,0,0,1,0,0,1,0,0,1],3)),gt.setIndex([0,1,2,0,2,3]);let Gt=[],z=[],pt=[],J=[];for(let et=0;et<F.l;et++){let ft=et*10;Gt.push(ht[ft],ht[ft+1],ht[ft+2]);let xt=ss(ht[ft+3]*.55,.5,1.7);z.push(xt,xt*.8,oe()*6.28,0);let qt=new Rt(ht[ft+7],ht[ft+8],ht[ft+9]).convertLinearToSRGB();pt.push(qt.r*.72,qt.g*.8,qt.b*.62),J.push(ht[ft+4],Math.abs(ht[ft+5])+.3,ht[ft+6])}for(let[et,ft,xt]of[["iPos",3,Gt],["iS",4,z],["iCol",3,pt],["iN",3,J]])gt.setAttribute(et,new ke(Float32Array.from(xt),ft));gt.instanceCount=F.l,m(gt,d({side:Yt,pars:Ou,fpars:"varying vec3 vCol; varying vec2 vQ; varying vec2 vR2; varying float vId;",free:"vFlat = iPos*.5;",vert:"vec3 b0 = (modelMatrix*vec4(iPos, 1.)).xyz; float sc = length(modelMatrix[0].xyz); vec2 q = position.xy*iS.xy*sc; float r = iS.z; q = mat2(cos(r), sin(r), -sin(r), cos(r))*q; vec3 Rr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); w = vec4(b0 + Rr*q.x + Up*q.y, 1.); wn = normalize(mat3(modelMatrix)*iN); vCol = iCol; vQ = position.xy; vR2 = fract(iPos.xz*7.13 + iPos.yx*3.7); vId = .22 + .04*fract(iPos.x*3.1 + iPos.z*1.7);",shadowFrag:"float e = length(vQ) + (texture(tN, vQ*.21 + vR2).b - .5)*1.0; if (e > .82) discard;",frag:"float e = length(vQ) + (texture(tN, vQ*.21 + vR2).b - .5)*1.0; if (e > .82) discard; float lit = smoothstep(-.2, .5, dot(n, uSun) + (vR2.x - .5)*.5)*mix(1., sunlit(vFlat, uSun), .5); put(wash(vCol, n, lit, 1.), paintAt(vFlat, 0.), vId, vec3(0., 1., 0.));"}),B)}T.push(j.map((ht,gt)=>{let Gt=gt/x*6.2832;return[Math.cos(Gt)*ht*1.03,-7,Math.sin(Gt)*ht*1.03]}));let ot=w<5?m(_(e["h"+w]),h(w*37+9),B):null;g.push({pc:E,grp:B,homes:ot,M:F,c:new te(F.c[0],0,F.c[2]).multiplyScalar(Ne),r:Math.max(...j)*Ne})});let b=[0,1,2,3].map(E=>m(_(e["b"+E]),h(300+E*9))),A=qn.map(E=>E.at?ba(...E.at):ba(Ft(E.s).x,Ft(E.s).z)),C=[],S=46;for(let E=0;E<S;E++){let w=1-2*(E+.5)/S,F=Math.sqrt(1-w*w),N=E*2.39996,B=new te(Math.cos(N)*F,w,Math.sin(N)*F);Math.min(...A.map((j,tt)=>B.angleTo(j)-(tt<5?0:-.08)))<.17||C.push(B)}let y=C.map((E,w)=>{let F=Math.abs(E.y)<.9?new te(0,1,0):new te(1,0,0),N=new te().crossVectors(F,E).normalize(),B=new te().crossVectors(E,N),V=13,j=[],tt=Array.from({length:V},()=>.86+oe()*.3),lt=(nt,st,ut)=>E.clone().multiplyScalar(Math.cos(nt)).addScaledVector(N,Math.sin(nt)*Math.cos(st)).addScaledVector(B,Math.sin(nt)*Math.sin(st)).multiplyScalar(ut);j.push(Array.from({length:V},()=>lt(.01,0,He*.985)));for(let[nt,st]of[[.13,.985],[.25,.972],[.335,.93]])j.push(tt.map((ut,ot)=>lt(nt*ut,ot/V*6.2832,He*(st+(oe()-.5)*.022))));for(let[nt,st]of[[.33,.78],[.31,.6],[.29,.4],[.2,.18]])j.push(tt.map((ut,ot)=>lt(nt*ut*(.9+oe()*.2),ot/V*6.2832,He*st)));j.push(tt.map(()=>new te));let Mt=Oi(["#8a6a58","#77707c","#94806a","#6f7a78"][w%4]);return{o:m(f(j,Mt,M),p(400+w*17)),d:E,late:oe()}}),R=m(new gr(He*.86,24,16),d({frag:"put(vec3(.20, .15, .19), paintAt(vFlat, 0.), .12, n);"})),L=16,I=qn.map((E,w)=>{let N=[],B=[],V=[],j=T[w],tt=st=>{let ut=st/6.2832*x,ot=Math.floor(ut)%x,ht=ut-Math.floor(ut);return[0,1,2].map(gt=>Yo(j[ot][gt],j[(ot+1)%x][gt],ht))};for(let st=0;st<=120;st++){let ut=st/120*6.2832,ot=tt(ut);for(let ht=0;ht<=L;ht++)N.push(...ot),B.push(Math.cos(ut),Math.sin(ut),ht/L,st/120)}for(let st=0;st<120;st++)for(let ut=0;ut<L;ut++){let ot=st*(L+1)+ut;V.push(ot,ot+1,ot+L+1,ot+1,ot+L+2,ot+L+1)}let lt=new de;lt.setAttribute("position",new Et(N,3)),lt.setAttribute("normal",new Et(N,3)),lt.setAttribute("aO",new Et(B,4)),lt.setIndex(V);let Mt={value:0},q={value:120};return{o:m(lt,d({side:Yt,uniforms:{uF:Mt,uDown:o,uSea:l,uT:c,uOff:{value:w*11},uH:q},pars:"attribute vec4 aO; varying vec4 vO; varying float vH; varying float vA; uniform vec3 uDown; uniform float uSea, uF, uT, uH;",fpars:"varying vec4 vO; varying float vH; varying float vA; uniform float uF, uT, uOff;",vert:`vec3 p0 = w.xyz, ou = normalize(mat3(modelMatrix)*vec3(aO.x, 0., aO.y)); ou -= uDown*dot(ou, uDown); float H = max(uSea - dot(p0, uDown), 0.); float h = min(H, uH)*pow(aO.z, 1.25); float tau = sqrt(2.*h/${Fd}); float v0 = 1.0 + 1.5*uF + .8*sin(aO.w*40. + uOff); w.xyz = p0 + ou*v0*tau*1.6 + uDown*h; vH = h; vO = aO; vA = tau; wn = ou;`,frag:`float c = vO.w*SEGW, wide = texture(tN, vec2(vO.w*2., uOff*.031)).g*.6 + texture(tN, vec2(vO.w*5., uOff*.071 + .3)).b*.4; float s1 = texture(tN, vec2(vO.w*22., vA*.16 - uT*.11 + uOff)).g, s2 = texture(tN, vec2(vO.w*60., vA*.5 - uT*.32)).b; float a = uF*1.15 - .30 + (wide - .5)*2.4 - vA*.24 + (s1 - .5)*(.5 + vA*.45) + (s2 - .5)*(.25 + vA*.4) - smoothstep(.80, 1., vO.z)*(.2 + s2*1.1); if (a < .0) discard;
        float shade = smoothstep(.35, .75, s1*.6 + s2*.4); vec3 col = mix(vec3(.62, .78, .88), vec3(.985, .985, .97), smoothstep(.0, .5, a)*.5 + shade*.6); col = mix(col, vec3(.42, .60, .78), smoothstep(.62, .85, 1. - s2)*.5); put(col, 1., .60, n);`.replace("float c = vO.w*SEGW, wide","float wide")}),g[w].grp,!1),uF:Mt,uH:q}}),U=(()=>{let w=[],F=[];for(let B=0;B<2600;B++){let V=B%qn.length,j=Math.floor(oe()*x),tt=T[V][j],lt=oe()<.55?1:0;w.push(tt[0]*(.96+oe()*.1),tt[1],tt[2]*(.96+oe()*.1),V),F.push(oe(),oe(),oe(),lt)}let N=new en;return N.setAttribute("position",new Et([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),N.setAttribute("normal",new Et([0,0,1,0,0,1,0,0,1,0,0,1],3)),N.setIndex([0,1,2,0,2,3]),N.setAttribute("iA",new ke(Float32Array.from(w),4)),N.setAttribute("iB",new ke(Float32Array.from(F),4)),N.instanceCount=2600,m(N,d({side:Yt,uniforms:{uPM:a,uDown:o,uSea:l,uFlow:u,uT:c},pars:`attribute vec4 iA, iB; varying vec2 vQ; varying vec4 vB; uniform mat4 uPM[${qn.length}]; uniform vec3 uDown; uniform float uSea, uT, uFlow[${qn.length}];`,fpars:"varying vec2 vQ; varying vec4 vB;",free:"vFlat = vec3(iB.xyz*40.);",vert:`int pi = int(iA.w + .5); mat4 PM = uPM[pi]; float fl = uFlow[pi]; vec3 p0 = (PM*vec4(iA.xyz, 1.)).xyz, ou = normalize(mat3(PM)*vec3(iA.x, 0., iA.z)); ou -= uDown*dot(ou, uDown); float H = max(uSea - dot(p0, uDown), 0.); float Tf = sqrt(2.*H/${Fd}); float cyc = fract(iB.x + uT*(iB.w > .5 ? .55 : .35)); vec3 c; float sz;
        if (iB.w < .5) { float h = H*cyc*cyc; float tau = Tf*cyc; c = p0 + ou*(1.2 + 2.4*iB.y)*tau*1.6 + uDown*h; sz = mix(.12, .42, iB.z*iB.z)*step(iB.y, fl*1.3); }
        else { float up = 4.*cyc*(1. - cyc); c = p0 + ou*((1. + 1.5*fl)*Tf*1.6 + (iB.y - .35)*6.*(.4 + cyc)) + uDown*(H - up*(.5 + 3.8*iB.z*fl)); sz = mix(.25, 1.15, iB.z*iB.z)*(.5 + cyc)*step(iB.y*.9, fl*1.2)*smoothstep(0., 2., H); }
        vec3 Rr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vec2 q = position.xy*sz*(iB.w < .5 ? vec2(.55, 1.5) : vec2(1.5, .62)); w = vec4(c + Rr*q.x + Up*q.y, 1.); wn = -uDown; vQ = position.xy; vB = iB;`,frag:"float e = length(vQ) + (texture(tN, vQ*.2 + vB.xy).b - .5)*.9; if (e > .8) discard; put(mix(vec3(.985, .985, .97), vec3(.72, .84, .92), smoothstep(.1, -.7, vQ.y + (vB.z - .5)*.5)), 1., .61, n);"}),r,!1)})(),W={value:qn.map(()=>new ae)},G={value:new te},Q=t?110:160,X=new Oe(2,2,Q,Q);X.rotateX(-Math.PI/2);{let E=X.attributes.position;for(let w=0;w<E.count;w++){let F=N=>170*N+4330*N**9;E.setX(w,F(E.getX(w))),E.setZ(w,F(E.getZ(w)))}}g.forEach((E,w)=>ki.push([E.c.x,E.c.z,E.r*.92,Math.min(6.5,.62*(E.pc.top+7)*Ne+.6),Ls(w)])),ki.push([nn.x,nn.z,34,9,5.75]);let at=ki.length,K={value:ki.map(E=>new ae(E[0],E[1],E[2],0))},rt={value:ki.map(()=>new D)},mt=m(X,d({uniforms:{uP:W,uT:c,uCamS:G,uL:K,uL2:rt,uSeaM:{value:new Jt().setFromMatrix4(In)}},pars:`varying vec3 vL; varying vec2 vSl; varying float vHi; uniform vec4 uL[${at}]; uniform vec3 uL2[${at}]; uniform float uT;
      float swell(vec2 p){ float h = 0., g = 0.; for (int i = 0; i < ${at}; i++) { float d = length(p - uL[i].xy), u = max(d - uL[i].z, 0.)/17.; h = max(h, uL[i].w*exp(-u*u)); float a = (d - uL2[i].x)/7., b = (d - uL2[i].x + 13.)/9.; g += uL2[i].y*(exp(-a*a) - .42*exp(-b*b)); } return h + g + .28*sin(p.x*.11 + uT*1.3) + .22*sin(p.y*.15 - uT*1.1); }`,fpars:`varying vec3 vL; varying vec2 vSl; varying float vHi; uniform vec4 uL[${at}]; uniform vec3 uL2[${at}]; uniform mat3 uSeaM; uniform vec4 uP[${qn.length}]; uniform float uT; uniform vec3 uCamS;`,vert:"vL = position; vSl = vec2(0.); vHi = 0.; if (abs(position.x) < 420. && abs(position.z) < 420.) { float h0 = swell(position.xz), ex = 1.6; vSl = vec2(swell(position.xz + vec2(ex, 0.)) - h0, swell(position.xz + vec2(0., ex)) - h0)/ex; vHi = h0; w = modelMatrix*vec4(position + vec3(0., h0, 0.), 1.); }",frag:`vec2 p = vL.xz; float dc = length(p - uCamS.xz); float n1 = texture(tN, p*.0016).g, n2 = texture(tN, p*.006 + .3).b, n3 = texture(tN, p*vec2(.011, .031) + uT*.003).g, n4 = texture(tN, p*vec2(.03, .10) - uT*.006).b; float near1 = 999., ring = 0., foam = 0.;
      for (int i = 0; i < ${qn.length}; i++) { vec2 v = p - uP[i].xy; float d = length(v) + (n2 - .5)*5., r = uP[i].z, k = uP[i].w; near1 = min(near1, d - r); float wv = sin((d - r)*.62 - uT*4.2 + (n2 - .5)*3.); ring += wv*exp(-max(d - r, 0.)*.032)*k*smoothstep(-2., 2., d - r); foam = max(foam, k*smoothstep(5.5, 0., abs(d - r - 2.5) - 3.*(n4 - .3)) ); foam = max(foam, k*.92*smoothstep(.66, .95, wv + (n4 - .5)*1.1)*smoothstep(46., 6., d - r)*smoothstep(-1., 3., d - r)); }
      float sh = 0.; for (int i = 0; i < ${at}; i++) { float d = length(p - uL[i].xy) + (n2 - .5)*20. + (n1 - .5)*26. + (n4 - .5)*4., q = uL2[i].z, R1 = uL[i].z*(i == 7 ? 1.9 : 1.62)*(.55 + .45*q); sh = max(sh, q*smoothstep(R1, R1*mix(.35, .78, q), d)); }
      vec3 deep = mix(vec3(.10, .36, .55), vec3(.16, .50, .64), smoothstep(.3, .75, n1)); vec3 c = mix(deep, vec3(.25, .68, .72), smoothstep(34., 0., near1)*.8); c = mix(c, c*vec3(.80, .86, .96), smoothstep(.52, .70, n3)*.55); c = 1. - (1. - c)*(.78 + .42*n2); c += ring*.11; c = mix(c, vec3(.045, .10, .26) + .05*n3, sh*.74);
      vec3 up = normalize(uSeaM*vec3(0., 1., 0.)), sn = normalize(uSeaM*vec3(-vSl.x, 1., -vSl.y)); float tilt = dot(sn, uSun) - dot(up, uSun); c = tilt > 0. ? mix(c, vec3(.66, .86, .90), min(tilt*1.9, .62)) : c*(1. + max(tilt*1.7, -.5)); foam = max(foam, .95*smoothstep(.17, .36, length(vSl) + (n4 - .5)*.22)*smoothstep(.6, 2.4, vHi));
      float glint = smoothstep(.70, .76, n4*.6 + n3*.45)*smoothstep(900., 60., dc); c = mix(c, vec3(.80, .91, .94), glint*.55); float fo = smoothstep(.42, .60, foam + (n4 - .5)*.45); c = mix(c, vec3(.97, .98, .97), fo); c = mix(c, mix(vec3(.62, .77, .84), vec3(.97, .90, .80), smoothstep(1500., 4200., dc)), smoothstep(250., 2600., dc)*.92); float sl = sunlit(vL, vec3(0., 1., 0.)); c *= mix(vec3(.60, .66, .84), vec3(1.), sl);
      put(c, paintAt(vec3(p.x, 0., p.y), 0.), .05 + .012*fo, vec3(0., 1., 0.));`,free:"vUp = vec3(0.);"}),r,!1),wt=(E={})=>d({side:Yt,...E,pars:"attribute vec3 aC; varying vec3 vC;",fpars:"varying vec3 vC;",vert:"vC = aC;",frag:"float lit = smoothstep(-.1, .35, dot(n, uSun)); put(wash(vC, n, lit, .6), 1., .32 + .02*step(.9, vC.r), n);"}),Y=(E,w)=>{let F=new de;return F.setAttribute("position",new Et(E.flat(2),3)),F.setAttribute("aC",new Et(w.flatMap(N=>[...N,...N,...N]),3)),F.computeVertexNormals(),F},it=(()=>{let E=[],w=[],F=(Mt,q,nt,st,ut)=>{E.push([Mt,q,nt],[Mt,nt,st]),w.push(ut,ut)},N=Oi("#f4efe2"),B=Oi("#c4452e"),V=Oi("#c99a62"),j=Oi("#fbf6e6"),tt=Oi("#4a3a3a"),lt=[[-3,.75,1],[-1.2,1.15,.9],[1,1.05,.95],[3.4,.05,1.35]];for(let Mt=0;Mt<3;Mt++)for(let q of[-1,1]){let[nt,st,ut]=lt[Mt],[ot,ht,gt]=lt[Mt+1];F([q*st,ut,nt],[q*ht,gt,ot],[q*ht*.72,.35,ot],[q*st*.72,.35,nt],N),F([q*st*.72,.35,nt],[q*ht*.72,.35,ot],[0,-.5,ot*.8],[0,-.5,nt*.9],B),F([0,ut-.12,nt],[0,gt-.12,ot],[q*ht,gt-.12,ot],[q*st,ut-.12,nt],V)}return F([-.75,1,-3],[.75,1,-3],[.54,.35,-3],[-.54,.35,-3],N),F([-.07,.8,.3],[.07,.8,.3],[.07,8.2,.3],[-.07,8.2,.3],tt),E.push([[0,1.6,.2],[.35,1.6,-3.2],[0,8,.2]],[[0,1.8,.45],[.25,1.8,3],[0,7,.45]]),w.push(j,Oi("#e9b04a")),Y(E,w)})(),_t=wt(),ct=[],At=E=>{E.forEach(([w,F,N,B,V],j)=>{ct[j]={o:ct[j]?.o??m(it,_t),x:w*Ne,z:F*Ne,k:N,h:B,near:V}});for(let w of ct.splice(E.length))w.o.removeFromParent()};At([[0,0,1,0,1]]);let Pt={value:-1},Ht={value:new te},pe=(()=>{let E=new yi(1,0),w=420,F=[],N=[];for(let V=0;V<w;V++){let j=A[Math.floor(oe()*5)],tt=j.clone().add(new te(oe()-.5,oe()-.5,oe()-.5).multiplyScalar(.75)),lt=A.slice(0,5).map(q=>q.angleTo(tt.clone().normalize()));tt.normalize();let Mt=oe();F.push(tt.x,tt.y,tt.z,.25+Mt*Mt*Mt*2.2),N.push(oe(),oe(),oe(),3+oe()*8)}let B=new en;return B.setAttribute("position",E.attributes.position),B.setAttribute("normal",E.attributes.normal),B.setAttribute("iA",new ke(Float32Array.from(F),4)),B.setAttribute("iB",new ke(Float32Array.from(N),4)),B.instanceCount=w,m(B,d({uniforms:{uB:Pt,uC:Ht},pars:"attribute vec4 iA, iB; varying vec4 vB; uniform float uB; uniform vec3 uC;",fpars:"varying vec4 vB;",free:"vFlat = position*iA.w + iB.xyz*30.;",vert:`float t = max(uB, 0.); float v = iB.w, h = v*t - 5.2*t*t; vec3 sd = normalize(cross(iA.xyz, iB.xyz - .5)); float up = max(h, -.4); float a = iB.x*6. + t*(2. + 5.*iB.y); mat2 r1 = mat2(cos(a), sin(a), -sin(a), cos(a)); vec3 q = position*vec3(1., .72, .85); q.xy = r1*q.xy; q.yz = r1*q.yz; w = vec4(uC + iA.xyz*(${He.toFixed(1)} + up) + sd*t*v*.32 + q*iA.w*step(0., uB), 1.); wn = normal; wn.xy = r1*wn.xy; wn.yz = r1*wn.yz; vB = iB;`,frag:"float lit = smoothstep(-.05, .4, dot(n, uSun)); vec3 b = mix(vec3(.62, .47, .38), vec3(.50, .48, .54), step(.5, vB.x)); put(wash(b, n, lit, 1.), 1., .16, n);"}),r,!1)})(),Xt=(()=>{let w=[],F=[];for(let B=0;B<300;B++){let V=Math.floor(oe()*4),j=A[V],tt=A[V+1],lt=j.clone().lerp(tt,.5).normalize(),Mt=new te().crossVectors(j,tt).normalize(),q=lt.addScaledVector(Mt,(oe()-.5)*1.1).add(new te(oe()-.5,oe()-.5,oe()-.5).multiplyScalar(.16)).normalize();w.push(q.x,q.y,q.z,1.2+oe()*2.8),F.push(oe(),oe(),oe(),2+oe()*oe()*14)}let N=new en;return N.setAttribute("position",new Et([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),N.setAttribute("normal",new Et([0,0,1,0,0,1,0,0,1,0,0,1],3)),N.setIndex([0,1,2,0,2,3]),N.setAttribute("iA",new ke(Float32Array.from(w),4)),N.setAttribute("iB",new ke(Float32Array.from(F),4)),N.instanceCount=300,m(N,d({side:Yt,uniforms:{uB:Pt,uC:Ht},pars:"attribute vec4 iA, iB; varying vec2 vQ; varying vec4 vB; varying float vA; uniform float uB; uniform vec3 uC;",fpars:"varying vec2 vQ; varying vec4 vB; varying float vA;",free:"vFlat = iB.xyz*50.;",vert:`float t = max(uB, 0.), k = 1. - exp(-t*2.6); vec3 c = uC + iA.xyz*(${He.toFixed(1)} + iB.w*k*.62); float sz = iA.w*(.35 + 1.1*k)*step(0., uB); vec3 Rr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); w = vec4(c + Rr*position.x*sz*1.3 + Up*position.y*sz, 1.); wn = iA.xyz; vQ = position.xy; vB = iB; vA = t;`,frag:"float e = length(vQ) + (texture(tN, vQ*.16 + vB.xy).g - .5)*1.3 + smoothstep(.25, 1.5, vA)*.95; if (e > .72 || texture(tN, vQ*.9 + vB.zw).r < .28 + .5*smoothstep(.3, .72, e) + .2*smoothstep(0., 1.2, vA)) discard; float lit = smoothstep(-.5, .6, dot(vN, uSun) + vQ.y*.5 + (vB.z - .5)*.4); put(mix(vec3(.58, .50, .56), vec3(.93, .82, .68), lit), 1., .62, n);"}),r,!1)})(),he=(E,w,F=0,N=0)=>new ln().compose(new te(E.c.x,w,E.c.z),new Yn().setFromEuler(new Pn(F,0,N)),new te(Ne,Ne,Ne)),O=E=>E*E*E*(E*(E*6-15)+10),_e=new te,Vt=new te,Qt=new Yn,Ot=new Yn,me=new te;return{root:r,isles:g,moor:At,grow:0,sea:mt,camS:G,swell:Ir,spots:A,stage(E,w=E){if(r.visible=E<12.4,!r.visible)return;c.value=w,o.value.set(0,-1,0).applyQuaternion(Zo);let F=new te(0,Ma,0).applyMatrix4(In);l.value=F.dot(o.value),Ht.value.copy(nn).applyMatrix4(In),Pt.value=E-li,pe.visible=E>=li&&E<li+2,Xt.visible=E>=li&&E<li+1.6,g.forEach((N,B)=>{let V=Ls(B),j=ss((E-V)/U_,0,1),tt=nn.y-1+6-N.pc.top*Ne+B%2*5,lt=.02*Math.sin(E*2.1+B*2),Mt=tt*O(j),q=he(N,Mt,lt*j*.8,.025*Math.sin(E*1.3+B)*j),nt=N.pc.at?{x:N.pc.at[0],z:N.pc.at[1],head:0}:Ft(N.pc.s),st=ss((E-zd-.06*B)/(li-zd-.06*B),0,1),ut=st*st*(1.6*st*st*.4+.6*st+(1-.64-.6)*1),ot=ss(ut,0,1),ht=D_(nt.x,nt.z,nt.head,-N.pc.top*0+.6+(N.pc.at?-2.3:2.4)*ci(E,li,li+1.2)+(N.pc.at?0:5.5*ci(E,8.2,9.4)));ht.multiply(new ln().makeScale(Ne,Ne,Ne)).multiply(new ln().makeTranslation(0,-N.pc.top,0));let gt=q;if(st>0){q.decompose(_e,Qt,me),ht.decompose(Vt,Ot,me);let et=Vt.clone().sub(nn).normalize();_e.lerp(Vt,ot).addScaledVector(et,Math.sin(ot*Math.PI)*26),Qt.slerp(Ot,ci(ot,0,.92)),gt=new ln().compose(_e,Qt,new te(Ne,Ne,Ne))}N.grp.visible=N.pc.at?E<10.9:E<9.5,N.homes&&(N.homes.visible=E<li+.04),N.grp.matrix.copy(In).multiply(gt),N.grp.matrixWorldNeedsUpdate=!0,a.value[B].copy(N.grp.matrix);let Gt=j>0&&j<1?30*j*j*(1-j)*(1-j):0,z=E-V-.5,pt=ss(z/.5,0,1)*Math.pow(1+Math.max(0,z-.9)*.42,-1.5)*(E>V?1:0)*(1-ci(E,8,9.3));I[B].uF.value=pt,u.value[B]=pt,I[B].o.visible=pt>.02;let J=Mt/(He-3);W.value[B].set(N.c.x,N.c.z,N.r*Math.max(.05,(1-ss(J,0,1))**.86),E<V?.32:Math.max(.32,Math.min(1,Gt*.9+pt)))}),b.forEach((N,B)=>{let V=Ls(B)+.55,j=Math.max(0,E-V);N.visible=E<V+3,N.matrix.copy(In).multiply(new ln().compose(new te(g[B].c.x+j*.6,.5*0-4.9*j*j,g[B].c.z),new Yn().setFromEuler(new Pn(j*.25,0,-j*.4)),new te(Ne,Ne,Ne))),N.matrixWorldNeedsUpdate=!0}),y.forEach((N,B)=>{let V=ss((E-5.2-N.late*.6)/(li+.05-5.2-N.late*.6),0,1),j=V*V*(3-2*V),tt=N.d.clone().applyQuaternion($o),Mt=new te(nn.x+tt.x*40,Ma-150-50*Math.max(0,tt.z),nn.z+tt.z*40-20).lerp(nn,j).addScaledVector(tt,Math.sin(j*Math.PI)*14);N.o.visible=V>0,N.o.matrix.copy(In).multiply(new ln().compose(Mt,new Yn().setFromEuler(new Pn((1-j)*.8*(N.late-.5),(1-j)*.9,0)).multiply($o),new te(1,1,1))),N.o.matrixWorldNeedsUpdate=!0}),ki.forEach((N,B)=>{let V=Od(B,E);K.value[B].w=V.dome;let j=B<7?1-ci(E,Ls(B)+.9,Ls(B)+2.4):1-ci(E,6.5,7.3);rt.value[B].set(V.ring,V.high,(B<7?ci(E,Ls(B)-1.75,Ls(B)+.1):ci(E,4.3,5.7))*j)});for(let N of ct){N.o.visible=E<9;let B=N.x+(N.near?E*1.1:0),V=N.z,j=Ir(B,V,E,w),tt=2.4,lt=(Ir(B+tt,V,E,w)-Ir(B-tt,V,E,w))/(2*tt),Mt=(Ir(B,V+tt,E,w)-Ir(B,V-tt,E,w))/(2*tt),q=new te(-lt*1.25,1,-Mt*1.25).normalize(),nt=new Yn().setFromUnitVectors(new te(0,1,0),q).multiply(new Yn().setFromAxisAngle(new te(0,1,0),N.h)).multiply(new Yn().setFromAxisAngle(new te(0,0,1),.07*Math.sin(w*1.9+N.x)));N.o.matrix.copy(In).multiply(new ln().compose(new te(B,Ma+j-.1*N.k,V),nt,new te(N.k,N.k,N.k))),N.o.matrixWorldNeedsUpdate=!0}R.visible=E>=li-.05,R.matrix.copy(In).multiply(new ln().makeTranslation(nn.x,nn.y,nn.z)),R.matrixWorldNeedsUpdate=!0;for(let N of[U,pe,Xt])N.matrix.identity(),N.matrixWorldNeedsUpdate=!0;mt.matrix.copy(In).multiply(new ln().makeTranslation(0,Ma,0)),mt.matrixWorldNeedsUpdate=!0}}}var N_={manipal:[0,0,-20,1.3],"vision-lab":[0,-26,3,1],"learning-tower":[0,26,3,1],gmng:[1,0,-20,1.45],"xy-ads":[1,-26,3,1],library:[1,27,3,1],"mr-neo":[2,0,-20,1.7],"lisbon-mba":[2,-27,3,1],sovena:[2,27,3,1],"lara-hotel":[3,0,-22,1.3],"hobby-park":[3,-28,4,1],"post-office":[3,28,4,1]},Hd=i=>{let[t,e,n,s]=N_[i],r=Ft(qn[t].s),a=Math.cos(r.head),o=Math.sin(r.head),l=(e*a+n*o)*Ne,u=(-e*o+n*a)*Ne;return{x:r.x+u,z:r.z-l,yaw:Math.PI/2+r.head,k:s*Ne}};var Kt=Ve.smoothstep,ge=Ve.lerp,bn=Ve.clamp,nl=Ce("canvas"),rs=innerWidth<760,Mn=new Ao({canvas:nl,antialias:!1,powerPreference:"high-performance"});Mn.outputColorSpace=_i;Mn.autoClear=!0;Mn.debug.checkShaderErrors=!!Qe.fps;un(nl,"webglcontextlost",()=>Qe.lost());var Wt=new Oo(Mn,{phone:rs}),zt=new on(42,1,.3,260),Aa=ld();Wt.scene.add(Aa);var Nr=12.6,Vd=innerWidth<760,Dr=[[Nr,0],[16.1,6.5],[18.7,20],[21.6,34],[24.4,57],[27.2,Vd?67:69],[29.9,Vd?81:83],[33,102],[37.8,117],[41,134],[46.3,152],[49.3,167],[51.3,181],[56.6,203],[59,206.5],[60.8,208.5],[63.6,222]],Gd=Dr.map((i,t)=>{if(!t)return 0;let e=Dr[t-1],n=Dr[t+1];if(!n)return 0;let s=(i[1]-e[1])/(i[0]-e[0]),r=(n[1]-i[1])/(n[0]-i[0]);return 2*s*r/(s+r)}),zr=i=>{if(i<=Nr)return 0;if(i>=63.6)return 222;let t=0;for(;i>Dr[t+1][0];)t++;let[e,n]=Dr[t],[s,r]=Dr[t+1],a=s-e,o=(i-e)/a,l=o*o,u=l*o;return n*(2*u-3*l+1)+a*Gd[t]*(u-2*l+o)+r*(3*l-2*u)+a*Gd[t+1]*(u-l)},Ko=[[10,"#5b93cf","#a9cde6","#fbe8cf","#8fa9c9","#7fa39a","#fff0cc","#8b8cc6"],[20,"#4c8bd0","#9cc8e6","#fdeccd","#8aa6cc","#7aa58c","#ffeec4","#8588c4"],[28,"#5a7fc4","#d9b6bd","#fdc98a","#9d8fbb","#8f7f9d","#ffd79a","#8a7ab8"],[34,"#6a72bd","#eaa79a","#fdc27a","#9d86b4","#7f7296","#ffd08a","#8472b0"],[44,"#4d4a9a","#e07f7c","#fca85c","#8a68a4","#6a5488","#ffbb74","#7462aa"],[54,"#2e2f74","#8d5596","#f08f6a","#5c4a8c","#46396f","#e8a78e","#5f54a0"],[64,"#2c2e76","#8a5496","#ee9470","#594a8c","#43386e","#e6a894","#6058a4"],[69,"#171c4e","#343a80","#7d5a97","#2f3370","#23265a","#a9b0ee","#5c5dac"]].map(i=>i.map((t,e)=>e?new Rt(t).convertLinearToSRGB():t)),ui=(i,t,e)=>{let n=0;for(;n<Ko.length-2&&i>Ko[n+1][0];)n++;let s=Ko[n],r=Ko[n+1];return e.copy(s[t]).lerp(r[t],bn((i-s[0])/(r[0]-s[0]),0,1))},Fe,$n,$u,wi,Us,re=new D,Ct=new D,Gu=new D,Zu,Zd,Kd,il,Ku,wa,as,Ra,Jd,Qd,Ln,Hi=null,Qo,Sa=!1,el=[];async function Ju(i=()=>{}){Hi=F_,Us=await jn("song.json");{let r=new FontFace("WalkHand",await(await Xr("caveat.woff2")).arrayBuffer(),{weight:"700"});document.fonts.add(await r.load()),Tn.signal.addEventListener("abort",()=>document.fonts.delete(r))}i(.1),wi=bd(),Wt.add(wi,!1),Qd=Sd(Wt,rs),$u=Td(Wt,innerWidth/innerHeight<.8?3.75:4.35),i(.2),[$n,Fe]=await Promise.all([wd(Wt).then(r=>(i(.7),r)),Ad()]),Wt.add(Fe.root),Zu=Du(Us.lines,Wt,innerWidth/innerHeight<.8);let t=$n["vision-lab"].grp,e=t.localToWorld(new D(0,6.1,4)),n=t.localToWorld(new D(0,6.1,5)).sub(e).normalize();il=$n["learning-tower"],Jd=[[fd(Wt),46],[dd(Wt,e,n),60],[pd(Wt,rs),116]],Kd=md(Wt),Zd=gd(),Ku=Ed(Wt,rs),el.push(...Wt.scene.children.filter(r=>r!==Aa&&r!==wi)),Ea=innerWidth/innerHeight<.8?"p":"l",Ln=await kd(Wt,rs),wa=Pd(Wt,Ln.isles,rs),as=Dd(Wt,zr,rs),wa.glance.push(...as.glance),Ra=Ud(Wt,await jn("stars.json"),Us.hits),vt.uBC.value.copy(nn).applyMatrix4(In),Ln.spots.forEach((r,a)=>vt.uBD.value[a].copy(r)),tp(),i(.95)}var Ea="",qu=!1,F_={p:[-538.6,172,264.7],q:[-.107,-.5248,-.0667,.8418],m:[1.94,0,0,0,0,3.45,0,0,-.54,.07,-1,-1,0,0,-8,0]};async function Qu(i=Ea){Ea=i;let t=await Qe.shot(qu),e=new _n(t.canvas);e.generateMipmaps=!1,e.minFilter=We,e.colorSpace=Le,Hi=t,Wt.uniforms.tP.value?.dispose(),Wt.uniforms.tP.value=e,Ln.moor([...t.boats,i==="p"?[-334,82,1.7,1.9,1]:[-306,-4,1.9,1.9,1]]),qu=!0}var Ur=[],Wd=new Set,Yu=[new Set,new Set,new Set];function jd(i,t){for(let e of i)Vi(e,{}),Wt.scene.traverseVisible(n=>{if(!(n.isMesh||n.isPoints||n.isLine)||Wd.has(n))return;Wd.add(n),Ur.push([n,n.material,t]);let s=n.material.userData.depth;s&&Wt.casters.includes(n)&&Ur.push([n,s,t])})}function Ta(i){if(!Ur.length)return!1;for(Mn.setRenderTarget(Wt.rt);i>0&&Ur.length;i--){let[t,e,n]=Ur.shift(),s=t.material,r=t.children;t.material=e,t.children=[],Mn.compile(t,zt,Wt.scene),t.material=s,t.children=r,Yu[n].add(e),Mn.info.programs.length===Ta.n&&(i+=.98),Ta.n=Mn.info.programs.length}return Mn.setRenderTarget(null),!0}function ju(i){if(Ur.some(t=>t[2]<=i))return!1;for(let t=0;t<=i;t++)for(let e of Yu[t]){if(!Mn.properties.get(e).currentProgram?.isReady())return!1;Yu[t].delete(e)}return!0}function tp(){let i={...ie};ie.yaw=ie.pitch=ie.body=0,Sa&&sp(),k_(),Vi(80);{let t=nl.getBoundingClientRect();Ra.lay(zt,["#back","#cv"].map(e=>{let n=Ce(e).getBoundingClientRect();return[n.left-t.left,n.right-t.left,n.bottom-t.top]}),t.width,t.height)}Vi(we+.01),Qo={p:zt.position.clone(),q:zt.quaternion.clone(),f:zt.fov},Object.assign(ie,i)}function sl(i=innerWidth,t=innerHeight,e){if(zt.aspect=i/t,Ln){tp();let n=i/t<.8?"p":"l";n!==Ea&&(Wt.uniforms.tW.value?.dispose(),Zu=Du(Us.lines,Wt,n==="p"),Ea=n,qu&&Qu(n).catch(()=>{}))}e&&(Fr.sharp=e),Wt.size(i,t,Fr.sharp)}var Lr=(i,t,e,n,s)=>Kt(i,t,e)*(1-Kt(i,n,s)),ie={yaw:0,pitch:0,body:0,step:0},ep=0,np=null,Xd=0,Wu=0,mn=new D,ip=()=>np??=Object.values($n).map(i=>{let t=new xi().setFromObject(i.grp),e=t.getSize(new D),n=t.getCenter(new D);return[n.x,n.z,Math.hypot(e.x,e.z)*.4+.6,i.st.s]});function z_(i,t){let e=1-Math.exp(-(ie.yaw*ie.yaw+ie.pitch*ie.pitch)/.1);if(e<1e-4)return 0;ip(),mn.copy(re).sub(Ct);let n=Math.hypot(mn.x,mn.z),s=Math.atan2(mn.y,n),r=Ct.x-i,a=Ct.z-t,o=Math.hypot(r,a),l=Ct.y-1.4,u=zt.aspect<.8,c=ge(o,Math.min(o,u?12:10),e),d=Math.atan2(r,a)+ie.yaw,m=Math.atan2(mn.x,mn.z)-Math.atan2(-r,-a),h=Math.atan2(mn.x,mn.z)+ie.yaw-Math.atan2(Math.sin(m),Math.cos(m))*.65*e,v=Math.sin(d),_=Math.cos(d),p=c;for(let[A,C,S]of np){let y=A-i,R=C-t,L=y*v+R*_,I=Math.abs(y*_-R*v);L>0&&I<S&&(p=Math.min(p,Math.max(2.6,L-Math.sqrt(S*S-I*I))))}c=ge(c,p,e);let f=ge(l,Math.max(1,l*(c/o))+.35,e),M=Math.atan2(f,c),x=M+ie.pitch,g=bn(x,.03,1.15),T=Math.hypot(c,f);Ct.set(i+v*Math.cos(g)*T,1.4+Math.sin(g)*T,t+_*Math.cos(g)*T);let b=ge(s,Math.min(s,Math.max(-.02,s*ep)),e)-(g-M)*.92-Math.min(0,x-g)*1;return re.set(Ct.x+Math.sin(h)*Math.cos(b)*12,Ct.y+Math.sin(b)*12,Ct.z+Math.cos(h)*Math.cos(b)*12),e}function B_(i){let t=zr(i),{x:e,z:n,head:s}=Ft(t),r=zt.aspect<.8,a=0;for(let T of ns)a+=T.side*Math.exp(-(((t-(T.s-9))/5.5)**2));let o=1-Kt(i,10.5,15.2),l=Lr(i,21,22.4,23.5,24.5),u=Lr(i,25,26.4,29.4,31),c=Lr(i,55.7,58,60.6,62.4);zt.fov=(r?72:36.4)+l*(r?4:6)+u*(r?1:2);let d=(r?14:14.8)+o*3+u*1.4+l*(r?5.5:1.8)+c*(r?3.6:2),m=Ft(t-d),h=Ft(t+11),v=(r?.2-l*1.2:.9)-a*(r?3.4:1.2),_=Math.cos(s),p=-Math.sin(s),f=a*(r?3:3.6),M=(r?5.5:5.6)+o*1.6-l*2+u*2.2;Ct.set(m.x+_*v,M,m.z+p*v),re.set(h.x+_*f,(r?4.9:2.3)+u*.3,h.z+p*f);{let T=(I,U)=>Math.atan2(I-Ct.x,Ct.z-U),b=T(e,n),A=Math.atan(Math.tan(zt.fov*Math.PI/360)*zt.aspect),C=0,S=0,y=0,R=r?.74:.54,L=r?5:0;for(let[I,U,W,G]of ip()){if(r&&G===184)continue;let Q=Kt(t,G-27+L,G-15+L*.6)*(1-Kt(t,G-6,G+3));if(Q<.001)continue;let X=T(I,U)-b,at=Math.asin(Math.min(.9,W/Math.hypot(I-Ct.x,U-Ct.z)));C=Math.min(C,Q*(X-at)),S=Math.max(S,Q*(X+at)),y+=Q}if(y>0){let I=bn(((S-C)/(A*1.86)-1)*d*.9,0,r?ge(5.5,2.5,Lr(t,152,160,190,200)):1.6);if(I>.01){d+=I;let U=Ft(t-d);Ct.set(U.x+_*v,M+I*.1,U.z+p*v);let W=d/(d-I);C/=W,S/=W}}if(y>0){let I=Math.min(1,y),U=T(e,n),W=T(re.x,re.z),G=U+bn((C+S)/2,-A*R,A*R),Q=ge(W,G,I*.92),X=Math.hypot(re.x-Ct.x,re.z-Ct.z);re.set(Ct.x+Math.sin(Q)*X,re.y,Ct.z-Math.cos(Q)*X)}}if(l>0){let T=il.grp.position;if(r){let b=(R,L)=>Math.atan2(R-Ct.x,Ct.z-L),A=b(e,n),C=b(re.x,re.z),S=ge(C,A+(b(T.x,T.z)-A)*.44,l),y=Math.hypot(re.x-Ct.x,re.z-Ct.z);re.set(Ct.x+Math.sin(S)*y,ge(re.y,4.6,l),Ct.z-Math.cos(S)*y)}else re.lerp(Gu.set(ge(e,T.x,.6),4.9,T.z),l*.42)}let x=Lr(i,60.3,63.2,64.9,67.4);if(c>0&&(zt.fov-=c*(r?29:7),r||re.lerp(as.aim,c*.66)),x>0){let T=x*(r?3.6:.4);Ct.x-=_*T,Ct.z-=p*T,Ct.y+=x*(r?3.4:2.2),r||re.lerp(as.plot,x*.42)}if(r)for(let[T,b,A,C,S=.5,y=.8]of wa.glance){let R=Lr(i,T-.7,T+S,b-.4,b+y)*A;R>.001&&re.lerp(C,R)}if(r){let T=Math.atan2(re.x-Ct.x,Ct.z-re.z),b=Math.atan2(Math.sin(Math.atan2(e-Ct.x,Ct.z-n)-T),Math.cos(Math.atan2(e-Ct.x,Ct.z-n)-T)),A=Math.atan(Math.tan(zt.fov*Math.PI/360)*zt.aspect),C=Math.abs(b)-A*.42,S=A*.32,y=C>0?Math.sign(b)*(C-S*Math.tanh(C/S)):0,R=Math.hypot(re.x-Ct.x,re.z-Ct.z);re.x=Ct.x+Math.sin(T+y)*R,re.z=Ct.z-Math.cos(T+y)*R}let g=Kt(i,64.9,68.2);if(g>0){let T=Ft(t-(r?22:23)),b=T.x,A=r?4.4:4.2,C=T.z,S=Math.atan2(e-b,C-n)+(r?.115:.02),y=r?.325:.172,R=20;mn.copy(re).sub(Ct).normalize(),Gu.set(Math.sin(S)*Math.cos(y),Math.sin(y),-Math.cos(S)*Math.cos(y)),Ct.lerp(new D(b,A,C),g),mn.lerp(Gu,g).normalize(),re.copy(Ct).addScaledVector(mn,R),zt.fov=ge(zt.fov,r?66:50,g)}return[Ct.x,Ct.y,Ct.z,Math.atan2(re.x-Ct.x,Ct.z-re.z),Math.atan2(re.y-Ct.y,Math.hypot(re.x-Ct.x,re.z-Ct.z)),zt.fov]}var jo=12,O_=72,tl=null;function k_(){let i=Math.ceil((O_-we)*jo)+1,t=Array.from({length:i},(o,l)=>B_(we+l/jo)),e=(zt.aspect<.8?.85:.7)*jo,n=Math.ceil(e*3),s=Array.from({length:2*n+1},(o,l)=>Math.exp(-((l-n)**2)/(2*e*e))),r=s.reduce((o,l)=>o+l),a=(o,l)=>o<0?2*t[0][l]-t[Math.min(-o,i-1)][l]:o>=i?t[i-1][l]:t[o][l];tl=t.map((o,l)=>t[0].map((u,c)=>{let d=0;for(let m=-n;m<=n;m++)d+=s[m+n]*a(l+m,c);return d/r}))}var H_=i=>{let t=bn((i-we)*jo,0,tl.length-1.001),e=Math.floor(t),n=t-e,s=u=>tl[bn(u,0,tl.length-1)],r=s(e-1),a=s(e),o=s(e+1),l=s(e+2);return a.map((u,c)=>u+.5*n*(o[c]-r[c]+n*(2*r[c]-5*u+4*o[c]-l[c]+n*(3*(u-o[c])+l[c]-r[c]))))},V_=new Rt(1,.94,.8),qd=[21.6,22.08,22.55,23.46,23.69,23.88],Jo=.1,Yd=0,sp=()=>{Sa=!1;for(let i of Object.values($n))i.grp.scale.setScalar(Go),i.grp.position.set(i.x,.04,i.z),i.grp.rotation.y=i.yaw};function Vi(i,{time:t=i,draw:e=null,beat:n=0,amount:s=null,dt:r=0}={}){if(i<we)return W_(i,t);Sa&&sp(),Wt.box=null,wi.visible=!0,Fe.root.visible=!0,Wt.uniforms.uRun.value=0;for(let y of el)y.visible=!0;Ku.visible=!1,Ln.root.visible=!1,vt.uAll.value=0,vt.uGlobe.value=0,vt.uBleed.value.y=0,Wt.uniforms.uHit.value.w=0,vt.uRigid.value=0,Fe.root.matrixAutoUpdate=!0,Fe.root.scale.setScalar(Rr),vt.uFar.value=110,zt.near=.3,zt.far=260,Wt.uniforms.uBrush.value=1;let a=zr(i),{x:o,z:l,head:u}=Ft(a);vt.uTime.value=t,vt.uMan.value.set(o,0,l),Ue.value=i;let c=a-Yd;if(Yd=a,r){let y=Math.abs(c)/r;Jo+=c/Fe.stride*Math.min(1,4.6/Math.max(y,.01))}else Jo=a/Fe.stride+.1;Jo+=ie.step,ie.step=0,Fe.root.position.set(o,.02,l),Fe.root.rotation.y=Math.PI+u+ie.body,Fe.pose(Jo,s??Kt(i,Nr-.1,Nr+.7)),Fe.dress(Kt(a,52,62)+Kt(a,102,111)+Kt(a,137,146)+Kt(a,200,208));let d=Kt(i,11.6,15.2);vt.uWake.value=21*Kt(i,58.6,62.6),vt.uPath.value.set(d>.999?30:0,l,ge(-6,ge(24,2.6,Kt(i,58.6,62.6)),d)+n*.9*d+(i<11.4?-20:0),0),Wt.uniforms.uDraw.value=e??bn((i-.3)/6.5,0,1),vt.uIsl.value=bn(i/10.8,0,1);let m=0;for(let y=0;y<6;y++)m+=Kt(i,qd[y]-.05,qd[y]+.3)/6;il.uLevel.value=m>0?-1.5+m*17.5:-4,$n["lara-hotel"].uLevel.value=i<43?-4:ge(-1.5,7.6,Kt(i,44.6,48.2)),$n["mr-neo"].uGlow.value=ge(-1,11,bn((i-41.4)/1.9,0,1));let h=Aa.userData.u;ui(i,1,h.uTop.value),ui(i,2,h.uMid.value),ui(i,3,h.uLow.value),ui(i,4,h.uFar2.value),ui(i,5,h.uFar.value),ui(i,6,vt.uLight.value),ui(i,7,vt.uShade.value),h.uSunCol.value.copy(vt.uLight.value),vt.uDusk.value=Kt(i,40,60),h.uNight.value=Kt(i,66.4,69.6),h.uInkRun.value=bn((i-64.9)/4.4,0,1),h.uSet.value=.34*Kt(i,54,60.5),h.uCity.value=Kt(i,21,27),h.uAmt.value=Kt(i,12.2,17)+1.4*Kt(i,15.5,18.5),vt.uSun.value.set(ge(-.34,.3,Kt(i,16,46)),ge(.62,.34,Kt(i,22,50)),ge(.72,-.62,Kt(i,20,46))).normalize();let v=zt.aspect<.8,_=0,p=Kt(i,64.9,68.2),f=H_(i);if(zt.fov=f[5],Ct.set(f[0],f[1],f[2]),v&&p<1){let y=Math.atan(Math.tan(f[5]*Math.PI/360)*zt.aspect),R=Math.atan2(o-Ct.x,Ct.z-l)-f[3],L=Math.atan2(Math.sin(R),Math.cos(R)),I=Math.abs(L)-y*.6,U=y*.18;I>0&&(f[3]+=Math.sign(L)*(I-U*Math.tanh(I/U))*(1-p))}re.set(Ct.x+Math.sin(f[3])*Math.cos(f[4])*20,Ct.y+Math.sin(f[4])*20,Ct.z-Math.cos(f[3])*Math.cos(f[4])*20),vt.uR.value=br;let M=as.step(i,a);M>0&&(vt.uR.value=ge(br,900,M*M)),mn.copy(as.easel).sub(Ct).normalize(),h.uHalo.value.set(mn.x,mn.y,mn.z,vt.uBoard.value.z),ep=p,h.uHills.value=1-Kt(_,.02,.35);let x=z_(o,l);zt.fov+=x*(v?4:8),Wt.lead.set(-Math.sin(ie.yaw),-Math.cos(ie.yaw)),zt.position.copy(Ct),zt.up.set(0,1,0),zt.lookAt(re),zt.updateProjectionMatrix(),zt.updateMatrixWorld(),h.uInv.value.multiplyMatrices(zt.matrixWorld,zt.projectionMatrixInverse),h.uCam.value.copy(zt.position),h.uDip.value=.12*Math.sqrt(Math.max(1,Ct.y/3)*(_>0?1:br/vt.uR.value)),Ra.step(i,zt,innerWidth,nl.clientHeight||innerHeight);for(let y of Object.values($n))y.grp.visible=_>.02||y.st.s>a-(x>0?78:i>60?0:26)&&y.st.s<a+78;for(let y of $u)y.grp.visible=_>.02||y.s>a-(x>0?60:20)&&y.s<a+60;let g=_>.02,T=x>0?100:34;for(let[y,R,L]of Qd)y.visible=g||R>l-88&&L<l+T;g?wi.userData.reach(999,999):wi.userData.reach(92,T+8),wa.step(i,a,x>0);for(let[y,R]of Jd)y.visible=a<R+(x>0?40:0);let b=Wt.uniforms.uPan.value,A=Math.atan2(re.y-Ct.y,Math.hypot(Ct.x-re.x,Ct.z-re.z)),C=Math.atan2(re.x-Ct.x,Ct.z-re.z),S=450/Math.tan(zt.fov*Math.PI/360);Xd+=Math.atan2(Math.sin(C-Wu),Math.cos(C-Wu)),Wu=C,b.set(Xd*S,A*S),h.uCalm.value=Math.max(v?.8*Kt(i,37.5,40.8):0,Kt(i,63.5,67)),Wt.uniforms.uInk.value.setRGB(.13,.12,.25).lerp(V_,v?Kt(i,40.55,40.85):Kt(i,48.9,49.15));{let y=!v&&i>56.93&&i<62.36;Zu(i,zt.aspect,i>66.4?v?-.522:-.575:y?-.105:0,(i>66.4||y)&&!v?.82:1,y?.215:0)}return Wt.uniforms.uWI.value.z*=1-x,wi.userData.follow(l),a}var Ca=(i=!1)=>Wt.render(zt,i),Fr={sharp:Math.min(devicePixelRatio,rs?1.6:1.5),load:Ju,resize:sl,stage:Vi,paint:(i=!0)=>Ca(i),get rise(){return Ln},get city(){return $n},get rain(){return Kd},get last(){return as},get stars(){return Ra},get air(){return Zd},painter:Wt,U:vt,sky:Aa,cam:zt,view:ie,get man(){return Fe},renderer:Mn};window.__walk=Fr;function rp(){Mn.setAnimationLoop(null),Mn.dispose(),Mn.forceContextLoss(),window.__walk===Fr&&delete window.__walk}var we=12.4,Te=D,De=new on,G_=(i,t)=>{let e=i.length,n=0;for(;n<e-2&&t>i[n+1].t;)n++;let s=i[n],r=i[n+1],a=r.t-s.t,o=bn((t-s.t)/a,0,1),l=o*o,u=l*o,c=h=>h<=0||h>=e-1||i[h].p.equals(i[h-1].p)||i[h].p.equals(i[h+1].p),d=h=>{let v=_=>c(_)?0:(h(i[_+1])-h(i[_-1]))/(i[_+1].t-i[_-1].t);return h(s)*(2*u-3*l+1)+a*v(n)*(u-2*l+o)+h(r)*(3*l-2*u)+a*v(n+1)*(u-l)},m=h=>new Te(d(v=>v[h].x),d(v=>v[h].y),d(v=>v[h].z));return{p:m("p"),l:m("l"),f:d(h=>h.f)}},Xu=[-38.6,1.2,3],$d=2.5;function W_(i,t){if(!Sa){Sa=!0;for(let y of el)y.traverse(R=>{R.frustumCulled=!1})}let e=Hi.m[5]/Hi.m[0],n=Math.max(1,zt.aspect/e),s=Math.max(1,e/zt.aspect),r=Math.atan(1/(Hi.m[5]*n))*360/Math.PI;Wt.uniforms.uPS.value.set(1/s,1/n);let a=zt.aspect<.8,o=.5,l=new Te(...Hi.p).multiplyScalar(o),u=new Xe(...Hi.q),c=new Te(0,0,-1).applyQuaternion(u).multiplyScalar(300).add(l),d=nn,m=a?[{t:0,p:l,l:c,f:r},{t:2.6,p:l,l:c,f:r},{t:4.1,p:new Te(-252,30,104),l:new Te(-94,40,4),f:52},{t:5.1,p:new Te(-214,58,250),l:new Te(-46,62,0),f:51},{t:6.3,p:new Te(-130,86,440),l:new Te(4,66,0),f:50},{t:8.6,p:new Te(0,132,410),l:d.clone(),f:48},{t:12.4,p:new Te(0,132,390),l:d.clone(),f:47}]:[{t:0,p:l,l:c,f:r},{t:2.6,p:l,l:c,f:r},{t:4.1,p:new Te(-190,20,98),l:new Te(-80,38,2),f:42},{t:5.1,p:new Te(-160,42,206),l:new Te(-34,60,0),f:41},{t:6.3,p:new Te(-60,62,305),l:new Te(4,68,0),f:38},{t:8.6,p:new Te(6,112,275),l:d.clone().add(new Te(0,6,0)),f:36},{t:12.4,p:new Te(6,112,262),l:d.clone().add(new Te(0,6,0)),f:36}],h=G_(m,i);De.position.copy(h.p);let v=i>7.3?Math.exp(-(i-7.3)*4.5):0;De.position.y+=v*2.2*Math.sin((i-7.3)*38),De.position.x+=v*1.3*Math.sin((i-7.3)*29),De.up.set(0,1,0),i<=2.6?De.quaternion.copy(u):De.lookAt(h.l),De.fov=h.f,De.aspect=zt.aspect,De.near=2,De.far=5e3,De.updateProjectionMatrix();let _=1-Kt(i,2.6,4.2),p=De.projectionMatrix.elements;p[8]=Hi.m[8]*s*_,p[9]=Hi.m[9]*n*_,De.projectionMatrixInverse.copy(De.projectionMatrix).invert(),De.updateMatrixWorld(),zt.fov=h.f,zt.near=2,zt.far=5e3,zt.position.copy(De.position).applyMatrix4(In),zt.quaternion.copy(Zo).multiply(De.quaternion),zt.projectionMatrix.copy(De.projectionMatrix),zt.projectionMatrixInverse.copy(De.projectionMatrixInverse),zt.matrixAutoUpdate=!0,zt.updateMatrixWorld();let f=Kt(i,10.2,we);if(f>0){let y=new Te(Ft(0).x,1.6,Ft(0).z),R=zt.position.clone().sub(y),L=Qo.p.clone().sub(y),I=R.length(),U=L.length(),W=new Xe().setFromUnitVectors(R.clone().normalize(),L.clone().normalize()),G=new Xe,Q=Kt(f,0,.9),X=Kt(f,.05,1);G.slerp(W,Q),zt.position.copy(R.normalize().applyQuaternion(G).multiplyScalar(Math.exp(ge(Math.log(I),Math.log(U),X))).add(y)),zt.quaternion.slerp(Qo.q,Kt(f,0,.85)),zt.fov=ge(h.f,Qo.f,f),zt.near=ge(2,.3,f),zt.updateProjectionMatrix(),zt.updateMatrixWorld()}vt.uTime.value=t,Ue.value=-99;let M=Ft(0);vt.uMan.value.set(M.x,0,M.z);let x=Kt(f,.55,1);vt.uR.value=ge(He,br,x),vt.uGlobe.value=1-x,vt.uAll.value=1,vt.uFar.value=Math.exp(ge(Math.log(1e3),Math.log(110),f)),Wt.uniforms.uRun.value=Kt(i,9.7,11.7),vt.uPath.value.set(0,0,-99,0),Wt.uniforms.uDraw.value=1,Wt.uniforms.uBrush.value=Kt(i,.3,2)*.999+(i>=2?.001:0);let g=bn((i-7.7)/1.8,0,1)**1.15;vt.uIsl.value=g,wi.userData.reach(999,999),wi.visible=g>0;for(let y of el)y.visible=g>0;Ku.visible=g>0&&i<11.5,Fe.root.visible=!0,Fe.pose(.1,0),Fe.dress(0);let T=i<7.34;if(vt.uRigid.value=T?1:0,Fe.root.matrixAutoUpdate=!T,!T){let y=Ft(37),R=Xu[0]*Math.cos(y.head)*.5,L=-Xu[0]*Math.sin(y.head)*.5,I=bn((i-7.75)/1.75,0,1),U=I*I*I*(I*(I*6-15)+10),W=Ft(37-17.5),G=Ft(ge(37-17.5,0,U));Fe.root.position.set(G.x+(y.x+L-W.x)*(1-U),.02,G.z+(y.z-R-W.z)*(1-U)),Fe.root.rotation.y=Math.PI+ge(y.head,M.head,U),Fe.root.scale.setScalar(Rr*ge($d,1,Kt(f,0,.7)))}Object.entries($n).forEach(([y,R],L)=>{R.grp.visible=i>=7.34;let I=Hd(y),U=bn((i-7.75-L%3*.16)/1.75,0,1),W=U*U*U*(U*(U*6-15)+10),G=Math.atan2(Math.sin(R.yaw-I.yaw),Math.cos(R.yaw-I.yaw));R.grp.position.set(ge(I.x,R.x,W),.04,ge(I.z,R.z,W)),R.grp.rotation.y=I.yaw+G*W,R.grp.scale.setScalar(ge(I.k,Go*ge(1.45,1,Kt(f,.3,.9)),W))});for(let y of $u)y.grp.visible=g>.5;wi.userData.follow(M.z);let b=Aa.userData.u;b.uTop.value.setRGB(.46,.66,.84),b.uMid.value.setRGB(.74,.84,.9),b.uLow.value.setRGB(.985,.85,.68),ui(10,4,b.uFar2.value),ui(10,5,b.uFar.value),ui(10,6,vt.uLight.value),ui(10,7,vt.uShade.value),b.uSunCol.value.copy(vt.uLight.value),vt.uDusk.value=0,b.uNight.value=0,b.uCity.value=0,b.uAmt.value=3,b.uHills.value=0,b.uDip.value=0,il.uLevel.value=$n["lara-hotel"].uLevel.value=-99,$n["mr-neo"].uGlow.value=-9,vt.uSun.value.set(-.5,.62,.6).normalize(),b.uInv.value.multiplyMatrices(De.matrixWorld,De.projectionMatrixInverse),b.uCam.value.copy(De.position),vt.uSun.value.applyQuaternion(Zo);let A=new Te(4,40,0).applyMatrix4(In);Wt.box=f<.6?{c:A,r:170}:null,Ln.root.visible=!0;for(let y of wa.all)y[0].visible=!1;for(let y of as.all)y[0].visible=!1;Ra.root.visible=!1,b.uInkRun.value=b.uSet.value=b.uHalo.value.w=0,b.uCalm.value=0,vt.uEnd.value=-1e5,Ln.camS.value.copy(De.position),Ln.grow=g,Ln.stage(i,t),Ln.sea.visible=i<11.7,T&&Fe.root.matrix.copy(Ln.isles[0].grp.matrix).multiply(new $t().compose(new Te(...Xu),new Xe().setFromAxisAngle(new Te(0,1,0),Math.PI/2),new Te(1,1,1).multiplyScalar(Rr*$d/.5)));let C=i-7.3;vt.uBleed.value.set(C>0?.12+1.45*(1-Math.exp(-C*1.5)):0,Kt(i,7.28,7.5)*(1-Kt(i,8.1,9.3))*.88,0,0);let S=d.clone().project(De);return Wt.uniforms.uHit.value.set(S.x*.5+.5,S.y*.5+.5,C>0?1.15*(1-Math.exp(-C*2.4)):0,C>0?ge(1,.22,Kt(i,7.9,9.4)):0),Wt.uniforms.uHitW.value=C>0?1:0,Wt.uniforms.uPan.value.set(0,0),Wt.uniforms.uWI.value.z=0,0}var Se=Fr,wn=(i,t,e)=>Math.max(t,Math.min(e,i)),Pe=Qe.root,Fn=88.4,ls=66.2,Sn=2.2,gl=matchMedia("(prefers-reduced-motion: reduce)").matches,dl=[[0,1,2.2],[3,4.2,5.6,6.8,7.4,8.2,9.3,10.6,11.6],[14,17.9,20,23,26.4,28.6,31.4,35.6,39.4,44.6,47.8,50.6,53,56.4,58.2,60.4,63,65,67.4,72,79,85,88]],Gi=[["The islands",3.6],["One planet",9.5],["The road",13.4],["Manipal",16.6],["Image lab",19.3],["Learning Tower",22.8],["GMNG",26.2],["XY ADS",28.9],["The Library",31.6],["Lisbon and MIT",34.8],["Sovena",39.6],["MR Neo",44.6],["Lará",47.6],["Hobby Park",50.6],["Post Office",52.6],["The CV",59.9],["The empty plot",64],["The stars",81.6]],cs=()=>vl.clientHeight,Da=()=>Math.max(170,cs()*.24),Or=()=>cs()*2.5,pp=.36,oh=()=>Or()+(ls-we)*Da(),dh=i=>i<Sn?0:i<we?(i-Sn)/(we-Sn)*Or():i<ls?Or()+(i-we)*Da():oh()+(i-ls)*Da()*pp,X_=i=>i<Or()?Sn+Math.max(i,0)/Or()*(we-Sn):i<oh()?we+(i-Or())/Da():ls+(i-oh())/Da()/pp,fi=null,Br=!1,bt=0,Dn=0,Kn=0,ze=!1,Ti=!1,q_=0,lh=!1,rl=0,ul=0,th=0,eh=0,hl=0,Pa=0,Y_=0,$_=!1,mp=!1,gp=Ce("#hint"),Je=Ce("audio"),Hr=Ce("#play"),vl=Ce("canvas"),vn=Ce("#scr"),xl=i=>{lh=!0,vn.scrollTop=dh(i),q_=0,requestAnimationFrame(()=>requestAnimationFrame(()=>lh=!1))},vp=()=>{Ce("#road").style.height=`${dh(Fn)+cs()}px`},Os=()=>{Hr.textContent=ze||Ns?"Pause the song":bt>Fn-.4?"Play it again":"Play it with the song",Hr.setAttribute("aria-pressed",ze)},Ns=!1,yl=()=>{Ns&&(Ns=!1,Je.pause(),Os())},Z_=()=>{ze=!1,Ns=!Je.ended,Kn=bt,Dn=0,xl(bt),Os()},ph=()=>{ze&&Vr()},Vr=()=>{ze=!1,Br=!1,Ns=!1,Je.pause(),Kn=bt,xl(bt),Os()},mh=async()=>{Fs(!1),Wi=!0,bt>Fn-.4&&(os(),Bs(-1),bt=Kn=Sn,Dn=0);let i=fi??bt;Je.volume=1;try{Je.currentTime=i,await Je.play(),Math.abs(Je.currentTime-i)>.3&&(Je.currentTime=i,await new Promise(t=>{Je.addEventListener("seeked",t,{once:!0}),setTimeout(t,600)})),Kn=bt,ze=!0,ul=Us.hits.findIndex(t=>t[0]>bt),$_=!0,Pe.classList.add("on")}catch{ze=!1}Os()};Hr.onclick=()=>Ns?yl():ze?ph():mh();Je.onended=()=>{Ns?yl():ph()};un(vn,"scroll",()=>{let i=vn.scrollTop;if(lh||!Ti)return;let t=wn(X_(i),Sn,Fn);if(ze){if(Math.abs(dh(bt)-i)<1)return;Vr();return}t<Fn-.6&&yl(),Kn=t,fi=null,Y_=0,i>8&&Pe.classList.add("on")},{passive:!0});for(let i of["wheel","touchmove"])un(Pe,i,()=>{ze&&Vr()},{passive:!0});un(Pe,"wheel",i=>{if(i.ctrlKey)return;let t=Math.abs(i.deltaX)>Math.abs(i.deltaY);t&&i.preventDefault(),(t||!vn.contains(i.target))&&(vn.scrollTop+=(t?i.deltaX:i.deltaY)*(i.deltaMode?18:1))},{passive:!1});un(window,"keydown",i=>{if(i.key!=="Tab"&&i.stopPropagation(),i.metaKey||i.ctrlKey||i.altKey)return;let t=i.composedPath()[0],e=/^(BUTTON|A)$/.test(t.tagName);if(i.key==="Escape"){Ei>=0?Ce("#star button").click():zs>=0?Bs(-1):Si?Fs(!1):Qe.leave();return}if(!Ti)return;let n={ArrowLeft:[.35,0],ArrowRight:[-.35,0],ArrowUp:[0,-.22],ArrowDown:[0,.22]}[i.key];if(Si&&n){i.preventDefault(),Mp(...n);return}if(i.code==="Space"&&!e){i.preventDefault(),Hr.click();return}let s={ArrowRight:1,ArrowLeft:-1}[i.key];if(s){let a=Gi.findIndex(o=>o[1]>bt+.2);gh(s>0?a<0?Fn:Gi[a][1]:Gi.findLast(o=>o[1]<bt-.6)?.[1]??Sn);return}let r={ArrowDown:.12,ArrowUp:-.12,PageDown:.85,PageUp:-.85,Home:-1e4,End:1e4}[i.key];r&&(i.preventDefault(),ze&&Vr(),vn.scrollTop+=r*cs())},{capture:!0});var gh=i=>{Fs(!1),Wi=!0,yl(),os();let t=ze;t&&(Je.pause(),ze=!1),Kn=i,fi=null,(Math.abs(i-bt)>9||gl)&&(i>ml()?fi=i:(bt=i,Dn=0)),xl(i),Pe.classList.add("on"),Os(),t&&(bt=i,mh())},xp=Ce("#marks");Gi.forEach(([i,t])=>{let e=document.createElement("button");e.innerHTML="<i></i>",e.append(Object.assign(document.createElement("span"),{textContent:i})),e.onclick=()=>gh(t),e.setAttribute("aria-label",`Go to ${i}`),xp.append(e)});var yp=(i,t)=>{let e=Se.cam,n=e.position.clone().set(i/innerWidth*2-1,1-t/vl.clientHeight*2,.5).unproject(e).sub(e.position).normalize(),s=e.position,r=vt.uMan.value,a=vt.uR.value,o=s.x-r.x,l=s.z-r.z,u=(n.x*n.x+n.z*n.z)/a,c=n.y+2*(o*n.x+l*n.z)/a,d=s.y+(o*o+l*l)/a,m=c*c-4*u*d,h=m<0?-1:(-c-Math.sqrt(m))/(2*u);return h>0||(h=m<0?27:(-c+Math.sqrt(m))/(2*u)),h>0?(h=Math.min(h,27),[s.x+n.x*h,s.z+n.z*h]):null},Un=null,al=null,ch=Ce("#look"),cn={yaw:0,pitch:0},Si=!1,Nn=null,Wi=!1,nh=0,pl=0,_p=()=>{let i=Math.round(ie.yaw/6.28319)*6.28319;i&&(ie.yaw-=i,cn.yaw-=i,ie.body-=i)},Fs=i=>{i!==Si&&(Si=i,Pe.classList.toggle("look",i),ch.textContent=i?"Walk on":"Look around",ch.setAttribute("aria-pressed",i),clearTimeout(Fs.t),Pe.classList.remove("tell"),i?(ze&&Vr(),Kn=bt,Wi=!1,mp=!0,gp.textContent="Drag to look around",Pe.classList.add("tell"),Fs.t=setTimeout(()=>Pe.classList.remove("tell"),3500)):(_p(),Wi=!0))},Mp=(i,t)=>{cn.yaw+=i,cn.pitch=wn(cn.pitch+t,-1.05,.85),Wi=!1};ch.onclick=()=>Fs(!Si);un(vn,"pointermove",i=>{if(!Un||!Ti||bt<we+.3||i.pointerId!==Un[3])return;let t=i.clientX-Un[0],e=i.clientY-Un[1];if(!Nn){if(Math.hypot(t,e)<9||i.pointerType!=="mouse"&&!Si&&Math.abs(t)<Math.abs(e))return;Nn=[i.clientX,i.clientY,i.timeStamp];try{vn.setPointerCapture(i.pointerId)}catch{}Pe.classList.add("drag","on");return}let n=2.7/Math.min(innerWidth,950),s=(i.clientX-Nn[0])*n,r=(i.clientY-Nn[1])*n*.7,a=Math.max(8,i.timeStamp-Nn[2]);Mp(s,-r),pl=pl*.5+s/a*500,Nn=[i.clientX,i.clientY,i.timeStamp]});var bp=i=>{Nn&&(i.timeStamp-Nn[2]<60&&(cn.yaw+=wn(pl,-4,4)*.22),Nn=null,pl=0,Pe.classList.remove("drag"))};un(vn,"pointercancel",i=>{bp(i),Un=null});function K_(i,t){if(nh=ze||t>.12||bt<we+.3||bt>Fn-.3?0:nh+i,Pe.classList.toggle("rest",Si||nh>.7),bt<we+.3&&(Si||ie.yaw||ie.pitch)&&(Fs(!1),cn.yaw=cn.pitch=ie.yaw=ie.pitch=ie.body=0),!Nn&&!Si&&(Wi||t>.4)){_p();let r=Math.exp(-i*(Wi?3.2:1.3*Math.min(1.6,t)));cn.yaw*=r,cn.pitch*=r,t>.4&&Math.abs(cn.yaw)<.35&&(Wi=!0)}let e=1-Math.exp(-i*(gl?60:11));ie.yaw+=(cn.yaw-ie.yaw)*e,ie.pitch+=(cn.pitch-ie.pitch)*e,!Nn&&Math.abs(cn.yaw)+Math.abs(cn.pitch)+Math.abs(ie.yaw)+Math.abs(ie.pitch)<.004&&(cn.yaw=cn.pitch=ie.yaw=ie.pitch=0,Wi=!1);let n=t>.4?0:ie.yaw,s=(n-ie.body)*(1-Math.exp(-i*3.6));return ie.body+=s,ie.step=Math.abs(s)*.3,wn(Math.abs(s)/i*.22,0,.45)}un(vn,"pointerdown",i=>{i.isPrimary!==!1&&(Un=[i.clientX,i.clientY,performance.now(),i.pointerId])});un(vn,"pointerup",i=>{if(Nn){bp(i),Un=null;return}if(!(!Un||!Ti)){if(Math.hypot(i.clientX-Un[0],i.clientY-Un[1])<10&&performance.now()-Un[2]<500&&bt>we+.3){if(j_(i.clientX,i.clientY)){Un=null;return}let t=yp(i.clientX,i.clientY);t&&(Se.rain.drop(t[0],t[1],4.6,.32),Pe.classList.add("on"))}Un=null}});un(Pe,"pointermove",i=>{if(Ti&&bt>we&&i.pointerType==="mouse"){t1(i);let t=yp(i.clientX,i.clientY);t&&al&&Se.air.push(t[0],t[1],wn((t[0]-al[0])*5,-7,7),wn((t[1]-al[1])*5,-7,7),1.7),al=t}},{passive:!0});var gn={},Ua=Ce("#sk"),Zn=Ce("#star"),uh=Ce("#all"),$e=null,Ei=-1,zs=-1,ap=-1,La=-1,fl=null,J_=()=>{$e=Se.stars;let i=document,t=["Tools","AI","Product","Technical","Learning next"];gn.titles=t.map((e,n)=>{let s=i.createElement("button");return s.type="button",s.className="tt",s.textContent=e,s.onclick=()=>Bs(zs===n?-1:n),n>3&&(s.disabled=!0),Ua.append(s),s}),gn.dots=$e.names.map((e,n)=>{let s=i.createElement("button");return s.type="button",s.className="st",s.append(Object.assign(i.createElement("span"),{textContent:e.name})),s.setAttribute("aria-label",`${e.name}, ${t[e.group]}`),s.onclick=()=>wp(n),s.onfocus=()=>{s.matches(":focus-visible")&&kr(n)},s.onblur=()=>kr(-1),Ua.append(s),s}),gn.groups=t},kr=i=>{i!==La&&(gn.dots[La]?.classList.remove("hot"),La=i,gn.dots[i]?.classList.add("hot"),$e.pick.x=i,vn.style.cursor=i>=0?"pointer":"")},wp=i=>{let t=$e.names[i];Ei=i,$e.pick.y=i,gn.dots.forEach((e,n)=>e.classList.toggle("open",n===i)),Ce("#star b").textContent=t.name,Ce("#star small").textContent=gn.groups[t.group],Ce("#star p").textContent=t.where,Zn.style.setProperty("--c",t.color),Zn.classList.add("on"),Zn.inert=!1,Ep()},os=()=>{Ei<0||(gn.dots[Ei]?.classList.remove("open"),Ei=-1,$e.pick.y=-1,Zn.classList.remove("on"),Zn.inert=!0)},Bs=i=>{i!==zs&&(zs=i,$e?.only(i),Ua.className=i<0?"":i>8?"all":`g${i}`,gn.dots?.forEach((t,e)=>t.classList.toggle("far",i>=0&&i<9&&$e.names[e].group!==i)),gn.titles?.forEach((t,e)=>{t.classList.toggle("far",i>=0&&i<9&&e!==i),t.setAttribute("aria-pressed",i===e||i>8)}),uh.textContent=i>8?"Hide the names":"Show every name",uh.setAttribute("aria-pressed",i>8))},Sp=()=>{let i=gn.dots.map(l=>l.firstChild),t=i.length;i.forEach(l=>l.style.translate="");let e=i.map(l=>l.offsetWidth),n=i[0].offsetHeight,s=i[0].offsetTop-22,r=new Array(t).fill(null),a=$e.titles.map(([l,u],c)=>{let d=gn.titles[c];return[l-d.offsetWidth/2,u-d.offsetHeight/2+4,l+d.offsetWidth/2,u+d.offsetHeight/2-2]}),o=(l,u)=>Math.max(0,Math.min(l[2],u[2])-Math.max(l[0],u[0]))*Math.max(0,Math.min(l[3],u[3])-Math.max(l[1],u[1]));for(let l=0;l<3;l++)$e.at.forEach(([u,c],d)=>{let m=1e9,h=e[d]/2+11,v=-s-n;for(let[_,p,f]of[[0,0,0],[0,v-s,6],[h,-s-n/2,14],[-h,-s-n/2,14],[h*.6,2,10],[-h*.6,2,10],[h*.6,v-s,16],[-h*.6,v-s,16],[0,10,18]]){let M=wn(u+_,e[d]/2+14,innerWidth-e[d]/2-26),x=c+s+p,g=[M-e[d]/2,x+2,M+e[d]/2,x+n-2],T=f+Math.abs(M-u-_);for(let b of a)T+=o(g,b)*2;r.forEach((b,A)=>{b&&A!==d&&(T+=o(g,b)*2)}),$e.at.forEach(([b,A],C)=>{C!==d&&(T+=o(g,[b-5,A-5,b+5,A+5])*.6)}),T<m&&(m=T,r[d]=g,i[d].style.translate=`${(M-u).toFixed(1)}px ${p.toFixed(1)}px`)}})};uh.onclick=()=>Bs(zs>8?-1:9);Ce("#star button").onclick=()=>{let i=Ei;os(),gn.dots[i]?.focus({preventScroll:!0})};var Ep=()=>{if(Ei<0||innerWidth<760){Zn.style.left=Zn.style.top="";return}let[i,t]=$e.at[Ei],e=Zn.offsetWidth,n=Zn.offsetHeight;Zn.style.left=`${wn(i+(i>innerWidth*.6?-e-34:34),16,innerWidth-e-16)}px`,Zn.style.top=`${wn(t-n*.4,16,cs()-n-90)}px`};un(Zn,"pointerdown",i=>{fl=i.clientY});un(Pe,"pointerup",i=>{fl!==null&&i.clientY-fl>40&&os(),fl=null});var Tp=()=>{if(bt<58.7||bt>61.2)return null;let i=vt.uR.value,t=vt.uMan.value,e=Se.cam;return Se.last.box.map(n=>{let s=n.clone();return s.y-=((n.x-t.x)**2+(n.z-t.z)**2)/(2*i),s.project(e),[(s.x*.5+.5)*innerWidth,(.5-s.y*.5)*vl.clientHeight]})},Ap=(i,t)=>{let e=Tp();if(!e)return!1;let n=e.map(r=>r[0]),s=e.map(r=>r[1]);return i>Math.min(...n)&&i<Math.max(...n)&&t>Math.min(...s)&&t<Math.max(...s)},ol=Ce("#open"),Q_=()=>{let i=bt>58.7&&bt<61.2&&!ie.yaw?Tp():null;if(!i!==ol.inert&&(ol.inert=!i,ol.classList.toggle("on",!!i)),i){let t=(i[0][0]+i[1][0])/2,e=Math.max(i[0][1],i[1][1]);ol.style.transform=`translate(${t.toFixed(1)}px,${e.toFixed(1)}px) translate(-50%,${innerWidth<760?34:26}px)`}},j_=(i,t)=>{if(Ap(i,t))return Ce("#cv").click(),!0;if(bt<ls+1.5)return!1;let e=$e.hit(i,t,bt,innerWidth<760?24:30);if(e>=0)return e===Ei?os():wp(e),!0;if(bt>77.6){let n=$e.titles.findIndex(([s,r],a)=>a<4&&Math.abs(s-i)<60&&Math.abs(r-t)<24);if(n>=0)return os(),Bs(zs===n?-1:n),!0}return Ei>=0?(os(),!0):zs>=0&&t<vl.clientHeight*.7?(Bs(-1),!0):!1},t1=i=>{if(Nn||i.target!==vn){La>=0&&kr(-1);return}bt>ls+1.5?kr($e.hit(i.clientX,i.clientY,bt,26)):(La>=0&&kr(-1),vn.style.cursor=Ap(i.clientX,i.clientY)?"pointer":"")};function Rp(){let i=bt>ls+1.5;if(i!==!Ua.inert&&(Ua.inert=!i,Pe.classList.toggle("night",i),i||(Pe.classList.remove("named"),os(),Bs(-1),kr(-1))),!i)return;let t=bt>77.6;t&&!Pe.classList.contains("named")&&Sp(),Pe.classList.toggle("named",t),$e.version!==ap&&(ap=$e.version,$e.at.forEach(([e,n],s)=>{gn.dots[s].style.transform=`translate(${e.toFixed(1)}px,${n.toFixed(1)}px)`}),$e.titles.forEach(([e,n],s)=>{gn.titles[s].style.transform=`translate(${e.toFixed(1)}px,${n.toFixed(1)}px) translate(-50%,-50%)`}),Ep())}var op=[[we+.5,we+9,"Tap the ground to drop paint"],[63.4,66,"Tap the paper and flowers grow"],[79,99,matchMedia("(hover: hover)").matches?"Point at a star, or click it":"Tap a star"]],lp=new Set,cp,e1=()=>{let i=op.findIndex(([t,e],n)=>bt>t&&bt<e&&!lp.has(n));i<0||(lp.add(i),mp=!0,gp.textContent=op[i][2],Pe.classList.add("tell","on"),clearTimeout(cp),cp=setTimeout(()=>Pe.classList.remove("tell"),4500))},Cp=Ce("#fps");Cp.hidden=!Qe.fps;var ih=0,sh=0,ll=0,Pp=[],cl=[999,999],up=i=>i>900?"…":Math.round(i);function Ip(i){if(Tn.signal.aborted)return;if(requestAnimationFrame(Ip),!Ti||document.hidden){hl=i;return}let t=(i-hl)/1e3;hl=i;let e=wn(t,.001,.05);if(Pa+=e,ih++,i-sh>1e3){if(ll=ih*1e3/(i-sh),Pa>2){Pp.push(ll);let c=bt<we?0:1;cl[c]=Math.min(cl[c],ll)}ih=0,sh=i,Cp.innerText=`${Math.round(ll)} fps now
lowest: islands ${up(cl[0])}, road ${up(cl[1])}`}n1(t);let n=bt,s=ml();if(e1(),fi!==null&&fi<=s&&(bt=fi,fi=null,Dn=0),Pe.classList.toggle("busy",bt>=s-.02&&(Kn>s+.05||ze)),ze&&!Br&&s<Fn&&(bt>=s||fi!==null)?(Br=!0,Je.pause()):ze&&Br&&fi===null&&bt<s&&(Br=!1,Je.play().catch(()=>Vr())),ze&&Br)Dn=0;else if(ze){let c=Je.currentTime;bt=Math.abs(c-bt)>.25?c:bt+e+(c-bt-e)*.08,bt>=Fn&&(bt=Fn,Z_()),Dn=1}else{let d=2*Math.sqrt(34);Dn+=(34*(Kn-bt)-d*Dn)*e;let m=bt<we;Dn=wn(Dn,m?-3.4:-9,m?bt<Sn?1.2:2.4:9),bt=wn(bt+Dn*e,0,s),bt===s&&s<Fn&&(Dn=0)}if(ze&&!gl){let c=Us.hits;for(;ul<c.length&&c[ul][0]-.55<bt;){let[d,m]=c[ul++];if(d>Nr-.2&&m>.55){let h=vt.uMan.value,v=h.z-15-Math.random()*12,_=Math.random()<.5?-1:1;Se.rain.drop(ga(v)+_*(1.4+Math.random()*7),v,1.6+m*2.6,Math.max(.1,d-bt))}}for(let d of c)d[0]>n&&d[0]<=bt&&(rl=Math.max(rl,d[1]))}rl*=Math.exp(-6*e);let r=(zr(bt)-zr(n))/e,a=Math.abs(r);th+=(wn(a/1.1,0,1)-th)*Math.min(1,e*7);let o=vt.uMan.value;a>.05&&Se.air.push(o.x,o.z,0,-Math.sign(r)*.5,1.5,Math.min(1.3,a*.45)),Se.air.step(e,Pa),Se.rain.step(e,o.z);let l=K_(e,Math.max(a,ze||bt<ls?0:Math.abs(Dn)*.6));Vi(bt,{time:Pa,beat:rl,amount:Math.max(th,l),dt:e}),Fe.spring(e,Math.sin(Pa*0)+Fe.bones[0].position.y*.5,wn((r-eh)*-.12+r*.02,-.4,.4)),eh+=(r-eh)*Math.min(1,e*8),Ca(fh),Rp(),Q_(),xp.querySelectorAll("button").forEach((c,d)=>c.classList.toggle("now",bt>=(d===Gi.length-1?66.2:Gi[d][1]-1.6)&&bt<(d>Gi.length-3?d===Gi.length-1?99:66.2:Gi[d+1][1]-1.6)));let u=bt>Fn-.3;u!==Pe.classList.contains("end")&&(Pe.classList.toggle("end",u),Os())}var hp;un(window,"resize",()=>{clearTimeout(hp),hp=setTimeout(()=>{Tn.signal.aborted||!Ti||Se.w===innerWidth&&Se.h===cs()||(Se.w=innerWidth,Se.h=cs(),sl(Se.w,Se.h),vp(),xl(bt),Rp(),Sp())},120)});var fp=()=>new Promise(i=>setTimeout(i)),hh=null,hi=1,Ia=[...dl[1]],rh=0,dp=!1,ah=!1,fh=!1,ml=()=>hi>2?Fn:hi>1?we-1:Sn+.15;function n1(i){if(fh=!1,hi>2&&(!Ia.length||bt>=we))return;rh++,ah&&i>.07&&(dp=!0),ah=!1;let t=fi!==null||Kn>ml()+.05||ze&&bt>=ml();if(hi<3&&ju(hi)){hi++,hi<3&&Ia.push(...dl[2]);return}hi<3&&(t||bt>Sn-.1||!dp)&&(t||rh%3===0)&&(ah=Ta(t?4:1));let e=Ia[0];e!==void 0&&bt<we&&bt>Sn-.1&&rh%4===1&&(e<we?hi>1:hi>2)&&(Ia.shift(),Vi(e,{}),e>we&&(Se.rain.splash(0,5,1),Se.rain.step(.016,0)),Ca(!0),e>we&&Se.rain.reset(),Vi(bt,{}),fh=!0)}async function Lp(i){if(await Ju(i),Tn.signal.aborted)return;Se.w=innerWidth,Se.h=cs(),J_(),sl(Se.w,Se.h),vp(),vn.scrollTop=0,dl.forEach(jd);let t=60;for(let e=0;!ju(0);e++)if(Ta(3),i(.7+.22*Math.min(1,e/t)),await fp(),Tn.signal.aborted)return;if(await Qu(),!Tn.signal.aborted){i(.95);for(let e of[...dl[0],0])if(Vi(e,{}),Se.rain.splash(0,5,1),Se.rain.step(.016,0),Ca(!0),await fp(),Tn.signal.aborted)return;Se.rain.reset(),Ti=!0,Kn=Sn,gl&&(bt=Sn),Pe.classList.add("ready"),Ce("#ui").inert=!1,setTimeout(()=>{Ce("#wait span").textContent="Mixing the colours"},500),Os(),hl=performance.now(),requestAnimationFrame(Ip),Xr("song.mp3").then(e=>e.blob()).then(e=>{Tn.signal.aborted||(Je.src=hh=URL.createObjectURL(e.type.startsWith("audio")?e:new Blob([e],{type:"audio/mpeg"})),Hr.disabled=!1)}).catch(()=>Hr.remove())}}function Dp(){Tn.signal.aborted||(Tn.abort(),Ti=!1,Je.pause(),Je.removeAttribute("src"),Je.load(),hh&&URL.revokeObjectURL(hh),rp())}Se.play={get T(){return bt},get free(){return Si},get ready(){return Ti},get part(){return hi+(Ia.length?0:.5)},jump:gh,play:mh,pause:ph,get fps(){return Pp},set goal(i){Kn=i}};var Up=Se;return Gp(i1);})();

return __w;}
