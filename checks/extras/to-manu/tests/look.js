/* SITE=<folder that holds happy/> node look.js <out folder> [phone,lap,small]: the door, the letter, sending with a pretend server, every fault. Nothing real is sent. */
const L=require('../../ember-looks/tests/lib'),O=process.argv[2]||'/tmp';
const T='I love the sunrise page. I open it every morning before work.\n\nOne thing: on my phone the music in the Feed starts too loud. Could it begin softly?';
const one=d=>L.run({dev:d,ls:{'happy.xmas.card':'1'}},async(p,c)=>{p.setDefaultTimeout(5000);const S=n=>p.screenshot({path:`${O}/${d}-${n}.jpg`,type:'jpeg',quality:86}),ok=(n,v)=>{if(!v)p.errs.push('WRONG '+n);console.log(d,v?'ok ':'WRONG',n)};let code=200,got=[];
 await p.route('**/to-manu',async r=>{got.push(r.request().postDataJSON());await p.w(500);code?await r.fulfill({status:code,body:'{}'}):await r.abort()});
 await p.evaluate(()=>{const x=document.querySelector('.xpc-go');x&&x.click()});await p.w(1200);
 await p.evaluate(()=>happyEmber.openSheet());await p.w(1100);await p.evaluate(()=>{const s=document.getElementById('embSh');s.scrollTop=9999});await p.w(300);await S('1-door');
 await p.click('.tom-d');await p.w(900);await S('2-empty');
 await p.click('.tom-go');await p.w(200);ok('an empty letter is not sent',!got.length&&await p.evaluate(()=>document.activeElement.name==='letter'));
 await p.fill('.tom-p textarea',T);await p.fill('.tom-p input','anna@');await p.click('.tom-go');await p.w(200);ok('wrong email is caught',!got.length&&await p.isVisible('.tom-er'));
 await p.fill('.tom-p input','anna@example.com');await p.w(200);await S('3-written');
 await p.click('#embSh [data-back]');await p.w(700);await p.evaluate(()=>happyTell.open());await p.w(500);ok('the words are kept',await p.inputValue('.tom-p textarea')===T);
 code=500;await p.click('.tom-go');await p.w(250);ok('the button says it sends',await p.isVisible('.tom-go.wai'));await p.w(700);ok('a fault is told, words stay',await p.isVisible('.tom-er a')&&await p.inputValue('.tom-p textarea')===T);await S('4-fault');
 code=429;await p.click('.tom-go');await p.w(900);ok('too many',/Wait a minute/.test(await p.innerText('.tom-er')));
 code=0;await p.click('.tom-go');await p.w(900);ok('no line',await p.isVisible('.tom-er a'));
 code=200;await p.click('.tom-go');await p.w(950);await S('5-fold');await p.w(350);await S('6-fold');await p.w(500);await S('7-turn');await p.w(1700);await S('8-sent');
 ok('sent once with everything',got.length===4&&got[3].text===T&&got[3].email==='anna@example.com'&&got[3].lang==='en');ok('kept words are gone',await p.evaluate(()=>!localStorage['happy.tell']));
 await p.click('#embSh [data-more]');await p.w(300);ok('an empty new letter',await p.inputValue('.tom-p textarea')==='');
 await p.fill('.tom-p textarea','I want to die');await p.w(900);ok('the small question comes',await p.isVisible('.sfw-q'));await S('9-care');
 await p.evaluate(()=>{const s=document.getElementById('embSh');s.scrollTop=9999});await p.w(300);await S('9b-end');
 await p.click('.emb-cx');await p.w(700);ok('X closes',await p.evaluate(()=>!document.querySelector('#embSh.emb-on')));
 await p.evaluate(()=>{location.hash='write'});await p.w(1500);ok('#write opens it',await p.isVisible('.tom-p')&&await p.evaluate(()=>!location.hash));
 const w=await p.evaluate(()=>{const s=document.getElementById('embSh');return s.scrollWidth-s.clientWidth});ok('nothing sticks out',w<=0)});
const why=e=>{const m=String(e&&e.message||e),t=m.match(/<[^>]{1,200}>[^\n]*intercepts pointer events/g);return m.split('\n')[0].slice(0,140)+(t?' | on top of it: '+t[t.length-1].replace(' intercepts pointer events','').slice(0,150):'')};/* what lies on top of a button that can't be tapped */
(async()=>{const r=await Promise.all((process.argv[3]||'phone,lap,small').split(',').map(d=>one(d).catch(e=>['FAILED '+d+' '+why(e)])));const e=r.flat();console.log(e.length?e.join('\n'):'the letter is right');process.exit(e.length?1:0)})();
