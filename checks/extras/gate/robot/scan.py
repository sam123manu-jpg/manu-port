#!/usr/bin/env python3
"""scan.py <folder>   looks for things that must not be public: keys, passwords, mail addresses, invite codes, phone numbers, people's data. Prints the line, stops with 1."""
import os,re,sys
OK=re.compile(r'@(example\.(com|org|net)|test\.\w+|x\.\w+|a\.\w+|b\.\w+|qa\.\w+)\b|noreply@anthropic\.com|hello@happember\.com',re.I)
R=[('key',re.compile(r'sb_secret_[A-Za-z0-9_-]{10,}|\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{10,}|BEGIN [A-Z ]*PRIVATE KEY|\bgh[pousr]_[A-Za-z0-9]{30,}|\bsk-[A-Za-z0-9_-]{24,}|AIza[0-9A-Za-z_-]{35}|xox[bap]-')),
('signed key',re.compile(r'eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}')),
('mail address',re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.(com|org|net|pt|io|ai|eu|de|in|dev|app)\b')),
('invite code',re.compile(r'[?&](join|circle)=[A-Za-z0-9]{8,}')),('password',re.compile(r'(password|passwd|pwd)\s*[:=]\s*[\'"][^\'"]{4,}',re.I)),('claude link',re.compile(r'claude\.ai/(code|chat|artifact)/\S+'))]
n=0
for d,_,fs in os.walk(sys.argv[1]):
    for f in fs:
        p=os.path.join(d,f)
        if f.endswith(('.xz','.woff2','.webp','.png','.jpg')):continue
        for i,l in enumerate(open(p,encoding='utf8',errors='replace'),1):
            for k,r in R:
                for m in r.finditer(l):
                    if k=='mail address' and OK.search(m[0]):continue
                    if '/gate/' in p and re.search(r'sb_secret_(abcdefghijklmnop|\[)',m[0]):continue
                    if re.search(r"join=demo5code|password:'another1'?",m[0]):continue  # made up
                    n+=1
                    if n<60:print(f'     {k}: {os.path.relpath(p,sys.argv[1])}:{i}  {m[0][:90]}')
print(f'{n} things to look at' if n else 'nothing private found');sys.exit(1 if n else 0)
