/* The test server of launch-qa (real Postgres + the live database rules), with the sign-in rules of Supabase Auth on top:
   - a sign-in (session) has no end date; an access token lives 1 hour; a refresh token never runs out but is used once
   - an old refresh token: fine within 10 seconds, fine when it is the one just before the active one (its answer got lost), else the whole sign-in ends
   - a new password ends every other sign-in; a deleted account ends all
   Source: https://supabase.com/docs/guides/auth/sessions
   skew = how far the pretend date is ahead of the real one */
const QA=process.env.QA||'/home/user/qa';const {Backend,sign}=require(QA+'/t/backend.js');const crypto=require('crypto');
const J=(s,o)=>({status:s,headers:{'content-type':'application/json','access-control-allow-origin':'*'},body:Buffer.from(JSON.stringify(o))});
const E=(s,c,t)=>J(s,{code:c,error_code:c,msg:t,message:t});
class Server extends Backend{
 constructor(){super();this.skew=0;this.rt={};this.ss={};this.hits={refresh:0};this.next=null}
 now(){return Date.now()+this.skew}
 ses(u,sid){const s=sid&&this.ss[sid]||(sid=crypto.randomUUID(),this.ss[sid]={id:sid,uid:u.id,dead:false}),rt=crypto.randomBytes(9).toString('hex');const old=s.active;if(old)this.rt[old].usedAt=this.now();this.rt[rt]={sid,parent:old||null};s.active=rt;return this.body(u,s)}
 body(u,s){const n=Math.floor(this.now()/1000);return{access_token:sign({sub:u.id,email:u.email,role:'authenticated',aud:'authenticated',iat:Math.floor(Date.now()/1000)-5,exp:n+this.ttl,session_id:s.id}),token_type:'bearer',expires_in:this.ttl,expires_at:n+this.ttl,refresh_token:s.active,user:this.pub(u)}}
 end(uid,but){for(const s of Object.values(this.ss))if(s.uid===uid&&s.id!==but)s.dead=true}
 async auth(m,p,u,h,body,tok){const o=body&&body.length?JSON.parse(body):{};
  if(p==='/token'&&u.searchParams.get('grant_type')==='refresh_token'){this.hits.refresh++;const t=this.rt[o.refresh_token];
   if(this.next){const f=this.next;const r=await f.call(this,o,t);if(r!==undefined)return r}
   const s=t&&this.ss[t.sid],x=s&&(await this.q('select * from auth.users where id=$1',[s.uid])).rows[0];
   if(!t||!x)return E(400,'refresh_token_not_found','Invalid Refresh Token: Refresh Token Not Found');if(s.dead)return E(400,'session_not_found','Session not found');
   if(s.active!==o.refresh_token){if(this.rt[s.active].parent===o.refresh_token||this.now()-t.usedAt<1e4)return J(200,this.body(x,s));s.dead=true;return E(400,'refresh_token_already_used','Invalid Refresh Token: Already Used')}
   return J(200,this.ses(x,s.id))}
  if(p==='/logout'){const sid=tok&&tok.session_id;if(sid&&this.ss[sid])this.ss[sid].dead=true}
  const r=await super.auth(m,p,u,h,body,tok);if(p==='/user'&&m==='PUT'&&r.status===200&&tok)this.end(tok.sub,tok.session_id);return r}

 /* the size of the files in the jar, asked for once a day */
 async sto(m,p,u,h,body,tok){const k=m==='POST'&&p.match(/^\/object\/list\/([^/]+)$/);if(!k)return super.sto(m,p,u,h,body,tok);const o=JSON.parse(body||'{}'),r=await this.as(tok,c=>c.query('select name,metadata from storage.objects where bucket_id=$1 and name like $2',[k[1],o.prefix+'/%']));return J(200,r.rows.map(x=>({name:x.name.slice(o.prefix.length+1),metadata:x.metadata})))}
}
exports.Server=Server;exports.E=E;exports.J=J;
