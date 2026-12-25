// every place in Happy: hash to load, then steps (code strings run in the page, with a wait after each)
const click=q=>`{const e=[...document.querySelectorAll(${JSON.stringify(q)})].find(x=>x.offsetWidth)||document.querySelector(${JSON.stringify(q)});if(!e)throw new Error('no ${q.replace(/['"\\]/g,'')}');e.click()}`;
const H=864e5,now=Date.now();
exports.LS={'ld-last':'1','happy.fvs':'"done"','happy.wake':'{"old":1}','happy.pet.tip':'3','happy.pet.did':'1','happy.emh.hint':'1',
 'happy.jar':JSON.stringify([{id:'j1',t:'River with Mum',at:now-40*H,kind:'line',src:''},{id:'j2',t:'Bus jokes with Leo',at:now-3*H,kind:'line',src:''},{id:'j3',t:'First swim of the year',at:now-9*H,kind:'line',src:''}]),
 'happy.future':JSON.stringify([{id:'a',t:'x',at:now-3*H,open:'low',date:'',done:false},{id:'c',t:'x',at:now-6*H,open:'date',date:'2027-06-21',done:false}])};
const S=exports.S={
 home:['',[]],homeHave:['',[[`document.querySelectorAll('#ldDoors>button')[1].click()`,900]]],homeDunno:['',[[`document.querySelectorAll('#ldDoors>button')[3].click()`,900]]],
 feed:['#news',[]],feedVideo:['#news',[[`{const i=happyFeed.secs.findIndex(s=>s.querySelector('[data-yt]'));happyFeed.go(i)}`,1800],[click('.r.on [data-yt]'),1500]]],
 slow:['#slow',[]],sunrise:['#sunrise',[]],shake:['#shake',[]],simple:['#simple',[]],feedfix:['#feedfix',[]],movies:['#movies',[]],read:['#read',[]],onestep:['#onestep',[]],habits:['#habits',[]],
 kept:['',[[`happyKeep.open()`,1000]]],future:['',[[`happyLetters.open()`,1000]]],futCompose:['',[[`happyFuture.compose()`,1000]]],fromus:['',[[`happyFromUs.open()`,1200]]],
 ember:['',[[`happyEmber.openSheet()`,1200]]],pet:['',[[`happyEmber.openPet()`,2500]]],jar:['',[[`happyJar.open()`,1200]]],
 find:['',[[`happyFind.open()`,1200]]],help:['',[[`happyHelp.open()`,1000]]],book:['#read',[[`happyBooks.open('willows')`,1200]]],reader:['#read',[[`happyReader.open('willows')`,2500]]],
 postcard:['',[[`happyPostcard.open()`,1500]]],firstlight:['',[[`firstLight.open()`,5000]]],welcome:['#welcome',[[`0`,3500]]],
 learn:['#learn',[]],learnGoal:['#learn',[[`document.querySelector('#learn [data-k]').click()`,1500]]],
 sound:['#news',[[`document.getElementById('sndDisc').click()`,1200]]],
};
exports.click=click;
