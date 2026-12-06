// manupratap.com walk film: the skill sky you can touch.
// When the film reaches its last frame, a light layer lines up with the painted stars (to ~2 px):
// hover a star to light it and read its name, click it for where Manu used it, click a group title
// to light that constellation. The frame and the layer drift together with the mouse, so they never
// come apart. Laptops in landscape, and phones held upright once the 9:16 portrait film is loaded (its star
// positions come from stars-p.json, exported by the renderer). Plain script, no build step; it only reads intro.js's DOM.
(() => {
'use strict';
// [name, group 0-3 (4 = learning next), colour, x, y (49 s film v8), x, y (2773-frame film v9), where it was used]
// x, y are fractions of the 16:9 frame. v8 was fitted to its last frame; v9's sky plane locks at the final camera, so the plain layout lands to < 1 px.
const S = [["Razorpay",0,"#0C2451",0.6134,0.2513,0.6164,0.221,"GMNG: integrated Razorpay as a payment gateway"],["Paytm",0,"#20336B",0.3831,0.2178,0.3849,0.1889,"GMNG: moved deposits to Paytm, the wallet 80% of depositors used"],["Meta Ads",0,"#0467DF",0.5134,0.3059,0.516,0.2766,"GMNG: set up and ran Facebook and Instagram campaigns for user acquisition"],["Firebase",0,"#DD2C00",0.6223,0.2019,0.6252,0.1713,"GMNG: feature flags and A/B tests on the app"],["CleverTap",0,"#e5173f",0.277,0.2608,0.2784,0.2329,"GMNG: user engagement and retention campaigns"],["Analytics",0,"#E37400",0.7009,0.2912,0.7043,0.2606,"Product analytics at GMNG and XY ADS"],["AppsFlyer",0,"#0aa8e6",0.4311,0.1747,0.4331,0.1452,"XY ADS: mobile attribution for campaigns"],["Branch",0,"#3cb371",0.3724,0.3228,0.3744,0.2946,"XY ADS: attribution and deep links"],["Kayzen",0,"#6a3df0",0.765,0.2226,0.7686,0.1911,"XY ADS: programmatic mobile DSP"],["Postman",0,"#FF6C37",0.2228,0.2141,0.2238,0.1863,"Testing partner and in-house APIs"],["GitHub",0,"#181717",0.6285,0.3365,0.6318,0.3067,"Reading code with the developers"],["Swagger",0,"#85EA2D",0.5939,0.158,0.5965,0.1273,"Reading and checking API specs"],["Jira",0,"#0052CC",0.2102,0.2991,0.2114,0.2719,"Sprints and roadmaps at GMNG, XY ADS and MR Neo"],["Trello",0,"#0052CC",0.8321,0.2751,0.8362,0.2435,"GMNG: team boards"],["Slack",0,"#4a154b",0.2949,0.1614,0.2961,0.1327,"GMNG: team communication"],["Sheets",0,"#34A853",0.4507,0.3595,0.4531,0.331,"Models, pricing and reporting"],["Play Console",0,"#414141",0.7824,0.1795,0.786,0.1476,"Releasing and managing the mobile apps"],["Figma",0,"#F24E1E",0.1164,0.2431,0.117,0.2162,"Product design reviews and specs"],["Miro",0,"#050038",0.7742,0.3361,0.7781,0.3052,"User journeys and workshops"],["Shopify",0,"#7AB55C",0.4795,0.1291,0.4815,0.099,"MR Neo: specced the Shopify integration hub"],["Google Ads",0,"#4285F4",0.236,0.3439,0.2374,0.3168,"MR Neo: helped the developers through the Google Ads integration"],["Vision",1,"#c98f62",0.2273,0.5795,0.2293,0.5539,"Final-year image-recognition calorie app"],["Claude",1,"#D97757",0.1442,0.6302,0.1459,0.6054,"MR Neo: the company's AI knowledge base and sales AI workspace"],["Claude Design",1,"#D97757",0.2688,0.6491,0.2712,0.6237,"MR Neo: designed flow-conflict detection"],["NotebookLM",1,"#000000",0.1754,0.5381,0.1771,0.5126,"Sovena: handed over the research as a queryable AI research base"],["ChatGPT",1,"#10a37f",0.1678,0.6982,0.1698,0.6737,"Everyday research and drafting"],["Gemini",1,"#8E75B2",0.2945,0.5748,0.2968,0.5487,"Everyday research and drafting"],["Automation",1,"#2d3a4a",0.1017,0.5828,0.1031,0.5581,"Automated team workflows (n8n, Zapier, Make)"],["AI skills",1,"#2d3a4a",0.2599,0.7118,0.2624,0.6868,"MR Neo: turned my testing method into reusable AI skills for the team"],["Claude Code",1,"#D97757",0.2301,0.5013,0.2319,0.4752,"Built this city and the Lará prototype"],["Prototyping",1,"#e0a526",0.1005,0.6846,0.1022,0.6605,"Lará: 7 phases, each with a security attack-and-harden pass"],["Marketing",2,"#c98f62",0.4795,0.5382,0.4826,0.5106,"Minor in Digital Marketing at Manipal"],["APIs",2,"#2f6e9e",0.4784,0.6231,0.4817,0.5961,"XY ADS: turned each partner's API docs into a step-by-step build plan"],["Leading teams",2,"#5b3fa0",0.5587,0.5412,0.5622,0.5131,"Led a team of nine at GMNG; hired the XY ADS team"],["Negotiation",2,"#2f6e9e",0.4179,0.5557,0.4207,0.5286,"XY ADS: cut operating costs 15% with tiered, volume-based contracts"],["B2B licensing",2,"#5b3fa0",0.5474,0.6391,0.551,0.6117,"GMNG: Offer Wall licensed to four gaming companies"],["Growth",2,"#5b3fa0",0.5102,0.486,0.5133,0.4579,"GMNG: Everybody Wins, the 7-day poker loop, the referral scheme"],["Strategy",2,"#cf6a43",0.4166,0.6317,0.4197,0.6051,"MBA; Sovena's tea range; MR Neo's move beyond 'a CRM/CPaaS'"],["Research",2,"#3f6b4a",0.6068,0.5782,0.6106,0.55,"Sovena: surveys and social listening"],["Pricing",2,"#2d3a4a",0.4153,0.4974,0.418,0.47,"MR Neo: competitor benchmarking and try-before-you-upgrade add-ons"],["Python",3,"#3776AB",0.7437,0.6124,0.7482,0.5836,"Python for Data Science & AI (IBM); the CNN food-recognition app"],["TensorFlow",3,"#FF6F00",0.8317,0.6696,0.8367,0.6404,"Trained a CNN on 10,000 images to classify 100 foods"],["SQL",3,"#4479A1",0.7942,0.541,0.7988,0.5113,"Working SQL since the IT degree; used for product data at GMNG and XY ADS"],["Payment routing",3,"#5b3fa0",0.7243,0.6811,0.7289,0.6528,"GMNG: deposits routed across gateways by amount to get the best transaction rates"],["SMS failover",3,"#5b3fa0",0.8905,0.6165,0.8958,0.5867,"GMNG: several SMS providers; if one failed, the next took over automatically"],["Fraud checks",3,"#5b3fa0",0.7066,0.549,0.7108,0.5199,"GMNG: tracked device and hardware IDs over time to catch emulators and multi-accounting"],["OpenRTB",3,"#2f6e9e",0.8035,0.7331,0.8086,0.7046,"XY ADS: wrote API-level OpenRTB specs for the ad exchange"],["RBAC",3,"#2f6e9e",0.8624,0.5205,0.8673,0.4903,"XY ADS: agency teams under central master accounts"],["LLM evals",4,"#cfd8ff",0.2674,0.7588,0.27,0.734,"Learning next. Not used in a role yet."],["AI agents & MCP",4,"#cfd8ff",0.3589,0.7594,0.362,0.734,"Learning next. Not used in a role yet."],["Experimentation",4,"#cfd8ff",0.6336,0.7612,0.638,0.734,"Learning next. Not used in a role yet."],["Looker",4,"#cfd8ff",0.7252,0.7618,0.73,0.734,"Learning next. Not used in a role yet."]];
const KN = ['Tools', 'AI', 'Product', 'Technical', 'Learning next'];
const KC = ['#ffd27a', '#ffb7a0', '#ffd9a8', '#b9c8ff', '#c9d2ff'];
const T8 = [[.502, .064, 0], [.207, .424, 1], [.5, .403, 2], [.793, .43, 3]], T9 = [[.502, .031, 0], [.207, .4, 1], [.502, .372, 2], [.797, .4, 3]];
let TITLES = T8, XI = 3;
const FPS = 30; let FROM = 1470;
const PF = window.__piFilm || {}, INS = PF.ins || 0;   // a company's 'Next stop' film is INS frames longer (inserted before the sky)
const baseDur = () => video.duration - INS / FPS;  // v8: the sky is fully lit from about frame 1470; v9: its final hold starts at 2683
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = `
.pi-film .sk-hd{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .6s;pointer-events:none}
.pi-film .sk-hd.on{opacity:1}
@media (orientation:portrait){html:not(.pi-por) .pi-film .sk-hd{object-fit:contain;object-position:50% 34%}}
.sk-layer{position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .5s}
.sk-layer.on{opacity:1}
.sk-fx,.sk-focus{position:absolute;inset:0;width:100%;height:100%}
.sk-focus{opacity:0;transition:opacity .35s}.sk-focus.on{opacity:1}
.sk-st{position:absolute;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:0;background:none;padding:0;cursor:pointer;pointer-events:none}
.sk-ct{position:absolute;translate:-50% -50%;border:0;background:none;color:transparent;font:600 30px Caveat,cursive;padding:2px 14px;cursor:pointer;border-radius:12px;pointer-events:none}
.sk-layer.on .sk-st,.sk-layer.on .sk-ct{pointer-events:auto}
.sk-st:focus-visible,.sk-ct:focus-visible{outline:2px solid #ffd27a;outline-offset:2px}
.sk-tip{position:absolute;pointer-events:none;font:600 27px/1 Caveat,cursive;color:#fff3d6;text-shadow:0 0 6px #1a1840,0 0 2px #1a1840;translate:-50% -100%;white-space:nowrap;opacity:0;transition:opacity .15s}
.sk-card{position:fixed;z-index:6;width:300px;background:#fbf4e4;border-radius:6px;padding:16px 18px 14px;color:#2b2333;font:15px/1.5 Inter,system-ui,sans-serif;
  box-shadow:0 18px 40px rgba(10,8,30,.45),0 2px 0 #e4d6b8 inset;opacity:0;transform:translateY(8px) scale(.97);transition:opacity .2s,transform .2s;pointer-events:none}
.sk-card.on{opacity:1;transform:none;pointer-events:auto}
.sk-card::before{content:"";position:absolute;inset:6px;border:1px solid rgba(120,90,50,.18);border-radius:3px;pointer-events:none}
.sk-card h2{margin:0;padding-right:28px;font:600 32px/1 Caveat,cursive}
.sk-card .k{display:flex;align-items:center;gap:8px;margin:6px 0 8px;font-size:13px;color:#6b5a72}
.sk-card .d{width:10px;height:10px;border-radius:50%}
.sk-card p{margin:0 0 10px}
.sk-card .a{font:600 13px Inter,system-ui,sans-serif;border:1px solid #cdbb95;background:#fff9ec;color:#3a2f40;border-radius:999px;padding:9px 14px;min-height:40px;cursor:pointer}
.sk-card .a:hover{background:#fff1cf}
.sk-card .x{position:absolute;top:6px;right:6px;border:0;background:none;font-size:22px;line-height:1;width:40px;height:40px;padding:0;color:#7a6a80;cursor:pointer}
.sk-card button:focus-visible{outline:2px solid #3b2a8f;outline-offset:2px}
.sk-hint{position:fixed;right:28px;top:22px;z-index:5;font:600 26px/1 Caveat,cursive;color:#ffe3b0;text-shadow:0 0 8px #1a1840;pointer-events:none;opacity:0;transition:opacity .6s;white-space:nowrap}
.sk-hint.on{opacity:.95}
/* portrait phones: the card is a sheet that slides up from the bottom; swipe it down or tap x to close */
.sk-card.sheet{left:0!important;right:0;top:auto!important;bottom:0;width:auto;max-height:46vh;overflow-y:auto;border-radius:18px 18px 0 0;
  padding:22px 22px calc(18px + env(safe-area-inset-bottom,0px));transform:translateY(100%);transition:opacity .2s,transform .28s cubic-bezier(.2,.8,.2,1)}
.sk-card.sheet.on{transform:none}
.sk-card.sheet::before{inset:auto;left:50%;top:8px;width:44px;height:5px;margin-left:-22px;border:0;border-radius:3px;background:#d8c8a8}
.sk-card.sheet .x{top:10px;right:10px}
html.pi-por.sk-on .pi-cap,html.pi-por.sk-on .pi-hold,html.pi-por.sk-on .pi-hint{display:none}
html.pi-por.sk-on .pi-hud{background:none;padding-top:8px}
.sk-hint.por{right:auto;left:50%;top:auto;bottom:calc(150px + env(safe-area-inset-bottom,0px));translate:-50% 0}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

let video, scroller, film, ov, layer, fx, g, hit, tip, card, hint;
let R = { x: 0, y: 0, w: 1, h: 1, s: 1 }, dpr = 1, on = false, hover = -1, sel = -1, con = -1, raf = 0, t0 = 0, hinted = false;
let tx = 0, ty = 0, cx = 0, cy = 0;
// portrait film: positions per star from stars-p.json ([x, y] or null when a star is not in the frame)
const BASE = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, '')) || '/film/';
let PORT = false, PD = null, PDP = null, SEGP = null;
const XY = i => PORT ? (PD.pos[i] || [-9, -9]) : [S[i][XI], S[i][XI + 1]];
const P = i => { const q = XY(i); return { x: R.x + q[0] * R.w, y: R.y + q[1] * R.h }; };
function loadPortrait() {
  if (PDP) return; PDP = fetch(BASE + 'stars-p.json').then(r => r.ok ? r.json() : null).then(j => {
    if (!j || !j.stars) return; const AKA = { 'LLM evals': 'Evals', 'AI agents & MCP': 'Agents · MCP', Experimentation: 'Experiments' };  // the renderer's short names
    const pos = S.map(q => j.stars[q[0]] || j.stars[AKA[q[0]]] || null);
    PD = { from: (j.from || (baseDur() < 85 ? 2280 : 2683)) + INS, pos, titles: j.titles || [] };
    SEGP = GROUP.map(ids => chain(ids.filter(i => pos[i]), i => [pos[i][0], pos[i][1] * 16 / 9])); check();
  }).catch(() => {});
}
// which film is loaded: the 2773-frame v9 runs about 92 s, v8 about 49 s
function pickFilm() { const v9 = baseDur() > 70; XI = v9 ? 5 : 3; TITLES = v9 ? T9 : T8; FROM = (v9 ? (baseDur() < 85 ? 2280 : 2683) : 1470) + INS;   /* the 78 s cut rests on the sky from frame 2280 */
  PORT = video.videoHeight > video.videoWidth; if (PORT) { loadPortrait(); if (PD) { TITLES = PD.titles; FROM = PD.from; } } }
const fits = () => PORT ? !!PD && innerHeight > innerWidth : innerWidth > innerHeight && innerWidth >= 900;

function build() {
  layer = document.createElement('div'); layer.className = 'sk-layer';
  layer.innerHTML = '<canvas class="sk-focus"></canvas><canvas class="sk-fx"></canvas><div class="sk-hit"></div><div class="sk-tip"></div>';
  ov.appendChild(layer);
  fx = layer.querySelector('.sk-fx'); focusC = layer.querySelector('.sk-focus'); g = fx.getContext('2d'); hit = layer.querySelector('.sk-hit'); tip = layer.querySelector('.sk-tip');
  card = document.createElement('div'); card.className = 'sk-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-live', 'polite');
  card.innerHTML = '<button class="x" type="button" aria-label="Close">×</button><h2></h2><div class="k"><span class="d"></span><span class="n"></span></div><p></p><button class="a" type="button">Show the whole constellation</button>';
  ov.appendChild(card);
  hint = document.createElement('div'); hint.className = 'sk-hint'; hint.textContent = matchMedia('(pointer:coarse)').matches ? 'Tap a star' : 'Point at a star'; ov.appendChild(hint);
  // swipe the sheet down to close it
  let sy = null; card.addEventListener('touchstart', e => { sy = card.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
  card.addEventListener('touchmove', e => { if (sy == null || !card.classList.contains('sheet')) return; const d = e.touches[0].clientY - sy; card.style.transform = d > 0 ? `translateY(${d}px)` : ''; }, { passive: true });
  card.addEventListener('touchend', e => { if (sy == null) return; const d = e.changedTouches[0].clientY - sy; sy = null; card.style.transform = ''; if (d > 70 && card.classList.contains('sheet')) close(); });
  card.querySelector('.x').addEventListener('click', close);
  card.querySelector('.a').addEventListener('click', () => { const c = S[sel][1]; close(); focusGroup(c); });
  hit.addEventListener('pointerover', e => { const i = e.target.dataset.i; if (i != null && e.pointerType === 'mouse') { hover = +i; showTip(hover); } });
  hit.addEventListener('pointerout', () => { hover = -1; showTip(-1); });
  hit.addEventListener('click', e => { const b = e.target;
    if (b.dataset.i != null) { const i = +b.dataset.i; sel === i ? close() : open(i); showTip(-1); }
    else if (b.dataset.c != null) { close(); focusGroup(+b.dataset.c); } });
  // the layer sits above the film's scroller: hand the wheel back so scrolling up still rewinds the film
  layer.addEventListener('wheel', e => { scroller.scrollTop += e.deltaY; }, { passive: true });
  card.addEventListener('wheel', e => { scroller.scrollTop += e.deltaY; }, { passive: true });
  // a click on empty sky clears the selection
  scroller.addEventListener('click', () => { if (on) { close(); focusGroup(-1); } });
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = (e.clientX / innerWidth - .5) * -12; ty = (e.clientY / innerHeight - .5) * -8; });
  addEventListener('keydown', e => { if (on && e.key === 'Escape' && (sel >= 0 || con >= 0)) { e.stopImmediatePropagation(); close(); focusGroup(-1); } }, true);
  addEventListener('resize', () => { if (on) layout(); });
}
// where the frame is drawn under object-fit: cover, so each star lands on its painted twin
function layout() {
  pickFilm();
  const W = innerWidth, H = innerHeight, vw = video.videoWidth || 1280, vh = video.videoHeight || 720, s = Math.max(W / vw, H / vh);
  R = { w: vw * s, h: vh * s, x: (W - vw * s) / 2, y: (H - vh * s) / 2, s: (PORT ? vw : vh) * s / 720 };  // screen px per px of a 720-line film (portrait: 720 wide)
  focusFor = -2; dpr = Math.min(devicePixelRatio || 1, 1.5); fx.width = Math.round(W * dpr); fx.height = Math.round(H * dpr);
  hit.innerHTML = S.map((q, i) => { const p = P(i); return `<button class="sk-st" type="button" data-i="${i}" style="left:${p.x}px;top:${p.y}px" aria-label="${q[0]}"></button>`; }).join('') +
    TITLES.map(([x, y, c]) => `<button class="sk-ct" type="button" data-c="${c}" style="left:${R.x + x * R.w}px;top:${R.y + y * R.h}px;font-size:${Math.max(22, 44 * R.s)}px">${KN[c]}</button>`).join('');
}
// dark brand colours (GitHub, Notion...) would vanish as a glow on a night sky: use warm white instead
const lum = c => { const n = parseInt(c.slice(1), 16); return (.3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255)) / 255; };
const GC = S.map(q => lum(q[2]) < .25 ? '#fff1d6' : q[2]);
// glows are drawn once per colour into small sprites; each frame only stamps them (cheap on slower laptops)
const SPR = {};
function sprite(col) { if (SPR[col]) return SPR[col]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  q.addColorStop(0, 'rgba(255,250,235,1)'); q.addColorStop(.25, col + '96'); q.addColorStop(1, col + '00'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); return SPR[col] = c; }
function glow(x, y, r, col, a) { g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(sprite(col), x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; }
const GROUP = [0, 1, 2, 3].map(c => S.map((q, i) => q[1] === c ? i : -1).filter(i => i >= 0));
function chain(ids, at = i => [S[i][3], S[i][4] * .5625]) { const seg = [], used = [ids[0]]; if (!ids.length) return seg; while (used.length < ids.length) { let b = null; used.forEach(a => ids.forEach(c => { if (used.includes(c)) return; const A = at(a), C = at(c), d = (A[0] - C[0]) ** 2 + (A[1] - C[1]) ** 2; if (!b || d < b[2]) b = [a, c, d]; })); seg.push(b); used.push(b[1]); } return seg; }
const SEG = GROUP.map(ids => chain(ids));
// the lit constellation (dimmed sky, gold lines, names) is painted once when chosen, then reused every frame
let focusC = null, focusFor = -2;
function paintFocus() {
  focusFor = con; focusC.classList.toggle('on', con >= 0); if (con < 0) return; const W = innerWidth, H = innerHeight, k = R.s;
  focusC.width = fx.width; focusC.height = fx.height; const f = focusC.getContext('2d'); f.setTransform(dpr, 0, 0, dpr, 0, 0);
  f.fillStyle = 'rgba(18,14,44,.5)'; f.fillRect(0, 0, W, H); f.globalCompositeOperation = 'destination-out';
  GROUP[con].forEach(i => { const p = P(i), r = 70 * k, q = f.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = q; f.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); });
  f.globalCompositeOperation = 'source-over'; f.strokeStyle = KC[con]; f.lineWidth = 2 * k; f.shadowColor = KC[con]; f.shadowBlur = 10 * k; f.globalAlpha = .85; f.beginPath();
  (PORT && SEGP ? SEGP : SEG)[con].forEach(([a, b]) => { const A = P(a), B = P(b); f.moveTo(A.x, A.y); f.lineTo(B.x, B.y); }); f.stroke(); f.globalAlpha = 1; f.shadowBlur = 0;
  f.font = `600 ${Math.max(16, 23 * k)}px Caveat, cursive`; f.textAlign = 'center'; f.lineWidth = 4; f.strokeStyle = 'rgba(20,16,48,.85)'; f.fillStyle = '#fff3d6';
  // names sit under their star; on a crowded or narrow screen a name that would hit another, or the edge, tries above, then beside
  const fs = Math.max(16, 23 * k), boxes = [], hits = b => boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  GROUP[con].forEach(i => { const p = P(i), w = f.measureText(S[i][0]).width, h = fs * .9;
    const tries = [[p.x, p.y + 30 * k], [p.x, p.y - 22 * k], [p.x + w / 2 + 16 * k, p.y + fs * .3], [p.x - w / 2 - 16 * k, p.y + fs * .3]];
    let best = null; for (const [x0, y] of tries) { const x = Math.max(8 + w / 2, Math.min(W - 8 - w / 2, x0)), b = [x - w / 2, y - h, x + w / 2, y + 4]; if (!hits(b)) { best = [x, y, b]; break; } if (!best) best = [x, y, b]; }
    boxes.push(best[2]); f.strokeText(S[i][0], best[0], best[1]); f.fillText(S[i][0], best[0], best[1]); });
}
let lastDraw = 0;
function draw(now) {
  raf = on ? requestAnimationFrame(draw) : 0; if (!on) return;
  if (now - lastDraw < 31) return; lastDraw = now;   // 30 fps is plenty for a breathing sky
  const t = (now - t0) / 1000, k = R.s;
  // the frame and this layer drift together a few pixels with the mouse
  cx += (tx - cx) * .12; cy += (ty - cy) * .12; const m = reduce ? 'none' : `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0) scale(1.03)`;
  film.style.transform = m; layer.style.transform = m;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
  if (focusFor !== con) paintFocus();
  // every star breathes a little, so the sky is visibly alive once the film stops
  g.globalCompositeOperation = 'lighter';
  if (con >= 0) GROUP[con].forEach(i => { const p = P(i); glow(p.x, p.y, 34 * k, GC[i], .35 + .1 * Math.sin(t * 2 + i)); });
  S.forEach((q, i) => { const p = P(i), b = .5 + .5 * Math.sin(t * 1.6 + i * 1.7); glow(p.x, p.y, (16 + 6 * b) * k, GC[i], .1 + .1 * b); });
  [hover, sel].forEach((i, j) => { if (i < 0) return; const p = P(i); glow(p.x, p.y, (52 + 6 * Math.sin(t * 3)) * k, GC[i], j ? .75 : .55); g.strokeStyle = 'rgba(255,243,214,.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, p.y, 20 * k + 3, 0, 7); g.stroke(); });
  g.globalCompositeOperation = 'source-over';
}
function showTip(i) { if (i < 0 || i === sel) { tip.style.opacity = 0; return; } const p = P(i); tip.textContent = S[i][0]; tip.style.left = p.x + 'px'; tip.style.top = p.y - 18 * R.s + 'px'; tip.style.opacity = 1; }
function open(i) {
  sel = i; con = -1; hint.classList.remove('on'); const q = S[i];
  card.querySelector('h2').textContent = q[0]; card.querySelector('.n').textContent = KN[q[1]]; card.querySelector('.d').style.background = GC[i]; card.querySelector('p').textContent = q[7];
  card.querySelector('.a').hidden = q[1] === 4;
  card.classList.toggle('sheet', PORT); if (PORT) { card.scrollTop = 0; card.classList.add('on'); return; }
  const p = P(i), lr = layer.getBoundingClientRect(); let x = p.x + lr.left + 40, y = p.y + lr.top - 40;
  if (x + 310 > innerWidth) x = p.x + lr.left - 340; y = Math.max(12, Math.min(innerHeight - 240, y));
  card.style.left = x + 'px'; card.style.top = y + 'px'; card.classList.add('on');
}
function close() { card.classList.remove('on'); sel = -1; }
function focusGroup(c) { con = c; if (c >= 0) hint.classList.remove('on'); }
function setOn(v) {
  if (v === on) return; on = v; layer.classList.toggle('on', v);
  document.documentElement.classList.toggle('sk-on', v); hint.classList.toggle('por', PORT);
  if (v) { layout(); t0 = performance.now(); if (!raf) raf = requestAnimationFrame(draw); if (!hinted) { hinted = true; hint.classList.add('on'); setTimeout(() => hint.classList.remove('on'), 6000); } }
  else { close(); focusGroup(-1); hover = -1; showTip(-1); hint.classList.remove('on'); film.style.transform = ''; layer.style.transform = ''; }
}
// on only while the film is open and resting on its last frames
// the film's last frame, rendered at twice the resolution: laid over the video once it rests on the final sky, so the stars stay sharp
let hd = null, hdOk = false;
function hdCheck() { if (PORT || !(baseDur() > 70)) { if (hd) hd.classList.remove('on'); return; } const f = video.currentTime * FPS;
  if (!hd && f >= FROM - 400) { hd = new Image(); hd.className = 'sk-hd'; hd.alt = ''; hd.decoding = 'async'; hd.onload = () => { hdOk = true; check(); }; hd.src = BASE + (PF.for ? 'for/' + PF.for + '/' : '') + 'sky-hd.jpg'; film.appendChild(hd); }
  if (hd) hd.classList.toggle('on', hdOk && !video.seeking && f >= FROM && ov.classList.contains('on')); }
function check() { if (video.duration) { pickFilm(); hdCheck(); } setOn(ov.classList.contains('on') && scroller.classList.contains('on') && !video.seeking && video.currentTime * FPS >= FROM && fits()); }
(function wait(n) {
  ov = document.querySelector('.pi-ov'); video = ov && ov.querySelector('.pi-film video'); scroller = ov && ov.querySelector('.pi-scroll'); film = ov && ov.querySelector('.pi-film');
  if (!video || !scroller) { if (n < 200) setTimeout(() => wait(n + 1), 100); return; }
  build();
  ['seeked', 'timeupdate', 'loadedmetadata'].forEach(e => video.addEventListener(e, check));
  scroller.addEventListener('scroll', () => requestAnimationFrame(check), { passive: true });
  addEventListener('resize', check);
  new MutationObserver(check).observe(ov, { attributes: true, attributeFilter: ['class'], subtree: true });
})(0);
})();
