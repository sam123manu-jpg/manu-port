#!/usr/bin/env python3
"""/usr/bin/python3.12 safari.py <happy folder> [phone|laptop] [languages]   Opens the main pages and pop-ups in WebKit, the engine of Safari. NOT a real iPhone: it says nothing about speed, touch, Face ID or Safari's bars.
Needs: apt-get install -y libwebkit2gtk-4.1-0 gir1.2-webkit2-4.1 xvfb python3-gi   (gate.sh does it). Start it with screen.sh."""
import gi,sys,os,json,threading,time,mimetypes,functools
gi.require_version('Gtk','3.0');gi.require_version('WebKit2','4.1')
from gi.repository import Gtk,WebKit2,GLib
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
os.environ['WEBKIT_DISABLE_DMABUF_RENDERER']='1'
ROOT=os.path.abspath(sys.argv[1]);DEV=sys.argv[2] if len(sys.argv)>2 else 'phone';LG=(sys.argv[3] if len(sys.argv)>3 else 'en,ar,hi,es,pt,br,de,fr').split(',')
mimetypes.add_type('image/webp','.webp');mimetypes.add_type('font/woff2','.woff2');miss=set()
class H(SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a):pass
    def translate_path(s,p):
        f=super().translate_path(p);return f+'.html' if not os.path.splitext(f)[1] and os.path.exists(f+'.html') else f
    def send_error(s,c,*a,**k):
        if c==404:miss.add(s.path.split('?')[0])
        return super().send_error(c,*a,**k)
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT));srv.daemon_threads=True;threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/'
INI='''if(window.top===window){window.__er=[];addEventListener('error',e=>{if(e.message&&!/^ResizeObserver loop/.test(e.message)/* a harmless note of the browser */)__er.push(String(e.message).slice(0,140))});addEventListener('unhandledrejection',e=>{const m=String(e.reason&&e.reason.message||e.reason);if(!/play|abort|fetch|load failed|network|user gesture|not allowed/i.test(m))__er.push('promise: '+m.slice(0,140))});
try{const l=%s;for(const k in l)if(localStorage.getItem(k)===null)localStorage.setItem(k,l[k]);localStorage.setItem('happy.lang',JSON.stringify('LANG'))}catch(e){}}'''%json.dumps({'ld-last':'1','happy.fvs':'"done"','happy.wake':'{"old":1}','happy.pet.tip':'3','happy.pet.did':'1','happy.emh.hint':'1','happy.xmas.card':'"seen"'})
SEE='''const o=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){const s=t.data.replace(/\\s+/g,' ').trim();if(!s)continue;const e=t.parentElement;if(!e||/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(e.tagName)||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;const g=document.createRange();g.selectNode(t);const b=g.getBoundingClientRect();if(b.width<1||b.bottom<0||b.top>innerHeight||b.right<0||b.left>innerWidth)continue;o.push(s)}
if(window.happyMeadow&&happyMeadow.on)for(const e of document.querySelectorAll('#mdw .m-hot'))if(e.checkVisibility({visibilityProperty:true}))o.push(e.getAttribute('aria-label')||'');
const H=document.documentElement;return JSON.stringify({n:o.join('').length,over:Math.max(H.scrollWidth,document.body.scrollWidth)-innerWidth,lang:H.lang,dir:H.dir||'ltr',er:window.__er.splice(0),ok:SEL?(e=>!!e&&e.checkVisibility({visibilityProperty:true}))(document.querySelector(SEL)):true})'''
PAGES=['news','slow','simple','feedfix','movies','read','onestep','habits','learn'];POP={'ember':('happyEmber.openSheet()','#embSh.emb-on'),'jar':('happyJar.open()','#jarSh.jar-on'),'find':('happyFind.open()','#fndIn'),'help':('happyHelp.open()',''),'kept':('happyKeep.open()','.kep-sh.on'),'reader':("happyReader.open('willows')",'')}
bad=[];n=[0]
UA={'phone':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1','laptop':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15'}[DEV]
def run(v,w,l,done):
    dead=[False];v.connect('web-process-terminated',lambda *a:dead.__setitem__(0,True))
    def js(c,sec=20):
        ev=threading.Event();r=[]
        def fin(v,x):
            try:r.append(v.call_async_javascript_function_finish(x).to_string())
            except Exception as e:r.append('ERR '+str(e))
            ev.set()
        GLib.idle_add(lambda:v.call_async_javascript_function(c,-1,None,None,None,None,fin) and False);ev.wait(sec);return r[0] if r else 'TIMEOUT'
    def say(k,m):bad.append(f'{l} {DEV} {k}: {m}');print(f'BAD  Safari engine, {l} {DEV} {k}: {m}',flush=True)
    def look(k,sel='',small=20):
        for i in range(3):
            r=js(SEE.replace('SEL',json.dumps(sel) if sel else "''"))
            if dead[0]:say(k,'the page crashed');return False
            if not r.startswith('{'):
                if i==2:say(k,r[:160]);return True
                time.sleep(1);continue
            d=json.loads(r);
            for e in d['er']:say(k,'error in the code: '+e)
            if (d['n']>=small and d['ok']) or i==2:break
            time.sleep(1)
        n[0]+=1
        if d['n']<small:say(k,f"almost no words on the screen ({d['n']} letters)")
        if not d['ok']:say(k,'does not come up')
        if d['over']>1:say(k,f"slides sideways by {d['over']} px")
        if (l=='ar')!=(d['dir']=='rtl'):say(k,'reading direction is '+d['dir'])
        return True
    def go():
        try:
            for i in range(60):
                time.sleep(.5)
                if dead[0]:return say('start','the page crashed')
                if js("return !!(document.readyState==='complete'&&window.happyFind&&window.happyEmber&&window.happyKeep&&window.happyAcc)")=='true':break
            else:return say('start','not ready after 30 seconds: '+js('return JSON.stringify(window.__er)'))
            time.sleep(1.5)
            if not look('home'):return
            for k in PAGES:
                js(f"location.hash='{k}'");time.sleep(.8)
                if not look(k,'#'+k):return
            js("location.hash='read'");time.sleep(.4)
            for k,(c,s) in (POP.items() if l in('en','ar') else list(POP.items())[:3]):
                js(c);time.sleep(1)
                if not look(k,s):return
                js('history.back()');time.sleep(.6)
        finally:GLib.idle_add(done)
    threading.Thread(target=go,daemon=True).start()
# the finished windows stay in this list: when the worker thread was the last to let go of one, WebKit stopped the whole test (about 1 run in 10, 25 Dec)
keep=[]
def nxt(i=0,old=None):
    if old:old.destroy()
    if i>=len(LG):Gtk.main_quit();return
    l=LG[i];cx=WebKit2.WebContext.new_ephemeral();u=WebKit2.UserContentManager();u.add_script(WebKit2.UserScript(INI.replace('LANG',l),WebKit2.UserContentInjectedFrames.TOP_FRAME,WebKit2.UserScriptInjectionTime.START,None,None))
    s=WebKit2.Settings();s.set_enable_webgl(False);s.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.NEVER);s.set_user_agent(UA)
    v=WebKit2.WebView(web_context=cx,user_content_manager=u,settings=s);v.set_is_muted(True);w=Gtk.Window();w.set_decorated(False);w.set_default_size(*({'phone':(393,659),'laptop':(1280,760)}[DEV]));w.add(v);keep.append((v,w,cx,u,s));w.show_all();v.load_uri(U+('' if l=='en' else l));run(v,w,l,lambda:nxt(i+1,w) and False)
nxt();Gtk.main()
for m in sorted(miss):
    if m!='/favicon.ico':bad.append(m);print('BAD  Safari engine: missing file '+m)
print(f'{len(bad)} BAD in Safari\'s engine' if bad else f"Safari's engine opens every page ({n[0]} screens, {DEV})",flush=True);os._exit(1 if bad else 0)
