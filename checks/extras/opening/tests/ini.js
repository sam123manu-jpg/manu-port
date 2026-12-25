if(!window.__ini&&window.top===window){window.__ini=1;try{if(!window.__keep&&!sessionStorage.__keep){localStorage.clear();sessionStorage.clear();const l=__LS__;for(const k in l)localStorage.setItem(k,l[k])}}catch(e){}
 const A=window.__a={raf:0,to:0,iv:0,mo:0,cv:new Set(),im:new Set(),ac:new Set(),gl:0,url:0,lt:[],mode:0,err:[]};
 addEventListener('error',e=>A.err.push(String(e.message).slice(0,160)));
 const r=window.requestAnimationFrame.bind(window);A.src={};window.requestAnimationFrame=f=>{A.raf++;if(A.mode){const k=(new Error().stack||'').split('\n').slice(1,4).map(x=>x.replace(/.*?(\d+:\d+).*/,'$1')).join('<');A.src[k]=(A.src[k]||0)+1}return r(f)};
 const MO=window.MutationObserver;window.MutationObserver=function(cb){return new MO((l,o)=>{A.mo++;return cb(l,o)})};window.MutationObserver.prototype=MO.prototype;
 const ce=Document.prototype.createElement;Document.prototype.createElement=function(n,...a){const e=ce.call(this,n,...a);if(/^canvas$/i.test(n))A.cv.add(new WeakRef(e));return e};
 const gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){A.cv.add(new WeakRef(this));const c=gc.call(this,t,...a);if(c&&/webgl/.test(t)&&!this.__g){this.__g=1;A.gl++}return c};
 const I=window.Image;window.Image=function(...a){const e=new I(...a);A.im.add(new WeakRef(e));return e};window.Image.prototype=I.prototype;
 const cu=URL.createObjectURL,ru=URL.revokeObjectURL;URL.createObjectURL=x=>{A.url++;return cu.call(URL,x)};URL.revokeObjectURL=x=>{A.url--;return ru.call(URL,x)};
 for(const n of ['AudioContext','webkitAudioContext'])if(window[n]){const C=window[n];window[n]=function(...a){const c=new C(...a);A.ac.add(new WeakRef(c));return c};window[n].prototype=C.prototype}
 try{new PerformanceObserver(l=>l.getEntries().forEach(e=>A.lt.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask',buffered:true})}catch(e){}
}
