"""Make the page and the chat picture for every shared lesson.
python3 -I build.py <happy folder>      (after lrn.html is right; it only adds or overwrites s/learn-*/ and s/img/learn-*.jpg)
Everything comes from build/lrn.html, so a card, a colour or a word is changed there and nowhere else.
Never delete a page and never change the order of say:[...]: links in old chats carry the number."""
import html, json, os, re, subprocess, sys, tempfile
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.abspath(sys.argv[1]); BASE = 'https://happember.com/'
SRC = next(p for p in (H + '/../lrn.html', H + '/../build/lrn.html') if os.path.exists(p)); src = open(SRC, encoding='utf8').read()
IMG_VER = '2'  # one higher when a picture changes, so chat apps fetch the new one
i = src.index('const G=['); js = src[i:src.index('}];', i) + 3] + ';console.log(JSON.stringify(G))'
G = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
var = lambda sel: dict(re.findall(r'(--(?:ln[a-z]|bar(?:-t)?)):([^;}]+)', re.search(re.escape(sel) + r'\{([^}]*)\}', src)[1]))
base = var('#lnS'); e = lambda t: html.escape(t, quote=True)
CH = '/usr/bin/google-chrome'; # where the scene stands in the chat picture: how far to the right, how high, how wide, and how wide the card is
OG = {'hard-talk': (75, -50, 1150, 590), 'small-habit': (120, -75, 1180, 650), 'money': (120, -40, 1130, 650), 'speak': (0, -118, 1310, 690), 'start': (140, -70, 1180, 700), 'switch-off': (430, -40, 1080, 700)}
S = {'small-habit': (.97, .92, .7), 'start': (.96, .9, .66), 'money': (.93, .84, .55)}
# on a page that comes from a friend, "this person" would be the friend: say it in full
SAFE = {'hard-talk': 'If the person you need to talk to scares or hurts you, this lesson is not for that. You can talk to someone first.'}
assert set(SAFE) == {g['k'] for g in G if g.get('safe')}
os.makedirs(OUT + '/s/img', exist_ok=True); shots = []
for g in G:
    k = g['k']; v = {**base, **(var(f'#lnS[data-k={k}]') if k != 'hard-talk' else {})}; url = f'{BASE}s/learn-{k}/'; s1, s2, s3 = S.get(k, (.86, .7, .4))
    page = open(H + '/gift.html', encoding='utf8').read()
    safe = f'''<p class="p">{SAFE[k]}</p><a class="q" href="../../?lesson={k}&amp;ask=1#learn">Talk to someone</a>''' if k in SAFE else ''
    for a, b in {'%T%': e(g['t']), '%DESC%': e(f"Three lines for your pocket, and a {g['min']} minute lesson if you want it. Free, no account."), '%URL%': url, '%IMG%': f'{BASE}s/img/learn-{k}.jpg?v={IMG_VER}', '%ALT%': e(' '.join(c[0] for c in g['card'])), '%BAR%': v['--bar'],
                 '%VARS%': ';'.join(f'{a}:{b}' for a, b in v.items() if a.startswith('--ln')), '%PIC%': g['pic'], '%AT%': g['at'], '%CARD%': ''.join(f'<li><b>{e(a)}</b><span>“{e(b)}”</span></li>' for a, b in g['card']), '%K%': k, '%MIN%': str(g['min']),
                 '%SAFE%': safe, '%BY%': e(g['by']), '%SAY%': json.dumps(g['say'], ensure_ascii=False).replace('</', '<\\/'), '%MINH%': '860', '%S1%': str(s1), '%S2%': str(s2), '%S3%': str(s3)}.items(): page = page.replace(a, b)
    assert '%' + 'T%' not in page; os.makedirs(f'{OUT}/s/learn-{k}', exist_ok=True); open(f'{OUT}/s/learn-{k}/index.html', 'w', encoding='utf8').write(page)
    o = open(H + '/og.html', encoding='utf8').read(); sh, y, z, w = OG.get(k, (60, -60, 1200, 690))
    for a, b in {'%FONT%': f'file://{OUT}/fonts/sg-latin.woff2', '%PIC%': f"file://{OUT}/img/learn/{g['pic']}-f.webp", '%SH%': str(sh), '%OY%': str(y), '%OZ%': str(z), '%INK%': v['--lni'], '%T%': e(g['t']), '%W%': str(w), '%L%': ''.join(f'<b>{e(c[0])}</b>' for c in g['card'])}.items(): o = o.replace(a, b)
    shots.append((k, o))
with tempfile.TemporaryDirectory() as T:
    js = "const {chromium}=require('/opt/node-tools/node_modules/playwright-core');(async()=>{const b=await chromium.launch({executablePath:'%s',headless:true,args:['--mute-audio','--disable-gpu','--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1200,height:630}});for(const k of %s){await p.goto('file://%s/'+k+'.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'%s/s/img/learn-'+k+'.jpg',type:'jpeg',quality:84})}await b.close()})()" % (CH, json.dumps([k for k, _ in shots]), T, OUT)
    for k, o in shots: open(f'{T}/{k}.html', 'w', encoding='utf8').write(o)
    open(T + '/r.js', 'w').write(js); subprocess.run(['node', T + '/r.js'], check=True)
for k, _ in shots: print(k, os.path.getsize(f'{OUT}/s/img/learn-{k}.jpg') // 1000, 'KB')
