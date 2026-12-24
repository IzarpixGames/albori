"""Le stanze dei Bracieri e delle banche: grafica/originali/in_*.png e bk_*.png → img/interni/*.webp"""
import glob, os
from PIL import Image
Q = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(f'{Q}/img/interni', exist_ok=True)
for f in sorted(glob.glob(f'{Q}/grafica/originali/in_?.png') + glob.glob(f'{Q}/grafica/originali/bk_?.png') + glob.glob(f'{Q}/grafica/originali/pr_*.png')):
    d = f"{Q}/img/interni/{os.path.basename(f)[:-4]}.webp"; im = Image.open(f).convert('RGB'); assert im.size == (1536, 1024), f; im.save(d, quality=90, method=6); print(os.path.basename(d), os.path.getsize(d) // 1024, 'KB')
