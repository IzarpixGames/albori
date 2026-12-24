# Aerei visti da dietro e da davanti: per ogni tavola un riferimento con i 12 velivoli di fianco, e il prompt
import json, os
from PIL import Image
Q = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(Q, '../../..'); A = json.load(open(R + '/img/atlante.json')); P = {}
def ritaglia(n):
    a = A[n]; p = a[4] if len(a) > 4 and isinstance(a[4], int) else 0
    if p not in P: P[p] = Image.open(f"{R}/img/atlante{p or ''}.png").convert('RGBA')
    return P[p].crop((a[0], a[1], a[0] + a[2], a[1] + a[3]))
T = {'va_a': ['ae_1', 'ae_2', 'ae_3', 'ae_4', 'ae_5', 'ae_7', 'ae_8', 'ae_12', 'ae_13', 'ae_23', 'av_0', 'av_1'],
     'va_b': ['av_2', 'av_3', 'av_4', 'av_6', 'av_7', 'av_8', 'av_9', 'av_11', 'av_12', 'av_13', 'av_14', 'av_15'],
     'va_c': ['av_22', 'av_18', 'av_19', 'av_20', 'av_21', 'aereo', 'vo_jet', 'vo_elicottero', 'vo_astronave', 'ae_0', 'ae_6', 'ae_9']}
N = {'vn_a': ['gn__galeone_0', 'gn__sloop_0', 'gn__corazzata_0', 'gn__incrociatore_0', 'gn__drakkar_0', 'gn__proa_0', 'gn__galea_0', 'gn__dhow_0', 'na_pirata', 'na_corsaro', 'na_galeone', 'na_corazzata'],
     'vn_b': [f'nv_{i}' for i in range(12)],
     'vn_c': ['nv_13', 'nv_15', 'nv_16', 'nv_18', 'nv_20', 'veliero', 'vaporetto', 'barca_remi', 'ba_bilanciere', 'ba_cocca', 'ba_drakkar', 'ba_dhow'],
     'vn_d': ['ba_doppia', 'ba_rompighiaccio', 'ba_peschereccio', 'na_eolica', 'na_catamarano', 'na_cristallo', 'na_traghetto', 'na_crociera', 'na_isola', 'na_motovedetta', 'na_yacht', 'na_hover'],
     'vn_e': ['tavola', 'zattera', 'canoa', 'barca_vela', 'motoscafo', 'ba_corteccia', 'ba_kayak', 'ba_giunchi', 'ba_feluca', 'ba_zattera_casa', 'na_container', 'na_sottomarino']}
if __name__ == '__main__':
    import sys
    for t, l in {**T, **N}.items():
        if sys.argv[1:] and t not in sys.argv[1:]: continue
        im = Image.new('RGB', (1536, 512), '#ff00ff')
        for i, n in enumerate(l):
            s = ritaglia(n); k = min(210 / s.width, 210 / s.height); k = max(1, int(k)) if k >= 1 else k; s = s.resize((int(s.width * k), int(s.height * k)), Image.NEAREST)
            im.paste(s, (i % 6 * 256 + 128 - s.width // 2, i // 6 * 256 + 128 - s.height // 2), s)
        im.save(f'{Q}/{t}.rif.png')
        testo = (f'''Use your built-in image generation tool, exactly ONE generation call, no retries unless the result totally ignores the layout. Do not write code, do not post-process, do not inspect the image at length, do not run tests. After the generation copy the PNG from ~/.codex/generated_images to grafica/originali/{t}.png (other images are being generated at the same time by other processes: copy the file YOUR call produced). At the end only write the file name.
The attached image shows 12 existing aircraft sprites of the game, seen from the side: 6 columns x 2 rows, in reading order A1..A6 (first row) and B1..B6 (second row). Draw THE SAME 12 aircraft, same colours, same livery, same proportions, same engines, propellers or rotors, same pixel size and outline, but from two new camera angles.

STYLE: charming, high quality 16-bit era pixel art sprites. Chunky clearly visible square pixels, crisp hard edges, no anti-aliasing, no blur, no gradients, 1-pixel dark warm-brown outline (#2b1d1a), light from top-left. No drop shadows. ABSOLUTELY NO text, letters, numbers, grid lines or frames.
CAMERA: top-down three-quarter view of a classic 16-bit role playing game, camera high and tilted, aircraft perfectly aligned with the vertical axis of the cell and left-right symmetric.
BACKGROUND: one perfectly flat solid pure magenta #FF00FF everywhere; never use magenta, pink or purple inside the sprites.
LAYOUT: landscape 1536x1024 image, a strict invisible grid of 6 columns x 4 rows (each cell 256x256). Exactly one aircraft centred in each cell, whole wingspan visible, filling about 78% of the cell, never touching the neighbours, at least 20 px of empty space around it.
Row 1: aircraft A1..A6 flying AWAY from the viewer, towards the TOP of the image: we see the tail and the back of the fuselage nearest to us at the bottom, the top of both wings spread left and right, the nose far at the top.
Row 2: the same A1..A6 flying TOWARDS the viewer, towards the BOTTOM of the image: we see the nose and cockpit windows nearest to us at the bottom, both wings spread left and right, the tail far at the top.
Row 3: aircraft B1..B6 flying AWAY, like row 1.
Row 4: the same B1..B6 flying TOWARDS the viewer, like row 2.
''')
        if t in N:
            for a, b in [('aircraft sprites', 'boat and ship sprites'), ('THE SAME 12 aircraft', 'THE SAME 12 vessels'), ('same livery, same proportions, same engines, propellers or rotors', 'same sails, flags, funnels, cabins and decorations, same proportions'), ('aircraft perfectly aligned', 'vessel perfectly aligned'), ('Exactly one aircraft', 'Exactly one vessel'), ('whole wingspan visible', 'whole hull, masts and sails visible'),
                         ('Row 1: aircraft A1..A6 flying AWAY', 'Row 1: vessels A1..A6 sailing AWAY'), ('we see the tail and the back of the fuselage nearest to us at the bottom, the top of both wings spread left and right, the nose far at the top', 'we see the stern nearest to us at the bottom, the deck foreshortened behind it, the sails from behind spread left and right, the bow far at the top'),
                         ('A1..A6 flying TOWARDS', 'A1..A6 sailing TOWARDS'), ('we see the nose and cockpit windows nearest to us at the bottom, both wings spread left and right, the tail far at the top', 'we see the bow nearest to us at the bottom, the sails from the front spread left and right, the stern far at the top'),
                         ('Row 3: aircraft B1..B6 flying AWAY', 'Row 3: vessels B1..B6 sailing AWAY'), ('B1..B6 flying TOWARDS', 'B1..B6 sailing TOWARDS')]:
                assert a in testo, a; testo = testo.replace(a, b)
            testo = testo.replace('BACKGROUND:', 'NO water, NO waves, NO foam under the vessels: only the vessel, hull cut by a clean flat waterline.' + (' Keep any pure green, cyan or team-coloured cloth EXACTLY the same colour as in the reference.' if t == 'vn_a' else '') + '\nBACKGROUND:')
        open(f'{Q}/{t}.md', 'w').write(testo)
