#!/usr/bin/env python3
# Trova di quanto spostare il secondo fotogramma perché il corpo resti fermo: i piedi per chi lavora, la testa per chi cammina.
# Da rifare dopo ogni taglio: python3 strumenti/perni.py  ->  js/ui/perni.js
import json, os, re
from PIL import Image
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = json.load(open(f'{B}/img/atlante.json')); P = {}
def foglio(i): P[i] = P.get(i) or Image.open(f'{B}/img/atlante{i or ""}.png').convert('RGBA'); return P[i]
def ritaglio(n): q = A[n]; return foglio(q[4] if len(q) > 4 else 0).crop((q[0], q[1], q[0] + q[2], q[1] + q[3]))
def scarto(a, b, da, fino):
    W, H = 40, 0; pa, pb = a.load(), b.load(); best = (-1, 0); alto = min(a.height, b.height); righe = range(int(alto * (1 - fino)), int(alto * (1 - da)))
    for d in range(-26, 27):  # d: spostamento di b rispetto al centro, in pixel
        s = 0
        for r in righe:
            ya, yb = a.height - alto + r, b.height - alto + r
            for x in range(a.width):
                c = pa[x, ya]
                if c[3] < 128: continue
                xb = round(x - a.width / 2 + b.width / 2 - d)
                if 0 <= xb < b.width:
                    e = pb[xb, yb]
                    if e[3] > 127 and abs(c[0] - e[0]) + abs(c[1] - e[1]) + abs(c[2] - e[2]) < 60: s += 1
        s -= abs(d) * 0.02
        if s > best[0]: best = (s, d)
    return best[1]
o = {}
def coppia(a, b, piedi):
    if a in A and b in A:
        d = scarto(ritaglio(a), ritaglio(b), *((0, 0.3) if piedi else (0.55, 1)))
        if d: o[b] = d
for n in sorted(A):
    if n.endswith('_b') and not re.match(r'(b_|f_|fx_|fu_|tr_|fb_)', n): coppia(n[:-2] + '_a', n, not re.match(r'(w_|t_|k_corre|k_gattona)', n))
    # i guardaroba numerati: passi (0-1, 6-7, 12-13, 15-16, 18-19, 21-22) e gesti (lavori 0-11, lotta 16-17 e 22-23)
    m = re.match(r'((ga|gm)_\w+_)(\d+)$', n)
    if m and int(m[3]) in (0, 6, 12, 15, 18, 21): coppia(n, m[1] + str(int(m[3]) + 1), False)
    m = re.match(r'((gb|gn)_\w+_)(\d+)$', n)
    if m and int(m[3]) in (0, 2, 4, 6, 8, 10, 16, 22): coppia(n, m[1] + str(int(m[3]) + 1), True)
    m = re.match(r'(fi_\w+_[mf]_|se_\d+_[rs]|pg_\d+_\d_)0$', n)
    if m: coppia(n, m[1] + '1', False)
    m = re.match(r'(fi_\w+_[mf]_)4$', n)
    if m: coppia(n, m[1] + '5', True)
# i soldati: ogni posa si allinea a quella in guardia (tr_*_2)
for n in sorted(A):
    m = re.match(r'(tr|fb)_(\w+)_(\d)$', n); r = m and f'tr_{m[2]}_2'
    if not m or r not in A or n == r or (m[1] == 'tr' and m[3] == '5') or (m[1] == 'fb' and m[3] == '4'): continue
    d = scarto(ritaglio(r), ritaglio(n), 0, 1)
    if d: o[n] = d
open(f'{B}/js/ui/perni.js', 'w').write('// Generato da strumenti/perni.py: di quanti pixel spostare il secondo fotogramma perché il corpo non scivoli.\nexport default ' + json.dumps(o, separators=(',', ':')) + ';\n')
print(len(o), 'fotogrammi; oltre 3 px:', sum(abs(v) > 3 for v in o.values())); print({k: v for k, v in o.items() if abs(v) > 3 and not re.match(r'(l_|gb_|gn_|g_p)', k)})
