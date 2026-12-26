/* happember-notices: once a minute it asks the database what is due and sends it to the phones that said yes. Nothing is stored or logged.
   Vars: PUB (public VAPID key, set after the first run), APP (only for a test: another address than happember.com). The address and the public key of the database are the ones that stand in the page. Store: KV. Cron: every minute.
   Nobody types or sees a secret: while PUB is not set, the first run makes KEY and VAPID itself and puts them in KV. The address of the worker shows only what may be public: PUB and the fingerprint of KEY for push_key. Once PUB is set no keys are made any more. */
import { words } from './words.js';
const te = new TextEncoder(), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const raw = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
/* RFC 8291: only the phone can read it, not the push service of Apple or Google */
export async function seal(text, p256, auth) {
  const their = raw(p256), pub = await crypto.subtle.importKey('raw', their, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const me = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), mine = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey));
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, me.privateKey, 256));
  const ikm = await hkdf(raw(auth), secret, cat(te.encode('WebPush: info\0'), their, mine), 32), salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt']), cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, mine.length]), mine, body);
}
/* RFC 8292: who sends. One signature for each push service and run */
export async function sign(aud, env, now = Date.now()) {
  const head = b64(te.encode('{"typ":"JWT","alg":"ES256"}')), claim = b64(te.encode(JSON.stringify({ aud, exp: Math.floor(now / 1000) + 43200, sub: 'mailto:hello@happember.com' })));
  const k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', ...JSON.parse(env.VAPID) }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return `vapid t=${head}.${claim}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, te.encode(head + '.' + claim)))}, k=${env.PUB}`;
}
const rpc = async (env, f, a) => { const r = await fetch(`${env.SB}/rest/v1/rpc/${f}`, { method: 'POST', headers: { apikey: env.ANON, 'content-type': 'application/json' }, body: JSON.stringify({ k: env.KEY, ...a }) }); if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); };
/* the push services of Google, Apple, Mozilla and Microsoft. Nothing is ever sent to another address */
const PUSH = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
/* both ways at once: iPhones from 18.4 show "notification" by themselves, all others hand it to sw.js */
export const letter = (x, env) => { const w = words(x), to = `${env.APP}/${x.lang === 'en' ? '' : x.lang}#home`; return JSON.stringify({ web_push: 8030, notification: { title: w.t, body: w.b, navigate: to, lang: x.lang, dir: x.lang === 'ar' ? 'rtl' : 'ltr', tag: 'f' + (x.fid || ''), silent: false } }); };
export async function run(env) {
  const ours = u => { try { const h = new URL(u); return env.HOSTS ? env.HOSTS.includes(h.host) : h.protocol === 'https:' && PUSH.test(h.hostname); } catch { return false; } };
  const due = await rpc(env, 'push_due', { most: 12 }), dead = [], signed = {}; let sent = 0;
  const jobs = due.flatMap(x => x.to.filter(p => ours(p.url)).map(p => ({ p, text: letter(x, env) }))).slice(0, 45);
  await Promise.all(jobs.map(async ({ p, text }) => { try {
    const aud = new URL(p.url).origin; signed[aud] ||= sign(aud, env);
    const r = await fetch(p.url, { method: 'POST', headers: { authorization: await signed[aud], 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '86400', urgency: 'normal' }, body: await seal(text, p.p256, p.auth) });
    if (r.status === 404 || r.status === 410) dead.push(p.url); else if (r.ok) sent++;
  } catch { /* the next notice tries again */ } }));
  if (dead.length) await rpc(env, 'push_gone', { ends: dead });
  return { due: due.length, sent, gone: dead.length };
}
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const OPEN = { SB: 'https://wjkqnuhoptscpxlwirwf.supabase.co', ANON: 'sb_publishable_8Esayfhj_ATYA_533y4FzA_mowuzD5F', APP: 'https://happember.com' };
export async function keys(env, make) {
  let k = await env.KV.get('keys', 'json');
  if (!k && make && !env.PUB) {
    const v = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), { d, x, y } = await crypto.subtle.exportKey('jwk', v.privateKey);
    k = { KEY: hex(crypto.getRandomValues(new Uint8Array(32))), VAPID: JSON.stringify({ d, x, y }), PUB: b64(await crypto.subtle.exportKey('raw', v.publicKey)) }; await env.KV.put('keys', JSON.stringify(k));
  }
  return k;
}
export async function tick(env) { const k = await keys(env, true); if (!k || !env.PUB || k.PUB !== env.PUB) return null; return run({ ...OPEN, ...env, ...k }); }
export async function show(env) { const k = await keys(env); return k ? { pub: k.PUB, fp: hex(await crypto.subtle.digest('SHA-256', te.encode(k.KEY))) } : {}; }
export default { async scheduled(_, env, ctx) { ctx.waitUntil(tick(env)); }, async fetch(_, env) { return Response.json(await show(env), { headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } }); } };
