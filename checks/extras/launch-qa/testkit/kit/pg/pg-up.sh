#!/bin/bash
# one local Postgres with the same rules as live, in a template database "tpl"
set -e
B=/usr/lib/postgresql/16/bin; D=/tmp/hpg; P=5497
if [ -f $D/d/postmaster.pid ]; then su postgres -c "$B/pg_ctl -D $D/d -m immediate stop" >/dev/null 2>&1 || true; fi
rm -rf $D; mkdir -p $D; chown postgres $D
su postgres -c "$B/initdb -D $D/d -A trust -U postgres >/dev/null && $B/pg_ctl -D $D/d -o '-p $P -k $D -c max_connections=300' -l $D/log -w start >/dev/null"
psql -h $D -p $P -U postgres -q <<'S'
create role anon nologin noinherit; create role authenticated nologin noinherit; create role service_role nologin noinherit bypassrls;
create role authenticator login noinherit; grant anon, authenticated, service_role to authenticator;
create database tpl;
S
Q="psql -h $D -p $P -U postgres -d tpl -v ON_ERROR_STOP=1 -q"
$Q <<'S'
create schema auth; create schema storage;
create table auth.users(id uuid primary key default gen_random_uuid(), email text unique, pw text, email_confirmed_at timestamptz, last_sign_in_at timestamptz, created_at timestamptz default now());
create function auth.uid() returns uuid language sql stable as $$ select nullif(coalesce(nullif(current_setting('request.jwt.claim.sub', true),''), (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')), '')::uuid $$;
create table storage.buckets(id text primary key, name text, public bool, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects(id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text, owner uuid, metadata jsonb, created_at timestamptz default now(), unique(bucket_id,name));
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language plpgsql immutable as $$ declare _parts text[]; begin select string_to_array(name, '/') into _parts; return _parts[1:array_length(_parts,1)-1]; end $$;
grant usage on schema auth, storage, public to anon, authenticated, service_role;
grant all on storage.objects, storage.buckets to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
S
X=/mnt/project-files/happy-web/extras
for f in auth/schema.sql auth/migrate-2.sql auth/migrate-3.sql fromus/schema.sql h2/postcards.sql memories/migrate-4.sql bugs3/sql/migrate-5.sql detail/migrate-6.sql birds/migrate-7.sql count/counts.sql circle2/migrate-8.sql; do
  cp $X/$f $D/cur.sql; chmod 644 $D/cur.sql
  $Q -f $D/cur.sql >$D/out 2>$D/err && echo "ok   $f" || { echo "FAIL $f"; grep -v NOTICE $D/err | head -5; }
done
psql -h $D -p $P -U postgres -d tpl -Atc "select 'buckets '||string_agg(id,',') from storage.buckets" -c "select 'tables '||string_agg(tablename,',' order by 1) from pg_tables where schemaname='public'" -c "select 'functions '||count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'"
