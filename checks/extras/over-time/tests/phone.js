/* one phone (or laptop) that keeps what is saved between visits, with a pretend date */
const QA=process.env.QA||'/home/user/qa';process.env.SITE=process.env.SITE||QA+'/site';
const K=require(QA+'/t/kit.js'),L=K.L;
let B=null,PORT=0;exports.start=async()=>{const s=await L.serve();PORT=s.port;B=await L.launch();return{B,PORT}};exports.stop=async()=>{await B.close()};
class Phone{
 constructor(be,o={}){this.be=be;this.o=o;this.st=null;this.errs=[]}
 /* at: pretend date. The page starts new, everything saved is there */
 async visit(at,o={}){await this.leave();const t=typeof at==='number'?at:Date.parse(at);if(this.be)this.be.skew=t-Date.now();
  const d=Object.assign({},L.DEV[this.o.dev||'phone'],{timezoneId:'Europe/Lisbon',locale:this.o.locale||'en-GB',...(this.st?{storageState:this.st}:{})});const c=this.c=await B.newContext(d);
  if(!this.st){const ls=Object.assign({},this.o.fresh?{}:{...L.OLD,'happy.lang':'"en"'},this.o.as?await L.tok(this.be,this.o.as.email):{},this.o.ls||{});for(const k in ls)if(typeof ls[k]!=='string')ls[k]=JSON.stringify(ls[k]);await c.addInitScript(l=>{if(window.top!==window)return;if(!localStorage.__in){localStorage.__in='1';for(const k in l)localStorage.setItem(k,l[k])}},ls)}
  await c.addInitScript(()=>{window.__say=[];const go=()=>new MutationObserver(()=>{for(const e of document.querySelectorAll('[role=status],.emb-toast,#toast,.det-un.on')){if(!e.checkVisibility||!e.checkVisibility({opacityProperty:true}))continue;const t=(e.innerText||'').replace(/\s+/g,' ').trim();if(t&&!__say.includes(t))__say.push(t)}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['style','class']});document.documentElement?go():addEventListener('DOMContentLoaded',go)});
  if(this.o.init)await c.addInitScript(this.o.init);
  await c.clock.install({time:new Date(t)});
  await c.route(u=>u.hostname!=='localhost'&&!/^blob|^data/.test(u.protocol),async rt=>{const q=rt.request(),u=q.url();if(/supabase\.co/.test(u)){if(!this.be||this.off)return rt.abort('internetdisconnected').catch(()=>{});const r=await this.be.handle(q.method(),u,q.headers(),q.postDataBuffer()).catch(e=>({status:500,headers:{'access-control-allow-origin':'*'},body:Buffer.from(String(e))}));return(r?rt.fulfill(r):rt.abort('internetdisconnected')).catch(()=>{})}
   const y=q.resourceType();if(y==='image')return rt.fulfill({status:200,contentType:'image/png',headers:{'access-control-allow-origin':'*'},body:PX}).catch(()=>{});return rt.fulfill({status:200,contentType:y==='script'?'text/javascript':y==='stylesheet'?'text/css':'text/html',body:''}).catch(()=>{})});
  this.p=await this.tab(o.hash||'',o.wait);return this.p}
 async tab(hash='',w=3500){const p=await this.c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>this.errs.push(String(e.stack||e).slice(0,300)));await p.goto(`http://localhost:${PORT}/happy/${this.o.lang||''}${hash}`,{waitUntil:'load',timeout:60000});await p.waitForTimeout(w);return p}
 async leave(){if(!this.c)return;await this.p.evaluate(()=>window.dispatchEvent(new Event('pagehide'))).catch(()=>{});this.st=await this.c.storageState({indexedDB:true});await this.c.close();this.c=null}
 /* the clock jumps while the page stays open. Real time does not pass, so give the page a moment after it */
 async later(ms,w=2500){this.be&&(this.be.skew+=ms);await this.c.clock.fastForward(ms);await this.p.waitForTimeout(w)}
 async away(ms){await this.p.evaluate(()=>{Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});if(ms){this.be&&(this.be.skew+=ms);await this.c.clock.fastForward(ms)}await this.p.evaluate(()=>{delete document.visibilityState;delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});await this.p.waitForTimeout(3000)}
 ls(k){return this.p.evaluate(k=>{const v=localStorage.getItem(k);try{return JSON.parse(v)}catch(e){return v}},k)}
 in(){return this.p.evaluate(()=>!!localStorage.getItem('sb-wjkqnuhoptscpxlwirwf-auth-token'))}
 see(css){return this.p.evaluate(c=>{const e=[...document.querySelectorAll(c)].filter(e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getBoundingClientRect().height>1);return e.map(x=>(x.innerText||x.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim()).join(' | ')||(e.length?'(there)':'')},css)}
 said(){return this.p.evaluate(()=>window.__say)}
 async tap(css){const e=this.p.locator(css).locator('visible=true').first();this.o.dev==='lap'?await e.click():await e.tap();await this.p.waitForTimeout(1200)}
 pic(n){return this.p.screenshot({path:n,type:'jpeg',quality:75})}
}
const PX=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAGCAIAAABvrngfAAAAEklEQVR42mNoaGjAgxhGpbEjAEzRWwH5BC8gAAAAAElFTkSuQmCC','base64');
exports.Phone=Phone;exports.K=K;exports.L=L;exports.DAY=864e5;
