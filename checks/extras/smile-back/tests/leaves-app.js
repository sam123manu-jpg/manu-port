const {chromium,devices}=require('/opt/node22/lib/node_modules/playwright');const http=require('http'),fs=require('fs'),P=require('path');
const ROOT=process.argv[2],out=process.argv[3];
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{let f=P.join(ROOT,decodeURIComponent(q.url.split('?')[0]));try{if(fs.statSync(f).isDirectory())f+='/index.html';const b=fs.readFileSync(f);r.setHeader('content-type',T[f.split('.').pop()]||'application/octet-stream');r.end(b)}catch(e){r.statusCode=404;r.end()}});
(async()=>{await new Promise(z=>srv.listen(0,z));const base='http://localhost:'+srv.address().port+'/';
const b=await chromium.launch({args:['--mute-audio','--use-gl=swiftshader']});
const run=async(name,slugs,how)=>{const c=await b.newContext({...devices['iPhone 14 Pro'],defaultBrowserType:undefined,isMobile:true,hasTouch:true});await c.route(u=>u.hostname!=='localhost',r=>r.abort());const p=await c.newPage();const log=[],err=[];let loads=0;p.on('pageerror',e=>err.push(e.message));p.on('crash',()=>log.push('CRASH'));p.on('load',()=>loads++);
 await p.goto(base+'privacy/');await p.evaluate(sl=>{const S=localStorage;S.setItem('happy.fvs','done');S.setItem('ld-last',String(Date.now()));S.setItem('happy.lang','"en"');S.setItem('happy.xmas.card','1');S.setItem('happy.cnt.off','1');S.setItem('happy-kept',JSON.stringify(sl.map(s=>({slug:s.slug,title:s.title,img:s.img,kind:s.kind,at:Date.now()-3*864e5}))))},slugs);loads=0;
 await p.goto(base+'#home');await p.waitForTimeout(4000);
 await p.addStyleTag({content:'.mpc,dialog:has(.mpc),#dskAsk{display:none!important}'});
 const st=async l=>{const s=await p.evaluate(()=>{const v=e=>e&&e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&e.getBoundingClientRect().width>0;return{url:location.pathname+location.search+location.hash,home:!!(window.happyHome&&happyHome.isOpen),heavy:!!document.querySelector('#ld.gdt-hv'),cards:window.happyFeed?happyFeed.active:null,saved:v(document.querySelector('.kep-sh.on')),state:history.state&&history.state.hx||null,h1:(document.querySelector('main h1')||{}).textContent,len:history.length,back:[...document.querySelectorAll('button,a')].filter(v).filter(e=>/back|lighter/i.test(e.textContent+(e.getAttribute('aria-label')||''))).map(e=>(e.textContent||e.getAttribute('aria-label')).trim().slice(0,30)).filter(Boolean)}});log.push(l+' loads='+loads+' '+JSON.stringify(s));if(out)await p.screenshot({path:`${out}/${name}-${log.length}.jpg`,type:'jpeg',quality:60})};
 await st('start');await p.locator('.gdt-h').first().tap();await p.waitForTimeout(2600);await st('heavy');
 await p.locator('.hvd-n:visible').first().tap();await p.waitForTimeout(3500);await st('after See it');
 if(how==='button'){await p.locator('.go').first().tap();await p.waitForTimeout(6000);await st('after Back to Saved');await p.locator('.kep-sh.on .kep-x').first().tap();await p.waitForTimeout(1500);await st('after closing Saved')}
 else{await p.goBack();await p.waitForTimeout(5000);await st('after phone Back')}
 console.log('\n## '+name+'\n'+log.join('\n')+'\nerrors: '+JSON.stringify([...new Set(err)].slice(0,4)));await c.close()};
const feedS=JSON.parse(process.argv[4]),outS=JSON.parse(process.argv[5]);
await Promise.all([run('in-feed-phoneback',[feedS],'back'),run('not-in-feed-button',[outS],'button'),run('not-in-feed-phoneback',[outS],'back')]);
await b.close();srv.close()})().catch(e=>{console.log(e);process.exit(1)});
