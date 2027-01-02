/* Things with friends: one way to send, arrive, answer and keep (2 Jan 2027). window.happyWith.
   Contract for the other things: happy-web/send-base/BASE.md. Database: migrate-60 (with_all, with_give, with_open ...).
   index.html holds only a small loader (block WTH). Each thing has a file of its own: with/<kind>.js, loaded when somebody opens it.
   Never shown to the sender: a time, or "not opened" */
window.happyWith = (() => { 'use strict';
const OLD = window.happyWith || {}, V = OLD.v || '', KEY = 'happy.with', TOK = 'sb-wjkqnuhoptscpxlwirwf-auth-token', IMG = 'img/with/';
const arr = a => Array.isArray(a) ? a : [], obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, ms = t => t ? Date.parse(t) || 0 : 0;
const uid = () => { try { return JSON.parse(localStorage.getItem(TOK)).user.id || null } catch (e) { return null } };
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
const ymd = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const RM = () => matchMedia('(prefers-reduced-motion:reduce)').matches, U = () => window.happyFromUs, toast = t => window.happyEmber && happyEmber.toast(t);
const el = (t, c, p, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (p) p.append(e); return e };
const NONET = 'Pas de connexion pour l’instant. Réessayez dans un moment.';

/* ---------- what each thing is called. One line for each kind, so that Home can speak about it before its file is here ---------- */
const META = {
  evening: { start: 'Préparer une soirée', what: 'Des mots, une tasse chaude, un son et une histoire', pic: 'evening-box.webp', from: n => `Une soirée de la part de ${n}`, home: 'Une soirée pour vous', has: n => `${n} a votre soirée`, later: n => `${n} a votre soirée et la garde pour un moment calme`, done: n => `Des pétales de ${n}`, way: n => `Près du feu de ${n}`, short: { has: 'Vient d’ouvrir votre soirée', later: 'Garde votre soirée pour un moment calme', saw: 'A reçu vos pétales', lives: 'A rouvert votre soirée', done: 'Des pétales pour vous', day: 'Vos pétales ont fait plaisir' }, no: 'C’est rangé. Personne ne le saura.', grp: 1, ans: a => ({ w: 'Pour vos mots', c: 'Pour la tasse chaude', s: 'Pour le son', b: 'Pour l’histoire' })[a.h], card: { day: ['se réjouit que cela vous ait fait du bien', 0], saw: ['a reçu vos pétales', 0], lives: ['a rouvert votre soirée', 0], come: ['Une soirée de la part de', 1], has: ['vient d’ouvrir votre soirée', 0], later: ['garde votre soirée pour un moment calme', 0], done: ['Des pétales de', 1] }, lkAll: 'Je vous ai préparé une soirée. Chaque personne qui ouvre ce lien reçoit la sienne.', sentLink: 'Votre soirée tient dans un lien', lk: 'Je t’ai préparé une soirée. Elle t’attend à ta place sur Happember.', back: 'Votre soirée est de nouveau chez vous.' },
  /* the pot has its own tables (with/pot.js). Here are only its signs */
  pot: { stand: 'Votre marmite a des nouvelles', pic: '../cabin/lid.webp', short: { ask: 'A une marmite sur le feu', ready: 'Dit : c’est servi !', first: 'A mis quelque chose dans votre marmite', fooled: x => x.as ? `Pensait que c’était ${x.as}` : 'Bien joué, c’est raté !', late: 'Est de retour et a ajouté quelque chose', knew: 'A deviné que c’était vous', love: 'A adoré ce que vous avez mis', day: 'Ça a illuminé ma journée' }, card: { ask: ['a une marmite sur le feu', 0], ready: ['dit : c’est servi !', 0], first: ['a mis quelque chose dans votre marmite', 0], fooled: x => x.as ? [`pensait que c’était ${x.as}`, 0] : ['Vous avez piégé', 1], late: ['est de retour et a ajouté quelque chose', 0], knew: ['a deviné que c’était vous', 0], love: ['a adoré ce que vous avez mis', 0], day: ['dit : ça a illuminé ma journée', 0] } }
};
const KINDS = {}, loading = {};
/* the file of a thing */
function need(k) {
  if (KINDS[k]) return Promise.resolve(KINDS[k]); if (!META[k]) return Promise.reject(new Error('kind'));
  return loading[k] = loading[k] || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'with/fr/' + `${k}.js${V ? '?v=' + V : ''}`; s.onload = () => { s.remove(); KINDS[k] ? ok(KINDS[k]) : no(new Error(k)) }; s.onerror = () => { s.remove(); loading[k] = null; no(new Error('net')) }; document.head.append(s) });
}

/* ---------- what this phone knows. u = whose, come / gave / kept / news as the server said, op = things that are open already (so they also open without a connection), q = what still has to go ---------- */
const blank = u => ({ u, at: 0, off: 0, come: [], gave: [], kept: [], news: [], links: [], same: {}, op: {}, q: [], dr: {}, en: {} });
let st = blank(null), sb = null, off = 0, tE = 0;
function read() { let s = null; try { s = JSON.parse(localStorage.getItem(KEY)) } catch (e) {} s = obj(s); const u = uid(); if (s.u !== u) s = blank(u); for (const k of ['come', 'gave', 'kept', 'news', 'links', 'q']) s[k] = arr(s[k]); s.op = obj(s.op); s.same = obj(s.same); s.en = obj(s.en); s.dr = obj(s.dr); s.off = +s.off || 0; s.at = +s.at || 0; st = s }
function keep() { const K = Object.keys(st.op); if (K.length > 40) for (const k of K.slice(0, K.length - 40)) delete st.op[k]; try { localStorage.setItem(KEY, JSON.stringify(st)) } catch (e) {} clearTimeout(tE); tE = setTimeout(() => dispatchEvent(new Event('happy:with')), 0) }

/* ---------- the server ---------- */
const why = e => { const c = String(e && e.code || ''); return /^(P0001|22|23)/.test(c) ? 'no' : /^PGRST2|^42/.test(c) ? 'off' : 'net' };
async function call(f, a) { let r; try { sb = sb || await happyKeep.client(); r = await sb.rpc(f, a || {}) } catch (e) { throw { why: 'net' } } if (r.error) { const w = why(r.error); if (w === 'off') off = 1; throw { why: w, msg: String(r.error.message || '') } } return r.data }
/* what is not sent yet goes on top of the fresh list again */
const DO = {
  later: o => { const x = st.come.find(x => x.id === o.id); if (x) { x.later = x.has = true } },
  no: o => { st.come = st.come.filter(x => x.id !== o.id) },
  answer: o => { const i = st.come.findIndex(x => x.id === o.id); if (i < 0) return; const x = st.come.splice(i, 1)[0]; delete x.later; st.kept.unshift({ ...x, x: x.x || (st.op[o.id] || {}).x, a: o.a }) },
  say: () => {}, found: o => { const x = st.gave.find(x => x.id === o.id); if (x && !x.find) x.find = o.x },
  away: o => { for (const x of [...st.kept, ...st.gave]) if (o.ids.includes(x.id)) o.away ? x.away = true : delete x.away },
  told: o => { st.news = st.news.filter(x => !o.ids.includes(x.id)) }
};
const RPC = { later: o => ['with_later', { id: o.id }], no: o => ['with_no', { id: o.id }], answer: o => ['with_answer', { id: o.id, a: o.a }], say: o => ['with_say', { id: o.id, sign: o.sign, x: o.x || null }], found: o => ['with_found', { id: o.id, x: o.x }], away: o => ['with_away', { ids: o.ids, away: o.away }], told: o => ['with_told', { ids: o.ids }] };
function take(d) { if (!d || !Array.isArray(d.come)) return; st.same = obj(d.same); for (const k of ['come', 'gave', 'kept', 'news', 'links']) { st[k] = arr(d[k]).filter(x => META[x.kind]); for (const x of st[k]) if (k === 'links') x.link = 1; else if (!x.name) { x.name = k === 'gave' ? 'Quelqu’un' : 'Une vieille connaissance'; if (!x.f && !x.guest && k !== 'news') x.lost = 1 } else { const t = tag(x.f); if (t) x.name += ` (${t})` } } st.off = ms(d.now) ? ms(d.now) - Date.now() : st.off; st.at = Date.now(); for (const o of st.q) DO[o.k](o); ends() }
/* the last page of a thing was seen and the phone was put away there: then it is finished, and nobody asks again */
function ends() { if (P) return; for (const id of Object.keys(st.en)) { delete st.en[id]; if (st.come.some(x => x.id === id)) add({ k: 'answer', id, a: {} }) } }
/* two friends with the same name: the group they are in, or since when they are here. '' when there is only one */
function tag(id) { const t = id && st.same[id]; if (!t) return ''; const g = (U() && U().groups ? U().groups() : []).filter(g => g.ids.includes(id)).map(g => g.name); const l = document.documentElement.lang, f = (t, o) => new Date(t).toLocaleString(l && l !== 'en' ? l : 'fr-FR', { day: 'numeric', month: 'short', ...o }), d = f(t), two = Object.keys(st.same).some(k => k !== id && f(st.same[k]) === d); return g[0] || 'depuis '+(two ? f(t, { hour: '2-digit', minute: '2-digit' }) : d) }
let busy = null, tQ = 0, miss = 0; const can = () => !!uid() && !off && navigator.onLine !== false, poke = (w = 0) => { clearTimeout(tQ); tQ = setTimeout(flush, w) };
function flush() {
  if (busy) return busy; if (!st.q.length || !can()) return Promise.resolve(!st.q.length); clearTimeout(tQ); const u = st.u;
  busy = (async () => { while (uid() === u && st.u === u && st.q.length) { const o = st.q[0]; try { await call(...RPC[o.k](o)) } catch (e) { if (uid() !== u) break; if (e.why !== 'no') { miss++; break } } if (uid() !== u || st.u !== u) break; miss = 0; const i = st.q.indexOf(o); if (i >= 0) st.q.splice(i, 1); keep() } return !st.q.length })().finally(() => { busy = null; if (st.q.length && can()) poke(Math.min(6e4, 3e3 * 2 ** Math.min(miss, 5))) });
  return busy;
}
function add(o) { DO[o.k](o); if (uid()) st.q.push(o); keep(); poke() }
/* an answer that was asked for before something was given or taken back is old: it is not taken, we ask again */
let asking = null, turn = 0;
function look() { if (asking) return asking; if (!can()) return Promise.resolve(false); const u = uid(), ask = (n, t = turn) => call('with_all').then(d => { if (uid() !== u || st.u !== u) return false; if (t !== turn && n) return ask(n - 1); take(d); keep(); return true }); return asking = flush().then(() => ask(2)).catch(() => false).finally(() => { asking = null }) }

/* ---------- what you do ---------- */
/* the answer of the server got lost and you try again: the same number, so it is sent once */
let again = {};
async function give(o) {
  const ids = arr(o.ids), names = arr(o.names), k = JSON.stringify([o.kind, o.x, ids, names, o.day || null, !!o.link]), t = again.k === k && Date.now() - again.t < 6e5 ? again.id : uuid(); again = { k, id: t, t: Date.now() };
  if (o.me && !(U() && U().myName)) await call('make_invite', { hello: '', grp: null, name: o.me, gid: null });
  const d = await call('with_give', { t, kind: o.kind, x: o.x, people: ids, names, day: o.day || null, ...(o.link ? { link: true } : {}) }); if (!d || !Array.isArray(d.gave)) throw { why: 'net' }; again = {}; turn++; take(d); keep(); if (names.length && window.happySeat) happySeat.look();
  return { thing: t, busy: arr(d.busy), sent: st.gave.filter(x => x.thing === t), link: st.links.find(x => x.thing === t) };
}
/* gives {x}, or null when it is not there any more */
async function open(id) { const h = st.op[id]; if (navigator.onLine === false && h) return h; let d; try { d = await call('with_open', { id }) } catch (e) { if (h) return h; throw e } if (!d) { st.come = st.come.filter(x => x.id !== id); delete st.op[id]; keep(); return null } st.op[id] = { x: d.x, a: d.a }; const c = st.come.find(x => x.id === id); if (c) { c.has = true; delete c.later } keep(); return st.op[id] }
const back = async id => { const d = await call('with_back', { id }); turn++; await look(); return !!d }, edit = async (t, x) => !!await call('with_edit', { t, x });
/* the person with the link, before there is an account */
function guest(code) { const ask = a => { return fetch(OLD.url + '/rest/v1/rpc/with_guest', { method: 'POST', headers: { apikey: OLD.key, authorization: 'Bearer ' + OLD.key, 'content-type': 'application/json' }, body: JSON.stringify({ code, ...a }) }).then(r => { if (!r.ok) throw { why: 'net' }; return r.json() }, () => { throw { why: 'net' } }) }; return { look: () => ask({}), has: () => ask({ has: true }), answer: a => ask({ a }) } }

/* ---------- the page that all things stand on ---------- */
let P = null;
const css = () => document.getElementById('wthCss') ? Promise.resolve() : new Promise(ok => { const l = el('link'); l.id = 'wthCss'; l.rel = 'stylesheet'; l.href = `with/base.css${V ? '?v=' + V : ''}`; l.onload = l.onerror = ok; document.head.append(l) });
function page() {
  if (P) return P; const from = document.activeElement, R = el('div', 'wth', document.body); R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true');
  const B = el('div', '', R), sh = el('div', 'wth-sh', R), top = el('div', 'wth-top', R), bk = el('button', '', top), sl = el('span', '', top); bk.type = 'button'; bk.innerHTML = '<svg viewBox="0 0 11 18" aria-hidden="true"><path d="M9 2 2 9l7 7"/></svg><span>Retour</span>'; /* two quick taps are one: the second would leave the app */ let tB = 0; const goB = () => { const t = Date.now(); if (gone || going || t - tB < 400) return; tB = t; history.back() }; bk.onclick = goB;
  let cur = null, up = null, gone = false, going = 0, clean = [], last = [], W = null;
  const h = P = {
    el: R, side: sl, /* when the page goes, whatever way */ end(f) { last.push(f) }, get gone() { return gone }, set up(f) { up = f },
    /* something that has to stop when this step, or the page, is over */ later(f) { clean.push(f) }, wait(f, t) { const i = setTimeout(() => { if (!gone) f() }, t); clean.push(() => clearTimeout(i)) },
    /* the picture behind: 'fire', or an element that the thing made */
    bg(b) { const k = b === 'fire' ? 'fire' : b && b.dataset.k || ''; if (k && B.lastChild && B.lastChild.dataset.k === k) return; let n; if (b === 'fire') { n = el('div', 'wth-bg fire'); n.dataset.k = k; const i = el('img', '', n); i.alt = ''; i.src = IMG + 'fire.webp' } else n = b; n.classList.add('wth-bg'); const o = [...B.children]; B.append(n); n.offsetWidth; n.classList.add('on'); o.forEach(x => { x.classList.remove('on'); setTimeout(() => x.remove(), 760) }) },
    /* one step. o: title, sub, stage (element or function(stage)), btns [[words, colour, what it does, one line?]], more [words, f], foot, dark, bg, up = where Back goes, label */
    set(o) {
      clean.splice(0).forEach(f => { try { f() } catch (e) {} }); if (W) { W.remove(); W = null } const old = cur; if (old) { old.classList.remove('on'); old.classList.add('out'); old.inert = true; setTimeout(() => old.remove(), RM() ? 0 : 400) }
      h.bg(o.bg || 'fire'); R.classList.toggle('dark', !!o.dark); up = o.up || null; const p = cur = el('div', 'wth-pg', R);
      const t = el('h2', 'wth-h', p, o.title || ''); t.tabIndex = -1; t.dir = 'auto'; if (!o.title) t.hidden = true; if (o.sub) el('p', 'wth-s', p, o.sub).dir = 'auto';
      const s = el('div', o.list ? 'wth-l' : 'wth-st', p); if (typeof o.stage === 'function') o.stage(s, p); else if (o.stage) s.append(o.stage);
      if (o.btns && o.btns.length) { const b = el('div', 'wth-b', p); for (const [w, c, f, one] of o.btns) { const x = el('button', c + (one || o.btns.length === 1 ? ' one' : ''), b, w); x.type = 'button'; x.onclick = () => f(x) } }
      if (o.more) { const m = el('button', 'wth-m', p, o.more[0]); m.type = 'button'; m.onclick = () => o.more[1](m) } if (o.foot) el('p', 'wth-f', p, o.foot).dir = 'auto';
      R.setAttribute('aria-label', o.label || o.title || ''); requestAnimationFrame(() => requestAnimationFrame(() => { p.classList.add('on'); if (!gone && document.activeElement === document.body || R.contains(document.activeElement) || !old) t.focus({ preventScroll: true }) })); return p },
    /* an empty page of the kit for choosing friends */ over(c) { if (W) W.remove(); W = el('div', 'wth-who ' + (c || ''), R); if (cur) cur.inert = true; return W }, over0() { if (W) { W.remove(); W = null } if (cur) cur.inert = false },
    close(then) { if (gone) return; if (then) h.then = then; if (going) return; going = 1; up = null; history.state && history.state.wth ? history.back() : end() }
  };
  function end() { if (gone) return; gone = true; removeEventListener('popstate', pop); removeEventListener('keydown', key); clean.splice(0).forEach(f => { try { f() } catch (e) {} }); P = null; last.splice(0).forEach(f => { try { f() } catch (e) {} }); R.classList.remove('on'); R.inert = true; setTimeout(() => R.remove(), RM() ? 0 : 320); document.documentElement.classList.remove('wth-on'); if (from && from.isConnected && from.focus) from.focus({ preventScroll: true }); const f = h.then; dispatchEvent(new CustomEvent('happy:with', { detail: { closed: 1 } })); if (f) setTimeout(f, RM() ? 0 : 60) }
  /* Back goes one step. A page that lies on this one (the reader, a seat) has its own step, and comes back to ours */
  const pop = () => { if (gone || history.state && history.state.wth) return; if (up) { history.pushState({ wth: 1 }, ''); const f = up; up = null; f() } else end() };
  const key = e => { if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('.fru-sh.on,html.rd-on,.rd-on#rdR')) { e.preventDefault(); goB() } };
  history.pushState({ wth: 1 }, ''); addEventListener('popstate', pop); addEventListener('keydown', key); R.addEventListener('touchmove', e => { if (!e.target.closest('.wth-l,.wth-who,textarea') && e.cancelable) e.preventDefault() }, { passive: false });
  document.documentElement.classList.add('wth-on'); requestAnimationFrame(() => requestAnimationFrame(() => R.classList.add('on'))); return h;
}
const pic = (n, c) => { const i = el('img', c || 'wth-obj'); i.alt = ''; i.draggable = false; i.src = IMG + n; return i };
/* the closed thing on the rug */
const onRug = (s, n) => { const b = el('div', 'wth-box', s); el('div', 'wth-flo', b); b.append(pic(n, '')); return b };
/* petals from the middle of an element. Few, and they stay where they are */
function petals(p, n = 9, r = 46) { const b = el('div', 'wth-pt', p); b.setAttribute('aria-hidden', 'true'); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .5 * ((i * 37 % 10) / 10 - .5) - 1.2, q = r + (i * 53 % 9), im = pic(`petal-${i % 4}.webp`, ''), x = 50 + Math.cos(a) * q, y = 50 + Math.sin(a) * q; im.style.cssText = `--pt-x:calc(${x}% - 20px);--pt-y:calc(${y}% - 24px);--pt-w:${30 + i * 7 % 18}px;--pt-r:${i * 67 % 360}deg;--pt-d:${i * .05}s;--pt-tx:${(50 - x) * 2}px;--pt-ty:${(50 - y) * 2}px`; b.append(im) } return b }

/* ---------- it arrives ---------- */
const title = x => { const m = META[x.kind]; return m ? m.from(x.name) : '' };
/* a day that the sender chose: it stays closed until six in the evening there */
const shut = x => { if (!x.day) return 0; const t = new Date(x.day + 'T18:00').getTime(); return t > Date.now() ? t : 0 };
const dayName = d => new Date(d + 'T12:00').toLocaleDateString(document.documentElement.lang || 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const fail = e => toast(e && e.why === 'net' ? NONET : 'Ça n’a pas marché. Réessayez dans un moment.');
const gone_ = h => h.set({ title: 'Ce n’est plus là.', stage: () => {}, btns: [['OK', 'or', () => h.close()]] });
/* G = the calls of a guest, without them it is an item of mine */
function arrive(h, x, G, up) {
  const m = META[x.kind], w = shut(x), me = { ...x, guest: !!G, no: () => { G ? G.no && G.no() : add({ k: 'no', id: x.id }); const t = m.no || 'C’est rangé.'; if (up) { toast(t); up() } else h.close(() => toast(t)) } };
  const go = async b => { const free = window.happyBusy ? happyBusy(b) : () => {}; b.disabled = true; let d, K; try { [d, K] = await Promise.all([G ? G.has() : open(x.id), need(x.kind)]) } catch (e) { free(); b.disabled = false; fail(e); return } if (h.gone) return; free(); if (!d) return gone_(h); K.arrive({ ...me, x: d.x }, h, a => { if (G) return G.answer(a, h); delete st.en[x.id]; add({ k: 'answer', id: x.id, a }); return Promise.resolve(true) }, up) };
  h.set({ title: m.from(x.name), stage: s => onRug(s, m.pic), up, sub: x.also === true ? 'Pour tout le groupe, une par personne' : x.also === 1 ? 'Aussi pour une autre personne' : x.also ? `Aussi pour ${x.also} autres personnes` : '', btns: w ? [['OK', 'or', () => up ? up() : h.close()]] : [['Ouvrir', 'or', go], ['Plus tard', 'sky', () => { if (G) return keepIt(h, x, G); add({ k: 'later', id: x.id }); if (up) { toast('Elle attend près du feu.'); up() } else h.close(() => toast('Elle attend près du feu.')) }]], foot: w ? `Elle s’ouvre le ${dayName(x.day)}, à six heures du soir.` : m.hear ? m.hear(x.name) : `${x.name} saura que vous l’avez.`, more: !w && (!G || G.no) && m.no ? ['Non, merci', me.no] : null });
}
/* somebody without an account keeps it: there is no fire yet where it could wait, only the link */
function keepIt(h, x, G) { if (G.later) G.later().catch(() => {}); const url = G.url ? G.url() : location.href; h.set({ title: 'Elle reste dans ce lien', sub: 'Rouvrez le lien quand vous aurez un moment calme.', stage: s => onRug(s, META[x.kind].pic), btns: [['Copier le lien', 'or', async () => { try { await navigator.clipboard.writeText(url); toast('Le lien est copié.') } catch (e) { toast(url) } }], ['OK', 'sky', () => h.close()]] }) }
/* a sign from a friend about something that you gave */
async function landed(h, s, up) { const g = st.gave.find(g => g.id === s.ref) || s; add({ k: 'told', ids: st.news.filter(n => n.ref === s.ref).map(n => n.id) }); let K = null; try { K = await need(s.kind) } catch (e) {} if (h.gone) return; if (K && K.news) return K.news(s, h); if (!META[s.kind].from) return h.close(); if (K && K.gave) { /* you looked at the answer: your friend hears that, without a button */ if (s.sign === 'done' && s.f) add({ k: 'say', id: s.ref, sign: 'saw', x: s.x || null }); return K.gave({ ...g, name: s.name }, h, s, up) } gaveIt(h, g, up) }
const WAY = (x, m) => x.guest && x.code && x.st === 'way' ? `Attend ${x.name}` : x.st === 'later' ? `${x.name} la garde pour un moment calme` : x.st === 'has' || x.st === 'done' && !Object.keys(obj(x.a)).length ? `${x.name} l’a reçue` : x.st === 'done' ? m.done(x.name) : shut(x) ? `${x.name} la recevra le ${dayName(x.day)}` : m.way(x.name);
/* one thing that went to several people, or with one link for a whole chat, is one line. all = the people who have it */
function heaps() {
  const T = new Map(); for (const x of st.gave) if (!x.away) { const t = T.get(x.thing); t ? t.push(x) : T.set(x.thing, [x]) } const L = [];
  for (const [t, all] of T) { const l = st.links.find(z => z.thing === t); L.push(l || all.length > 1 ? { ...all[0], id: t, at: l ? l.at : all[0].at, link: l, all } : all[0]) }
  for (const l of st.links) if (!T.has(l.thing)) L.push({ ...l, id: l.thing, link: l, all: [] }); return L.sort((a, b) => ms(b.at) - ms(a.at));
}
/* who has not said a name yet is counted, never called by a name */
const who_ = L => { const A = L.map(x => typeof x === 'string' ? x : x.name).filter(n => n && n !== 'Somebody'), n = L.length; if (!n) return []; if (!A.length) return [n > 1 ? `${n} personnes` : 'Quelqu’un']; const s = n > 3 ? A.slice(0, 2) : A; return n > s.length ? [...s, `${n - s.length} de plus`] : s };
const some = L => names(who_(L)), answered = x => x.st === 'done' && Object.keys(obj(x.a)).length > 0;
const heapName = x => x.all.length ? some(x.all) : 'Votre lien', heapSays = x => { const A = x.all.filter(answered), m = META[x.kind]; return A.length ? m.done(some(A)) : x.link && !x.all.length ? x.link.end ? 'Le lien est fermé' : 'Attend que quelqu’un l’ouvre' : x.all.some(y => y.st !== 'way') ? (B => B.length > 1 ? `${some(B)} l’ont reçue` : `${some(B)} l’a reçue`)(x.all.filter(y => y.st !== 'way')) : 'En route' };
/* answers that were seen for the first time on that page: each can still be thanked */
const NEW = new Set();
/* the page of one thing that many have. Who answered stands first */
function heap(h, thing, up) {
  const x = heaps().find(x => x.thing === thing); if (!x) return h.close(); if (!x.all) return gaveIt(h, x, up); const m = META[x.kind], l = x.link, me = () => heap(h, thing, up), N = st.news.filter(n => x.all.some(y => y.id === n.ref)).map(n => n.id); for (const n of st.news) if (N.includes(n.id) && n.sign === 'done') NEW.add(n.ref); if (N.length) add({ k: 'told', ids: N });
  h.set({ title: x.all.length ? heapSays(x) : m.sentLink || 'Votre lien est prêt', sub: l && !l.end ? 'Chaque personne qui ouvre le lien reçoit la sienne.' : '', list: x.all.length, dark: x.all.length, up, stage: s => {
    if (!x.all.length) return onRug(s, m.pic); for (const y of [...x.all].sort((a, b) => answered(b) - answered(a))) { const b = el('button', 'wth-r', s); b.type = 'button'; b.append(answered(y) ? pic('petal-0.webp', 'wth-pe') : pic(m.pic, '')); const i = el('span', '', b); el('b', '', i, y.name); el('small', '', i, answered(y) ? y.a.t ? `\u201C${y.a.t}\u201D` : m.ans && m.ans(y.a) || WAY(y, m) : y.st === 'later' ? 'La garde pour un moment calme' : y.st === 'has' || y.st === 'done' ? 'L’a reçue' : WAY(y, m)).dir = 'auto'; b.onclick = async () => { if (answered(y)) { try { const Q = await need(y.kind); if (Q.gave && !h.gone) { const nw = NEW.delete(y.id); if (nw && !y.guest) add({ k: 'say', id: y.id, sign: 'saw', x: null }); return Q.gave(y, h, nw ? { sign: 'done', ref: y.id } : null, me) } } catch (e) {} } gaveIt(h, y, me) } }
  }, btns: l && !l.end ? [[x.all.length ? 'Renvoyer' : 'Envoyer le lien', 'or', () => share(l)], ['OK', 'sky', () => up ? up() : h.close()]] : [['OK', 'or', () => up ? up() : h.close()]],
  more: l ? l.end ? null : ['Fermer ce lien', () => endLink(h, { names: x.all.map(y => y.name), up: me, yes: async () => { await call('with_link_end', { thing }); await look() } })] : null });
}
/* the same question for every link: no link ends by itself, only the one who sent it can end it. o: names = who is in already, yes() ends it, up = where it goes afterwards */
function endLink(h, o) {
  const N = arr(o.names), L = who_(N);
  h.set({ title: 'Fermer ce lien ?', sub: N.length ? N.length > 1 ? `Plus personne de nouveau ne pourra entrer. ${names(L)} gardent tout et peuvent encore répondre.` : `Plus personne de nouveau ne pourra entrer. ${names(L)} garde tout et peut encore répondre.` : 'Personne ne l’a encore ouvert. Ensuite, ce ne sera plus possible. Vous pourrez toujours en envoyer un nouveau.', dark: 1, up: o.up, stage: () => {}, btns: [['Le laisser ouvert', 'or', () => o.up()], ['Fermer le lien', 'sky', async b => { b.disabled = true; try { await o.yes(); toast('Le lien est fermé.') } catch (e) { b.disabled = false; return fail(e) } if (!h.gone) o.up() }]] });
}
const linkOf = (c, g) => `${location.origin}${location.pathname}?give=${c}${g ? '.' + g : ''}`;
async function share(l) { const url = linkOf(l.code), text = META[l.kind].lkAll || 'J’ai préparé quelque chose pour vous. Chaque personne a le sien.'; if (navigator.share) try { await navigator.share({ text, url }); return } catch (e) { if (e && e.name === 'AbortError') return } try { await navigator.clipboard.writeText(text + ' ' + url); toast('Le lien est copié. Collez-⁠le dans votre discussion.') } catch (e) { toast(url) } }
/* what I gave, as long as there is nothing special to see */
function gaveIt(h, x, up) { const m = META[x.kind], free = x.st === 'way', btns = []; /* some things can still be changed */ if (free && m.edit) btns.push(['Modifier', 'sky', () => need(x.kind).then(K => K.edit(x, h, up), fail)]);/*K.edit*/ if (x.guest && x.code && free) btns.push(['Envoyer le lien', 'or', () => h.close(() => happySeat.open(x.name))]); else btns.push(['OK', 'or', () => up ? up() : h.close()]); h.set({ title: WAY(x, m), stage: s => onRug(s, m.pic), up, btns, more: free ? ['Reprendre', async b => { b.disabled = true; let ok; try { ok = await back(x.id) } catch (e) { b.disabled = false; fail(e); return } if (h.gone) return; ok ? h.close(() => toast(m.back)) : (toast(`${x.name} l’a déjà.`), h.close()) }] : null }) }

/* what you can give. A thing is in here as soon as its line in META has start (the words) and what (one short line) */
const STARTS = () => Object.keys(META).filter(k => META[k].start);
const choice = (h, up) => h.set({ title: 'Qu’aimeriez-⁠vous offrir ?', list: 1, dark: 1, up, stage: s => { for (const k of STARTS()) { const m = META[k], b = el('button', 'wth-r', s); b.type = 'button'; b.append(pic(m.pic, '')); const i = el('span', '', b); el('b', '', i, m.start); el('small', '', i, m.what || ''); b.onclick = () => start(k) } } });

/* ---------- everything in one list ---------- */
function list(h) {
  const row = (s, x, t, f, w) => { const b = el('button', 'wth-r', s); b.type = 'button'; b.append(pic(META[x.kind].pic, '')); const i = el('span', '', b); el('b', '', i, w || x.name); el('small', '', i, t); b.onclick = f; b.fi = `${w || ''} ${x.all ? x.all.map(y => y.name).join(' ') : x.name || ''} ${t}`.toLowerCase() }, up = () => list(h), K = st.kept.filter(x => !x.away), Gv = heaps();
  const any = st.come.length + K.length + Gv.length;
  /* a phone that has not asked for a day, or never, does not know: it asks first */
  if (uid() && !h.ask && Date.now() - (st.at || 0) > 864e5) { h.ask = 1; h.set({ title: '', label: 'Un instant', stage: () => {} }); return look().then(ok => { if (h.gone) return; ok || any ? list(h) : h.set({ title: 'Pas de connexion pour l’instant', sub: 'Rien n’est perdu. Réessayez dans un moment.', stage: () => {}, btns: [['Réessayer', 'or', () => { h.ask = 0; list(h) }]] }) }) }
  h.set({ title: any ? 'Entre amis' : 'Rien ici pour l’instant', sub: any ? '' : 'Ici se trouve ce que les amis s’offrent.', list: 1, dark: any > 0, stage: s => {
    if (any > 15) { const i = el('input', 'wth-fi', s); i.type = 'search'; i.placeholder = 'Chercher quelqu’un'; i.setAttribute('aria-label', 'Chercher quelqu’un'); i.onkeydown = e => e.stopPropagation(); i.oninput = () => { const q = i.value.trim().toLowerCase(); let hd = null, n = 0; const end = () => { if (hd) hd.hidden = !n }; for (const e of s.children) { if (e.tagName === 'H3') { end(); hd = e; n = 0 } else if (e.fi !== undefined) { e.hidden = !!q && !e.fi.includes(q); if (!e.hidden) n++ } } end() } }
    if (st.come.length) el('h3', '', s, 'Vous attend'); for (const x of st.come) row(s, x, shut(x) ? `Pour le ${dayName(x.day)}` : META[x.kind].home, () => { arrive(h, x); h.up = up });
    if (K.length) el('h3', '', s, 'Vous avez'); for (const x of K) row(s, x, META[x.kind].from(x.name), async () => { let Q; try { Q = await need(x.kind) } catch (e) { return fail(e) } if (!h.gone) Q.arrive({ ...x, again: 1 }, h, () => Promise.resolve(true), up) });
    if (Gv.length) el('h3', '', s, 'Vous avez offert'); for (const x of Gv) if (x.all) row(s, x, heapSays(x), () => heap(h, x.thing, up), heapName(x)); else row(s, x, WAY(x, META[x.kind]), async () => { if (x.st === 'done' && Object.keys(obj(x.a)).length) { try { const Q = await need(x.kind); if (Q.gave && !h.gone) { Q.gave(x, h, null, up); return } } catch (e) {} } gaveIt(h, x, up) })
    /* older ones are never lost, they come when somebody asks for them */
    for (const [n, w, g] of [[st.kept.length, 'Ce que vous avez depuis plus longtemps', false], [st.gave.length, 'Ce que vous avez offert il y a plus longtemps', true]]) if (n >= (g ? 400 : 200)) { const b = el('button', 'wth-m', s, w); b.type = 'button'; let last = (g ? st.gave : st.kept).slice(-1)[0].at; b.onclick = async () => { b.disabled = true; try { const L = arr(await call('with_older', { gave: g, before: last })).filter(x => META[x.kind]); for (const x of L) { if (!x.name) x.name = g ? 'Quelqu’un' : 'Une vieille connaissance'; row(s, x, g ? WAY(x, META[x.kind]) : META[x.kind].from(x.name), async () => { try { const Q = await need(x.kind); if (h.gone) return; g ? answered(x) && Q.gave ? Q.gave(x, h, null, up) : gaveIt(h, x, up) : Q.arrive({ ...x, again: 1 }, h, () => Promise.resolve(true), up) } catch (e) { fail(e) } }) } s.append(b); if (L.length < 100) b.remove(); else { last = L[L.length - 1].at; b.disabled = false } } catch (e) { b.disabled = false; fail(e) } } }
  }, btns: [STARTS().length > 1 ? ['Offrir quelque chose', 'or', () => choice(h, up)] : ['Préparer une soirée', 'or', () => start('evening')]] });
}

/* ---------- who is it for? The page for choosing friends is the one of the games and the flowers (ember/cabin.js) ---------- */
function who(h, s, o) {
  return happyEmber.cabWarm().then(() => { const C = window.happyCabin; if (h.gone) return; let pg = null, kb = 0, done = 0, sv = null; const host = () => h.over('jg lk'), R = () => h.el;
    const box = () => { const W = innerWidth, H = innerHeight, low = H < 480 && W > H; return { W, H, low, wideM: W >= 700 && !low } };
    const kit = { get pg() { return pg }, page: 'tw-who', get el() { return R().querySelector('.wth-who') || R() }, get bt() { return R() }, box, get kbd() { return kb }, say: t => t.startsWith(WQ) || toast(t) /* the heading says it, and on a phone the words lay on "Your first name" */, mk: (w, z) => { const c = el('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(z)); return c }, SND: { lay() {}, flip() {}, no() {} },
      btns(L) { const e = kit.el; let b = e.querySelector('.wth-wb'); if (b) b.remove(); const m = L[L.length - 1]; if (!m) return; b = el('div', 'wth-b wth-wb', e); const x = el('button', 'or one fr-go', b, m[0]); x.type = 'button'; x.onclick = () => m[1]() } };
    /* Ember goes from name to name */
    let ec = null; const room = { get rm() { return RM() }, bell() {}, thump() {}, seat(x, y, r) { const e = kit.el; if (!ec || !e.contains(ec)) { ec = el('canvas', 'wth-em', e); ec.width = ec.height = 420; try { happyEmber.art(ec, happyEmber.worn ? happyEmber.worn() : [], { r: 78, x: 210, y: 262 }) } catch (q) {} } ec.style.transform = `translate(${x}px,${y}px) scale(${r / 78})` } };
    const go = C.who({ K: kit, H: () => room, btn: (t, f) => [t, f], signed: () => !!uid(), sign: bk => o.sign(bk), page(k, up, refit) { const e = host(), b = box(); if (b.low) e.classList.add('jg-low'); else if (b.wideM) e.classList.add('jg-wide'); h.up = () => { h.over0(); up() }; C.look.hang(e, RM(), [.5, .1]); pg = el('div', 'jg-pg', e); el('h2', 'wth-h wth-wq', e, o.title || 'C’est pour qui ?'); const f = () => refit(); addEventListener('resize', f); h.later(() => removeEventListener('resize', f)); return pg } });
    /* one link for a whole chat: only for a thing that has places for people without a name (o.link) */
    const extra = e => { sv = el('div', 'wth-sv', e); sv.hidden = true; if (o.self) { const b = el('button', 'wth-ln', e, 'La garder, juste pour moi'); b.type = 'button'; b.onclick = () => { if (done) return; done = 1; h.over0(); o.self() } } if (!o.link) return; const b = el('button', 'wth-ln', e, 'Envoyer un lien à tout un groupe'); b.type = 'button'; if (!(window.happyFromUs && happyFromUs.people && happyFromUs.people().length)) b.classList.add('big'); b.onclick = () => { if (done) return; done = 1; o.next({ ids: [], news: [], link: true }) } };
    /* several friends chosen who are no group yet: one tap, and next time they are */
    const sel = s => { const any = s.ids.length + s.news.length > 0; if (sv) for (const b of sv.parentNode.querySelectorAll(':scope>.wth-ln')) b.hidden = any; if (!sv || !U() || !U().saveGroup) return; const ids = s.ids, k = [...ids].sort().join(), G = U().groups ? U().groups() : []; if (sv.k === k) return; sv.k = k; sv.textContent = ''; sv.hidden = ids.length < 3 || G.some(g => [...g.ids].sort().join() === k); if (sv.hidden) return;
      const b = el('button', 'wth-ln', sv, 'Enregistrer comme groupe'); b.type = 'button'; b.onclick = () => { sv.textContent = ''; const f = el('form', '', sv), i = el('input', '', f), g = el('button', '', f, 'Enregistrer'); i.maxLength = 30; i.placeholder = 'Nom du groupe'; i.setAttribute('aria-label', 'Nom du groupe'); i.onkeydown = e => e.stopPropagation(); i.focus(); f.onsubmit = async e => { e.preventDefault(); if (!i.value.trim()) return i.focus(); g.disabled = true; const ok = await U().saveGroup(i.value.trim(), ids.slice()); g.disabled = false; if (ok) { sv.hidden = true; toast('C’est enregistré. La prochaine fois, un geste suffit.') } } } };
    go(s, { many: 1, extra, on: sel, maxNew: o.maxNew, last: o.last, tag, recent: recent(o.recent), max: o.max || 20, q: WQ, hint: 'Touchez un nom, et Ember allume une flamme.', none: 'C’est pour qui ? Écrivez un nom.', go: o.go || 'Offrir', up: o.up, next: s => o.next(s) }) });
}
/* who got something from me or gave me something, the newest first, so that they stand first in the list like the people of the last game. more = the same from a thing with its own tables: [{at, ids}] */
const recent = more => { const T = new Map(); for (const x of st.gave) if (x.f) { const g = T.get(x.thing) || { t: ms(x.at), ids: [] }; g.ids.push(x.f); T.set(x.thing, g) } return [...T.values(), ...[...st.come, ...st.kept].filter(x => x.f).map(x => ({ t: ms(x.at), ids: [x.f] })), ...arr(more).map(x => ({ t: ms(x.at), ids: arr(x.ids) }))].filter(x => x.t && x.ids.length) };
/* the people who got the last thing of this kind that went to several: "Last time" means the same kind */
const lastOf = kind => { const T = {}; for (const x of st.gave) if (x.kind === kind && x.f) (T[x.thing] = T[x.thing] || []).push(x.f); return Object.values(T).find(a => a.length > 1) || [] };
/* o: kind, x, day, up, done({sent, busy}), fail. Chooses and sends */
function to(h, o) {
  const s = o.who = o.who || { ids: o.to && o.to.id ? [o.to.id] : [], news: o.to && !o.to.id && o.to.name ? [{ n: o.to.name }] : [] };
  const sign = bk => { st.dr[o.kind] = { x: o.x, day: o.day || null, who: { ids: s.ids, news: s.news.map(z => ({ n: z.n })) }, auto: 1, t: Date.now() }; keep(); h.over0(); h.set({ title: 'D’abord, votre place à vous', sub: 'Avec un compte, vos amis savent que cela vient de vous.', stage: z => onRug(z, META[o.kind].pic), up: o.up, btns: [['Créer un compte', 'or', () => h.close(() => happyAcc.open('up'))], ['J’en ai un', 'sky', () => h.close(() => happyAcc.open('in'))]], foot: 'Ce que vous avez préparé attend ici.' }) };
  const next = async z => { const b = h.el.querySelector('.fr-go'), free = b && window.happyBusy ? happyBusy(b) : () => {}; if (b) b.disabled = true; let d; try { d = await give({ kind: o.kind, x: typeof o.x === 'function' ? o.x() : o.x, ids: z.ids, names: z.news.map(q => q.n), link: z.link, day: o.day, me: z.me }) } catch (e) { free(); if (b) b.disabled = false; toast(e && e.why === 'net' ? NONET : /many today/.test(e && e.msg || '') ? 'C’est assez pour aujourd’hui. Demain, il y aura de nouveau de la place.' : 'Ça n’a pas marché. Réessayez dans un moment.'); return } free(); if (h.gone) return; delete st.dr[o.kind]; o.sent = 1; keep(); h.over0(); o.done ? o.done(d) : d.link ? heap(h, d.thing) : sent(h, o.kind, d) };
  if (!uid()) return Promise.resolve(sign()); return who(h, s, { up: () => { h.over0(); o.up && o.up() }, sign, next, max: o.max, maxNew: 5, last: lastOf(o.kind), link: META[o.kind].grp, self: o.self, go: o.go }).catch(e => { h.over0(); if (e) console.warn('with', e); toast(NONET) });
}
const names = L => U() && U().listOf ? U().listOf(L) : L.join(', ');
/* it is there. Only now comes the question about a notice, because now the answer matters */
function sent(h, kind, d) {
  const m = META[kind], L = d.sent, N = L.map(x => x.name), g = L.filter(x => x.guest), one = L.length === 1, n = names(N.length > 3 ? [N[0], `${N.length - 1} de plus`] : N), nt = window.happyNotice, ask = !g.length && nt && nt.may() === 'yes';
  const end = () => h.close(g.length && window.happySeat ? () => happySeat.open(g[0].name, { sent: 1 }) : null);
  h.set({ title: g.length === L.length && one ? `Elle attend ${n}` : shut(L[0]) ? one ? `${n} la recevra le ${dayName(L[0].day)}` : `${n} la recevront le ${dayName(L[0].day)}` : one ? m.sent ? m.sent(n) : `Elle est maintenant près du feu de ${n}` : `Elle est en route vers ${n}`, sub: g.length > 1 ? `${names(g.map(x => x.name))} la reçoivent avec un lien.` : g.length ? `${g[0].name} la reçoit avec un lien.` : ask ? one ? `Vous voulez savoir quand ${n} l’aura ?` : 'Vous voulez savoir quand ils l’auront ?' : '', stage: s => onRug(s, m.pic),
    btns: g.length ? [['Envoyer le lien', 'or', end]] : ask ? [['Oui, prévenez-⁠moi', 'or', async b => { b.disabled = true; const r = await nt.yes(); b.disabled = false; if (r === null) { toast('Ça n’a pas marché. Réessayez dans un moment.'); return } if (!r) nt.notNow(); h.close(() => toast(r ? 'Les notifications sont activées.' : 'Votre navigateur bloque les notifications.')) }], ['Pas maintenant', 'sky', () => { nt.notNow(); h.close() }]] : [['OK', 'or', () => h.close()]] });
}

/* only the choosing, for a thing with its own rules: {ids, news: [names]}, or null after Back. o: title, go, max, who = chosen before */
const WQ = 'C’est pour qui ?';
const choose = (o = {}) => css().then(() => new Promise(ok => { const h = page(), s = o.who || { ids: [], news: [] }, end = v => { let d = 0; h.close(() => { if (!d++) ok(v) }) }; h.set({ label: o.title || WQ }); h.up = () => end(null);
  who(h, s, { title: o.title, go: o.go, max: o.max, link: o.link, recent: o.recent, last: o.last, maxNew: o.maxNew, up: () => end(null), sign: () => h.close(() => { ok(null); happyAcc.open('up') }), next: z => end({ ids: z.ids, news: z.news.map(q => q.n), ...(z.link ? { link: true } : {}) }) }).catch(e => { if (e) console.warn('with', e); toast(NONET); end(null) }) }));

/* ---------- doors ---------- */
/* a tap, then the page. The css has to be here first */
const enter = f => css().then(() => f(page()));
function start(kind, to) { return css().then(() => need(kind)).then(K => enter(h => K.make(h, { to, draft: st.dr[kind] && Date.now() - st.dr[kind].t < 12096e5 ? st.dr[kind] : null })), e => toast(NONET)) }
/* a thing that came, a sign, or something in the list */
function go(id) { if (id === 'away') return enter(h => away(h)); const c = st.come.find(x => x.id === id), d = due().find(x => x.id === id); if (c) return enter(h => arrive(h, c)); if (d) { st.dd = { d: ymd(), id }; keep(); return css().then(() => need(d.kind)).then(K => K.due && K.due(d), fail) } const n = st.news.find(x => x.id === id), hp = n && heaps().find(x => x.all && x.all.some(y => y.id === n.ref)); if (hp && st.news.filter(z => hp.all.some(y => y.id === z.ref)).length > 1) return enter(h => heap(h, hp.thing)); if (n) return enter(h => landed(h, n)); const k = st.kept.find(x => x.id === id); if (k) return css().then(() => need(k.kind)).then(K => enter(h => K.arrive({ ...k, again: 1 }, h, () => Promise.resolve(true))), fail); const g = st.gave.find(x => x.id === id); if (g) return enter(h => gaveIt(h, g)); return look().then(ok => { if (st.come.some(x => x.id === id)) return go(id); toast(ok ? 'Ce n’est plus là.' : NONET) }) }
/* somebody with a link and no account: it opens at once, the account comes after it. true = this page takes over. done(answered) when they leave */
async function link(code, done) { const G = guest(code); let d; try { d = await G.look() } catch (e) { return false } if (!d || !META[d.kind]) return false; await css(); const h = page();
  /* somebody answered it already. Zoe herself may come back, or her link went round in a chat: then nobody else sees what is in it */
  if (d.done) { h.set({ title: `Celle-⁠ci était pour ${d.to}`, sub: 'Elle est déjà ouverte.', stage: s => onRug(s, META[d.kind].pic), btns: [[`Je m’appelle ${d.to}`, 'or', () => h.close(done)], ['Faire un tour', 'sky', () => h.close()]] }); return true }
  h.then = done; const c = h.close; h.close = f => c(() => { f && f(); done && done() }); arrive(h, { id: d.id, kind: d.kind, name: d.from, to: d.to, day: d.day, x: d.x, also: d.also }, G); return true }

/* ---------- one link for a whole chat: ?give=code, or code.number for somebody who was here already ---------- */
/* the number of this phone stands in the address too, so the way back works in another browser (a chat opens links in its own) */
const GK = 'happy.with.g', gs = () => { try { return obj(JSON.parse(localStorage.getItem(GK))) } catch (e) { return {} } }, gsPut = o => { try { localStorage.setItem(GK, JSON.stringify(o)) } catch (e) {} };
async function mine() { const g = gs(); if (!uid()) return; for (const c of Object.keys(g)) try { await call('with_mine', { guest: g[c] }); delete g[c]; gsPut(g) } catch (e) { return } }
const anon = a => fetch(OLD.url + '/rest/v1/rpc/with_seat', { method: 'POST', headers: { apikey: OLD.key, authorization: 'Bearer ' + OLD.key, 'content-type': 'application/json' }, body: JSON.stringify(a) }).then(r => { if (!r.ok) throw { why: 'net' }; return r.json() }, () => { throw { why: 'net' } });
async function chat(c) {
  const [code, num] = String(c).split('.'), me = !!uid(), g = gs(); if (num && num.length >= 20) { g[code] = num; gsPut(g) } const key = g[code] || (uuid() + uuid()).replace(/-/g, '').slice(0, 24);
  const ask = (what, o = {}) => me ? call('with_seat', { code, what, ...o }) : anon({ code, guest: key, what, ...o }), keepK = () => { if (!me) { const q = gs(); q[code] = key; gsPut(q); try { history.replaceState(history.state, '', linkOf(code, key)) } catch (e) {} } };
  await css(); if (me) { await mine() } const h = page(); h.set({ title: '', label: 'Un instant', stage: () => {} }); const end = (t, sub, k) => h.set({ title: t, sub, stage: s => k && onRug(s, META[k].pic), btns: [['Faire un tour', 'or', () => h.close()]] });
  h.end(() => { try { const u = new URL(location.href); if (u.searchParams.has('give')) { u.searchParams.delete('give'); history.replaceState(history.state, '', u.pathname + u.search + u.hash) } } catch (e) {} });
  const first = async () => { let d; try { d = await ask('look') } catch (e) { h.set({ title: 'Pas de connexion pour l’instant', sub: 'Votre lien marche toujours. Réessayez dans un moment.', stage: () => {}, btns: [['Réessayer', 'or', first]] }); return } if (h.gone) return;
    if (!d || !META[d.kind]) return end('Ce n’est plus là.', ''); const n = d.from || 'Une vieille connaissance', m = META[d.kind];
    const S = m.seat; if (d.id) keepK();
    /* a campfire: the file of the thing draws the page itself, whatever the state. d = what with_seat says (mine, full, end, st, x, a, all), c = the calls, each gives a new d */
    if (S && !d.end) { const K = await need(d.kind); if (h.gone) return; if (d.mine) await look(); return K.seat(d, { look: () => ask('look'), open: async () => { const r = await ask('open'); keepK(); return r }, later: async () => { const r = await ask('later'); keepK(); return r }, answer: async (a, name) => { const r = await ask('answer', { a, ...(name ? { name } : {}) }); if (r && r.id) keepK(); if (me) look(); return r }, name: () => nameOf(h, n), stay: r => { if (r && r.join && !me) stay(r.join, n) }, url: () => linkOf(code), share: () => share({ code, kind: d.kind }), end: () => { const N = arr(d.all).map(x => x.name); endLink(h, { names: N, up: () => first(), yes: () => call('with_link_end', { thing: d.thing, open_: false }) }) } }, h) }
    if (d.mine) { await look(); return heap(h, d.thing) } if (d.full) return end('Toutes les places sont prises', `Demandez un nouveau lien à ${n}.`, d.kind); if (d.end) return end('Ce lien est fermé', d.from ? `Demandez-⁠en un nouveau à ${n}.` : '', d.kind);
    /* with an account it is one of my things from now on */
    if (me && d.id) { await look(); h.close(() => go(d.id)); return }
    const it = { id: d.id, kind: d.kind, name: n, day: d.day, x: d.x, also: true, lost: !d.from };
    if (d.st === 'done') { const K = await need(d.kind); if (!h.gone) K.arrive({ ...it, again: 1 }, h, () => Promise.resolve(true)); return }
    let nm = d.name || '', said = null; const G = { url: () => linkOf(code, key), has: async () => { const r = await ask('open'); keepK(); if (r && r.id) return r; return null }, later: async () => { keepK(); await ask('later'); if (me) look() }, no: () => { ask('open').then(() => ask('no')).catch(() => {}) },
      /* the name is asked only now, when there is something to say */
      answer: async (a, h) => { if (!Object.keys(a).length) { const r = await ask('answer', { a }); said = r; return !!r || null } if (!me && !nm) nm = await nameOf(h, n); const r = await ask('answer', { a, ...(nm ? { name: nm } : {}) }); said = r; if (me) look(); return r ? true : null } };
    h.end(() => { if (said && said.join && !me) setTimeout(() => stay(said.join, n), 500) }); arrive(h, it, G) };
  return first();
}
/* who is it from? One line, and it is never asked twice */
function nameOf(h, n) { return new Promise(ok => { h.set({ dark: 1, title: 'Comment vous appelez-⁠vous ?', sub: `Pour que ${n} sache de qui cela vient.`, stage: (z, p) => { const f = el('form', 'wth-nm', p), i = el('input', '', f); i.type = 'text'; i.maxLength = 24; i.autocomplete = 'given-name'; i.placeholder = 'Votre prénom'; i.setAttribute('aria-label', 'Votre prénom'); i.dir = 'auto'; i.onkeydown = e => e.stopPropagation(); f.onsubmit = e => { e.preventDefault(); const v = i.value.trim(); v ? ok(v) : i.focus() }; z.i = i; setTimeout(() => i.focus({ preventScroll: true }), 420) }, btns: [['L’envoyer', 'or', () => { const i = h.el.querySelector('.wth-pg:not(.out) .wth-nm input'), v = i && i.value.trim(); v ? ok(v) : i && i.focus() }]] }) }) }
/* once, after the good night: a place of their own. Not now is not asked again */
function stay(code, n) { if (P || uid()) return; css().then(() => enter(h => h.set({ title: 'Aimeriez-⁠vous un feu à vous ?', sub: `Alors ${n} et vous pourrez vous envoyer des choses comme celle-⁠ci.`, stage: s => onRug(s, 'evening-box.webp'), btns: [['Oui, montrez-⁠moi', 'or', () => { location.href = `${location.pathname}?join=${code}` }], ['Pas maintenant', 'sky', () => h.close()]] }))) }

/* ---------- what is new, for Home and for the small card ---------- */
const shortOf = x => { const w = (META[x.kind].short || {})[x.sign]; return typeof w === 'function' ? w(x.x || {}) : w }, cardOf = x => { const w = (META[x.kind].card || {})[x.sign]; return typeof w === 'function' ? w(x.x || {}) : w || [shortOf(x), 0] };
const quiet = () => !!(window.happyQuiet && happyQuiet());
/* a thing of mine from an earlier day that has a story to tell, answered or not, so that the words tell nobody who did not answer: META.due = the words, the file's due(item) tells it */
/* one story a day, and at least six hours after it went: a visit at five to twelve has no story at midnight */
const due = () => st.gave.filter(x => META[x.kind].due && !x.find && ms(x.at) && ymd(new Date(ms(x.at))) < ymd() && Date.now() + st.off - ms(x.at) > 216e5 && !(st.dd && st.dd.d === ymd() && st.dd.id !== x.id)).sort((a, b) => ms(a.at) - ms(b.at)).slice(0, 1);
/* more than three things at once, or a long time away, are one line. Nothing is left out and nothing runs out */
/* things with their own lines on Home (flowers) give them here too: more(f), f() = [{key, name, at, say, pic: 'path of a picture', w: 1 = it waits for me, go}]. While many() is true they leave their own line on Home out */
const MORE = [], all_ = () => { const L = lines(); for (const f of MORE) try { L.push(...arr(f()).map(x => ({ ...x, far: 1, t: x.w ? 'w' : 'wy', pic: typeof x.pic === 'string' ? { t: 'with', pic: '../../' + x.pic } : x.pic }))) } catch (e) {} return L }, many = () => !off && !!uid() && all_().length > 3;
function fresh() { const own = lines(), L = all_(); if (L.length < 4) return own; const N = [...new Set(L.map(x => x.name))], t = Math.max(...L.map(x => x.at)); return [{ key: 'zaway', t: 'wy', name: names(N.length > 3 ? [N[0], N[1], `${N.length - 2} de plus`] : N), at: t, say: gap() ? 'Pendant votre absence' : 'Quelque chose pour vous', card: [gap() ? ': quelque chose pour vous, pendant votre absence' : ': quelque chose pour vous', 0], pic: { t: 'with', pic: L.find(x => x.t === 'w') ? L.find(x => x.t === 'w').pic.pic : 'petal-0.webp' }, go: () => go('away') }] }
/* three days without the app */
const gap = () => !!(st.gp && Date.now() - st.gp < 864e5);
function been() { const n = Date.now(); if (st.vis && n - st.vis > 2592e5) st.gp = n; st.vis = n }
/* the page for it: first what waits, then what came back. Any order, and Back or the end of a thing leads here again */
function away(h) {
  const L = all_().sort((a, b) => b.at - a.at), W_ = L.filter(x => x.t === 'w'), B = L.filter(x => x.t !== 'w'), me = () => away(h); if (!L.length) { h.set({ title: 'Vous avez tout vu', sub: 'Tout ce que vous avez ouvert est gardé pour vous.', stage: s => petals(el('div', 'wth-box', s)), btns: [['Voir ce que vous avez', 'sky', () => { list(h); h.up = null }], ['Terminé', 'or', () => h.close()]] }); return }
  const row = (s, x) => { const b = el('button', 'wth-r', s); b.type = 'button'; b.append(pic(x.pic.pic, /petal/.test(x.pic.pic) ? 'wth-pe' : '')); const i = el('span', '', b); el('b', '', i, x.name); el('small', '', i, x.say); b.onclick = () => { if (x.far) return h.close(() => x.go()); const id = x.key.slice(1), c = st.come.find(y => y.id === id), n = st.news.find(y => y.id === id); if (c) return arrive(h, c, null, me); const hp = n && heaps().find(y => y.all && y.all.some(z => z.id === n.ref)); if (hp) return heap(h, hp.thing, me); if (n && !(KINDS[n.kind] && KINDS[n.kind].news) && META[n.kind].from) return landed(h, n, me); h.close(() => go(id)) } };
  h.set({ title: gap() ? 'Pendant votre absence' : 'De la part de vos amis', sub: gap() ? 'Vos amis ont pensé à vous. Tout est encore là.' : 'Ouvrez-⁠les dans l’ordre que vous voulez, maintenant ou plus tard.', list: 1, dark: 1, stage: s => { if (W_.length) el('h3', '', s, 'Pour vous'); W_.forEach(x => row(s, x)); if (B.length) el('h3', '', s, 'Ils ont répondu'); B.forEach(x => row(s, x)) } });
}
function lines() {
  if (off || !uid()) return []; const L = [];
  /* on a heavy day nothing new asks for anything: it stands in the cabin and the list, and comes to Home afterwards. META.stay = opened and not finished stays on Home; an evening does not, it says that nobody asks again */
  let jk = 0; const hv = quiet(); if (!hv) for (const x of st.come) { const m = META[x.kind]; if (x.has && !m.stay || x.later || x.quiet || shut(x)) continue; if (x.kind === 'joke' && jk++) continue; L.push({ key: 'w' + x.id, t: 'w', name: x.name, at: ms(x.at), say: m.home, card: m.card.come, kind: x.kind, pic: { t: 'with', pic: m.pic }, go: () => go(x.id) }) }
  /* one line for each thing: the newest sign wins */
  const S = new Set(), H_ = new Map(), big = heaps().filter(x => x.all); for (const g of big) for (const y of g.all) H_.set(y.id, g);
  for (const x of st.news) { if (x.quiet || S.has(x.ref)) continue; const g = H_.get(x.ref); S.add(x.ref); const m = META[x.kind]; if (!shortOf(x)) continue;
    /* given to many: what is new of all of them is one line, and it opens the page of that thing */
    if (g) { const A = st.news.filter((n, i, L) => g.all.some(y => y.id === n.ref) && L.findIndex(z => z.ref === n.ref) === i), D = A.filter(n => n.sign === 'done'); A.forEach(n => S.add(n.ref)); const B = D.length ? D : A, s_ = B[0].sign; if (B.length > 1) { L.push({ key: 'y' + x.id, t: 'wy', name: some(B), at: ms(x.at), say: s_ === 'done' ? shortOf(B[0]) : 'Ont reçu votre envoi', card: s_ === 'done' ? cardOf(B[0]) : ['ont reçu votre envoi', 0], pic: { t: 'with', pic: s_ === 'done' ? 'petal-0.webp' : m.pic }, go: () => go(x.id) }); continue } } L.push({ key: 'y' + x.id, t: 'wy', name: x.name, at: ms(x.at), say: shortOf(x), card: cardOf(x), pic: { t: 'with', pic: x.sign === 'done' ? 'petal-0.webp' : m.pic }, go: () => go(x.id) }) }
  if (!hv) for (const x of due()) { const m = META[x.kind]; L.push({ key: 'd' + x.id, t: 'wy', name: x.name, at: ms(x.at) + 864e5, say: m.due, card: [m.due, 0], pic: { t: 'with', pic: m.pic }, go: () => go(x.id) }) }
  return L;
}
/* what stands above the fire in the cabin: what came and is not opened yet, new things first */
/* META.stand = a thing with its own tables (the pot) stands above the fire while it has a sign for me */
const wait = () => uid() && !off ? [...st.news.filter((x, i, L) => META[x.kind].stand && !x.quiet && L.findIndex(y => y.ref === x.ref) === i).map(x => ({ id: x.id, pic: IMG + META[x.kind].pic, say: META[x.kind].stand, old: quiet() })), ...st.come.filter(x => !shut(x) && !(x.kind === 'joke' && quiet())).map(x => ({ id: x.id, pic: IMG + META[x.kind].pic, say: META[x.kind].from(x.name), old: !!(x.has || x.later || quiet()) }))].sort((a, b) => a.old - b.old) : [];
/* the first place on Home without the meadow */
const row = () => { const x = fresh().sort((a, b) => b.at - a.at)[0], e = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); return x ? `<button type="button" class="ksf-b ksf-p" data-k="with" data-at="${x.at}" data-f="${e(x.key.slice(1))}"><span class="ksf-w" aria-hidden="true"><img src="${IMG + x.pic.pic}" alt="" style="width:100%;object-fit:contain"></span><span class="tx"><b>${e(x.name)}</b><small>${e(x.say)}</small></span><span class="go" aria-hidden="true">Voir</span></button>` : '' };
/* the picture for a small card */
const draw = (c, x) => new Promise(ok => { const i = new Image(); i.onerror = ok; i.onload = () => { const w = c.clientWidth || 88, z = c.clientHeight || w, k = Math.min(3, devicePixelRatio || 2), s = Math.min(w / i.width, z / i.height) * .94; c.width = w * k; c.height = z * k; c.getContext('2d').drawImage(i, (w - i.width * s) / 2 * k, (z - i.height * s) / 2 * k, i.width * s * k, i.height * s * k); ok() }; i.src = IMG + x.pic });

/* ---------- when we look ---------- */
read(); been(); addEventListener('storage', e => { if (e.key === KEY || e.key === TOK) { if (!busy && !asking) { read(); keep0() } } }); const keep0 = () => dispatchEvent(new Event('happy:with'));
addEventListener('online', () => poke(600)); addEventListener('happy:in', () => { sb = null; off = 0; const d = st.dr; read(); st.dr = Object.keys(st.dr).length ? st.dr : d; keep(); setTimeout(() => { look(); const k = Object.keys(st.dr).find(k => st.dr[k].auto); mine(); if (k && Date.now() - st.dr[k].t < 18e5 && !P) setTimeout(() => { if (!(window.happyOver && happyOver())) start(k) }, 900) }, 900) }); addEventListener('happy:gone', () => { read(); keep() });
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (!busy && !asking) read(); been(); if (Date.now() - st.at > 6e4) setTimeout(look, 500); else poke(500) });
const draft = (kind, o) => { if (!o) delete st.dr[kind]; else st.dr[kind] = { ...o, t: Date.now() }; keep() }, ending = (id, on) => { if (!uid() || !id) return; if (on) st.en[id] = 1; else delete st.en[id]; keep() };
const api = { v: V, tag, chat, many, more: f => { MORE.push(f); keep0() }, endLink, share, linkOf, draft, ending, heaps, kind(n, k) { KINDS[n] = k; if (k.meta) META[n] = { ...META[n], ...k.meta } }, go, link, start, list: () => enter(list), choice: () => enter(h => choice(h)), fresh, wait, row, draw, look, flush, give, open, back, edit, guest, to, sent, choose, told: ref => { const L = st.news.filter(n => n.ref === ref).map(n => n.id); if (L.length) add({ k: 'told', ids: L }) }, petals, pic, onRug, page: () => css().then(page), el, names, uid, toast, RM,
  later: id => add({ k: 'later', id }), no: id => add({ k: 'no', id }), answer: (id, a) => add({ k: 'answer', id, a }), say: (id, sign, x) => add({ k: 'say', id, sign, x }), found: (id, x) => add({ k: 'found', id, x }), away: (ids, away) => add({ k: 'away', ids, away: !!away }),
  come: k => st.come.filter(x => !k || x.kind === k), gave: k => st.gave.filter(x => !k || x.kind === k), kept: () => st.kept, news: () => st.news, link_: k => (META[k] || {}).lk || '', /* an answer that could not go out yet */ owe: id => st.q.some(o => o.id === id && o.k === 'answer'), get off() { return off }, get asked() { return st.at }, _: { get st() { return st }, take, read, META, KINDS } };
if (uid()) setTimeout(look, 50);
return api })();
