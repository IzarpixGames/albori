"""Ricava l'icona dell'app dalla O del logo."""
from PIL import Image, ImageDraw
import subprocess, os, tempfile
Q = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); im = Image.open(Q + '/img/logo.png').convert('RGBA')
cx, cy, r = 690 + 193, 40 + 222, 158; o = im.crop((cx - r, cy - r - 4, cx + r, cy + r - 4)); m = Image.new('L', o.size, 0); ImageDraw.Draw(m).ellipse((4, 4, 2 * r - 5, 2 * r - 5), fill=255); f = Image.new('RGBA', o.size, (0, 0, 0, 0)); f.paste(o, (0, 0), m); f = Image.composite(f, Image.new('RGBA', o.size, (0, 0, 0, 0)), f.getchannel('A'))
N = 1024; sf = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(sf); T = [(0, (47, 33, 102)), (.45, (139, 74, 156)), (.75, (255, 122, 105)), (1, (255, 183, 101))]
for b in range(0, N, 32):
    t = b / N; i = next(k for k in range(1, len(T)) if t <= T[k][0]); a, c = T[i - 1], T[i]; k = (t - a[0]) / (c[0] - a[0]); d.rectangle((0, b, N, b + 32), fill=tuple(int(a[1][j] + (c[1][j] - a[1][j]) * k) for j in range(3)) + (255,))
g = f.resize((720, 720), Image.NEAREST); sf.alpha_composite(g, (152, 152)); mk = Image.new('L', (N, N), 0); ImageDraw.Draw(mk).rounded_rectangle((100, 100, 924, 924), 185, fill=255); ic = Image.new('RGBA', (N, N)); ic.paste(sf, (0, 0), mk)
sf2 = ic.crop((100, 100, 924, 924)); sf2.resize((256, 256), Image.LANCZOS).save(Q + '/img/icona.png'); t = tempfile.mkdtemp() + '/a.iconset'; os.mkdir(t)
for n in (16, 32, 128, 256, 512):
    ic.resize((n, n), Image.LANCZOS).save(f'{t}/icon_{n}x{n}.png'); ic.resize((2 * n, 2 * n), Image.LANCZOS).save(f'{t}/icon_{n}x{n}@2x.png')
subprocess.check_call(['iconutil', '-c', 'icns', t, '-o', Q + '/app/Albori.icns'])
