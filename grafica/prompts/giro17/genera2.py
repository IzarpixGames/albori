"""Giro 17, seconda parte: il progresso. Sette epoche dall'anno 100 al 400, due famiglie (n = nord e boschi, s = sud e coste)."""
import os,re
Q=os.path.dirname(os.path.abspath(__file__)); src=open(f'{Q}/genera.py').read().split("T={}")[0]; exec(src)
EPOCHE={
 'vapore':("early INDUSTRIAL age, 1850: steam, iron, chimneys, gas lamps, gears",
   "red and dark brick, slate roofs, iron frames, tall chimneys, bay windows","cream plaster and terracotta tiles, wrought iron balconies, arcades, shutters, palms in pots",
   "waistcoats, flat caps, bowler hats, long skirts, bonnets, braces","light linen suits, straw boater hats, parasols, colourful shawls"),
 'elettrica':("1930s ELECTRIC age, art deco: electric lights, cinema, telephone poles",
   "art deco stepped facades, dark green and gold, glass bricks, neon outlines","streamline moderne white and pastel buildings with round corners, portholes, awnings",
   "trench coats, fedoras, cloche hats, knee length dresses","short sleeve shirts, suspenders, polka dot dresses, panama hats"),
 'citta':("modern CITY age, 1990s-2010s: glass, concrete, steel",
   "glass and steel blocks and apartment towers with balconies, dark cladding, roof gardens, air conditioners","white modern villas and apartment towers with big balconies, blue glass, pools, palm trees",
   "jeans, hoodies, sneakers, backpacks, beanies, puffer jackets","t-shirts, shorts, sunglasses, summer dresses, caps, sneakers"),
 'rete':("green DIGITAL age, 2040s: solar panels, wind, vertical gardens, antennas, screens",
   "wooden and glass eco towers covered in trees and plants, solar roofs, small wind turbines, green light strips","round white eco buildings with solar sails, hanging gardens, water features, turquoise light strips",
   "technical green and grey jackets, light headsets, smart glasses, cargo trousers","white and turquoise breathable suits, smart visors, sandals, light capes"),
 'domani':("bright FUTURE age, 2100s: domes, smooth white shells, glowing cyan lines, hovering parts",
   "smooth white and graphite curved buildings with glowing cyan windows, glass domes with trees inside","pearl and gold curved towers like shells and petals, glowing orange and turquoise windows, water domes",
   "sleek white and graphite suits with glowing cyan lines, short hair in bright colours","sleek pearl and gold suits with glowing orange lines, transparent capes, turquoise hair"),
 'orbita':("SPACE age: rockets, launch towers, satellite dishes, habitat modules, robots",
   "white habitat modules on struts, orange stripes, big radar dishes, geodesic domes, airlocks, robot arms","bronze and white modules, big round windows, inflatable domes, solar wings, small rockets on the roof",
   "orange and white space overalls with patches, bubble helmets carried on the back","white and blue space overalls, small jet packs, silver boots"),
 'stelle':("age of the STARS: anti-gravity, crystals, holograms, floating buildings, golden light",
   "floating islands of dark crystal and gold with houses hovering above glowing blue rings","floating pearl and amber crystal palaces hovering above glowing orange rings, ribbons of light",
   "long luminous robes in deep teal and gold, floating halo rings, glowing eyes tattoos","long luminous robes in white and amber, floating crystal jewels, star freckles"),
}
FAM={'n':0,'s':1}
EDM="""Row 1: small worker house A; small worker house B of different shape; family house A; family house B; family house C, wider; family house D.
Row 2: apartment building A; apartment building B with balconies; elegant tall building A; elegant tall building B; the tallest residential tower of this age; main square centrepiece: a fountain or monument with lights and benches.
Row 3: warehouse / logistic depot; workshop or laboratory; bakery, cafe or restaurant; power or materials plant; clinic or pharmacy; shop or shopping centre.
Row 4: temple or meditation hall of this age; town hall with flags; small water pump, water tower or water purifier (small); tall communication or watch tower; library, media centre or school; heavy industry foundry or robot factory."""
T={}
for k,(chi,an,as_,vn,vs) in EPOCHE.items():
    for f,i in FAM.items():
        T[f'em_{k}_{f}']=G64+f"\nSUBJECT: 24 buildings of ONE city in the {chi}. Architecture: {(an,as_)[i]}. All 24 clearly belong to the same city and the same age, are instantly recognisable as this age, and the houses are clearly different from each other in shape, size and details. Seen in 3/4 top-down view from the front, entrance facing the viewer at the bottom. No people, no vehicles, no letters on signs.\n"+EDM
        T[f'gm_{k}_{f}']=G64+f"\nSUBJECT: animation frames of the inhabitants of a city in the {chi}. Clothes: {(vn,vs)[i]}. Same person, same clothes, same colours and same height across the frames of a row; adults all equally tall, children 65% of the height. No tools, no weapons.\n"+GA
    T[f'gn_{k}']=G64+f"\nSUBJECT: animation frames of a man and a woman of the {chi}. Clothes: {vn}. Same person, same clothes, same colours, same height in all frames (adults standing fill 65% of the cell). The tools belong to this age.\n"+GB.replace('chopping with an axe, axe raised behind the head; axe swung down in front; digging with a hoe, hoe raised; hoe down on the ground; hammering, hammer raised; hammer down.','working with a powered cutting tool, tool raised; tool down in front with sparks; tending plants with a tool of this age, standing; bending down; repairing with a tool of this age, arm raised; arm down with sparks.')
T['mezzi_a']=G64+"""
SUBJECT: vehicles in profile facing LEFT, no letters.
Row 1: 1990s hatchback red; modern SUV dark blue; yellow taxi; white delivery van; city bus long; police car white-blue.
Row 2: small electric car green with solar roof; electric bus with plants; cargo bicycle; self-driving pod white round; electric truck; scooter.
Row 3: hover car white with cyan glow; hover car orange sport; hover bus long; hover cargo platform with crates; flying taxi with four rotors; monorail train car.
Row 4: planetary rover with six wheels; robot walker carrying a box; crystal glider with light ring; floating golden carriage; small personal space ship; wheeled cleaning robot."""
T['mezzi_b']=G64+"""
SUBJECT: aircraft, ships and space ships in profile facing LEFT, no letters.
Row 1: jet airliner; helicopter red; small jet fighter grey; hot-air airship zeppelin; cargo drone with box; passenger glider with solar wings.
Row 2: space rocket standing on launch pad; the same rocket lifting off with fire and smoke; space shuttle; satellite with wings; flying saucer friendly; big star ship with golden rings.
Row 3: container ship; cruise ship white; modern sail yacht; ferry; solar catamaran; submarine yellow.
Row 4: hover boat white cyan; floating platform city small; crystal ship; ocean cleaning ship; wind turbine ship; police speed boat."""
T['arredi_a']=G64+"""
SUBJECT: small street furniture and city details, no letters.
Row 1: double gas lamp; iron bench with flowers; round advertising column with pictures; water hand pump; coal cart; bandstand small kiosk.
Row 2: neon street lamp; art deco fountain; telephone booth; newspaper stand; cinema light sign without letters; tram stop shelter.
Row 3: modern street lamp; traffic light; bus stop shelter of glass; tree in a square planter; bicycles in a rack; playground slide.
Row 4: waste bins; food truck; skateboard ramp; outdoor cafe tables with umbrella; basketball hoop; barbecue."""
T['arredi_b']=G64+"""
SUBJECT: small street furniture and city details of the future, no letters.
Row 1: solar tree lamp; vertical garden panel; small wind turbine; charging station with plug; delivery drone landed on a post; hydroponic planter.
Row 2: glowing cyan lamp post; hologram globe on a pedestal; robot gardener; glass capsule with a tree inside; floating bench; transparent info screen with picture of a leaf.
Row 3: small satellite dish; oxygen tank rack; helper robot waving; model rocket monument; moon rock display; antenna with blinking lights.
Row 4: floating crystal lamp gold; floating ring fountain of light; tiny floating island with tree; star shaped flower bed glowing; hologram whale small; portal arch glowing."""
T['opere_a']=G64+"""
SUBJECT: 24 grand landmark buildings of the modern and future ages, 3/4 top-down front view, each filling 85% of the cell, very different from each other. No letters.
Row 1: iron lattice tower; crystal palace greenhouse; giant ferris wheel; suspension bridge monument; steam clock tower; grand railway station.
Row 2: art deco skyscraper with spire; grand cinema palace; hydro dam with water; radio telescope dish; airport terminal; amusement park castle.
Row 3: twin glass skyscrapers; opera house with white sails; stadium with light ring; vertical forest tower; solar power tower with mirrors; giant aquarium dome.
Row 4: space elevator with cable to the sky; rocket launch pad with rocket; giant robot statue; floating garden island; crystal observatory with star beam; star gate ring glowing."""
T['colture2']=G64+"""
SUBJECT: farming of the modern and future ages; wide low sprites about 210 px wide, 130 px high.
Row 1: glass greenhouse segment with tomatoes; plastic tunnel greenhouse with lettuce; red tractor facing left; combine harvester facing left; field irrigation sprinkler arm; grain silo.
Row 2: rows of lavender; orchard row of apple trees in line; orchard row of orange trees; rows of rapeseed yellow; tea bushes rows; strawberry rows.
Row 3: hydroponic shelf with pink-free white light and salads; vertical farm rack of three floors; farming robot with arms; solar panels over crops; algae tubes bright green; mushroom shelves.
Row 4: glass dome with small jungle inside; floating planter with glowing crops; glowing blue crops row; glowing golden crops row; robot bee swarm; gene tree with many different fruits."""
FUT=BATT.replace("The tunic, cape, plume and shield of every soldier are","The armour plates, scarf and helmet stripe of every soldier are")
T['ba_futuro']=G64+"\n"+FUT+"Row 1: modern soldier with body armour, helmet and assault rifle (frame 5 = shooting with muzzle flash).\nRow 2: rocket launcher soldier (frame 5 = rocket leaving with smoke).\nRow 3: future soldier in white armour with laser rifle (frame 5 = cyan laser flash).\nRow 4: star guardian in long robe-armour with light sword (frame 5 = glowing slash)."
T['ba_macchine2']=G64+"""
SUBJECT: war machines in profile facing RIGHT, animated, no people. Same ground line and size across the frames of one machine. Stripes and flags in PURE BRIGHT BLUE (#2468F0).
Row 1: modern main battle tank driving 1; driving 2; tank firing with big flash; rocket artillery truck ready; rocket truck firing many rockets; wrecked burning vehicle.
Row 2: attack drone hovering 1; hovering 2; drone firing; walking combat robot step 1; step 2; robot firing lasers.
Row 3: hover tank glowing cyan 1; hover tank 2; hover tank firing a cyan beam; energy shield dome generator off; energy shield dome on, transparent blue bubble outline; destroyed robot smoking.
Row 4: flying gunship 1; flying gunship 2 firing; big crystal cannon charging; crystal cannon firing golden beam; missile flying to the right with flame; plasma ball flying to the right."""
T['pesci']=G64+"""
SUBJECT: fish and sea life, animation frames, no water background, only small white-turquoise splashes where told.
Row 1: silver fish leaping out of the water from left to right in SIX frames: nose out with small splash; body half out going up; full body up arched; horizontal at the top; diving head down; tail going in with splash.
Row 2: dark fish shadows under water seen from above: single fish tail left; same fish tail right; school of five small fish tails left; same school tails right; big slow fish tail left; same big fish tail right (all plain dark blue-green silhouettes).
Row 3: dolphin leaping from left to right in SIX frames like row 1.
Row 4: small rings of water ripples: small, medium, large thin; sea turtle swimming seen from above flippers forward; flippers back; jellyfish."""
for k,v in T.items(): open(f'{Q}/{k}.md','w').write(TESTA.format(nome=k)+v+"\n")
print(len(T),' '.join(T))
