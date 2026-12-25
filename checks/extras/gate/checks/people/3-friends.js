/* Two friends and a stranger: a note arrives and opens, a stranger sees nothing, the database gives nothing to somebody who asks it directly. */
const o=[],bad=m=>o.push('BAD  '+m),ok=m=>o.push('ok   '+m);const is=(c,g,b)=>c?ok(g):bad(b||g+': NO');
for(const x of [...q.pages])await q.close(x);const X={'happy.xmas.card':'"seen"'};
try{const w=await K.world(2,{names:['Ben','Carla'],bare:1});q.be=w.be;const S0=await K.mk(w.be,'Stranger');
 await q.open({as:w.A,dev:'iph',wait:2800,ls:X});await q.p.evaluate(()=>happyFromUs.compose());await q.wait(1000);
 const T=q.p.locator('#fruNote.on #fruTx');await T.fill('Soup is on the stove, come by.');await q.wait(300);
 const pick=await q.p.evaluate(()=>{const b=[...document.querySelectorAll('#fruNote button,#fruNote [role=checkbox],#fruNote label')].filter(e=>e.checkVisibility()&&/\bBen\b/.test(e.innerText||e.getAttribute('aria-label')||''));const x=b.pop();if(x&&x.getAttribute('aria-pressed')!=='true'&&x.getAttribute('aria-checked')!=='true')x.click();return !!x});await q.wait(500);
 await q.p.evaluate(()=>{const b=[...document.querySelectorAll('#fruNote button')].filter(e=>e.checkVisibility()&&!e.disabled&&/^(Send|Leave|Send it|Next|Give)/i.test((e.innerText||'').trim()));const x=b.pop();x&&x.click()});await q.wait(2500);
 let n=(await q.sql("select count(*)::int n from public.moments where body like 'Soup%'"))[0].n;
 if(!n){await q.p.evaluate(()=>{const b=[...document.querySelectorAll('.fru-ly.on button')].filter(e=>e.checkVisibility()&&!e.disabled&&/^(Send|Leave)/i.test((e.innerText||'').trim()));const x=b.pop();x&&x.click()});await q.wait(2500);n=(await q.sql("select count(*)::int n from public.moments where body like 'Soup%'"))[0].n}
 is(n===1,'a note to a friend is sent','the note did not arrive in the database (friend button found: '+pick+'). On screen: '+(await q.words()).slice(0,300));
 const to=(await q.sql("select t.user_id=$1 as ben from public.moment_to t join public.moments m on m.id=t.moment_id where m.body like 'Soup%'",[w.P[0].id]).catch(async()=>null));
 if(!n)await K.note(w.be,w.A,[w.P[0]],'Soup is on the stove, come by.');
 await q.close();await q.open({as:w.P[0],dev:'gal',wait:3600,ls:X});const fresh=await q.p.evaluate(()=>happyFromUs.fresh().map(x=>x.name).join());is(fresh.includes('Manu'),'the friend sees that a note is there','the friend sees no new note');
 await q.p.evaluate(()=>{const f=happyFromUs.fresh()[0];f&&(happyFromUs.show||happyFromUs.openNote||happyFromUs.one||happyFromUs.open)(f.id)});await q.wait(3500);
 is(await q.p.evaluate(()=>/Soup is on the stove/.test(document.body.innerText)),'and can read it','the friend can not read the note. On screen: '+(await q.words()).slice(0,300));
 /* straight to the database, past the app */
 const peek=(u,t)=>K.as(w.be,u,'select * from public.'+t).then(r=>r.rows.length).catch(()=>0);for(const t of ['moments','moment_to','jar_notes','saves','user_state','letters','circle_people']){const k=await peek(S0,t);if(k)bad(`a stranger can read ${k} lines of "${t}"`)}
 const out=await w.be.as(null,async c=>{let k=0;for(const t of ['moments','moment_to','jar_notes','saves','user_state','letters','circle_people','circle_me']){await c.query('savepoint a');k+=await c.query('select * from public.'+t).then(r=>r.rows.length).catch(async()=>{await c.query('rollback to a');return 0})}return k});is(out===0,'somebody without an account can read nothing','somebody without an account can read '+out+' lines');
 if(!o.some(x=>/stranger/.test(x)))ok('a stranger with an account can read nothing');
}catch(e){bad('STOP '+String(e.message||e).split('\n')[0].slice(0,300))}
for(const e of new Set(q.errs))bad('error in the code: '+e.slice(0,200));q.errs.length=0;return o.join('\n')
