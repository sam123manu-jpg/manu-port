"""Puts the languages into Happy: block LAN + the /*LAN*/ edits in index.html. Safe to repeat. Then run ../make.py.
   python3 -I splice.py <happy/index.html> [--check]"""
import re, sys, pathlib
f = pathlib.Path(sys.argv[1]); s = f.read_text(); block = (pathlib.Path(__file__).parent / 'lan.html').read_text().strip()
E = [
 # first visit: the lanterns come before "Tap to wake her", and wake her
 ("function start(o){/*LNK*/o=o&&o.k?o:{};", "function start(o){/*LNK*/o=o&&(o.k||o.lan)?o:{};/*LAN*/const LX=window.happyLang;"),
 ('<div id="fv-lights"></div><canvas id="fv-cv">', '<div id="fv-lights"></div><div id="fv-lan"></div><canvas id="fv-cv">'),
 ("s.children[0].textContent=a;s.children[1].textContent=b;", "/*LAN*/s.lang=lg||R.lang;s.children[0].textContent=a;s.children[1].textContent=b;"),
 ("async function say(a,b=''){", "async function say(a,b='',lg){"),
 ("/* ---- steps ---- */\nfunction wake(){", """/* ---- steps ---- */
/*LAN*//* the lanterns: each says hello in one language. The biggest one is the language of the phone. Tap yours: it floats down, Ember wakes and answers in it */
/* places: x, y, size, for eight. The big one in the middle, just over Ember, the others in an arch around it; where there is little room: two rows, or one, of the same size */
const lanBox=()=>{const B=[...$('lan').children],n=B.length,t=$('say').getBoundingClientRect().bottom+(H<520?6:22),b=seat.y-R0*(H<520?.4:1.5),h=b-t,tall=H>W,one=!tall&&h<190,low=!one&&h<270,z=tall?Math.min(.76,.31*h/Math.min(W*.37,h*.42,190)):.84;
 const w=one?Math.min(W*.94/n,h*.96):low?Math.min(W*.235,h*.5,180):tall?Math.min(W*.37,h*.42,190):Math.min(W*.15,h*.5,190),P=one?B.map((x,i)=>[.5+(i-(n-1)/2)*.95/n,.5,1]):low?[[.378,.9,1],[.134,.1,1],[.378,.1,1],[.622,.1,1],[.866,.1,1],[.134,.9,1],[.622,.9,1],[.866,.9,1]]:tall?[[.5,.84,1],[.18,.1,z],[.5,.04,z],[.82,.1,z],[.16,.5,z],[.84,.5,z],[.17,.92,z],[.83,.92,z]]:[[.5,.9,1],[.365,.16,z],[.5,.02,z],[.635,.16,z],[.235,.46,z],[.765,.46,z],[.35,.9,z],[.65,.9,z]];
 B.forEach((x,i)=>{const p=P[i]||P[0],q=w*p[2];x.style.cssText=`left:${p[0]*W}px;top:${t+Math.max(q/2,Math.min(h-q/2,p[1]*h))}px;--lanw:${q}px;--land:${.12+i*.1}s;--lans:${5.2+i*.6}s`})};
/* the line under the title: "choose your language" in the other languages, one after the other */
let lanT=0;function lanTurn(K){clearInterval(lanT);const m=gen,p=$('say').children[1];let i=0;lanT=setInterval(()=>{if(mode!=='lan'||m!==gen){clearInterval(lanT);p.classList.remove('lan-f');p.removeAttribute('aria-hidden');p.removeAttribute('lang');return}if(document.hidden)return;p.setAttribute('aria-hidden','true');p.classList.add('lan-f');setTimeout(()=>{if(mode!=='lan'||m!==gen)return;i=(i+1)%K.length;p.lang=LX.tag(K[i]);p.textContent=LX.L[K[i]][2];p.classList.remove('lan-f')},420)},2600)}
function lamps(){mode='lan';D.classList.add('lan-on');const big=LX.phone()||LX.here,K=[big,...Object.keys(LX.L).filter(k=>k!==big)];$('lan').innerHTML=K.map(LX.lamp).join('');$('say').children[0].textContent=LX.L[LX.here][2];$('say').children[1].textContent='\\u00a0';lanBox();
 const T=K.filter(k=>LX.L[k][2]!==LX.L[LX.here][2]);say(LX.L[LX.here][2],o.k==='in'?'You are in. Ember will show you around.':LX.L[T[0]][2]);if(o.k!=='in')lanTurn(T);$('lan').onclick=e=>{const b=e.target.closest('.lan-l');if(b&&mode==='lan')tapLamp(b)}}
const lanSeat=b=>{const w=b.offsetWidth,q=R0*2.7;b.classList.add('my');b.style.transform=`translate(${Math.min(W-q*.6,seat.x+R0*2.75)-parseFloat(b.style.left)}px,${seat.y-R0*.42-parseFloat(b.style.top)}px) scale(${q/w})`};
const lanUp=b=>{b.classList.add('up');b.style.transform+=` translateY(${-H*1.5}px)`;setTimeout(()=>{$('lan').innerHTML='';D.classList.remove('lan-on')},2900)};
const awake=()=>{E.expr='happy';E.ts=1;E.tg=.75;D.classList.remove('acc-met');$('skip').textContent='Skip'};
async function tapLamp(b){const l=b.dataset.l,same=l===LX.here,m=gen;mode=same?'busy':'away';const ready=same?1:LX.load(l);if(same)LX.set(l);else $('skip').style.visibility=$('met').style.visibility='hidden';lanSeat(b);$('lan').classList.add('away');$('say').classList.add('off');await wait(RM?60:880);if(m!==gen)return;
 awake();jump(330);burst(E.x,E.y-20,26);say(LX.L[l][3],LX.L[l][4],LX.tag(l));await wait(2300);if(m!==gen)return;if(same){lanUp(b);E.expr='open';hunt();return}
 if(await Promise.race([ready,wait(15e3)])){LX.go(l,{first:1,k:o.k||''});return}
 $('skip').style.visibility=$('met').style.visibility='';$('lan').classList.remove('away');E.expr='sleep';E.ts=.62;E.tg=.35;lamps();await wait(900);say(LX.L[LX.here][2],'That one is out of reach right now. Try again in a moment.')}
/* the same evening, on the page of the new language */
async function lanCame(){const l=LX.here,m=gen;mode='busy';D.classList.add('lan-on');awake();E.s=1;E.glow=.75;const s=$('say');s.lang=LX.tag(l);s.children[0].textContent=LX.L[l][3];s.children[1].textContent=LX.L[l][4];$('lan').innerHTML=LX.lamp(l);const b=$('lan').firstChild;b.style.cssText=`left:${W/2}px;top:${H/2}px;--lanw:${Math.min(W*.43,216)}px;transition:none;animation:none`;lanSeat(b);b.offsetWidth;b.style.transition='';await wait(1300);if(m!==gen)return;lanUp(b);E.expr='open';hunt()}
function wake(){"""),
 ("function skip(){if(mode==='home')return;", "function skip(){if(mode==='home'||mode==='away')return;/*LAN*/if(mode==='lan')LX.set(LX.here);$('lan').innerHTML='';D.classList.remove('lan-on');"),
 ("size();if(s){E.x=seat.x;E.y=seat.y}", "size();/*LAN*/if(mode==='lan')lanBox();if(s){E.x=seat.x;E.y=seat.y}"),
 ("/*LNK*/o.k==='in'?say('You are in.','Wake Ember. She will show you around.')", "/*LAN*/R.classList.remove('lan-go');if(LX&&o.lan)lanCame();else if(LX&&!LX.chosen)lamps();else /*LNK*/o.k==='in'?say('You are in.','Wake Ember. She will show you around.')"),
 ("show=location.hash==='#welcome'||plain&&", "/*LAN*/const lc=window.happyLang&&happyLang.came,lf=!!(lc&&lc.first);show=lf||location.hash==='#welcome'||plain&&"),
 ("localStorage.setItem('happy.fvs.n',n+1)}}catch(e){}", "localStorage.setItem('happy.fvs.n',n+(lf?0:1))}}catch(e){}"),
 ("if(show)start();\n", "if(show){const c=window.happyLang&&happyLang.came;/*LAN*/start(c&&c.first?{k:c.k,lan:1}:0)}\n"),
 # Ember's settings: the first line
 ("""<div class="gr-sm tdy-set">${/*ACC*/""", """<div class="gr-sm tdy-set">${/*LAN*/window.happyLang?`<button type="button" class="lan-r" data-d="lang" data-s="${happyLang.name}">Language<span class="lan-m" aria-hidden="true">A\\u0905</span></button>`:''}${/*ACC*/"""),
 ("S.querySelector('[data-d=\"look\"]').onclick=()=>{E.hop=5;lookView()}}\n", "S.querySelector('[data-d=\"look\"]').onclick=()=>{E.hop=5;lookView()};/*LAN*/const lg=S.querySelector('[data-d=\"lang\"]');if(lg)lg.onclick=()=>{E.hop=5;langView()}}\nfunction langView(){S.classList.add('acc-big');happyLang.view(S);bindCommon();S.scrollTop=0}\n"),
 ("window.happyEmber={/* a still or live picture of her in any look */art:lookArt,lookView,", "window.happyEmber={/* a still or live picture of her in any look */art:lookArt,lookView,/*LAN*/langView,"),
 # Find
 (" ['music','Change the music',", " /*LAN*/['lang','Change the language',()=>'Happember in your own words','language languages translate translation english hindi spanish portuguese german french arabic bhasha espa\\u00f1ol idioma lengua ingl\\u00e9s lingua portugues brasil deutsch sprache fran\\u00e7ais langue \\u0639\\u0631\\u0628\\u064a \\u092d\\u093e\\u0937\\u093e \\u0939\\u093f\\u0928\\u094d\\u0926\\u0940 \\u0939\\u093f\\u0902\\u0926\\u0940 \\u0905\\u0902\\u0917\\u094d\\u0930\\u0947\\u091c\\u093c\\u0940','fnd-r-lang',()=>E().openSheet(E().langView)],\n ['music','Change the music',"),
 # your account keeps it
 ("if(window.happyLearn)next.learn=happyLearn.join(rem.learn,loc.learn,base&&base.learn);/*LRN*/", "if(window.happyLearn)next.learn=happyLearn.join(rem.learn,loc.learn,base&&base.learn);/*LRN*//*LAN*/if(window.happyLang){const l=happyLang.join(rem.lang,base&&base.lang);if(l)next.lang=l}"),
 ("LS.set(BASE,{uid,ember:next.ember,name:next.name,more:next.more,learn:next.learn});", "LS.set(BASE,{uid,ember:next.ember,name:next.name,more:next.more,learn:next.learn,/*LAN*/lang:next.lang});if(window.happyLang)happyLang.got(next.lang);"),
 # a lesson link from another language (happy/s/<l>/learn-<k>/) becomes the same small card in a note
 (r"lk=/\/happy\/s\/learn-([a-z-]+)\/?$/.exec", r"lk=/\/happy\/s\/(?:[a-z]{2}\/)?learn-([a-z-]+)\/?$/.exec"),
]
n = len(E) + 1; there = sum(b in s for _, b in E) + (block in s)
if '--check' in sys.argv: print(there, 'of', n, 'there'); [print('missing:', b[:90]) for _, b in E if b not in s]; sys.exit(there != n)
if '<!-- LAN START' in s: s = re.sub(r'<!-- LAN START[\s\S]*?<!-- LAN END -->', lambda m: block, s, count=1)
else:
    a = " try{Object.defineProperty(window,k,{value:s,configurable:true})}catch(x){}}\n</script>\n"; assert s.count(a) == 1; s = s.replace(a, a + block + '\n')
# a page that holds an older version of my own lines: take those out first
new = next(b for _, b in E if '/*LAN*//* the lanterns' in b)
if '/*LAN*//* the lanterns' in s and new not in s: s, k = re.subn(r'/\* ---- steps ---- \*/\n/\*LAN\*//\* the lanterns:[\s\S]*?\nfunction wake\(\)\{', lambda m: new, s); assert k == 1
new = next(b for _, b in E if "['lang','Change the language'" in b)
if "/*LAN*/['lang','Change the language'" in s and new not in s: s, k = re.subn(r" /\*LAN\*/\['lang','Change the language'[^\n]*\n \['music','Change the music',", lambda m: new, s); assert k == 1
for a, b in E:
    if b in s: continue
    assert s.count(a) == 1, (s.count(a), a[:120]); s = s.replace(a, b)
f.write_text(s); print('done,', n, 'parts')
