const C=`
html.next #btn-ai, html.next #btn-call, html.next #btn-mode, html.next #btn-buildings, html.next #lookin { display: none !important; }
html.next body:not(.exploring) .era { opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; }
#nx-more { position: relative; display: inline-flex; }
#nx-more > button { display: inline-flex; align-items: center; gap: 6px; }
#nx-more > button .dots { font-size: 15px; letter-spacing: 1px; line-height: 1; }
#nx-menu { position: absolute; right: 0; top: calc(100% + 8px); min-width: 236px; padding: 6px; border-radius: 18px; z-index: 60;
  background: rgba(255, 255, 255, .94); color: #1d1d1f; box-shadow: 0 18px 44px rgba(10, 30, 60, .24), inset 0 0 0 1px rgba(0, 0, 0, .05);
  -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); opacity: 0; translate: 0 -6px; visibility: hidden;
  transition: opacity .18s ease, translate .18s ease, visibility 0s linear .18s; }
#nx-more.open #nx-menu { opacity: 1; translate: 0 0; visibility: visible; transition: opacity .18s ease, translate .18s ease, visibility 0s; }
#nx-menu button { all: unset; box-sizing: border-box; display: flex; width: 100%; align-items: center; gap: 12px; min-height: 46px; padding: 0 12px;
  border-radius: 12px; cursor: pointer; font: 500 15px/1.2 -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif; }
#nx-menu button:hover, #nx-menu button:focus-visible { background: rgba(0, 0, 0, .055); }
#nx-menu button i { width: 22px; text-align: center; font-style: normal; }
#nx-menu button small { margin-left: auto; font-size: 12px; opacity: .55; }
#nx-menu button[aria-pressed="true"] small::after { content: "On"; }
html.rock #nx-menu { background: rgba(28, 22, 40, .94); color: #fff; }
/* the M badge says where it goes once you've left the opening screen */
#btn-home .home-cue { display: none; align-items: center; gap: 4px; margin-left: 2px; padding: 0 10px 0 2px; font: 600 14px/1 -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif; white-space: nowrap; }
html.next body:not(.title-mode) #btn-home .home-cue { display: inline-flex; }
html.next body:not(.title-mode) #btn-home .brand-text { display: none; }
@media (max-width: 400px) { html.next #topbar .actions { gap: 4px; } html.next #topbar .actions .ghost, html.next #topbar .actions .primary { padding-inline: 9px; }
  html.next #btn-home .home-cue { padding-right: 6px; font-size: 13px; } }
@media (max-width: 600px) { #nx-menu { position: fixed; top: calc(58px + env(safe-area-inset-top, 0px)); right: 8px; } }
@media (max-width: 340px) { html.next #btn-home .hc-t { display: none; } }
/* building to building in the card: the new card slides in from the side you're heading */
@keyframes nx-card-r { from { opacity: 0; translate: 28px 0; filter: blur(4px); } to { opacity: 1; translate: 0 0; filter: none; } }
@keyframes nx-card-l { from { opacity: 0; translate: -28px 0; filter: blur(4px); } to { opacity: 1; translate: 0 0; filter: none; } }
html.next #panel-body.nx-step-r > * { animation: nx-card-r .42s cubic-bezier(.2, .8, .2, 1) both; }
html.next #panel-body.nx-step-l > * { animation: nx-card-l .42s cubic-bezier(.2, .8, .2, 1) both; }
html.next #panel-body.nx-step-r > :nth-child(2), html.next #panel-body.nx-step-l > :nth-child(2) { animation-delay: .04s; }
html.next #panel-body.nx-step-r > :nth-child(n+3), html.next #panel-body.nx-step-l > :nth-child(n+3) { animation-delay: .08s; }
@media (prefers-reduced-motion: reduce) { html.next #panel-body[class*="nx-step"] > * { animation: none; } }
/* chapter card tools */
.story-tools { display: flex; gap: 8px; flex-wrap: wrap; margin: 12px 0 4px; }
.story-tools button { display: inline-flex; align-items: center; gap: 7px; min-height: 40px; padding: 0 14px; border-radius: 999px; cursor: pointer;
  border: 1px solid rgba(29, 29, 31, .14); background: rgba(255, 255, 255, .72); color: #1d1d1f; font: 600 14px/1 -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif; }
.story-tools button:hover { background: #fff; }
.story-tools button[aria-pressed="true"] { background: #1d1d1f; color: #fff; border-color: #1d1d1f; }
.story-tools button:disabled { opacity: .55; cursor: default; }
html.rock .story-tools button { background: rgba(255, 255, 255, .06); border-color: rgba(255, 255, 255, .14); color: inherit; }
/* laptops: the chapter card never lets Back / Next fall off its bottom edge; short screens get a tighter card */
@media (min-width: 861px) {
  html.next .story-col { justify-content: safe center; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; }
  html.next .story-col::-webkit-scrollbar { display: none; }
}
@media (min-width: 861px) and (max-height: 940px) {
  html.next .story-col { padding-top: 28px; padding-bottom: 22px; }
  html.next #story h2 { font-size: clamp(34px, 3.3vw, 46px); margin: 8px 0 10px; }
  html.next .story-lede { font-size: 17px; margin-bottom: 12px; }
  html.next .story-points { margin-bottom: 14px; }
  html.next .story-points li { font-size: 15px; padding: 8px 0; }
  html.next .story-tools { margin: 8px 0 0; }
  html.next .story-tools button { min-height: 36px; }
  html.next .story-nav { margin-top: 12px; }
}
@media (max-width: 860px) { .story-tools { margin: 2px 0 10px; } .story-tools button { min-height: 38px; font-size: 13.5px; } }
`;function T({islands:o,isPhone:h}){document.head.append(Object.assign(document.createElement("style"),{textContent:C}));const s=t=>document.getElementById(t),y=s("btn-ai"),S=s("btn-call"),A=s("btn-mode"),f=s("btn-buildings"),g=s("btn-claim"),c=s("btn-home");c&&!c.querySelector(".home-cue")&&(c.append(Object.assign(document.createElement("span"),{className:"home-cue",innerHTML:'<span aria-hidden="true">‹</span><span class="hc-t">Start</span>'})),c.setAttribute("aria-label","Back to the start"));const i=document.createElement("div");i.id="nx-more";const e=document.createElement("button");e.type="button",e.className="ghost",e.id="btn-more",e.setAttribute("aria-haspopup","true"),e.setAttribute("aria-expanded","false"),e.setAttribute("aria-controls","nx-menu");const m=document.createElement("div");m.id="nx-menu",m.setAttribute("role","menu");const x=(t,r,b,I="")=>{const a=document.createElement("button");return a.type="button",a.setAttribute("role","menuitem"),a.innerHTML=`<i aria-hidden="true">${t}</i><span></span>${I}`,a.querySelector("span").textContent=r,a.addEventListener("click",()=>{l(),b?.click()}),m.append(a),a},M=x("✦","Show AI work",y,"<small></small>");x("🎯","Make the call",S);const k=x("🧭","Explore freely",A),q=x("📋","Buildings",f,"<small></small>");i.append(e,m),g.parentNode.insertBefore(i,g);const v=()=>{e.innerHTML=h()?'<span class="dots" aria-hidden="true">•••</span><span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">More</span>':'More <span aria-hidden="true">▾</span>'};v(),addEventListener("resize",v);function z(){M.setAttribute("aria-pressed",y?.getAttribute("aria-pressed")||"false");const t=document.body.classList.contains("exploring");k.querySelector("i").textContent=t?"📖":"🧭",k.querySelector("span").textContent=t?"Back to the story":"Explore freely";const r=(f?.textContent||"").match(/(\d+)\s*of\s*(\d+)/);q.querySelector("small").textContent=r?`${r[1]} of ${r[2]} seen`:""}function B(){z(),i.classList.add("open"),e.setAttribute("aria-expanded","true")}function l(){i.classList.remove("open"),e.setAttribute("aria-expanded","false")}if(e.addEventListener("click",t=>{t.stopPropagation(),i.classList.contains("open")?l():B()}),addEventListener("pointerdown",t=>{i.contains(t.target)||l()},!0),addEventListener("keydown",t=>{t.key==="Escape"&&i.classList.contains("open")&&(l(),e.focus())}),window.__look)return{close:l};const w=document.querySelector("#story .story-col")||document.querySelector("#story");let n=null,p,d;function u(){if(!n)return;const t=o.looking;p.setAttribute("aria-pressed",String(t)),p.innerHTML=t?'<span aria-hidden="true">✕</span> Put it back':'<span aria-hidden="true">◫</span> Look inside',d.disabled=o.building,d.innerHTML=o.building?'<span aria-hidden="true">🏗</span> Building…':'<span aria-hidden="true">🏗</span> Watch it get built'}function L(){const t=document.querySelector("#story .story-col");if(!t||t.querySelector(".story-tools")||t.querySelector(".story-actions"))return;n=document.createElement("div"),n.className="story-tools",n.setAttribute("role","group"),n.setAttribute("aria-label","This island"),p=document.createElement("button"),p.type="button",d=document.createElement("button"),d.type="button",p.addEventListener("click",()=>{o.lookInside(!o.looking),u()}),d.addEventListener("click",()=>{o.replay()&&u()}),n.append(p,d);const r=t.querySelector(".story-stops"),b=t.querySelector(".story-nav");h()&&r?r.after(n):b?t.insertBefore(n,b):t.append(n),u()}w&&new MutationObserver(L).observe(w,{childList:!0,subtree:!1}),L();let E="";return setInterval(()=>{if(!n?.isConnected)return;const t=`${o.looking}|${o.building}`;t!==E&&(E=t,u())},250),{close:l}}export{T as createNextUI};
