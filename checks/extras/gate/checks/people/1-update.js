/* Somebody without an account saves things in the version that is live now. Then the update comes. Is everything still there, can they go on, and is it still there if we take the update back? */
const o=[],bad=m=>o.push('BAD  '+m),ok=m=>o.push('ok   '+m);const sw=w=>{fs.unlinkSync('/tmp/gate/site/happy');fs.symlinkSync(fs.readFileSync('/tmp/gate/'+w,'utf8').trim(),'/tmp/gate/site/happy')};
for(const x of [...q.pages])await q.close(x);sw('live');
const KEEP=['happy.jar','happy.future','happy.habit.v1','happy-kept','happy.name','happy.rd.pos','happy.rd.marks','happy.learn','happy.ember.look','happy.ember.taste','happy.always','fru-drafts','happy.ember.fed'];
const all=()=>q.p.evaluate(K=>Object.fromEntries(K.map(k=>[k,localStorage.getItem(k)])),KEEP);
/* how much is in it: a list or a table may grow, never shrink */
const size=v=>{let x;try{x=JSON.parse(v)}catch(e){return v?1:0}const n=x=>Array.isArray(x)?x.length+x.reduce((a,b)=>a+n(b),0):x&&typeof x==='object'?Object.values(x).reduce((a,b)=>a+1+n(b),0):x===null||x===''?0:0;return Array.isArray(x)?x.filter(y=>y&&!y.gone).length:x&&typeof x==='object'?n(x):x!==null&&x!==''?1:0};
const less=(a,b,w)=>{let f=0;for(const k of KEEP)if(size(b[k])<size(a[k])){f++;bad(`${w}: "${k}" had ${size(a[k])} things, now ${size(b[k])}`)}if(!f)ok(w+': nothing on the phone got smaller')};
const jar=async t=>{await q.p.evaluate(()=>happyJar.open());await q.wait(900);await q.p.locator('#jarIn').fill(t);await q.p.locator('#jarAdd').tap();await q.wait(800)};
const shows=async w=>{/* the things must be SEEN again, not only be in the memory of the phone */
 await q.p.evaluate(()=>happyJar.open());await q.wait(900);await q.p.locator('#jarAllB').tap().catch(()=>{});await q.wait(1100);const j=await q.p.evaluate(()=>document.body.innerText);/Pancakes with Dad/.test(j)?ok(w+': the happy moment is in the Smile jar'):bad(w+': the happy moment is not shown in the Smile jar');
 await q.p.evaluate(()=>{const n=happyFuture.all()[0];n&&happyFuture.show(n.id)});await q.wait(1000);/sea was warm/.test(await q.p.evaluate(()=>document.body.innerText))?ok(w+': the letter to yourself opens'):bad(w+': the letter to yourself does not open');
 await q.p.evaluate(()=>{location.hash='habits'});await q.wait(1300);const h=await q.p.evaluate(()=>{const s=happyHabits.state;return s&&s.l+':'+Object.keys(s.d).length});h==='move:3'?ok(w+': the habit has its 3 days'):bad(w+': the habit shows '+h+' instead of 3 days');
 const L=await q.p.evaluate(()=>[happyEmber.looks?1:0,JSON.parse(localStorage['happy-kept']||'[]').length]);L[1]===2?ok(w+': 2 saved stories'):bad(w+': '+L[1]+' saved stories instead of 2')};
try{
 await q.open({dev:'iph',hash:'#habits',ls:{'happy.xmas.card':'"seen"','happy.name':'"Nina"'}});
 await q.tap('Move Start: walk 2 minutes',{w:700});await q.tap('After lunch',{w:900});await q.tap('I did a bit',{w:700});
 await jar('Pancakes with Dad on Sunday');await q.p.evaluate(()=>happyFuture.compose());await q.wait(800);await q.p.locator('#futT').fill('Dear me, the sea was warm today.');await q.tap('Save letter',{w:1100});
 await q.p.evaluate(()=>{const s=JSON.parse(localStorage['happy.habit.v1']),d=n=>new Date(Date.now()-n*864e5).toLocaleDateString('sv');s.d[d(1)]=1;s.d[d(2)]=1;s.s=d(2);s.rs=d(2);localStorage['happy.habit.v1']=JSON.stringify(s);localStorage['happy.rd.pos']=JSON.stringify({willows:{c:2,i:4,o:0,at:Date.now()}});localStorage['happy.rd.marks']=JSON.stringify({willows:['2:4:0']});localStorage['happy.ember.look']='"sea"'});
 /* two saved stories, with the real heart buttons */
 await q.p.evaluate(()=>{location.hash='news'});await q.wait(1500);const n=await q.p.evaluate(()=>{const b=[...document.querySelectorAll('#news .r')].map(r=>r.querySelector('button.keep')).filter(Boolean).slice(0,2);b.forEach(x=>x.click());return b.length});await q.wait(700);
 const a=await all();const kept=size(a['happy-kept']);if(kept!==2)bad(`could not save 2 stories in the live version (${n} buttons, ${kept} saved): the test needs a look`);
 sw('new');await q.p.reload({waitUntil:'load'});await q.wait(2800);const b=await all();less(a,b,'after the update');await shows('after the update');
 await jar('A letter from Omar');const c=await all();size(c['happy.jar'])===2?ok('something new can be saved'):bad('nothing new can be saved in the jar');
 sw('live');await q.p.reload({waitUntil:'load'});await q.wait(2600);const d=await all();less(c,d,'after taking the update back');await shows('after taking the update back');
}catch(e){bad('STOP '+String(e.message||e).split('\n')[0].slice(0,300))}
for(const e of new Set(q.errs))bad('error in the code: '+e.slice(0,200));q.errs.length=0;sw('new');return o.join('\n')
