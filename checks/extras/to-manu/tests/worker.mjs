/* node worker.mjs : the mail part with a pretend mailbox */
import w,{device} from '../worker/index.js';
const mk=(o={})=>{const kv=new Map(o.kv||[]),out=[];return{out,kv,env:{MANU:'manu@test',LETTERS:{get:async k=>kv.get(k),put:async(k,v)=>{kv.set(k,v)}},PER_PERSON:{limit:async()=>({success:!o.fast})},EMAIL:{send:async m=>{if(o.down)throw Object.assign(new Error('x'),{code:'E_X'});out.push(m)}}}}};
const go=(e,b,h={},m='POST')=>w.fetch(new Request('https://happember.com/to-manu',{method:m,headers:{origin:'https://happember.com','user-agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7) AppleWebKit Version/27.0 Mobile Safari/604.1',...h},body:m==='POST'?(typeof b==='string'?b:JSON.stringify(b)):undefined}),e.env);
let bad=0;const ok=(n,v)=>{console.log(v?'ok   ':'WRONG',n);if(!v)bad=1};const L={text:'Hello Manu\nnice app',lang:'pt-PT',ms:9000,email:''};const day='n-'+new Date().toISOString().slice(0,10);console.error=()=>{};
let e=mk(),r=await go(e,L);ok('sent',r.status===200&&e.out.length===1&&!e.out[0].replyTo&&/Portugal/.test(e.out[0].text)&&/iPhone, Safari/.test(e.out[0].text)&&!/\n/.test(e.out[0].subject));ok('counted',e.kv.get(day)==='1');
e=mk();await go(e,{...L,email:'a@b.co'});ok('reply goes to the writer',e.out[0].replyTo==='a@b.co');
for(const[n,b,s]of[['empty',{...L,text:'  '},400],['too long',{...L,text:'x'.repeat(4001)},400],['bad email',{...L,email:'a@b.co\nBcc: c@d.ef'},400],['no json','{',400],['null','null',400],['huge','x'.repeat(50000),413]]){e=mk();r=await go(e,b);ok(n,r.status===s&&!e.out.length)}
for(const[n,b]of[['robot field',{...L,website:'x'}],['robot speed',{...L,ms:20}],['robot without time',{text:'x'}]]){e=mk();r=await go(e,b);ok(n+': quiet',r.status===200&&!e.out.length)}
e=mk();r=await go(e,L,{origin:'https://evil.example'});ok('other site',r.status===403&&!e.out.length);r=await go(e,L,{},'GET');ok('get',r.status===405);
e=mk({fast:1});ok('too fast',(await go(e,L)).status===429&&!e.out.length);e=mk({kv:[[day,'200']]});ok('200 a day',(await go(e,L)).status===503&&!e.out.length);e=mk({down:1});ok('mail down is told',(await go(e,L)).status===502&&!e.kv.size);
process.exit(bad);
