// manupratap.com (files in /film/): "Click here for something cool".
// A brush paints the film's first frame over the live city in three strokes, so the new view arrives
// under the brush; the painting settles, and the scroll-driven film starts. Back to site reverses it.
// Plain script, no build step. Needs the WebGL canvas to keep its last frame (patched in the page head).
(() => {
'use strict';
const BASE = '/film/';
// Per-company endings ("Next stop"): manupratap.com/<slug>/ opens /?for=<slug>. The film then carries an 8 s ending made for
// that company (its own videos in /film/for/<slug>/, inserted after frame AT of the normal film). Everyone else gets the normal film.
const NS = { almedia: { word: 'Almedia', at: 1886, ins: 240 } };
const FOR = (() => { try { const q = (new URLSearchParams(location.search).get('for') || '').toLowerCase(); if (NS[q]) { sessionStorage.setItem('pi-for', q); return q; }
  const k = sessionStorage.getItem('pi-for'); return NS[k] ? k : null; } catch (e) { return null; } })();
const NSV = FOR ? NS[FOR] : null, INS = NSV ? NSV.ins : 0, NSAT = NSV ? NSV.at : 1e9;
const fm = f => (f >= NSAT ? f + INS : f);   // a frame of the normal film -> the same moment in this one
window.__piFilm = { for: FOR, word: NSV && NSV.word, at: NSAT, ins: INS };      // read by sky.js and rock-walk.js (filmExtras loads them)
const VBASE = BASE + (FOR ? 'for/' + FOR + '/' : '');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Caveat (SIL Open Font License) from this site; the page itself brings Inter
const css = `
@font-face{font-family:Caveat;font-style:normal;font-weight:600;font-display:swap;src:url(${BASE}caveat-600-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
html.pi-calm #app>:not(#scene){opacity:0!important;pointer-events:none!important;transition:opacity .35s}
html.pi-calm #scene{pointer-events:none}
.lw-wait{position:fixed;left:50%;bottom:calc(34px + env(safe-area-inset-bottom,0px));z-index:9;translate:-50% 0;margin:0;padding:12px 24px 16px;white-space:nowrap;font:600 26px/1.15 Caveat,cursive;color:#28233c;background:#fffdf6;border:2px solid #28233c;border-radius:255px 18px 225px 18px/18px 225px 18px 255px;opacity:0;animation:lw-in .35s .5s forwards}@keyframes lw-in{to{opacity:1}}
html.lw-on body>:not(#app,#scene,.lw){opacity:0!important;pointer-events:none!important;transition:opacity .35s}
.pi-btn{position:fixed;left:50%;top:calc(76px + env(safe-area-inset-top,0px));translate:-50% 0;z-index:40;font:600 15px/1 -apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif;color:#fff;
  background:#0071e3;border:0;border-radius:999px;padding:14px 22px 14px 18px;min-height:48px;display:flex;align-items:center;gap:10px;cursor:pointer;
  box-shadow:0 10px 30px rgba(0,60,140,.35),inset 0 1px 0 rgba(255,255,255,.35);opacity:0;transition:opacity .6s,scale .2s;overflow:hidden;isolation:isolate}
.pi-btn.on{opacity:1}
.pi-btn:hover{scale:1.04}.pi-btn:active{scale:.97}
.pi-btn:focus-visible{outline:3px solid #fff;outline-offset:3px}
.pi-btn svg{width:22px;height:22px;flex:none}
.pi-btn::before{content:"";position:absolute;inset:-20% -10%;z-index:-1;opacity:0;transition:opacity .35s;
  background:radial-gradient(40% 60% at 18% 70%,#f4a070 0 60%,transparent 62%),radial-gradient(35% 55% at 55% 30%,#ffd27a 0 58%,transparent 60%),radial-gradient(40% 60% at 88% 72%,#3f9fae 0 58%,transparent 60%),#0071e3;
  filter:url(#pi-wet)}
.pi-btn:hover::before{opacity:.55}
/* 5 Dec (Manu, option C): the button lives in the title card, under Start the journey, and wears its painted look all the time */
.pi-btn.pi-in{position:relative;left:auto;top:auto;translate:none;z-index:auto;margin:14px 0 4px;display:inline-flex;font-size:15px;min-height:48px;padding:12px 20px 12px 16px;gap:10px;box-shadow:0 8px 24px rgba(0,60,140,.28),inset 0 1px 0 rgba(255,255,255,.35)}
.pi-btn.pi-in svg{width:20px;height:20px}
.pi-btn.pi-in::before{opacity:.55;animation:pi-drift 9s ease-in-out infinite alternate}
@keyframes pi-drift{from{translate:-5% 2%}to{translate:5% -2%}}
@media (prefers-reduced-motion:reduce){.pi-btn.pi-in::before{animation:none}}
/* 5 Dec audit (Manu: push together, safe on phone + laptop). One job, one button: */
/* the card's View CV repeats the header's View CV, island 05's Arcade repeats the header's Make the call */
.title-actions [data-act=cv],.era-arcade{display:none!important}
/* "or explore freely" repeats the header's Explore freely, which shows above 860 px (phones hide it on the title screen, so they keep the link) */
@media (min-width:861px){.title-explore{display:none!important}}
/* bigger tap areas on touch screens: an invisible 44 px hit zone, the drawn size stays the same */
@media (pointer:coarse){
  #topbar :is(.ghost,.primary):not(#btn-ai){position:relative}
  #topbar :is(.ghost,.primary)::before{content:"";position:absolute;inset:-5px -2px}
  .era::before{content:"";position:absolute;inset:-5px;border-radius:50%}
  .era-main::before{inset:-9px}
  .title-flyby,.title-explore{position:relative}
  .title-flyby::before,.title-explore::before{content:"";position:absolute;inset:-12px -4px}
}
/* the chapter card on portrait phones: about 4 in 10 of the screen instead of half, so the island shows above it */
@media (max-width:860px) and (orientation:portrait){.story-col{max-height:42vh;max-height:42svh}}
.pi-btn span{text-shadow:0 1px 2px rgba(0,0,0,.25)}
@media (max-width:600px){.pi-btn{top:calc(62px + env(safe-area-inset-top,0px));font-size:14px;padding:12px 18px 12px 14px}}
/* 5 Dec: phones, one line under the logo so it never covers island 05 */
@media (max-width:720px){.pi-btn{left:8px;translate:none;top:calc(56px + env(safe-area-inset-top,0px));white-space:nowrap;font-size:14px;min-height:40px;padding:8px 16px 8px 12px;gap:8px}.pi-btn svg{width:18px;height:18px}}
.pi-cap .pi-tip{display:none;color:#5b5468;font-size:12px;margin-top:4px}
@media (orientation:portrait) and (max-width:700px){.pi-cap .pi-tip{display:block}}
.pi-ov{position:fixed;inset:0;z-index:2147483000;display:none;background:transparent}
.pi-ov.on{display:block}
.pi-gl,.pi-brush{position:fixed;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.pi-film{position:fixed;inset:0;background:#f3efe6;opacity:0;transition:opacity .25s}
.pi-film.on{opacity:1}
.pi-film video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#f3efe6}
html.pi-lock,html.pi-lock body{overscroll-behavior:none}
.pi-scroll{position:fixed;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:none;-webkit-overflow-scrolling:touch;visibility:hidden}
.pi-scroll.on{visibility:visible}
.pi-track{height:6800vh}
.pi-hud{position:fixed;left:0;right:0;bottom:0;padding:14px max(5vw,16px,env(safe-area-inset-left,0px)) calc(14px + env(safe-area-inset-bottom,0px)) max(5vw,16px,env(safe-area-inset-right,0px));
  display:flex;align-items:end;gap:16px;color:#241a33;font:16px/1.5 Inter,system-ui,sans-serif;background:linear-gradient(to top,rgba(243,239,230,.92),rgba(243,239,230,0));opacity:0;transition:opacity .5s}
.pi-hud.on{opacity:1}
.pi-cap{flex:1}
.pi-cap b{display:block;font:600 clamp(30px,4.6vw,48px)/1.05 Caveat,cursive;letter-spacing:-.01em}
.pi-cap span{display:block;color:#5b5468;font-size:14px;max-width:46ch}
.pi-hint{position:fixed;left:50%;top:70%;translate:-50% -50%;display:flex;flex-direction:column;align-items:center;gap:6px;color:#241a33;font:600 clamp(26px,3.4vw,40px)/1 Caveat,cursive;background:rgba(243,239,230,.82);border-radius:999px;padding:14px 26px;pointer-events:none;opacity:0;transition:opacity .5s}
.pi-hint.on{opacity:1}
.pi-hint svg{width:22px;height:22px;animation:pi-bob 1.4s ease-in-out infinite}
@keyframes pi-bob{50%{transform:translateY(6px)}}
@media (prefers-reduced-motion:reduce){.pi-hint svg{animation:none}}
/* film progress: a thin line along the top edge of the screen (it used to sit on the chapter caption, now removed) */
.pi-bar{position:fixed;left:0;top:env(safe-area-inset-top,0px);height:3px;background:#3b2a8f;width:0;z-index:7}
.pi-chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.pi-chips button{font:600 14px Inter,system-ui,sans-serif;border:1.5px solid #241a33;background:#f3efe6;color:#241a33;border-radius:999px;padding:10px 16px;min-height:44px;cursor:pointer}
.pi-chips button:hover{background:#241a33;color:#f3efe6}
.pi-chips button:focus-visible{outline:3px solid #3b2a8f;outline-offset:2px}
.pi-load{position:fixed;left:50%;top:50%;translate:-50% -50%;text-align:center;color:#241a33;font:13px Inter,system-ui,sans-serif;display:none}
.pi-load.on{display:block}
.pi-load i{display:block;width:200px;height:3px;background:#ddd5c6;margin:10px auto 0;overflow:hidden}
.pi-load i::after{content:"";display:block;height:100%;width:var(--p,0%);background:#241a33}
@media (max-width:600px){.pi-hud{flex-direction:column;align-items:stretch}.pi-chips{justify-content:flex-start}}
.pi-hold{display:none;gap:8px}
.pi-hold button{flex:1;font:600 15px Inter,system-ui,sans-serif;border:0;border-radius:14px;padding:14px 12px;min-height:52px;background:#241a33;color:#f3efe6;
  user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;transition:transform .1s,background .1s}
.pi-hold button.on{background:#3b2a8f;transform:scale(.97)}
@media (pointer:coarse){.pi-hold{display:flex}.pi-hint{white-space:nowrap;font-size:24px;padding:10px 20px}}
@media (orientation:portrait){html:not(.pi-por) .pi-film video{object-fit:contain;object-position:50% 34%}}
@media (orientation:landscape){.pi-film video{transition:object-position .7s ease}.pi-film video.ns-up{object-position:50% 0%}}
/* portrait phones with the 9:16 film: no "turn sideways" tip, a lighter caption over the full-screen picture */
/* (5 Dec, Manu) no chapter title or narration over the picture: the film tells it. Chips stay. */
.pi-cap{visibility:hidden}
@media (max-width:600px){.pi-cap{display:none}}
html.pi-por .pi-hud{padding-top:28px}
/* no cream wash over the film: the chips and hold buttons carry their own backgrounds */
.pi-ov .pi-hud{background:none}
/* phones: the chips stay on one row (Back to site reads "Back") */
@media (max-width:600px){.pi-ov .pi-hud{padding-left:max(12px,env(safe-area-inset-left,0px));padding-right:max(12px,env(safe-area-inset-right,0px))}
  .pi-chips{flex-wrap:nowrap;gap:5px}.pi-chips button{font-size:13px;padding:8px 10px;white-space:nowrap;flex:0 1 auto}}
@media (max-width:380px){.pi-chips{gap:4px}.pi-chips button{font-size:12.5px;padding:8px 7px}.pi-chips .rw-btn{padding-inline:10px}}
html.pi-por .pi-hint{top:46%}
/* phones held sideways: one slim row at the bottom edge (hold buttons left, chips right), so the film keeps its middle */
@media (pointer:coarse) and (orientation:landscape) and (max-height:500px){.pi-ov .pi-hud{padding:8px max(12px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));gap:8px;align-items:center}
  .pi-cap{display:none}.pi-hold{flex:0 0 auto;gap:6px}.pi-hold button{flex:0 0 auto;min-height:44px;padding:8px 14px;font-size:14px;white-space:nowrap;border-radius:12px}
  .pi-chips{flex:1;flex-wrap:nowrap;gap:5px;justify-content:flex-end}.pi-chips button{min-height:44px;padding:8px 11px;font-size:13px;white-space:nowrap}}
@media (pointer:coarse) and (orientation:landscape) and (max-height:500px) and (max-width:760px){.pi-hold button{padding:8px 10px;font-size:13px}.pi-chips{gap:4px}.pi-chips button{padding:8px 8px;font-size:12.5px}}
/* tablets held upright: chapter, hold buttons and chips stack in full-width rows instead of squeezing into one */
@media (pointer:coarse) and (orientation:portrait) and (min-width:601px){.pi-ov .pi-hud{flex-direction:column;align-items:stretch;gap:10px}.pi-hold button{white-space:nowrap}.pi-chips{justify-content:flex-start}}
/* 9 Dec (Manu: less clutter, a bigger Rock on): glass icons top right (Restart, Sound, Back), then at the bottom a thin
   progress line, one Rock on hero pill and one glass dock (Hold back, Autoplay, Hold to walk). Phones first; laptops and
   sideways phones get the same pieces as one compact cluster at the bottom right. */
.pi-shade{position:fixed;left:0;right:0;bottom:0;height:230px;background:linear-gradient(to top,rgba(6,18,40,.72),rgba(6,18,40,0));pointer-events:none;opacity:0;transition:opacity .5s}
.pi-scroll.on .pi-shade{opacity:1}
.pi-corner{position:fixed;top:calc(14px + env(safe-area-inset-top,0px));right:calc(14px + env(safe-area-inset-right,0px));z-index:9;display:flex;gap:8px;opacity:0;transition:opacity .5s}
.pi-scroll.on .pi-corner{opacity:1}
.pi-corner button{position:relative;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;padding:0;margin:0;cursor:pointer;color:#fff;
  background:rgba(20,30,60,.28);-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);border:1px solid rgba(255,255,255,.35);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 4px 14px rgba(0,10,30,.16);transition:background .15s,transform .1s}
.pi-corner button::before{content:"";position:absolute;inset:-4px;border-radius:50%}
.pi-corner button:hover{background:rgba(20,30,60,.46)}
.pi-corner button:active{transform:scale(.93)}
.pi-corner button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.pi-corner svg{width:20px;height:20px;display:block}
.pi-snd .on,.pi-snd .off{transform-box:fill-box;transform-origin:center;transition:opacity .25s ease,transform .3s cubic-bezier(.3,1.4,.5,1)}.pi-snd .off{opacity:0;transform:scale(.4) rotate(-90deg)}.pi-snd[aria-pressed=false] .on{opacity:0;transform:scale(.5)}.pi-snd[aria-pressed=false] .off{opacity:1;transform:none}
.pi-ov .pi-hud{left:0;right:0;display:block;padding:0 16px calc(14px + env(safe-area-inset-bottom,0px));padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));background:none;color:#fff}
.pi-ov .pi-cap{display:none}
.pi-stack{display:flex;flex-direction:column;gap:10px}
.pi-prog{height:3px;border-radius:2px;background:rgba(255,255,255,.25);overflow:hidden;margin:0 6px}
.pi-ov .pi-bar{position:static;display:block;height:100%;width:0;border-radius:2px;background:linear-gradient(90deg,#ff4d8d,#a855f7)}
html.rw-bar .pi-prog{display:none}
.pi-ov .pi-chips{display:flex;gap:0}
.pi-ov .pi-chips .rw-btn{flex:1 1 auto;display:flex;align-items:baseline;justify-content:center;gap:7px;height:52px;min-height:52px;box-sizing:border-box;border:0;border-radius:999px;padding:0 20px;
  font:700 17px/52px -apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif;color:#fff;white-space:nowrap;
  background:linear-gradient(100deg,#ff3d7f,#c13cff 55%,#7c5cff);background-size:100% 100%;filter:none;
  box-shadow:0 10px 30px rgba(214,60,255,.55),0 0 0 6px rgba(214,60,255,.16),inset 0 1px 0 rgba(255,255,255,.45);animation:pi-ring 2.6s ease-in-out infinite}
.pi-ov .pi-chips .rw-btn:hover{filter:brightness(1.07)}
.pi-ov .pi-chips .rw-btn:active{transform:scale(.98)}
.pi-ov .pi-chips .rw-btn:focus-visible{outline:3px solid #fff;outline-offset:3px}
.pi-ov .pi-chips .rw-btn .horns{font-size:18px;align-self:center}
.pi-ov .pi-chips .rw-btn .sub{font:500 13px/1 -apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif;opacity:.85}
.pi-ov .pi-chips .rw-btn[aria-pressed=true]{animation:pi-ring 1.2s ease-in-out infinite;box-shadow:0 10px 30px rgba(214,60,255,.65),0 0 0 6px rgba(214,60,255,.22),inset 0 1px 0 rgba(255,255,255,.45)}
.pi-ov .pi-chips .rw-btn[aria-pressed=true] .sub{display:none}
@keyframes pi-ring{50%{box-shadow:0 10px 34px rgba(214,60,255,.7),0 0 0 9px rgba(214,60,255,.12),inset 0 1px 0 rgba(255,255,255,.45)}}
@media (max-width:349px){.pi-ov .pi-chips .rw-btn .sub{display:none}}
.pi-ov .pi-hold{display:flex;align-items:center;height:56px;box-sizing:border-box;border-radius:999px;padding:5px;gap:5px;
  background:rgba(14,22,48,.42);-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);border:1px solid rgba(255,255,255,.28)}
.pi-ov .pi-hold button[data-d]{flex:1 1 0;height:100%;min-height:0;min-width:0;box-sizing:border-box;border:0;border-radius:999px;padding:0 12px;font:600 15px/1 Inter,system-ui,sans-serif;
  white-space:nowrap;background:transparent;color:#fff;cursor:pointer}
.pi-ov .pi-hold button[data-d="1"]{background:#fff;color:#0c1530}
.pi-ov .pi-hold button[data-d].on{background:rgba(255,255,255,.2);transform:scale(.97)}
.pi-ov .pi-hold button[data-d="1"].on{background:#dfe4ff}
.pi-ov .pi-hold .pi-play{flex:0 0 46px;width:46px;height:46px;min-height:0;box-sizing:border-box;border-radius:50%;padding:0;display:grid;place-items:center;cursor:pointer;
  border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.14);color:#fff;transition:background .15s}
.pi-ov .pi-hold .pi-play svg{width:20px;height:20px;display:block}
.pi-ov .pi-hold .pi-play[aria-pressed=true]{background:#fff;color:#0c1530}
.pi-ov .pi-hold button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.pi-ov .sk-hint:not(.por){top:calc(72px + env(safe-area-inset-top,0px))}
/* laptops and sideways phones: one compact cluster at the bottom right (pill + dock in a row, progress line over them) */
@media (min-width:861px),(orientation:landscape) and (max-height:500px){
  .pi-ov .pi-hud{left:auto;padding:0 max(24px,env(safe-area-inset-right,0px)) calc(22px + env(safe-area-inset-bottom,0px)) 24px}
  .pi-stack{flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:12px}
  .pi-prog{flex:1 0 100%;margin:0 8px 2px}
  .pi-ov .pi-chips .rw-btn{flex:none;height:50px;min-height:50px;line-height:50px;padding:0 24px;font-size:16px}
  .pi-ov .pi-hold{height:52px;padding:4px;gap:4px}
  .pi-ov .pi-hold button[data-d]{flex:none;padding:0 18px;font-size:14px}
  .pi-ov .pi-hold .pi-play{flex-basis:44px;width:44px;height:44px}
  .pi-shade{height:180px}
}
@media (orientation:landscape) and (max-height:500px){
  .pi-ov .pi-hud{padding:0 max(12px,env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) 12px}
  .pi-stack{gap:8px}.pi-prog{margin:0 6px}
  .pi-ov .pi-chips .rw-btn{height:44px;min-height:44px;line-height:44px;padding:0 18px;font-size:15px}
  .pi-ov .pi-chips .rw-btn .sub{display:none}
  .pi-ov .pi-hold{height:44px;padding:3px;gap:3px}
  .pi-ov .pi-hold button[data-d]{padding:0 14px;font-size:13.5px}
  .pi-ov .pi-hold .pi-play{flex-basis:38px;width:38px;height:38px}
  .pi-corner{top:calc(10px + env(safe-area-inset-top,0px));right:calc(12px + env(safe-area-inset-right,0px))}
  .pi-shade{height:120px}
}
@media (prefers-reduced-motion:reduce){.pi-ov .pi-chips .rw-btn,.pi-ov .pi-chips .rw-btn[aria-pressed=true]{animation:none}}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="pi-wet"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter></svg>
<button class="pi-btn" type="button" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18.4 2.6a2 2 0 0 1 2.9 2.9L12 14.8l-3-3z"/><path d="M9 11.8c-2.4 0-4.2 1.7-4.6 4.1-.3 1.9-1.4 3-2.9 3.5 1.6.9 3.6 1.3 5.4 1 3-.5 5-2.7 5-5.6"/></svg><span>Click here for something cool</span></button>
<div class="pi-ov" aria-hidden="true">
  <div class="pi-film"><video muted playsinline preload="auto" aria-label="Painted film of Manu's career, scrubbed by scroll"></video></div>
  <canvas class="pi-gl"></canvas><canvas class="pi-brush"></canvas>
  <div class="pi-load"><span>Loading the film…</span><i></i></div>
  <div class="pi-hint" aria-hidden="true"><span>Scroll to walk</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg></div>
  <div class="pi-scroll"><div class="pi-track"></div>
    <div class="pi-shade" aria-hidden="true"></div>
    <div class="pi-corner"><button class="pi-top" type="button" aria-label="Restart the film"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M4 3.5V8h4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="pi-snd" type="button" aria-pressed="true" aria-label="Sound"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/><g class="on" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.5a7.8 7.8 0 0 1 0 11"/></g><g class="off" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M16 9.5l5 5M21 9.5l-5 5"/></g></svg></button><button class="pi-back" type="button" aria-label="Back to site"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>
    <div class="pi-hud">
      <div class="pi-cap"><b class="pi-ct">The islands rise</b><span class="pi-cs">Scroll to play.</span><span class="pi-tip">Turn your phone sideways for the full picture.</span></div>
      <div class="pi-stack"><div class="pi-prog"><div class="pi-bar"></div></div>
        <div class="pi-chips"></div>
        <div class="pi-hold"><button type="button" data-d="-1" aria-label="Hold to go back">◀ Hold back</button><button class="pi-play" type="button" aria-pressed="false" aria-label="Autoplay"><svg viewBox="0 0 24 24" data-morph="pp" aria-hidden="true"><path d="M8 5.5L13.25 8.75L13.25 15.25L8 18.5ZM13.25 8.75L18.5 12L18.5 12L13.25 15.25Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button><button type="button" data-d="1" aria-label="Hold to walk forward">Hold to walk ▶</button></div>
      </div>
    </div>
  </div>
</div>`);
const $ = s => document.querySelector(s);
const btn = $('.pi-btn'), ov = $('.pi-ov'), glc = $('.pi-gl'), brc = $('.pi-brush'), film = $('.pi-film'), video = $('.pi-film video'), scroller = $('.pi-scroll'), hud = $('.pi-hud'), load = $('.pi-load');
if (NSV) { const sp = btn.querySelector('span'); if (sp) sp.textContent = 'See my next stop: ' + NSV.word; btn.setAttribute('aria-label', 'Play the walk through my career, ending at ' + NSV.word); }

// ---------- the film: fetched whole once the button is up, so scrubbing never waits on the network ----------
const N = 2340 + INS, FPS = 30;
const small = Math.min(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2) < 900 || (navigator.connection && navigator.connection.saveData);
// Phones held upright get the 9:16 portrait film (same frames, same cues). Its poster decides: if film0-p.jpg
// is missing, POR drops to false before the film is fetched and the landscape film is used as before.
let POR = matchMedia('(orientation:portrait) and (max-width:700px)').matches && !(navigator.connection && navigator.connection.saveData);
const big = !small && innerWidth * Math.min(devicePixelRatio || 1, 2) >= 1600 && !(navigator.connection && /2g|3g/.test(navigator.connection.effectiveType || ''));   // big screens get the 1080p film
const smallP = Math.min(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2) < 600;
// the landscape film's size goes by the screen's long side: a phone held sideways (844 × 390 at 3x) used to count as
// small and got the 480p film stretched over 2500 device pixels. Data saver or a 2G/3G connection still get 480p.
const lowFilm = (navigator.connection && (navigator.connection.saveData || /2g|3g/.test(navigator.connection.effectiveType || ''))) || Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2) < 900;
let SRC = VBASE + (POR ? (smallP ? 'film-p-480.mp4' : 'film-p-720.mp4') : lowFilm ? 'film-480.mp4' : big ? 'film-1080.mp4' : 'film-720.mp4');
const landscape = () => { POR = false; SRC = VBASE + (lowFilm ? 'film-480.mp4' : big ? 'film-1080.mp4' : 'film-720.mp4'); document.documentElement.classList.remove('pi-por'); };
if (POR) document.documentElement.classList.add('pi-por');
let filmURL = null, filmP = null, loadPct = 0, extras = false;
// The film's own extras: the star sky you can touch and the walk's Rock on. Most visitors get the live walk (below) and never see them.
function filmExtras() {
  if (extras) return; extras = true;
  if (document.querySelector('script[src$="film/sky.js"]')) return;   // an older page (/test/..., or one still in the browser's cache) brings its own
  document.body.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: './film/rock-walk.css' }),
    ...['sky.js', 'rock-walk.js'].map(f => Object.assign(document.createElement('script'), { src: './film/' + f, async: false })));
}
function fetchFilm() {
  filmExtras(); if (filmP) return filmP;
  filmP = fetch(SRC, { priority: 'low' }).then(async r => {
    if (!r.ok && POR) { landscape(); r = await fetch(SRC, { priority: 'low' }); }
    if (!r.ok || !r.body) throw new Error('film ' + r.status);
    const total = +r.headers.get('content-length') || 0, reader = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; if (total) { loadPct = got / total; load.querySelector('i').style.setProperty('--p', (loadPct * 100).toFixed(0) + '%'); } }
    filmURL = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' })); return filmURL;
  }).catch(() => (filmURL = SRC));
  return filmP;
}
const film0 = new Image();
function poster() { if (film0.src) return; if (POR) film0.addEventListener('error', () => { landscape(); film0.src = BASE + 'film0.jpg'; }, { once: true }); film0.src = BASE + (POR ? 'film0-p.jpg' : 'film0.jpg'); }
if (NSV || !window.__look || window.__pitch) { poster(); filmExtras(); }   // everyone else gets the live walk (below); the film is then only the way out if it can't run

// ---------- the live walk: the same story drawn live in watercolour (film/walk/, built from walk/) ----------
// It starts from the city's own last picture, so it needs the new look. A company's ending (?for=) is still only in the film.
const WALK = '/film/walk/'; let walkOff = false, walkJs = null, walkEl = null;
const walkBase = () => new URL(WALK, document.baseURI).href;
const canWalk = () => !walkOff && !NSV && !!window.__look && !window.__pitch && !!window.__perf && typeof DecompressionStream === 'function' && (c => c.contains('city-ready') && !c.contains('no-city'))(document.documentElement.classList);
const walkCode = () => (walkJs = walkJs || import(walkBase() + 'walk.js').catch(e => { walkJs = null; throw e; }));
// the city as it looks right now, and the camera it was drawn with. The city stops drawing at that same frame.
// Asked again (the phone was turned), it first waits until the city has flown to its view for the new shape.
async function cityShot(again) {
  const d = document.documentElement, P = window.__perf, r = P.renderer, draw = r.render, t0 = performance.now(); let c = P.camera, was = null, calm = 0;
  d.classList.remove('pi-film-on');
  await new Promise(done => { const late = setTimeout(done, 4500);
    r.render = function (scene, cam) { const out = draw.apply(this, arguments); if (scene === P.scene && cam.isPerspectiveCamera && !r.getRenderTarget()) { c = cam; calm = was && was.distanceTo(cam.position) < .5 ? calm + 1 : 0; was = cam.position.clone();
        if (calm < 2 || (again && performance.now() - t0 < 700)) return out; r.render = draw; d.classList.add('pi-film-on'); clearTimeout(late); setTimeout(done); } return out; }; });
  r.render = draw; d.classList.add('pi-film-on');
  const canvas = grabCity(), pos = c.position.clone(), turn = c.quaternion.clone(), m = c.projectionMatrix.toArray(), boats = []; if (!canvas) throw new Error('no picture of the city');
  c.matrixWorld.decompose(pos, turn, c.scale.clone());
  P.scene.traverse(o => { if (o.userData.x0 !== undefined && o.userData.phase !== undefined && o.visible) { const b = o.getWorldPosition(pos.clone()); boats.push([b.x, b.z, .6, o.rotation.y]); } });
  return { canvas, p: pos.toArray(), q: turn.toArray(), m, boats };
}
async function openWalk() {
  busy = true; mode = 'walk'; const d = document.documentElement; let api = null, over = false; const from = document.activeElement;
  quiet(); d.classList.add('pi-calm', 'pi-lock', 'lw-on');
  const el = document.createElement('div'); el.className = 'lw' + (window.__under ? ' under' : ''); if (window.__under) el.style.setProperty('--walk-top', window.__under.SKY + 'px'); document.body.append(el); walkEl = el;
  // closed while it was still loading: the picture of the city may come after that, and must not leave the city stopped
  const shot = again => cityShot(again).finally(() => { if (over && walkEl === el) d.classList.remove('pi-film-on'); });
  // the page underneath takes no keys, taps or wheel turns while the walk is open
  const still = [...document.body.children].filter(e => e !== el && !e.inert); still.forEach(e => { e.inert = true; });
  ['wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointermove', 'pointerup', 'mousedown', 'click'].forEach(e => el.addEventListener(e, ev => ev.stopPropagation(), { passive: true }));
  const shut = (wait, then) => { if (over) return; over = true; removeEventListener('keydown', esc); still.forEach(e => { e.inert = false; }); d.classList.remove('pi-film-on', 'pi-calm', 'pi-lock', 'lw-on'); el.style.opacity = '0'; el.style.pointerEvents = 'none';
    setTimeout(() => { if (api) api.close(); el.remove(); busy = false; mode = 'site'; if (then) then(); else if (from && from.focus) from.focus({ preventScroll: true }); }, wait); };
  // until the walk's code is here (then its own box, with the bar and the way back, covers this)
  el.innerHTML = '<p class="lw-wait" role="status">Sharpening the pencils</p>'; const esc = e => { if (e.key === 'Escape' && !el.shadowRoot) shut(0); }; addEventListener('keydown', esc);
  const film = e => { console.warn('live walk:', e && e.message || e); walkOff = true; shut(0, start); };   // can't run here: the film plays instead, now and next time
  try {
    const title = q('title'); if (title && title.hidden) { q('btn-home')?.click(); await new Promise(f => setTimeout(f, reduce ? 300 : 1500)); }   // it starts from the title's view
    const js = await walkCode(); if (over) return;
    api = js.open({ el, base: walkBase(), shot, leave: () => shut(500), lost: () => { walkOff = true; shut(300); }, fps: /[?&]fps=1/.test(location.search) });
    const bar = el.shadowRoot.querySelector('#bar i'); await api.start(k => { bar.style.width = (k * 100).toFixed(0) + '%'; });
  } catch (e) { if (!over) film(e); }
}

// ---------- the button: sits in the title card, right under Start the journey / View CV ----------
// The card's markup comes from the city's own script, so keep re-seating the button if the card is redrawn.
function seat() { const row = document.querySelector('#title .title-actions'); if (!row) return false;
  if (btn.parentElement !== row.parentElement || btn.previousElementSibling !== row) row.after(btn); btn.classList.add('pi-in'); return true; }
(function watchTitle(n) { const t = document.getElementById('title'); if (t && seat()) { new MutationObserver(seat).observe(t, { childList: true, subtree: true }); return; } if (n < 200) setTimeout(() => watchTitle(n + 1), 250); })(0);
// ---------- the button: appears when the city is ready ----------
(function waitCity(n) {
  // (the phone wait for the 'Tap an island' note went with the move into the title card: they no longer meet)
  if (window.__cityReady || n > 120) { btn.hidden = false; requestAnimationFrame(() => btn.classList.add('on')); if (!window.__next) setTimeout(fetchFilm, 2500); return; }   // /test/city/: the film downloads only when asked for
  setTimeout(() => waitCity(n + 1), 250);
})(0);
btn.addEventListener('pointerenter', () => { if (canWalk()) walkCode().then(m => m.warm(walkBase())).catch(() => {}); else fetchFilm(); }, { once: true });

// ---------- sound: the film's generated score (same engine as the film page) ----------
// ---------- sound: generated music + effects, synced to the frame being shown ----------
const AE = {"N":2340,"ev":[[1,"whoosh",0],[92,"swell",0],[203,"rumble",0],[205,"rumble",1],[208,"rumble",2],[208,"rumble",3],[210,"rumble",4],[220,"boom",0],[221,"boom",1],[224,"boom",2],[226,"boom",3],[228,"boom",4],[252,"chime",0],[264,"chime",1],[276,"chime",2],[288,"chime",3],[299,"chime",4],[311,"chime",5],[323,"chime",6],[335,"chime",7],[347,"chime",8],[359,"chime",9],[371,"chime",10],[429,"step",0],[509,"step",1],[562,"step",0],[597,"step",1],[603,"paper",0],[609,"step",0],[651,"step",1],[663,"kick",0],[685,"step",0],[691,"paper",0],[698,"step",1],[710,"step",0],[723,"step",1],[731,"step",0],[778,"step",1],[804,"step",0],[809,"paper",0],[817,"step",1],[862,"step",0],[892,"step",1],[897,"paper",0],[905,"step",0],[946,"step",1],[980,"step",0],[993,"step",1],[1006,"step",0],[1018,"step",1],[1045,"step",0],[1095,"step",1],[1109,"step",0],[1122,"step",1],[1161,"step",0],[1197,"step",1],[1204,"paper",0],[1210,"step",0],[1223,"step",1],[1273,"step",0],[1298,"step",1],[1301,"paper",0],[1310,"step",0],[1323,"step",1],[1335,"step",0],[1345,"step",1],[1375,"step",0],[1416,"step",1],[1425,"paper",0],[1429,"step",0],[1446,"step",1],[1500,"step",0],[1517,"step",1],[1530,"step",0],[1571,"step",1],[1605,"step",0],[1618,"step",1],[1630,"step",0],[1643,"step",1],[1652,"step",0],[1662,"step",1],[1674,"step",0],[1688,"step",1],[1748,"pen",0],[1767,"clack",0],[1771,"clack",1],[1774,"clack",2],[1776,"clack",3],[1779,"clack",4],[1783,"clack",5],[1784,"clack",6],[1787,"clack",7],[1791,"clack",8],[1794,"clack",9],[1796,"clack",10],[1799,"clack",11],[1834,"pop",0],[1838,"pop",1],[1842,"clack",0],[1842,"pop",2],[1842,"pop",3],[1846,"clack",1],[1846,"pop",4],[1846,"pop",5],[1847,"pop",6],[1849,"clack",2],[1850,"pop",7],[1852,"clack",3],[1853,"pop",8],[1853,"pop",9],[1857,"clack",4],[1857,"pop",10],[1858,"pop",11],[1858,"pop",12],[1860,"clack",5],[1861,"pop",13],[1861,"pop",14],[1864,"clack",6],[1868,"clack",7],[1895,"swell",0],[2056,"chime",0],[2079,"chime",1],[2085,"chime",2],[2091,"chime",3],[2116,"chime",1],[2149,"chime",2],[2184,"chime",3],[2217,"chime",4],[2246,"chime",5]],"layers":{"water":[18,112],"plane":[1311,1459],"walk":[495,2075]},"chapters":[0,108,198,297,441,495,2075]};
if (INS) {   // the company ending: shift every cue after the insert, then add the build's own sounds (frames of its 8 s, from 0)
  AE.N += INS; AE.ev = AE.ev.map(([f, ty, k]) => [fm(f), ty, k]); for (const k in AE.layers) AE.layers[k] = AE.layers[k].map(fm);
  const B = [[4, 'step', 0], [13, 'step', 1], [22, 'step', 0], [31, 'step', 1], [40, 'step', 0], [49, 'step', 1], [26, 'swell', 0]];
  for (let i = 0; i < 6; i++) B.push([64 + 18 * i, 'clack', i], ...(i ? [[64 + 18 * i, 'chime', i]] : []));
  B.push([182, 'boom', 1]); for (let i = 0; i < 6; i++) B.push([200 + 3 * i, 'pop', i]); B.push([228, 'chime', 5]);
  B.forEach(([j, ty, k]) => AE.ev.push([NSAT + j, ty, k])); AE.ev.sort((a, b) => a[0] - b[0]);
}
const Snd = (() => {
  let ac = null, master, music, sfx, verb, water, waterG, plane, planeG, planeO, on = false, last = -1, timer = 0, nextT = 0, step8 = 0, chap = 0;
  const NB = () => { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  let noiseBuf;
  function init() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); noiseBuf = NB();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = 0; master.connect(comp);
    // a soft hall: decaying noise impulse
    verb = ac.createConvolver(); { const len = ac.sampleRate * 2.8, b = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; } verb.buffer = b; }
    const vg = ac.createGain(); vg.gain.value = .35; verb.connect(vg).connect(master);
    music = ac.createGain(); music.gain.value = .55; music.connect(master); music.connect(verb);
    sfx = ac.createGain(); sfx.gain.value = .9; sfx.connect(master); const sv = ac.createGain(); sv.gain.value = .25; sfx.connect(sv).connect(verb);
    // continuous layers: water pouring off the islands, the plane's engine
    water = noise(); const wf = ac.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 520; wf.Q.value = .3; const wf2 = ac.createBiquadFilter(); wf2.type = 'highpass'; wf2.frequency.value = 90;
    const wl = ac.createOscillator(), wlg = ac.createGain(); wl.frequency.value = .23; wlg.gain.value = 160; wl.connect(wlg).connect(wf.frequency); wl.start();   // the wash breathes instead of hissing
    waterG = ac.createGain(); waterG.gain.value = 0; water.connect(wf).connect(wf2).connect(waterG).connect(sfx); water.start();
    planeO = [ac.createOscillator(), ac.createOscillator()]; planeO[0].type = 'sawtooth'; planeO[1].type = 'sawtooth'; planeO[0].frequency.value = 92; planeO[1].frequency.value = 185.5;
    const pf = ac.createBiquadFilter(); pf.type = 'lowpass'; pf.frequency.value = 600; planeG = ac.createGain(); planeG.gain.value = 0; planeO.forEach(o => { o.connect(pf); o.start(); }); pf.connect(planeG).connect(sfx);
    nextT = ac.currentTime + .1; timer = setInterval(schedule, 90);
  }
  function noise() { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s; }
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  function tone(type, f, t, a, peak, d, dest = music, f2) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(g, t, a, peak, d); o.connect(g).connect(dest); o.start(t); o.stop(t + a + d + .05); }
  function burst(t, type, f, q, peak, a, d, dest = sfx, f2) { const s = noise(), fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + d); fl.Q.value = q; env(g, t, a, peak, d); s.connect(fl).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t + a + d + .05); }
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // D major: Dmaj7, Bm7, Gmaj7, A6sus, two bars each at 84 bpm
  const CH = [[50, 54, 57, 61], [47, 50, 54, 57], [43, 47, 50, 54], [45, 50, 52, 54]], BEAT = 60 / 84;
  function schedule() {
    if (!on) return;
    while (nextT < ac.currentTime + .3) {
      const t = nextT, bar = Math.floor(step8 / 8), c = CH[Math.floor(bar / 2) % 4], s8 = step8 % 8, lvl = [.5, .6, .8, .8, .7, .85, 1][chap] || .6;
      if (s8 === 0 && bar % 2 === 0) c.forEach((m, k) => { const f = hz(m); [-.06, .06].forEach(dt => { const o = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt * 100; fl.type = 'lowpass'; fl.frequency.value = 500 + lvl * 700; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.022 * lvl, t + 1.6); g.gain.linearRampToValueAtTime(.0001, t + BEAT * 8 + 1.2); o.connect(fl).connect(g).connect(music); o.start(t); o.stop(t + BEAT * 8 + 1.3); }); });
      if (chap >= 2 && s8 % 4 === 0) tone('sine', hz(c[0] - 12), t, .02, .14 * lvl, BEAT * 1.8);            // bass
      if (chap >= 3 && chap !== 6) { const arp = [0, 2, 1, 3, 2, 1, 3, 2][s8]; tone('triangle', hz(c[arp] + 12), t, .005, .05 * lvl, .5); }   // plucked arpeggio
      if (chap === 5) { if (s8 % 4 === 0) tone('sine', 110, t, .002, .25, .18, music, 45); if (s8 % 2 === 1) burst(t, 'highpass', 7000, .7, .03, .002, .05, music); }   // soft walking beat
      if (chap === 6 && s8 % 2 === 0) tone('sine', hz(c[(s8 / 2 + bar) % 4] + 24), t, .01, .05, 1.4);   // bells as the CV builds
      nextT += BEAT / 2; step8++;
    }
  }
  const FX = {
    whoosh(t) { burst(t, 'bandpass', 300, 1.2, .5, .6, 1.8, sfx, 1800); tone('sine', 40, t, 1.2, .35, 3, sfx, 55); },
    swell(t) { tone('sawtooth', 36, t, 2.5, .18, 4, sfx, 48); burst(t, 'lowpass', 180, .5, .5, 2, 3); },
    rumble(t, k) { if (k) return; burst(t - .4, 'lowpass', 200, 1.2, .35, 1.6, .15, sfx, 4000); tone('sawtooth', 55, t - .4, 1.6, .05, .2, sfx, 110); },   // riser into the hit
    hit(t, big) { const sh = ac.createWaveShaper(), cu = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cu[i] = Math.tanh(x * 2.4); } sh.curve = cu; const hg = ac.createGain(); hg.gain.value = big ? .9 : .5; sh.connect(hg).connect(sfx); hg.connect(verb);
      tone('sine', big ? 62 : 75, t, .003, 1, big ? 2.6 : .9, sh, 28);                       // sub drop
      tone('triangle', 140, t, .002, .6, big ? .35 : .18, sh, 55);                          // body punch
      burst(t, 'lowpass', 3200, .4, big ? .7 : .4, .001, .09, sh, 300);                     // transient crack
      if (big) { [36, 43, 48].forEach(m => { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = hz(m); f.type = 'lowpass'; f.frequency.setValueAtTime(180, t); f.frequency.exponentialRampToValueAtTime(900, t + .25); f.frequency.exponentialRampToValueAtTime(140, t + 3); env(g, t, .02, .09, 3.2); o.connect(f).connect(g).connect(sfx); g.connect(verb); o.start(t); o.stop(t + 3.4); });   // brass 'braam'
        burst(t + .05, 'lowpass', 400, .5, .25, .3, 2.5, sfx, 120); } },                  // debris settling

    boom(t, k) { FX.hit(t, k === 0); },
    chime(t, k) { const m = [74, 76, 78, 81, 83, 86][k % 6]; tone('triangle', hz(m), t, .005, .07, 1.8, sfx); tone('sine', hz(m + 12), t, .005, .03, 1.2, sfx); },
    step(t, k) { burst(t, 'lowpass', k ? 900 : 760, .8, .22, .003, .09); burst(t, 'bandpass', 2500, 1.2, .05, .002, .05); },
    kick(t) { burst(t, 'highpass', 2500, .7, .35, .001, .04); tone('sine', 900, t + .02, .001, .12, .05, sfx, 600); [.32, .55, .72].forEach((d, k) => tone('sine', 1200 - k * 150, t + d, .001, .08 / (k + 1), .04, sfx)); },
    paper(t) { const s = noise(), fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = 'bandpass'; fl.frequency.value = 3200; fl.Q.value = .8; g.gain.setValueAtTime(.0001, t);
      for (let k = 0; k < 7; k++) g.gain.linearRampToValueAtTime(k % 2 ? .02 : .16, t + k * .05 + .02); g.gain.linearRampToValueAtTime(.0001, t + .45); s.connect(fl).connect(g).connect(sfx); s.start(t, Math.random()); s.stop(t + .5);
      tone('sine', hz(86), t + .25, .01, .05, .8, sfx); },
    pen(t) { burst(t, 'highpass', 4000, .5, .06, .3, 1.4); },
    clack(t) { tone('sine', 190, t, .001, .35, .16, sfx, 150); burst(t, 'bandpass', 1800, 2, .25, .001, .05); },
    pop(t, k) { tone('sine', hz(79 + (k % 5) * 2), t, .002, .14, .2, sfx, hz(86 + (k % 5) * 2)); },
    final(t) { [50, 57, 62, 66, 69, 74].forEach((m, k) => tone('sawtooth', hz(m), t + k * .05, 1.5, .03, 5, music)); tone('sine', hz(38), t, 1, .25, 5, sfx); },
  };
  function frame(i, chapter) {
    chap = chapter; if (!on || !ac) { last = i; return; }
    const t = ac.currentTime + .02;
    // continuous layers follow the picture
    const [w0, w1] = AE.layers.water; const wl = i > w0 && i < w1 ? Math.min(1, (i - w0) / 12) * Math.min(1, (w1 - i) / 25) : 0; waterG.gain.setTargetAtTime(wl * .07, t, .25); if (wl > .2 && Math.random() < .12) tone('sine', 900 + Math.random() * 700, t + Math.random() * .1, .002, .025 * wl, .12, sfx, 500);
    const [p0, p1] = AE.layers.plane; const pu = (i - p0) / (p1 - p0), pl = pu > 0 && pu < 1 ? Math.sin(pu * Math.PI) : 0; planeG.gain.setTargetAtTime(pl * .06, t, .1);
    planeO[0].frequency.setTargetAtTime(92 * (1.06 - .12 * Math.max(0, Math.min(1, pu))), t, .2); planeO[1].frequency.setTargetAtTime(185.5 * (1.06 - .12 * Math.max(0, Math.min(1, pu))), t, .2);
    // one-shot effects for the frames we just played forward through (skip big jumps)
    if (last >= 0 && i > last && i - last < 40) { let n = 0; AE.ev.forEach(([f, ty, k]) => { if (f > last && f <= i && n < 6) { FX[ty] && FX[ty](t + n * .03, k); n++; } }); }
    last = i;
  }
  function setOn(v) { if (v && !ac) init(); on = v; if (ac) { if (v) { ac.resume(); nextT = Math.max(nextT, ac.currentTime + .05); } master.gain.setTargetAtTime(v ? .9 : 0, ac.currentTime, .15); } }
  return { frame, setOn, get on() { return on; }, get ac() { return ac; } };
})();
function swish(t, pan) { const ac = Snd.ac; if (!ac) return; const len = .42, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) { const u = i / d.length; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * u) ** 1.5 * (.6 + .4 * Math.random()); }
  const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .9; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(3200, t + len * .7);
  const g = ac.createGain(); g.gain.value = .55; const p = ac.createStereoPanner ? ac.createStereoPanner() : null; if (p) { p.pan.setValueAtTime(-pan, t); p.pan.linearRampToValueAtTime(pan, t + len); }
  s.connect(f).connect(g); (p ? g.connect(p) : g).connect(ac.destination); s.start(t); }
function settleHit(t) { const ac = Snd.ac; if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(34, t + 1.1);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.7, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1.6); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.7); }

// ---------- the paint shader ----------
let gl = null, prog = null, texCity = null, texFilm = null, texMask = null, U = {};
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;varying vec2 v;
uniform sampler2D uCity,uFilm,uMask;uniform vec2 uRes,uFitO,uFitS;uniform float uSettle,uHand,uZoom,uRad,uPortrait,uT;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 kuw(vec2 uv){vec2 px=uRad/uRes;vec3 m0=vec3(0),m1=vec3(0),m2=vec3(0),m3=vec3(0),s0=vec3(0),s1=vec3(0),s2=vec3(0),s3=vec3(0);
 for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){vec3 c=texture2D(uCity,uv+vec2(float(i),float(j))*px).rgb;vec3 c2=c*c;
  if(i<=0&&j<=0){m0+=c;s0+=c2;} if(i>=0&&j<=0){m1+=c;s1+=c2;} if(i<=0&&j>=0){m2+=c;s2+=c2;} if(i>=0&&j>=0){m3+=c;s3+=c2;}}
 float k=1./16.;m0*=k;m1*=k;m2*=k;m3*=k;
 float v0=dot(s0*k-m0*m0,vec3(1)),v1=dot(s1*k-m1*m1,vec3(1)),v2=dot(s2*k-m2*m2,vec3(1)),v3=dot(s3*k-m3*m3,vec3(1));
 vec3 r=m0;float b=v0;if(v1<b){b=v1;r=m1;}if(v2<b){b=v2;r=m2;}if(v3<b){r=m3;}return r;}
vec3 grade(vec3 c){float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.45);c=(c-.5)*1.12+.5;c*=vec3(1.07,1.0,.9);c=mix(c,floor(c*12.+.5)/12.,.22);
 c=mix(c,c*vec3(1.02,.94,1.08)+vec3(.02,0,.05),smoothstep(.55,.15,l)*.5);return clamp(c,0.,1.);}
void main(){vec2 uv=v;vec2 cu=(uv-.5)/uZoom+.5;
 vec3 city=texture2D(uCity,cu).rgb;vec2 gp=gl_FragCoord.xy;
 float m=texture2D(uMask,uv).r;float grainN=n2(gp*.55)*.6+n2(gp*.13+7.)*.4;
 float fill=smoothstep(uSettle*1.15-.15,uSettle*1.15,grainN*.5+.25*n2(gp*.02));m=max(m,uSettle>0.?1.-fill:0.);
 vec2 fu=vec2((uv.x-uFitO.x)/uFitS.x,((1.-uv.y)-uFitO.y)/uFitS.y);vec3 fl=texture2D(uFilm,vec2(fu.x,1.-fu.y)).rgb;
 if(fu.x<0.||fu.x>1.||fu.y<0.||fu.y>1.)fl=vec3(.953,.937,.902);
 // each stroke carries the film's first frame in, so the new view arrives under the brush and nothing changes after it
 float wet=1.-uHand;
 float streak=n2(vec2(dot(gp,vec2(.7,.7))*.012,dot(gp,vec2(-.7,.7))*.16));vec3 paint=fl*(1.+(.14*streak-.08)*wet);
 float edge=smoothstep(.08,.45,m)*(1.-smoothstep(.45,.9,m));paint*=1.-.42*edge;
 vec3 col=mix(city,paint,smoothstep(.05,.6,m));
 float paper=n2(gp*.9)*.5+n2(gp*.21)*.5;col*=1.-.06*uSettle*wet*paper;
 gl_FragColor=vec4(col,1.);}`;
function initGL() {
  gl = glc.getContext('webgl', { premultipliedAlpha: false, antialias: false }); if (!gl) return false;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw 0; } catch (e) { console.warn('paint intro: shader', e && e.message || e); gl = null; return false; }
  gl.useProgram(prog); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  ['uCity', 'uFilm', 'uMask', 'uRes', 'uFitO', 'uFitS', 'uSettle', 'uHand', 'uZoom', 'uRad', 'uPortrait', 'uT'].forEach(k => { U[k] = gl.getUniformLocation(prog, k); });
  const mk = unit => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  texCity = mk(0); texFilm = mk(1); texMask = mk(2); gl.uniform1i(U.uCity, 0); gl.uniform1i(U.uFilm, 1); gl.uniform1i(U.uMask, 2);
  return true;
}
const up = (unit, tex, src, flip) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!flip); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); };

// ---------- the brush: three bristle strokes painted into a mask, and the brush itself drawn on top ----------
const strokes = [  // normalised screen coords (y down), timings in seconds
  { a: [-.18, .02], b: [1.18, .34], t0: .4, t1: .95 },
  { a: [1.18, .3], b: [-.18, .66], t0: 1.02, t1: 1.55 },
  { a: [-.18, .64], b: [1.18, 1.02], t0: 1.62, t1: 2.2 },
];
const BR = Array.from({ length: 64 }, (_, i) => ({ o: (i / 63 - .5) + (Math.random() - .5) * .02, w: .4 + Math.random() * 1.6, a: .35 + Math.random() * .65, lag: Math.random() * .06 }));
let mask = null, mx = null, drawnTo = [0, 0, 0];
const ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
const lerp2 = (A, B, k) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
function paintMask(t) {
  const W = mask.width, H = mask.height, wid = H * .5;
  strokes.forEach((s, si) => { const k = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0)))); if (k <= drawnTo[si]) return;
    const dir = [s.b[0] - s.a[0], s.b[1] - s.a[1]], L = Math.hypot(dir[0] * W, dir[1] * H), nx = -dir[1] * H / L, ny = dir[0] * W / L;
    const steps = Math.max(2, Math.ceil((k - drawnTo[si]) * 60));
    for (let q = 0; q < steps; q++) { const k0 = drawnTo[si] + (k - drawnTo[si]) * q / steps, k1 = drawnTo[si] + (k - drawnTo[si]) * (q + 1) / steps;
      BR.forEach(b => { const p0 = lerp2(s.a, s.b, Math.max(0, k0 - b.lag)), p1 = lerp2(s.a, s.b, Math.max(0, k1 - b.lag)); const off = b.o * wid * (1 + .08 * Math.sin(k1 * 9 + b.w));
        mx.strokeStyle = `rgba(255,255,255,${b.a})`; mx.lineWidth = b.w * wid / 22; mx.beginPath(); mx.moveTo(p0[0] * W + nx * off, p0[1] * H + ny * off); mx.lineTo(p1[0] * W + nx * off, p1[1] * H + ny * off); mx.stroke(); }); }
    drawnTo[si] = k; });
  // drips at the end of the last stroke
  if (t > 2.05) { const d = Math.min(1, (t - 2.05) / .6); mx.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const x = (.62 + i * .055) * W, y0 = (.9 + (i % 3) * .03) * H; mx.fillRect(x, y0, 2, d * (12 + (i * 37 % 23)) * H / 400); } }
}
function drawBrush(t) {
  const x = brc.getContext('2d'), W = brc.width, H = brc.height; x.clearRect(0, 0, W, H);
  let p = null, ang = 0, s0 = strokes[0];
  if (t < s0.t0) { const k = ease(t / s0.t0); p = lerp2([-.35, -.25], s0.a, k); ang = Math.atan2((s0.b[1] - s0.a[1]) * H, (s0.b[0] - s0.a[0]) * W); }
  else { const si = strokes.findIndex(s => t < s.t1 + .07); if (si < 0) { const s = strokes[2], k = ease(Math.min(1, (t - s.t1) / .45)); p = lerp2(s.b, [1.45, 1.3], k); ang = Math.atan2((s.b[1] - s.a[1]) * H, (s.b[0] - s.a[0]) * W); }
    else { const s = strokes[si]; const k = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0)))); p = lerp2(s.a, s.b, k); ang = Math.atan2((s.b[1] - s.a[1]) * H, (s.b[0] - s.a[0]) * W); } }
  if (!p || t > 2.8) return;
  const S = Math.min(W, H) * .5; x.save(); x.translate(p[0] * W, p[1] * H); x.rotate(ang + Math.PI);
  x.shadowColor = 'rgba(30,20,40,.35)'; x.shadowBlur = S * .08; x.shadowOffsetY = S * .04;
  // handle, ferrule, bristles (the tip leads the stroke)
  x.fillStyle = '#7a4a2a'; x.beginPath(); x.roundRect(S * .62, -S * .045, S * 1.1, S * .09, S * .045); x.fill();
  x.fillStyle = '#c9cdd4'; x.beginPath(); x.roundRect(S * .4, -S * .085, S * .25, S * .17, S * .02); x.fill();
  x.shadowColor = 'transparent';
  const g = x.createLinearGradient(0, 0, S * .42, 0); g.addColorStop(0, '#3f9fae'); g.addColorStop(.35, '#e8a35e'); g.addColorStop(1, '#3a2a20');
  x.fillStyle = g; x.beginPath(); x.moveTo(S * .42, -S * .085); x.quadraticCurveTo(S * .1, -S * .13, -S * .02, 0); x.quadraticCurveTo(S * .1, S * .13, S * .42, S * .085); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = Math.max(1, S * .004); for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(S * .4, i * S * .018); x.quadraticCurveTo(S * .15, i * S * .024, S * .02, i * S * .006); x.stroke(); }
  x.restore();
}

// ---------- the transition ----------
// iPhone Safari (window.__under, set in the page's head): the picture carries on behind the status bar and the toolbar
// as its own mirror image, so there are no solid bars. Two small canvases, drawn only while the film is up.
if (window.__under) {
  const u = window.__under, strips = [['t', u.SKY], ['b', u.SEA]].map(([k, h]) => { const c = document.createElement('canvas'); c.className = 'pi-strip ' + k; c.width = 1; film.appendChild(c); return { k, h, c, x: c.getContext('2d') }; });
  const paint = (src, sw, sh) => { if (!sw || !sh) return; const W = innerWidth, H = innerHeight, cover = POR || W > H, s = cover ? Math.max(W / sw, H / sh) : Math.min(W / sw, H / sh);
    for (const { k, h, c, x } of strips) {
      const w = Math.round(W / 2), ch = Math.round(h / 2); if (c.width !== w || c.height !== ch) { c.width = w; c.height = ch; }
      if (!cover) { x.fillStyle = '#f3efe6'; x.fillRect(0, 0, w, ch); continue; } // the picture is a strip in the middle: only its paper carries on
      const vw = W / s, vh = H / s, x0 = (sw - vw) / 2, y0 = (sh - vh) / 2, n = h / s;
      x.setTransform(1, 0, 0, -1, 0, ch); x.drawImage(src, x0, k === 't' ? y0 : y0 + vh - n, vw, n, 0, 0, w, ch); x.setTransform(1, 0, 0, 1, 0, 0);
      if (k === 'b' && scroller.classList.contains('on')) { x.fillStyle = 'rgba(6,18,40,.72)'; x.fillRect(0, 0, w, ch); } // .pi-shade, carried on
    } };
  let n = 0;
  const tick = () => {
    if (!film.classList.contains('on')) { n = 0; return; }
    if (n++ % 2 === 0) { const hd = film.querySelector('.sk-hd.on'); try { if (hd && hd.complete) paint(hd, hd.naturalWidth, hd.naturalHeight); else if (video.readyState >= 2) paint(video, video.videoWidth, video.videoHeight); } catch (e) { /* the next frame tries again */ } }
    requestAnimationFrame(tick);
  };
  new MutationObserver(() => { if (film.classList.contains('on') && !n) tick(); }).observe(film, { attributes: true, attributeFilter: ['class'] });
}
let busy = false, mode = 'site', t0 = 0, dur = 3.6, raf = 0, sfxDone = {};
function grabCity() {
  const cv = document.querySelector('canvas:not(.pi-gl):not(.pi-brush)'); if (!cv || !cv.width) return null;
  const c = document.createElement('canvas'); const sky = Math.round((window.__underSky || 0) * cv.width / innerWidth); // iPhone: the city canvas runs on above and below the screen; take only the part on it
  c.width = cv.width; c.height = sky ? Math.round(innerHeight * cv.width / innerWidth) : cv.height; const x = c.getContext('2d');
  // the city canvas is transparent where the page shows through: paint the page colour under it first
  let bg = 'transparent'; for (let e = cv.parentElement; e && /rgba\(0, 0, 0, 0\)|transparent/.test(bg); e = e.parentElement) bg = getComputedStyle(e).backgroundColor;
  if (sky || /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bg = document.querySelector('meta[name=theme-color]')?.content || '#dcebf7';
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  try { x.drawImage(cv, 0, -sky); } catch (e) { return null; } return c;
}
function size() { const r = small ? Math.min(devicePixelRatio || 1, 2) * .5 : Math.min(devicePixelRatio || 1, 1.5); glc.width = Math.round(innerWidth * r); glc.height = Math.round(innerHeight * r); brc.width = Math.round(innerWidth * Math.min(devicePixelRatio || 1, 2)); brc.height = Math.round(innerHeight * Math.min(devicePixelRatio || 1, 2)); }
// Wherever the visitor is in the city (title, a chapter, a building, exploring), first clear the page
// and fly the live camera to the film's first shot: low over the sea, the five islands in a row. The
// brush then paints the film over the very same view, whatever angle the click came from.
// SHOT: the film's frame-0 camera in the city's world units (fitted against film0.jpg at 16:9, fov 32).
const SHOT = { pos: [8, 88, 617], target: [8, 10, 0], fov: 32 };
// SHOT_P: the portrait film's frame-0 camera (vertical fov at 9:16), from the film render. null = use SHOT's maths.
// The film renders portrait from the same camera with a taller lens (71.87 deg vs 45 deg vertical in its own units), so
// in the city's fitted units it is SHOT's position with the vertical tangent scaled by the same ratio.
const SHOT_P = { pos: SHOT.pos, target: SHOT.target, fov: 53.29 };
function shotFor() {
  const W = innerWidth, H = innerHeight, A = W / H, FA = 16 / 9, t16 = Math.tan(SHOT.fov * Math.PI / 360);
  const pos = SHOT.pos.slice(), target = SHOT.target.slice(); let fov = SHOT.fov;
  if (POR && SHOT_P) return { pos: SHOT_P.pos.slice(), target: SHOT_P.target.slice(), fov: 2 * Math.atan(Math.tan(SHOT_P.fov * Math.PI / 360) * Math.min(1, (9 / 16) / A)) * 180 / Math.PI };
  if (H > W) { // portrait: the film is shown whole across the width, centred 34% down the spare space
    const th = t16 * FA, tv = th / A; fov = 2 * Math.atan(tv) * 180 / Math.PI;
    const vh = W / FA, dy = H / 2 - ((H - vh) * .34 + vh / 2), dist = Math.hypot(pos[0] - target[0], pos[1] - target[1], pos[2] - target[2]);
    target[1] -= dist * dy * 2 * tv / H; // tilt the aim down so the shot sits where the film is drawn, above centre
  } else if (A > FA) fov = 2 * Math.atan(t16 * FA / A) * 180 / Math.PI; // wider than 16:9: the film is cropped top and bottom
  return { pos, target, fov };
}
let back = null;
const q = id => document.getElementById(id);
function quiet() { const hr = q('btn-rock'); if (hr && hr.getAttribute('aria-pressed') === 'true') hr.click(); }
function start() {
  if (busy || mode !== 'site') return; if (canWalk()) return openWalk(); busy = true; mode = 'in';
  poster(); fetchFilm(); Snd.setOn(true); sndBtn(true); btn.classList.remove('on');
  // Safari lets a video play later from script only if it was started inside a tap or click: start it here, while this
  // click is still the user's (it has no film yet, so nothing shows; the promise just fails quietly once the film is set)
  { video.muted = true; const p = video.play(); if (p && p.catch) p.catch(() => {}); }
  // the homepage's own Rock on (Make the Call) stops so the film's sound and its walk song don't play over it
  quiet();
  const title = q('title'), modeB = q('btn-mode'), reset = q('btn-reset');
  const exploring = !!modeB && /story/i.test(modeB.textContent);
  back = title && !title.hidden ? 'title' : exploring ? null : 'story';
  document.documentElement.classList.add('pi-calm', 'pi-lock');
  if (modeB && !exploring) modeB.click(); // closes any card or chapter and frees the camera
  const cam = window.__piCam;
  if (cam) {
    let went = false; const go = () => { if (!went) { went = true; setTimeout(begin, 120); } };
    const s = shotFor(); cam.fly(s.pos, s.target, s.fov, reduce ? .3 : 1.7, go); setTimeout(go, 2600);
  } else { if (exploring && reset) reset.click(); setTimeout(begin, modeB || reset ? (reduce ? 400 : 1350) : 350); }
}
function begin() {
  const city = grabCity(); size();
  ov.classList.add('on'); ov.removeAttribute('aria-hidden'); document.documentElement.style.overflow = 'hidden';
  btn.classList.remove('on');
  if (reduce || !city || !initGL()) { film.classList.add('on'); glc.style.display = 'none'; brc.style.display = 'none'; return enterFilm(); }
  up(0, texCity, city, true); if (film0.complete && film0.naturalWidth) up(1, texFilm, film0, true); else film0.onload = () => up(1, texFilm, film0, true);
  mask = document.createElement('canvas'); mask.width = 480; mask.height = Math.round(480 * innerHeight / innerWidth); mx = mask.getContext('2d'); mx.fillStyle = '#000'; mx.fillRect(0, 0, mask.width, mask.height); mx.lineCap = 'round'; drawnTo = [0, 0, 0];
  glc.style.opacity = '0'; glc.style.display = brc.style.display = 'block';
  gl.viewport(0, 0, glc.width, glc.height); gl.uniform2f(U.uRes, glc.width, glc.height); { const W = innerWidth, H = innerHeight, fw = POR ? 720 : 1280, fh = POR ? 1280 : 720, por = H > W && !POR, sc = por ? Math.min(W / fw, H / fh) : Math.max(W / fw, H / fh), dw = fw * sc, dh = fh * sc; gl.uniform2f(U.uFitO, (W - dw) / 2 / W, (H - dh) * (por ? .34 : .5) / H); gl.uniform2f(U.uFitS, dw / W, dh / H); } gl.uniform1f(U.uRad, small ? 2.0 : 3.0);
  gl.uniform1f(U.uPortrait, innerHeight > innerWidth && !POR ? 1 : 0);
  const go = () => { t0 = performance.now(); sfxDone = {}; raf = requestAnimationFrame(tick); };
  if (film0.complete && film0.naturalWidth) go(); else film0.decode().then(() => { up(1, texFilm, film0, true); go(); }, go);
}
function tick() {
  const t = (performance.now() - t0) / 1000; const ac = Snd.ac;
  strokes.forEach((s, i) => { if (t >= s.t0 - .02 && !sfxDone[i]) { sfxDone[i] = 1; if (ac) swish(ac.currentTime, i % 2 ? -.7 : .7); } });
  if (t >= 2.2 && !sfxDone.hit) { sfxDone.hit = 1; if (ac) settleHit(ac.currentTime); }
  paintMask(t); up(2, texMask, mask, true);
  const settle = Math.min(1, Math.max(0, (t - 2.2) / .6)), hand = Math.min(1, Math.max(0, (t - 2.8) / .75));
  gl.uniform1f(U.uSettle, settle); gl.uniform1f(U.uHand, hand); gl.uniform1f(U.uZoom, 1); // the live view already matches the film's framing: no push-in gl.uniform1f(U.uT, t);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); drawBrush(t); glc.style.opacity = String(Math.min(1, t / .35));
  if (t < dur) { raf = requestAnimationFrame(tick); return; }
  film.classList.add('on'); enterFilm();
}
async function enterFilm() {
  if (!filmURL) { load.classList.add('on'); await fetchFilm(); load.classList.remove('on'); }
  if (video.src !== filmURL) {
    // iPhone Safari never fires loadeddata for a paused video it has not played: take whichever
    // readiness event comes first (or a timeout), then play-and-pause once so seeking draws frames.
    video.src = filmURL; video.load();
    await new Promise(r => { ['loadedmetadata', 'loadeddata', 'canplay', 'error'].forEach(e => video.addEventListener(e, r, { once: true })); setTimeout(r, 4000); });
    try { await video.play(); } catch (e) { /* muted inline play is allowed; if not, seeking still works on most browsers */ }
    video.pause();
  }
  video.currentTime = 0; scroller.scrollTop = 0;
  setTimeout(() => { glc.style.display = 'none'; brc.getContext('2d').clearRect(0, 0, brc.width, brc.height); }, 120);
  scroller.classList.add('on'); hud.classList.add('on'); mode = 'film'; busy = false; cur = -1; sm = 0; scrub();
  document.documentElement.classList.add('pi-film-on');   // the city under the film stops drawing (main.js), so the GPU is the film's
  cancelAnimationFrame(fraf); vel = 0; lastTgt = -1; lastPaint = 0; fraf = requestAnimationFrame(flowTick);
  // iPhone Safari can put a scroller back where it was once it turns visible again: hold it at the start for a
  // moment, until the visitor moves the film themselves
  { const until = performance.now() + 800; let moved = false; const mine = () => { moved = true; };
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(e => scroller.addEventListener(e, mine, { once: true, passive: true }));
    const hold = () => { if (moved || playing || hdir || mode !== 'film') return; if (scroller.scrollTop > 0) scroller.scrollTop = 0; if (performance.now() < until) requestAnimationFrame(hold); };
    requestAnimationFrame(hold); }
  if (innerHeight > innerWidth && !POR) { const vh = innerWidth * 9 / 16; hint.style.top = Math.round((innerHeight - vh) * .34 + vh + 44) + 'px'; } else hint.style.top = '';
  hint.classList.add('on'); scroller.focus({ preventScroll: true });
}
function restore() {
  document.documentElement.classList.remove('pi-calm', 'pi-lock'); window.__piCam?.restore();
  if (back === 'title') q('btn-home')?.click(); else if (back === 'story') q('btn-mode')?.click(); else q('btn-reset')?.click();
  back = null;
}
function leave() {
  if (busy) return; stop(); flowStop(); document.documentElement.classList.remove('pi-film-on'); Snd.setOn(false); hint.classList.remove('on'); hud.classList.remove('on'); scroller.classList.remove('on');
  ov.style.transition = 'opacity .5s'; ov.style.opacity = '0';
  setTimeout(() => { ov.classList.remove('on'); ov.style.opacity = ''; ov.style.transition = ''; ov.setAttribute('aria-hidden', 'true'); film.classList.remove('on'); document.documentElement.style.overflow = ''; mode = 'site'; rewind(); restore(); btn.classList.add('on'); btn.focus(); }, 500);
}
// 6 Dec (Manu: a reopened film sometimes started on its last frame): every close rewinds the film to frame 0
// and takes down the sky's sharp last-frame still, so nothing from the last visit can show on the next open
function rewind() {
  stop(); flowStop(); hdir = 0; cancelAnimationFrame(hraf); cancelAnimationFrame(graf); graf = 0;
  cur = -1; want = 0; tgt = 0; sm = 0; scroller.scrollTop = 0;
  try { video.currentTime = 0; } catch (e) { /* no film loaded yet */ }
  document.querySelector('.sk-hd')?.classList.remove('on'); document.documentElement.classList.remove('sk-on');
}
btn.addEventListener('click', start);

// ---------- the scroll-driven film ----------
const CH = [
  { from: 0, t: 'The islands rise', s: 'Each island lifts out of the sea with its buildings on it. Rock underneath, water and dirt pouring off.' },
  { from: 92, t: 'The seabed follows', s: 'Behind them the sea swells and the bedrock the islands broke from rises out, water sheeting off it.' },
  { from: 168, t: 'Homecoming', s: 'The islands fly back to the rock they came from and slam into place.' },
  { from: 252, t: 'Life spreads', s: 'Grass spreads out from every city, trees sprout behind it, buildings settle onto the ground and one road joins the cities in career order.' },
  { from: 374, t: 'Down to the road', s: 'Down to the first city, behind the traveller.' },
  { from: 420, t: 'The journey', s: 'College with a backpack, first jobs, the MBA in Lisbon with a summer at MIT Sloan in Boston, building now, then a suit for product and business roles. The day turns from sunrise to night as he goes, each city\'s number counts up as he arrives, and at each stop he slows to look while its sign folds into a paper bird, carrying that place\'s skills as tags, and joins the flock flying ahead.' },
  { from: 1735, t: 'The empty plot', s: 'At the end of the road the CV board rises on the empty plot, its lines drawn in ink and waiting.' },
  { from: 1821, t: 'Skills find their place', s: 'Each paper bird drops its skills into the strip, then lands on the board and unfolds into its own line of the CV.' },
  { from: 1876, t: 'The skill sky', s: 'Night falls and he looks up at the Skills island, which has hung in the sky since the last city. One skill lifts off on a thread of light and becomes a star, then the rest rise like lanterns, and the constellations light one by one: Tools, AI, Product, Technical. The faint stars are what he is learning next.' },
];
if (INS) { const at = CH.findIndex(h => h.from >= 1876); CH.forEach(h => { if (h.from >= 1876) h.from += INS; });
  CH.splice(at, 0, { from: 1876, t: 'Next stop: ' + NSV.word, s: 'The road runs on past the board to an empty plot. His skills turn up as the crew, each stop of the career pours one floor, and the ' + NSV.word + ' tower goes up.' }); }
const ct = $('.pi-ct'), cs = $('.pi-cs'), bar = $('.pi-bar'), hint = $('.pi-hint'); let chap = -1, cur = -1, want = 0, tgt = 0, sm = 0, graf = 0;
function frameAt() { const max = scroller.scrollHeight - scroller.clientHeight; const p = max > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / max)) : 0; return [Math.min(N - 1, Math.round(p * (N - 1))), p]; }
function scrub() {
  const [i, p] = frameAt(); bar.style.width = (p * 100).toFixed(2) + '%';
  let k = 0; CH.forEach((h, j) => { if (i >= h.from) k = j; }); if (k !== chap) { chap = k; ct.textContent = CH[k].t; cs.textContent = CH[k].s; }
  if (i > 3) hint.classList.remove('on');
  if (INS) video.classList.toggle('ns-up', i >= NSAT - 30 && i < NSAT + INS + 100);   // short landscape screens crop the film: keep the tower's crown in view while it goes up
  Snd.frame(i, k); tgt = i; track(); if (!graf && !flowOn) graf = requestAnimationFrame(glide);
}
// ease the shown frame toward the scroll position, so a flick of the wheel walks through the frames instead of jumping
function glide() { if (flowOn) { graf = 0; return; } const d = tgt - sm; sm = Math.abs(d) < .6 || reduce ? tgt : sm + d * .22; want = Math.round(sm); seek(); graf = sm !== tgt ? requestAnimationFrame(glide) : 0; }
function seek() { if (flowOn || video.seeking || want === cur || !video.duration) return; cur = want; video.currentTime = Math.min(video.duration - .001, (want + .5) / FPS); }
video.addEventListener('seeked', () => { lastSeek = performance.now(); seek(); });
// 7 Dec (Manu, Safari: the song played on but the picture stayed on one frame). Safari stops painting a paused video
// after a few hundred seeks in a row, while its clock keeps moving; the song (and Autoplay, and the hold buttons) moved
// the film forward by seeking every frame, so it froze about 15-20 s in. Now:
//  1 flow: steady forward motion plays the video at the motion's speed and only corrects drift (no seeks); scrubbing
//    with the wheel or a swipe still steps frame by frame.
//  2 a watchdog: if the video is being moved but has not painted for a second, it is reloaded where it was.
let vel = 0, lastTgt = -1, lastTs = 0, flowOn = false, flowSince = 0, flowNo = false, fraf = 0, lastSeek = 0, lastPaint = 0, lastKick = 0, reviving = false;
function track() { const now = performance.now(), dt = (now - lastTs) / 1000;
  if (lastTgt >= 0 && dt > 0) vel = dt > .25 ? 0 : vel + ((tgt - lastTgt) / dt - vel) * Math.min(1, dt * 5);
  lastTgt = tgt; lastTs = now; }
function painted() { lastPaint = performance.now(); video.requestVideoFrameCallback(painted); }
if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(painted);
function flowStop() { if (!flowOn) return; flowOn = false; video.pause(); video.playbackRate = 1; cur = -1; sm = Math.max(0, video.currentTime * FPS - .5); if (!graf) graf = requestAnimationFrame(glide); }
function revive() {
  lastKick = performance.now(); reviving = true; const t = video.currentTime, s = video.src; flowStop();
  video.src = s; video.load();
  const done = () => { reviving = false; try { video.currentTime = t; } catch (e) { /* not ready */ } cur = -1; lastPaint = performance.now(); };
  video.addEventListener('loadeddata', done, { once: true }); setTimeout(() => { if (reviving) done(); }, 3000);
}
function flowTick() {
  if (mode !== 'film') { flowStop(); fraf = 0; return; }
  const now = performance.now();
  if (now - lastTs > 180) vel = 0;
  const fwd = !reduce && !flowNo && !reviving && video.duration && vel > 9 && vel < 80 && tgt < N - 2;
  flowSince = fwd ? flowSince || now : 0;
  if (fwd && now - flowSince > 180) {
    const at = (tgt + .5) / FPS, drift = at - video.currentTime;
    if (!flowOn) {
      flowOn = true; cancelAnimationFrame(graf); graf = 0;
      if (Math.abs(drift) > .08) video.currentTime = at;
      const p = video.play(); if (p && p.catch) p.catch(() => { flowNo = true; flowStop(); });   // playing not allowed here: keep seeking
    } else if (Math.abs(drift) > .4 && !video.seeking) video.currentTime = at + .03;
    const r = Math.min(2.5, Math.max(.25, vel / FPS * (1 + Math.max(-.4, Math.min(.4, drift * .8)))));
    if (Math.abs(r - video.playbackRate) > .03) video.playbackRate = r;
    cur = -1; sm = tgt;
  } else flowStop();
  // watchdog (browsers with requestVideoFrameCallback): moving, visible, but nothing painted for a second
  if (lastPaint && !reviving && document.visibilityState === 'visible' && (flowOn || now - lastSeek < 300) && now - lastPaint > 1000 && now - lastKick > 4000) revive();
  fraf = requestAnimationFrame(flowTick);
}
scroller.addEventListener('scroll', () => requestAnimationFrame(scrub), { passive: true });
let playing = false, praf = 0, plast = 0; const pb = $('.pi-play');
function stop() { playing = false; cancelAnimationFrame(praf); pb.setAttribute('aria-pressed', 'false'); }
function step(t) { if (!playing) return; const max = scroller.scrollHeight - scroller.clientHeight; const dt = plast ? (t - plast) / 1000 : 0; plast = t;
  const ny = Math.min(max, scroller.scrollTop + max / 120 * dt); scroller.scrollTop = ny; if (ny >= max) return stop(); praf = requestAnimationFrame(step); }
function play() { const max = scroller.scrollHeight - scroller.clientHeight; if (scroller.scrollTop >= max - 2) scroller.scrollTop = 0; playing = true; plast = 0; pb.setAttribute('aria-pressed', 'true'); praf = requestAnimationFrame(step); }
pb.addEventListener('click', () => (playing ? stop() : play()));
$('.pi-top').addEventListener('click', () => { stop(); scroller.scrollTop = 0; });
$('.pi-back').addEventListener('click', leave);
const sb = $('.pi-snd'); function sndBtn(v) { sb.setAttribute('aria-pressed', String(v)); sb.setAttribute('aria-label', v ? 'Sound on: turn the film sound off' : 'Sound off: turn the film sound on'); }
sb.addEventListener('click', () => { Snd.setOn(!Snd.on); sndBtn(Snd.on); });
// a swipe or the wheel takes over from Autoplay; a tap on one of the film's own buttons (sound, restart...) does not
['wheel', 'touchstart'].forEach(e => scroller.addEventListener(e, (ev) => { if (playing && !ev.target.closest?.('button')) stop(); }, { passive: true }));
if (matchMedia('(pointer:coarse)').matches) hint.querySelector('span').textContent = 'Swipe up, or hold to walk';
// Phones: hold a button to walk forward or back, at the film's own speed.
let hdir = 0, hraf = 0, hlast = 0;
function holdStep(t) { if (!hdir) return; const max = scroller.scrollHeight - scroller.clientHeight, dt = hlast ? Math.min(.1, (t - hlast) / 1000) : 0; hlast = t;
  scroller.scrollTop = Math.max(0, Math.min(max, scroller.scrollTop + hdir * max / (N / FPS) * dt)); hraf = requestAnimationFrame(holdStep); }
document.querySelectorAll('.pi-hold button[data-d]').forEach(b => {
  const go = e => { e.preventDefault(); if (playing) stop(); try { b.setPointerCapture(e.pointerId); } catch (_) { /* synthetic or already released */ } b.classList.add('on'); hdir = +b.dataset.d; hlast = 0; cancelAnimationFrame(hraf); hraf = requestAnimationFrame(holdStep); };
  const end = () => { if (!b.classList.contains('on')) return; b.classList.remove('on'); hdir = 0; cancelAnimationFrame(hraf); };
  b.addEventListener('pointerdown', go); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(e => b.addEventListener(e, end));
  b.addEventListener('contextmenu', e => e.preventDefault());
});
// While the intro is up, a sideways trackpad swipe must not become the browser's Back (which left the
// film for the site): swallow sideways wheel, and send it down the road instead.
addEventListener('wheel', e => {
  if (mode === 'site' || mode === 'walk') return;
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); if (mode === 'film') scroller.scrollTop += e.deltaX; }
  else if (mode !== 'film') e.preventDefault(); // during the brush nothing underneath should move
}, { passive: false, capture: true });
addEventListener('keydown', e => { if (mode !== 'film') return; if (e.key === 'Escape') leave(); else if (playing && e.key !== 'Tab') stop(); });
addEventListener('resize', () => { if (mode === 'film') scrub(); });
})();
