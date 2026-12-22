"""Giro 20: mestieri nuovi delle epoche avanzate e città sempre più belle. Uso: python3 genera.py ; ./disegna.sh nome..."""
import os
Q=os.path.dirname(os.path.abspath(__file__)); testa=open(f'{Q}/../giro18/fi_mago.md').read().split('Row 1:')[0]; pezzi=open(f'{Q}/../giro18/fe_mezzi.md').read().split('SUBJECT:')[0]
CAM="walking in profile facing RIGHT frame 1 (legs wide apart); walking in profile facing RIGHT frame 2 (legs together, passing); standing still seen from the FRONT; walking away seen from BEHIND"
C={
'pittore':("painter with beret, colour-stained smock and palette","painting on a small easel facing right","holding up brush and palette, inspired"),
'fioraio':("florist with green apron, straw hat and a basket full of flowers","offering a bouquet facing right","watering flower pots"),
'sarto':("tailor with waistcoat, measuring tape around the neck and pin cushion","cutting colourful cloth facing right","holding up a finished jacket"),
'farmacista':("pharmacist with white coat, round glasses and green cross badge","mixing in a mortar","handing a small bottle facing right"),
'architetto':("architect with elegant grey suit, round black glasses, rolled blueprints under the arm","looking at an open blueprint","pointing up at something facing right"),
'pilota':("aviator with leather jacket, flying cap, goggles and white scarf","saluting","arms spread like a plane, happy"),
'programmatore':("computer programmer with hoodie, headphones and backpack","typing on a laptop","drinking from a big coffee mug"),
'creatore':("video creator with colourful streetwear and cap","filming with a phone on a stick facing right","jumping pose with ring light"),
'ingegnere':("engineer with blue work coat, white helmet and big wrench","tightening a bolt on a small machine facing right","reading a gauge and noting"),
'tessiluce':("weaver of light of the far future, flowing white and turquoise robe with glowing golden threads","weaving glowing golden threads between the hands","arms open with a small glowing bird of light"),
'giardiniere':("space gardener of the future, green and white suit, glass dome backpack with a plant inside","planting a glowing sprout, kneeling","spraying a floating plant facing right"),
'ambasciatore':("star ambassador, long navy and gold ceremonial coat, small planet-shaped medal","bowing elegantly facing right","showing a floating hologram of a planet"),
}
N=list(C); 
for i in range(0,12,2):
    t=''; r=1
    for n in N[i:i+2]:
        for s in ('MAN','WOMAN'): t+=f"Row {r}: ADULT {s}, {C[n][0]}. Six frames: {CAM}; {C[n][1]}; {C[n][2]}.\n"; r+=1
    open(f'{Q}/fi_{N[i]}.md','w').write(testa.replace('fi_mago','fi_'+N[i])+t)
B={}
B['be_giardini']="""24 decorations that make a town beautiful, each one seen from the front at 3/4 view, small to medium, no people, no letters.
Row 1 (ancient village): ring of stones with wild flowers; wooden arch covered with ivy; small pond with water lilies and stones; carved wooden bench under a flowering bush; clay pots with red flowers; stone path lantern with moss.
Row 2 (kingdoms): marble fountain with two basins; hedge cut in the shape of a peacock; rose garden with white fence; marble statue of a dancer; stone well with flowers; long flower bed in yellow, red and blue.
Row 3 (industrial and modern): cast iron bandstand; big fountain with high water jets; row of trimmed round trees in planters; glass greenhouse; modern abstract bronze sculpture; coloured mosaic bench long and wavy.
Row 4 (future): tree of light with glowing cyan leaves; fountain of floating water spheres; floating flower island; crystal lamp post with golden light; hologram of a whale over a pedestal; arch of living plants with glowing lights."""
B['be_palazzi']="""24 beautiful buildings, richly detailed, one from each period, seen from the front at 3/4 view, warm lit windows, no letters, no people.
Row 1 (ancient): village great hall with carved beams; long house with flower roof; painted clay palace; stone bath house with steam; covered bridge market hall; round library hut with scroll shelves.
Row 2 (kingdoms): city hall with clock tower; cathedral with rose window and two towers; royal palace with golden domes; merchant palace with arcades; art gallery with columns; opera house with grand stairs.
Row 3 (industrial and modern): glass and iron winter garden palace; art nouveau house with curved balconies; grand railway style department store; art deco skyscraper slim; modern museum with white curves; residential tower covered with trees.
Row 4 (future): spiral tower of white and glass with gardens; dome city block with trees inside; floating palace on a cloud of light; crystal concert hall; twin towers joined by a sky garden bridge; golden sun tower of the stars."""
for n,t in B.items(): open(f'{Q}/{n}.md','w').write(pezzi.replace('fe_mezzi',n)+'SUBJECT: '+t)
