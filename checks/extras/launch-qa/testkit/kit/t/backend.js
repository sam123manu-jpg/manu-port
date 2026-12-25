// stand-in for Supabase: real Postgres + real PostgREST for data (same rules as live), small stand-ins for sign-in and files
const http=require('http'),crypto=require('crypto');const {Pool}=require('pg');
const SECRET='happy-test-secret-happy-test-secret-1234';
const pool=new Pool({host:'/tmp/hpg',port:5497,user:'postgres',database:process.env.DB||'p8',max:12});
const b64=o=>Buffer.from(typeof o==='string'?o:JSON.stringify(o)).toString('base64url');
const sign=p=>{const h=b64({alg:'HS256',typ:'JWT'})+'.'+b64(p);return h+'.'+crypto.createHmac('sha256',SECRET).update(h).digest('base64url')};
const open=t=>{try{const [h,p,s]=t.split('.');if(crypto.createHmac('sha256',SECRET).update(h+'.'+p).digest('base64url')!==s)return null;const o=JSON.parse(Buffer.from(p,'base64url'));return o.exp*1000<Date.now()?null:o}catch(e){return null}};
const J=(status,o,h={})=>({status,headers:{'content-type':'application/json','access-control-allow-origin':'*',...h},body:Buffer.from(JSON.stringify(o))});
class Backend{
 constructor(){this.down=false;this.fail=null;this.delay=0;this.lag=0;this.log=[];this.codes={};this.refresh={};this.files={};this.ttl=3600;this.sent=[]}
 q(s,a){return pool.query(s,a)}
 async user(email,pw,conf=true){const r=await this.q('insert into auth.users(email,pw,email_confirmed_at) values($1,$2,$3) on conflict(email) do update set pw=excluded.pw returning *',[email,pw,conf?new Date(Date.now()-864e5):null]);return r.rows[0]}
 pub(u){return{id:u.id,aud:'authenticated',role:'authenticated',email:u.email,email_confirmed_at:u.email_confirmed_at,last_sign_in_at:u.last_sign_in_at,created_at:u.created_at,app_metadata:{provider:'email'},user_metadata:{},identities:[]}}
 ses(u){const now=Math.floor(Date.now()/1000),rt=crypto.randomBytes(9).toString('hex');this.refresh[rt]=u.id;return{access_token:sign({sub:u.id,email:u.email,role:'authenticated',aud:'authenticated',iat:now,exp:now+this.ttl,session_id:crypto.randomUUID()}),token_type:'bearer',expires_in:this.ttl,expires_at:now+this.ttl,refresh_token:rt,user:this.pub(u)}}
 async as(tok,fn){const c=await pool.connect();try{await c.query('begin');await c.query(`set local role ${tok?'authenticated':'anon'}`);await c.query(`select set_config('request.jwt.claims',$1,true)`,[tok?JSON.stringify(tok):'']);const r=await fn(c);await c.query('commit');return r}catch(e){await c.query('rollback');throw e}finally{c.release()}}
 async handle(m,url,h,body){const r=await this.handle0(m,url,h,body);if(this.lag&&m!=='OPTIONS')await new Promise(k=>setTimeout(k,this.lag));return r}
 async handle0(m,url,h,body){const u=new URL(url),p=u.pathname;this.log.push(m+' '+p+u.search);
  if(m==='OPTIONS')return{status:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:Buffer.from('')};
  if(this.down)return null;if(this.delay)await new Promise(r=>setTimeout(r,this.delay));
  if(this.fail){const f=this.fail(m,p,u,body);if(f)return f===true?J(500,{message:'internal error',code:'500'}):f}
  const tok=open((h.authorization||'').replace(/^Bearer /,''));
  if(p.startsWith('/rest/v1/'))return this.rest(m,p.slice(8)+u.search,h,body,tok);
  if(p.startsWith('/auth/v1/'))return this.auth(m,p.slice(8),u,h,body,tok);
  if(p.startsWith('/storage/v1/'))return this.sto(m,decodeURIComponent(p.slice(11)),u,h,body,tok);
  return J(404,{message:'nf'})}
 rest(m,path,h,body,tok){return new Promise((ok,no)=>{const hd={};for(const k of['accept','content-type','prefer','range','range-unit','accept-profile','content-profile'])if(h[k])hd[k]=h[k];const a=(h.authorization||'').replace(/^Bearer /,'');if(a.split('.').length===3)hd.authorization='Bearer '+a;if(body)hd['content-length']=body.length;
  const r=http.request({host:'127.0.0.1',port:+(process.env.PR||5481),path,method:m,headers:hd},q=>{const b=[];q.on('data',d=>b.push(d));q.on('end',()=>{const o={'access-control-allow-origin':'*','access-control-expose-headers':'*'};for(const k in q.headers)if(!/^(transfer-encoding|connection|date|server)$/.test(k))o[k]=q.headers[k];ok({status:q.statusCode,headers:o,body:Buffer.concat(b)})})});r.on('error',no);if(body)r.write(body);r.end()})}
 async auth(m,p,u,h,body,tok){const o=body&&body.length?JSON.parse(body):{},E=(s,c,t)=>J(s,{code:s,error_code:c,msg:t});
  const find=async e=>(await this.q('select * from auth.users where email=$1',[String(e).toLowerCase()])).rows[0],byId=async i=>(await this.q('select * from auth.users where id=$1',[i])).rows[0];
  const stamp=async x=>(await this.q('update auth.users set last_sign_in_at=now(),email_confirmed_at=coalesce(email_confirmed_at,now()) where id=$1 returning *',[x.id])).rows[0];
  if(p==='/token'){const g=u.searchParams.get('grant_type');if(g==='password'){const x=await find(o.email);if(!x||x.pw!==o.password)return E(400,'invalid_credentials','Invalid login credentials');return J(200,this.ses(await stamp(x)))}
   if(g==='refresh_token'){const i=this.refresh[o.refresh_token],x=i&&await byId(i);if(!x)return E(400,'refresh_token_not_found','Invalid Refresh Token: Refresh Token Not Found');return J(200,this.ses(x))}}
  if(p==='/otp'){let x=await find(o.email);if(!x&&o.create_user===false)return E(422,'otp_disabled','Signups not allowed for otp');if(!x)x=(await this.q('insert into auth.users(email) values($1) returning *',[o.email.toLowerCase()])).rows[0];this.codes[o.email.toLowerCase()]='482913';this.sent.push(o.email);return J(200,{})}
  if(p==='/verify'){const e=String(o.email).toLowerCase();if(this.codes[e]!==o.token)return E(403,'otp_expired','Token has expired or is invalid');delete this.codes[e];return J(200,this.ses(await stamp(await find(e))))}
  if(p==='/signup'){let x=await find(o.email);if(x)return J(200,{...this.pub(x),id:crypto.randomUUID()});x=(await this.q('insert into auth.users(email,pw) values($1,$2) returning *',[o.email.toLowerCase(),o.password])).rows[0];return J(200,this.pub(x))}
  if(p==='/logout')return{status:204,headers:{'access-control-allow-origin':'*'},body:Buffer.from('')};
  if(p==='/recover'){this.sent.push(o.email);return J(200,{})}
  if(p==='/user'){if(!tok)return E(401,'bad_jwt','invalid JWT');let x=await byId(tok.sub);if(!x)return E(403,'user_not_found','User from sub claim in JWT does not exist');if(m==='PUT'){if(o.password===x.pw)return E(422,'same_password','New password should be different from the old password.');await this.q('update auth.users set pw=$2 where id=$1',[x.id,o.password]);x=await byId(x.id)}return J(200,this.pub(x))}
  return E(404,'nf','not here '+p)}
 async sto(m,p,u,h,body,tok){const er=(s,t)=>J(s===403?400:s,{statusCode:String(s),error:t,message:t});let k;
  if(m==='POST'&&(k=p.match(/^\/object\/sign\/([^/]+)\/(.+)$/))){const f=await this.as(tok,c=>c.query('select 1 from storage.objects where bucket_id=$1 and name=$2',[k[1],k[2]])).catch(()=>({rowCount:0}));if(!f.rowCount)return er(404,'Object not found');return J(200,{signedURL:`/object/sign/${k[1]}/${k[2]}?token=t`})}
  if(m==='POST'&&(k=p.match(/^\/object\/sign\/([^/]+)$/))){const o=JSON.parse(body),r=[];for(const n of o.paths){const f=await this.as(tok,c=>c.query('select 1 from storage.objects where bucket_id=$1 and name=$2',[k[1],n])).catch(()=>({rowCount:0}));r.push(f.rowCount?{path:n,signedURL:`/object/sign/${k[1]}/${n}?token=t`,error:null}:{path:n,signedURL:null,error:'Either the object does not exist or you do not have access to it'})}return J(200,r)}
  if(m==='GET'&&(k=p.match(/^\/object\/(?:sign|public)\/([^/]+)\/(.+)$/))){const f=this.files[k[1]+'/'+k[2]];return f?{status:200,headers:{'content-type':f.t,'access-control-allow-origin':'*'},body:f.b}:er(404,'Object not found')}
  if((m==='POST'||m==='PUT')&&(k=p.match(/^\/object\/([^/]+)\/(.+)$/))){let b=body,t=h['content-type']||'';const mm=t.match(/boundary=(.+)$/);if(mm){const s=body.toString('latin1'),bd='--'+mm[1].replace(/"/g,'');for(const part of s.split(bd)){const i=part.indexOf('\r\n\r\n');if(i<0)continue;const hd=part.slice(0,i);if(/name=""/.test(hd)||/filename=/.test(hd)){b=Buffer.from(part.slice(i+4,part.length-2),'latin1');t=(hd.match(/content-type: *([^\r\n]+)/i)||[])[1]||'application/octet-stream'}}}
   const bk=(await this.q('select * from storage.buckets where id=$1',[k[1]])).rows[0];if(!bk)return er(404,'Bucket not found');if(b.length>bk.file_size_limit)return er(413,'The object exceeded the maximum allowed size');if(bk.allowed_mime_types&&!bk.allowed_mime_types.includes(t.split(';')[0]))return er(415,'mime type '+t+' is not supported');
   try{await this.as(tok,c=>c.query('insert into storage.objects(bucket_id,name,owner,metadata) values($1,$2,$3,$4)',[k[1],k[2],tok&&tok.sub,{size:b.length,mimetype:t}]))}catch(e){if(e.code==='23505')return er(409,'The resource already exists');return er(403,'new row violates row-level security policy')}
   this.files[k[1]+'/'+k[2]]={b,t};return J(200,{Key:k[1]+'/'+k[2],Id:crypto.randomUUID()})}
  if(m==='DELETE'&&(k=p.match(/^\/object\/([^/]+)$/))){const o=JSON.parse(body);const r=await this.as(tok,c=>c.query('delete from storage.objects where bucket_id=$1 and name=any($2) returning name',[k[1],o.prefixes]));r.rows.forEach(x=>delete this.files[k[1]+'/'+x.name]);return J(200,r.rows)}
  if(m==='GET'&&(k=p.match(/^\/object\/(?:authenticated\/)?([^/]+)\/(.+)$/))){const f=await this.as(tok,c=>c.query('select 1 from storage.objects where bucket_id=$1 and name=$2',[k[1],k[2]])).catch(()=>({rowCount:0}));const g=this.files[k[1]+'/'+k[2]];return f.rowCount&&g?{status:200,headers:{'content-type':g.t,'access-control-allow-origin':'*'},body:g.b}:er(404,'Object not found')}
  return er(404,'nf '+m+' '+p)}
}
exports.Backend=Backend;exports.pool=pool;exports.sign=sign;
