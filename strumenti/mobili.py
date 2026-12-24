"""Gli arredi delle stanze: grafica/originali/mb_*.png → img/interni/mb_*.webp + js/ui/mobili.js (nome: [tavola, x, y, larghezza, altezza])"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
Q = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T = json.load(open(f'{Q}/strumenti/mobili.json')); out = {}
for t, nomi in T.items():
    f = f'{Q}/grafica/originali/{t}.png'
    if not os.path.exists(f): print('manca', t); continue
    a = np.asarray(Image.open(f).convert('RGB').resize((1536, 1024), Image.NEAREST)).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sfondo = (np.minimum(r, b) - g > 95) & (abs(r - b) < 90); alone = nd.binary_dilation(sfondo, iterations=2) & (np.minimum(r, b) - g > 38) & (abs(r - b) < 80); pieno = ~(sfondo | alone); lab, n = nd.label(nd.binary_dilation(pieno, iterations=5)); lab[~pieno] = 0
    casa = {}
    for i, (sy, sx) in enumerate(nd.find_objects(lab), 1):
        if sy is None: continue
        m = lab[sy, sx] == i
        if m.sum() < 60: continue
        cy, cx = nd.center_of_mass(m); c = min(3, int((sy.start + cy) // 256)) * 6 + min(5, int((sx.start + cx) // 256)); casa.setdefault(c, []).append(i)
    im = np.dstack([a, np.zeros(a.shape[:2], int)]).astype(np.uint8); fuori = Image.new('RGBA', (1536, 1100)); X = Y = alto = 0
    for c, nome in enumerate(nomi):
        ids = casa.get(c)
        if not ids: print('VUOTO', t, nome); continue
        m = np.isin(lab, ids); ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; p = im[y0:y1, x0:x1].copy(); p[..., 3] = m[y0:y1, x0:x1] * 255; h, w = p.shape[:2]
        if X + w + 2 > 1536: X = 0; Y += alto + 2; alto = 0
        fuori.paste(Image.fromarray(p), (X, Y)); out[nome] = [t, X, Y, int(w), int(h)]; X += w + 2; alto = max(alto, h)
    fuori = fuori.crop((0, 0, 1536, Y + alto)); fuori.save(f'{Q}/img/interni/{t}.webp', quality=92, method=6, exact=False); print(t, len(casa), fuori.size, os.path.getsize(f'{Q}/img/interni/{t}.webp') // 1024, 'KB')
open(f'{Q}/js/ui/mobili.js', 'w').write('// Generato da strumenti/mobili.py: dove sta ogni arredo nelle tavole img/interni/mb_*.webp\nexport const MOBILI = ' + json.dumps(out, separators=(',', ':')).replace('],', '],\n') + ';\n')
