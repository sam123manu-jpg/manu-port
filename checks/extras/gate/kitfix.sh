#!/bin/bash
# kitfix.sh: brings the test kit in /home/user/qa up to the live database (migrate-9, migrate-10 and later ones) and adds the file list of Supabase storage, which sign-in asks for. Safe to repeat. setup.sh of the kit calls it.
# A new database change that is live: add its file to the list below.
X=/mnt/project-files/happy-web/extras; D=/tmp/hpg; P="psql -h $D -p 5497 -U postgres -d tpl"
$P -Atqc "create table if not exists public.zz_done(f text primary key)" 2>/dev/null; $P -qc "revoke all on public.zz_done from anon,authenticated" 2>/dev/null
for f in keepsafe/db/migrate-9.sql eight/db/migrate-10.sql desk/db/migrate-12.sql desk/db/migrate-13.sql friend-games/db/migrate-11.sql desk/db/migrate-14.sql friend-games/db/migrate-15.sql desk/db/migrate-16.sql friend-flowers/db/migrate-17.sql send-receive/db/migrate-18.sql friend-flowers/db/migrate-19.sql notices/db/migrate-21.sql notices/db/migrate-23.sql giving-back/db/migrate-22.sql friend-games/db/migrate-20.sql friend-flowers/db/migrate-24.sql gifts-games/db/migrate-25.sql sending/db/migrate-26.sql friend-games/db/migrate-27.sql friend-games/db/migrate-31.sql friend-games/db/migrate-28.sql friend-games/db/migrate-29.sql friend-games/db/migrate-34.sql in-step/db/migrate-32.sql friend-games/db/migrate-35.sql friend-games/db/migrate-30.sql friend-games/db/migrate-36.sql friend-games/db/migrate-37.sql friend-games/db/migrate-40.sql friend-games/db/migrate-41.sql flowers-back/db/migrate-42.sql flowers-link/db/migrate-43.sql flowers-family/db/migrate-44.sql with/db/migrate-60.sql clap-clap/db/migrate-50.sql wake-the-sun/db/migrate-51.sql; do
  [ "$($P -Atc "select count(*) from public.zz_done where f='$f'")" = 1 ] && continue
  cp $X/$f $D/cur.sql || { echo "BAD  the test kit has no $f"; exit 1; }; chmod 644 $D/cur.sql; $P -v ON_ERROR_STOP=1 -q -f $D/cur.sql >$D/out 2>$D/err && $P -qc "insert into public.zz_done values('$f')" && echo "ok   $f" || { echo "BAD  the test database can't take $f"; grep -v NOTICE $D/err | head -3; exit 1; }
done
python3 - <<'E2'
p='/home/user/qa/t/backend.js';s=open(p).read()
if '/object/list/' not in s.replace('\\',''):
    a="  if(m==='POST'&&(k=p.match(/^\\/object\\/sign\\/([^/]+)$/)))";assert s.count(a)==1
    s=s.replace(a,"""  /* the list of files in a folder, as Supabase gives it */
  if(m==='POST'&&(k=p.match(/^\\/object\\/list\\/([^/]+)$/))){const o=JSON.parse(body||'{}'),pre=o.prefix?String(o.prefix).replace(/\\/?$/,'/'):'';const f=await this.as(tok,c=>c.query('select id,name,metadata,created_at from storage.objects where bucket_id=$1 and name like $2 order by name limit $3 offset $4',[k[1],pre+'%',o.limit||100,o.offset||0])).catch(()=>({rows:[]}));return J(200,f.rows.map(r=>({...r,name:r.name.slice(pre.length)})))}
"""+a);open(p,'w').write(s);print('ok   storage list')
E2
