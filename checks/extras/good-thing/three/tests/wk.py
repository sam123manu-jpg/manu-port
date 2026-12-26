import gi,sys,json,threading,functools,os
gi.require_version('Gtk','3.0');gi.require_version('WebKit2','4.1')
from gi.repository import Gtk,WebKit2,GLib
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
os.environ['WEBKIT_DISABLE_DMABUF_RENDERER']='1'
class H(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=sys.argv[1]));threading.Thread(target=srv.serve_forever,daemon=True).start()
w,h,name,hour=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]
D=f"const D=Date,o=D.parse('2026-12-26T{hour}:10:00Z')-D.now();window.Date=class extends D{{constructor(...a){{a.length?super(...a):super(D.now()+o)}}static now(){{return D.now()+o}}}};"
LS={'ld-last':'1','happy.fvs':'done','happy.wake':'{"old":1}','happy.pet.tip':'3','happy.pet.did':'1','happy.emh.hint':'1','happy.xmas.card':'1','happy.cnt.off':'1','happy.lang':'"en"','happy.tonight':'{"d":"2026-12-26","id":"book:gift"}'}
m=WebKit2.UserContentManager();m.add_script(WebKit2.UserScript.new("if(top===window){window.__e=[];addEventListener('error',e=>__e.push(e.message));"+D+"const l="+json.dumps(LS)+";for(const k in l)localStorage.setItem(k,l[k])}",0,0,None,None))
v=WebKit2.WebView.new_with_user_content_manager(m)
s=v.get_settings();s.set_user_agent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1' if w<761 else 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15')
W=Gtk.Window();W.set_decorated(False);W.move(0,0);W.set_default_size(w,h);v.set_size_request(w,h);W.add(v);W.show_all()
def snap(n,nx):
    import subprocess;subprocess.run(['import','-window','root','-crop',f'{w}x{h}+0+0','+repage',f'/root/c/o/wk-{name}{n}.png']);nx()
def js(c,nx):
    def d(o,r):
        try:print(name,o.evaluate_javascript_finish(r).to_string())
        except Exception as e:print(name,'ERR',e)
        nx()
    v.evaluate_javascript(c,-1,None,None,None,d)
def later(ms,f):GLib.timeout_add(ms,lambda:(f(),False)[1])
def s1():snap(1,lambda:js("document.querySelector('.gdt-c').click();'line: '+document.querySelector('#ldQ').innerText",lambda:later(2200,s2)))
def s2():snap(2,lambda:js("const o=!!document.querySelector('.xpc');document.querySelector('.xpc-go').click();'postcard opens '+o",lambda:later(1800,s3)))
def s3():js("const c=!document.querySelector('.xpc');document.querySelector('.gdt-t').click();'closes '+c",lambda:later(1800,s4))
def s4():snap(3,lambda:js("const r=document.getElementById('tntCard').getBoundingClientRect();'book card at '+Math.round(r.top)+' errors '+JSON.stringify(__e)",Gtk.main_quit))
v.load_uri(f'http://127.0.0.1:{srv.server_port}/index.html');later(9000,s1);later(40000,Gtk.main_quit);Gtk.main()
