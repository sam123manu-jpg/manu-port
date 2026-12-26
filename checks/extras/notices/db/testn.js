/* migrate-21 (notices) on a private copy: node testn.js. A new database each run, made from "tpl" of ../../launch-qa/testkit */
const {Pool}=require('/home/user/qa/t/node_modules/pg'),{execSync}=require('child_process'),crypto=require('crypto');
const PS='psql -h /tmp/hpg -p 5497 -U postgres -q -v ON_ERROR_STOP=1 ',sh=s=>execSync(s,{shell:'/bin/bash',stdio:'pipe'}).toString(),DB='tw_'+Date.now().toString(36);
sh(PS+`-c "create database ${DB} template tpl"`);
const pool=new Pool({host:'/tmp/hpg',port:5497,user:'postgres',database:DB,max:8});let ok=0,bad=0,k=0;
const is=(n,a,b=true)=>{const y=JSON.stringify(a)===JSON.stringify(b);y?ok++:(bad++,console.log('BROKEN',n,'\n   got ',JSON.stringify(a),'\n   want',JSON.stringify(b)))};
const q=(s,a)=>pool.query(s,a);
const J=v=>v!==null&&typeof v==='object'&&!(Array.isArray(v)&&(typeof v[0]!=='object'))?JSON.stringify(v):v;
const one=async(u,f,a={})=>{const c=await pool.connect();try{await c.query('begin');await c.query('set local role '+(u?'authenticated':'anon'));await c.query("select set_config('request.jwt.claims',$1,true)",[u?JSON.stringify({sub:u.id,role:'authenticated'}):'']);
 const n=Object.keys(a),r=await c.query(`select public.${f}(${n.map((x,i)=>x+' => $'+(i+1)).join(',')}) r`,n.map(x=>J(a[x])));await c.query('commit');return r.rows[0].r}catch(e){await c.query('rollback');return'ERR '+e.message}finally{c.release()}};
const mk=async n=>({id:(await q('insert into auth.users(email) values($1) returning id',[n+(++k)+'@t'])).rows[0].id,n});
const inv=u=>one(u,'make_invite',{hello:'',grp:null,name:u.n}).then(r=>r.code),join=(u,c)=>one(u,'join_invite',{code:c,name:u.n}),pair=async(a,b)=>join(b,await inv(a)),id=()=>crypto.randomUUID();
const gift=(a,name,g=id(),kk='p5d7c9')=>one(a,'flower_give',{g,person:null,name,k:kk,r:'red'}).then(r=>typeof r==='string'?r:g);
const puz=(a,seats,g=id())=>one(a,'play_start',{g,pic:'koalas',shape:'L',n:48,sd:1,secret:false,word:null,seats:[{me:1},...seats],owner:[0,1]}).then(r=>typeof r==='string'?r:g);
const gue=(a,seats,g=id())=>one(a,'draw_start',{g,kind:'guess',pic:null,n:1,sd:1,word:'cat',opts:['cat','dog','cow','pig','hen','owl','fox','bee','ant'],seats:[{me:1},...seats],grp:false,part:0,ink:[[1,8,1,10,3,4,5,6]],strip:null,cols:[1]}).then(r=>typeof r==='string'?r:g);
const all=u=>one(u,'wait_all'),codes=async g=>(await q("select code from play_seat where play_id=$1 and code is not null union all select code from draw_seat where game_id=$1 and code is not null union all select code from flower_gift where id=$1 and code is not null",[g])).rows.map(r=>r.code),kinds=w=>w.items.map(i=>i.t);
const F=c=>c.repeat(87),EP=n=>'https://push.example/'+n,KEY='test-key';
const yes=(u,n=u.n,tz='UTC')=>one(u,'push_yes',{url:EP(n),p256:F('p'),auth:F('a').slice(0,22),tz,lang:'en'}),due=(most=12)=>one(null,'push_due',{k:KEY,most}),ripe=()=>q("update push_news set due=now()-interval '1 second'"),news=async u=>(await q('select kind from push_news where user_id=$1 order by kind',[u.id])).rows.map(r=>r.kind);
const told=async()=>{await ripe();return(await due()).map(x=>[x.from,x.kinds,x.to.length])};
const giveTo=(a,b,v='',g=id())=>one(a,'flower_give',{g,person:b.id,name:null,k:'p5d7c9',r:'red',v}).then(r=>typeof r==='string'?r:g),note=(a,b,o={})=>one(a,'leave_note',{id:id(),to_ids:[b.id],body:'secret words',...o});
(async()=>{
 const file=f=>sh(PS+`-d ${DB} -At -f ${f}`),W='/mnt/project-files/happy-web/extras/';for(const f of['friend-flowers/db/migrate-19.sql','send-receive/db/migrate-18.sql'])try{file(W+f)}catch(e){if(!/already exists/.test(e))throw e}
 file(__dirname+'/migrate-21.sql');file(__dirname+'/undo-21.sql');file(__dirname+'/migrate-21.sql');
 await q("insert into push_key values (encode(sha256(convert_to($1,'UTF8')),'hex'))",[KEY]);
 const [M,A,T]=await Promise.all(['Manu','Anna','Tom'].map(mk));await pair(M,A);await pair(M,T);await q("update push_me set quiet=false");
 await giveTo(M,A);is('nobody said yes: nothing is written',await news(A),[]);
 is('yes',await yes(A).then(x=>[x.gifts,x.games,x.quiet,x.phones]),[true,true,true,1]);await one(A,'push_set',{gifts:true,games:true,quiet:false});
 await giveTo(M,A);is('not in the first 45 seconds',await due(),[]);await note(M,A);const g=await puz(M,[{id:A.id}]);is('three things wait',await news(A),['gift','note','play']);
 const o=(await ripe(),await due());is('one notice for one friend',o.map(x=>[x.from,x.kinds,x.n,x.lang]),[['Manu',['gift','note','play'],3,'en']]);is('no words of anybody in it',JSON.stringify(o).includes('secret'),false);is('never twice',await told(),[]);
 is('a note for a heavy day stays a surprise',[typeof await note(M,A,{lock_kind:'low'}),await news(A)],['object',[]]);
 await note(M,A,{lock_kind:'date',open_at:new Date(Date.now()+864e5).toISOString()});is('a note for tomorrow is told tomorrow',(await q("select due>now()+interval '23 hours' t from push_news")).rows,[{t:true}]);await one(A,'push_all',{seen:true});is('and opening the app keeps it',await news(A),['note']);await q('delete from push_news');
 await giveTo(M,A,'sd');await one(A,'push_all',{seen:true});is('seen in the app: no notice',await told(),[]);
 /* the puzzle: one notice for a visit */
 await yes(M);await one(M,'push_set',{gifts:true,games:true,quiet:false});await one(A,'play_seen',{g});for(const n of[3,6,9])await one(A,'play_lay',{g,part:1,laid:n});is('three times laid is one line',await news(M),['laid']);is('ten minutes after the last piece',(await q("select due>now()+interval '9 minutes' t from push_news where user_id=$1",[M.id])).rows,[{t:true}]);
 await q('update play_part set laid=laid+1 where play_id=$1',[g]);is('without a person nobody is told',await news(M),['laid']);{const c=await pool.connect();await c.query('begin');await c.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify({sub:A.id})]);await c.query('update play set done_at=now() where id=$1',[g]);await c.query('commit');c.release()}is('finished takes its place, and Anna saw it herself',[await news(M),await news(A)],[['played'],[]]);await q('delete from push_news');
 const d=await gue(M,[{id:A.id}]);is('a drawing to guess',await told(),[['Manu',['guess'],1]]);await one(A,'draw_try',{g:d,word:'cat',step:0});is('Anna knows it',await told(),[['Anna',['knows'],1]]);
 /* a friend who was not here */
 const S=await mk('Sam');await gift(M,'Sam');const c=(await one(M,'wait_link',{name:'Sam'})).open.find(x=>x.name==='Sam').code;await one(S,'join_invite',{code:c,name:'Sam'});is('Sam is here',(await told()).map(x=>[x[0],x[1]]),[['Sam',['here']]]);
 /* switches, quiet, night */
 await one(A,'push_set',{gifts:true,games:false,quiet:false});await giveTo(M,A);await puz(M,[{id:A.id}]);is('games are off',await told(),[['Manu',['gift'],1]]);
 await one(A,'push_set',{gifts:false,games:false,quiet:false});await giveTo(M,A);is('all off',await told(),[]);is('a new yes turns both on again',await yes(A).then(x=>[x.gifts,x.games]),[true,true]);
 const h=new Date().getUTCHours(),tz=n=>n===0?'UTC':`Etc/GMT${n>0?'-':'+'}${Math.abs(n)}`,to=x=>{let n=(x-h+36)%24-12;return tz(n)};await one(A,'push_set',{gifts:true,games:true,quiet:true,tz:to(3)});await giveTo(M,A);is('at three in the night it waits',await told(),[]);await one(A,'push_set',{gifts:true,games:true,quiet:true,tz:to(9)});is('at nine in the morning it comes',await told(),[['Manu',['gift'],1]]);
 await one(A,'push_set',{gifts:true,games:true,quiet:false});await q('update circle_people set quiet=true where owner_id=$1 and person_id=$2',[A.id,M.id]);await giveTo(M,A);is('a quiet friend stays quiet',await news(A),[]);await q('update circle_people set quiet=false');await giveTo(M,A);await q('delete from circle_people where owner_id in ($1,$2) and person_id in ($1,$2)',[A.id,M.id]);is('no friend any more: nothing',await told(),[]);
 /* phones */
 await yes(T,'t1');await yes(T,'t2');is('two phones',(await one(T,'push_all')).phones,2);is('gone addresses go',await one(null,'push_gone',{k:KEY,ends:[EP('t1')]}),1);await yes(A,'t2');is('the same phone, another person',[(await one(T,'push_all')).phones,(await one(A,'push_all')).phones>1],[0,true]);await one(A,'push_no',{url:EP('t2')});
 for(let i=0;i<10;i++)await yes(T,'many'+i);is('at most eight',(await one(T,'push_all')).phones,8);
 /* locked */
 is('a wrong key',[await one(null,'push_due',{k:'x'}),await one(null,'push_gone',{k:'x',ends:[]})],['ERR no','ERR no']);for(const f of['push_me','push_on','push_news','push_key']){const c=await pool.connect();await c.query('begin');await c.query('set local role authenticated');const e=await c.query('select * from public.'+f).then(()=>'open',e=>'shut');await c.query('rollback');c.release();is('table '+f,e,'shut')}
 is('a visitor',await one(null,'push_all').then(x=>/permission|sign in/.test(x)),true);is('no web address',await one(T,'push_yes',{url:'http://x',p256:F('p'),auth:F('a').slice(0,22),tz:'UTC',lang:'en'}).then(x=>/violates/.test(x)),true);is('a strange time zone',typeof await yes(T,'z','Mars/Base'),'object');
 /* a fault here never stops a gift */
 await q('alter table push_news add constraint no_news check (false) not valid');await yes(T);const g9=await giveTo(M,T);is('the gift goes through',g9.length,36);await q('alter table push_news drop constraint no_news');
 await q('delete from auth.users where id=$1',[T.id]);is('account gone, all gone',(await q('select count(*)::int n from push_on where user_id=$1',[T.id])).rows[0].n,0);
 console.log(ok+' fine, '+bad+' broken')})().catch(e=>{console.log('STOP',e);bad++}).finally(async()=>{await pool.end();sh(PS+`-c "drop database if exists ${DB} with (force)"`);process.exit(bad?1:0)});
