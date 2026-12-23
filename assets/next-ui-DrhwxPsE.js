const T=`
html.next #btn-ai, html.next #btn-call, html.next #btn-mode, html.next #btn-buildings, html.next #lookin { display: none !important; }
html.next body:not(.exploring) .era { opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; }
#nx-more { display: inline-flex; }
#nx-more > button { display: inline-flex; align-items: center; gap: 6px; }
#nx-more > button .dots { font-size: 15px; letter-spacing: 1px; line-height: 1; }
/* on <body>, like the contact card (next.js): from inside #app it would open below the opening words, "Long day?" and an open story */
#nx-menu { position: fixed; right: var(--right, 8px); top: var(--top, 58px); min-width: 236px; padding: 6px; border-radius: 18px; z-index: 62;
  background: rgba(255, 255, 255, .94); color: #1d1d1f; box-shadow: 0 18px 44px rgba(10, 30, 60, .24), inset 0 0 0 1px rgba(0, 0, 0, .05);
  -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); opacity: 0; translate: 0 -6px; visibility: hidden;
  transition: opacity .18s ease, translate .18s ease, visibility 0s linear .18s; }
#nx-menu.open { opacity: 1; translate: 0 0; visibility: visible; transition: opacity .18s ease, translate .18s ease, visibility 0s; }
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
@media (max-width: 600px) { #nx-menu { right: 8px; } } /* phones: in line with the header's right end */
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
`;function $({islands:a,isPhone:y}){document.head.append(Object.assign(document.createElement("style"),{textContent:T}));const p=t=>document.getElementById(t),f=p("btn-ai"),z=p("btn-call"),B=p("btn-mode"),g=p("btn-buildings"),k=p("btn-claim"),u=p("btn-home");u&&!u.querySelector(".home-cue")&&(u.append(Object.assign(document.createElement("span"),{className:"home-cue",innerHTML:'<span aria-hidden="true">‹</span><span class="hc-t">Start</span>'})),u.setAttribute("aria-label","Back to the start"));const m=document.createElement("div");m.id="nx-more";const e=document.createElement("button");e.type="button",e.className="ghost",e.id="btn-more",e.setAttribute("aria-haspopup","true"),e.setAttribute("aria-expanded","false"),e.setAttribute("aria-controls","nx-menu");const o=document.createElement("div");o.id="nx-menu",o.setAttribute("role","menu");const x=(t,n,l,h="")=>{const r=document.createElement("button");return r.type="button",r.setAttribute("role","menuitem"),r.innerHTML=`<i aria-hidden="true">${t}</i><span></span>${h}`,r.querySelector("span").textContent=n,r.addEventListener("click",()=>{s(),l?.click()}),o.append(r),r},v=x("✦","Show AI work",f,"<small></small>");x("🎯","Make the call",z);const w=x("🧭","Explore freely",B),q=x("📋","Buildings",g,"<small></small>");m.append(e),document.body.append(o),k.parentNode.insertBefore(m,k);const E=()=>{e.innerHTML=y()?'<span class="dots" aria-hidden="true">•••</span><span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">More</span>':'More <span aria-hidden="true">▾</span>'};E(),addEventListener("resize",E);function I(){v.setAttribute("aria-pressed",f?.getAttribute("aria-pressed")||"false");const t=document.body.classList.contains("exploring");w.querySelector("i").textContent=t?"📖":"🧭",w.querySelector("span").textContent=t?"Back to the story":"Explore freely";const n=(g?.textContent||"").match(/(\d+)\s*of\s*(\d+)/);q.querySelector("small").textContent=n?`${n[1]} of ${n[2]} seen`:""}const L=()=>o.classList.contains("open");function C(){I();const t=m.getBoundingClientRect();o.style.setProperty("--right",`${document.documentElement.clientWidth-t.right}px`),o.style.setProperty("--top",`${t.bottom+8}px`),o.classList.add("open"),e.setAttribute("aria-expanded","true")}function s(){o.classList.remove("open"),e.setAttribute("aria-expanded","false")}if(e.addEventListener("click",t=>{if(t.stopPropagation(),L())return s();C(),t.detail||v.focus()}),addEventListener("pointerdown",t=>{!m.contains(t.target)&&!o.contains(t.target)&&s()},!0),addEventListener("resize",s),addEventListener("keydown",t=>{if(!L())return;const n=[...o.children],l=n.indexOf(document.activeElement),h=r=>n.at(r%n.length).focus();if(t.key==="ArrowDown"||t.key==="Tab"&&l<0)h(l+1);else if(t.key==="ArrowUp")h(Math.max(l,0)-1);else if(t.key==="Escape")s(),e.focus();else{t.key==="Tab"&&(s(),e.focus());return}t.preventDefault(),t.stopImmediatePropagation()},!0),window.__look)return{close:s};const S=document.querySelector("#story .story-col")||document.querySelector("#story");let i=null,d,c;function b(){if(!i)return;const t=a.looking;d.setAttribute("aria-pressed",String(t)),d.innerHTML=t?'<span aria-hidden="true">✕</span> Put it back':'<span aria-hidden="true">◫</span> Look inside',c.disabled=a.building,c.innerHTML=a.building?'<span aria-hidden="true">🏗</span> Building…':'<span aria-hidden="true">🏗</span> Watch it get built'}function A(){const t=document.querySelector("#story .story-col");if(!t||t.querySelector(".story-tools")||t.querySelector(".story-actions"))return;i=document.createElement("div"),i.className="story-tools",i.setAttribute("role","group"),i.setAttribute("aria-label","This island"),d=document.createElement("button"),d.type="button",c=document.createElement("button"),c.type="button",d.addEventListener("click",()=>{a.lookInside(!a.looking),b()}),c.addEventListener("click",()=>{a.replay()&&b()}),i.append(d,c);const n=t.querySelector(".story-stops"),l=t.querySelector(".story-nav");y()&&n?n.after(i):l?t.insertBefore(i,l):t.append(i),b()}S&&new MutationObserver(A).observe(S,{childList:!0,subtree:!1}),A();let M="";return setInterval(()=>{if(!i?.isConnected)return;const t=`${a.looking}|${a.building}`;t!==M&&(M=t,b())},250),{close:s}}export{$ as createNextUI};
