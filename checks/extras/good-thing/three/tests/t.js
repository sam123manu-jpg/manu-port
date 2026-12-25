// node t.js <out> <W> <H> <iso local time> [js] : opens Home of the copy as an old visitor
const {chromium,devices}=require('/opt/node-tools/node_modules/playwright');
module.exports=async(o)=>{const b=await chromium.launch({args:['--mute-audio'],proxy:{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'}});
const mob=o.w<=760;const c=await b.newContext({...(mob?devices['iPhone 13']:{}),viewport:{width:o.w,height:o.h},deviceScaleFactor:o.d||2,...(o.ctx||{})});
await c.addInitScript(x=>{if(!sessionStorage.x){sessionStorage.x=1;for(const k in x)localStorage.setItem(k,x[k])}},{'ld-last':'1','happy.fvs':'"done"','happy.wake':'{"old":1}','happy.pet.tip':'3','happy.pet.did':'1','happy.emh.hint':'1','happy.xmas.card':'1','happy.cnt.off':'1',...(o.pcnew?{}:{'happy.ftu.pc':JSON.stringify(('I made this place for the days when everything feels too loud.\nCome in').slice(0,60)+'|img/xmas/card2.webp')}),...(o.ls||{})});
const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&err.push('C '+m.text().slice(0,200)));
if(o.t)await p.clock.setSystemTime(new Date(o.t));await p.goto(`http://localhost:${o.port||8201}/happy/`+(o.page||''),{waitUntil:'domcontentloaded'});await p.waitForTimeout(o.wait||4500);
return{b,c,p,err,sleep:n=>p.waitForTimeout(n),shot:(n,x={})=>p.screenshot({path:`/root/c/o/${n}.png`,...x})}};
