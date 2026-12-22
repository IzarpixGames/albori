"""Giro 18: le figure (maghi, preti, guardie, polizia, militari, mestieri), i loro edifici, mezzi, arredi, incantesimi.
Uso: python3 genera.py ; poi ./disegna.sh nome1 nome2 ..."""
import os
Q=os.path.dirname(os.path.abspath(__file__)); exec(open(f'{Q}/../giro17/genera.py').read().split("STILI={")[0]); Q=os.path.dirname(os.path.abspath(__file__))
# id: (chi, vestito, gesto 1, gesto 2)
F={
'sciamano':("tribal shaman","antler headdress, feather cloak, bone necklaces, face paint","shaking a rattle staff high","crouching with both hands spread over the ground"),
'druido':("forest druid","long moss-green robe, crown of leaves, long beard for the man, long braids for the woman, twisted wooden staff","raising the staff with a small green glow at its tip","kneeling and touching the ground where a sprout appears"),
'mago':("classic wizard","deep teal-blue robe with golden stars, tall pointed hat, long white beard for the man, long silver hair for the woman, staff with a glowing orange crystal","raising the staff overhead, crystal shining","thrusting the staff forward, casting, robe blowing"),
'alchimista':("alchemist","brown leather apron over ochre robe, brass goggles, belt with potion bottles","pouring one bottle into another","holding up a bubbling green flask"),
'sole':("desert sun priest","white and gold robe, golden sun disc headdress, bronze skin","both arms raised to the sky holding a golden disc","kneeling and bowing"),
'veggente':("snow seer of the far north","white fur cloak, pale blue wool dress, wolf hood, rune stones","holding up a glowing ice-blue crystal","sitting cross-legged casting rune stones"),
'mare':("sea priest of an island people","turquoise wrap robe, coral crown, shell necklaces, trident-shaped wooden staff","blowing a big conch shell","pouring water from a bowl with both hands"),
'monaco':("monk","orange and burgundy wrapped robe, shaved head for the man, very short hair for the woman, wooden prayer beads","bowing with joined hands","sitting cross-legged in meditation"),
'prete':("village priest","long black-brown cassock with white collar and golden stole, small round hat for the man, white veil for the woman","blessing with one hand raised and an open book in the other","kneeling in prayer with joined hands"),
'bardo':("wandering bard","green and mustard doublet, feathered cap, striped tights","playing the lute, body leaning left","playing the lute, body leaning right, singing"),
'guardia':("town watchman of the middle ages","iron kettle helmet, blue-grey tabard over chain mail, halberd and a lantern","lifting the lantern high","standing at attention with the halberd"),
'nobile':("noble of a medieval court","rich crimson velvet and gold brocade, fur collar, jewels","elegant deep bow","holding up a golden goblet"),
'giullare':("court jester","red and yellow diamond costume, hat with bells","juggling three balls","standing on one leg with arms wide"),
'mercante':("travelling merchant","turquoise turban, striped caftan, huge backpack with rugs and pots","showing a rolled out small rug","counting golden coins"),
'locandiere':("innkeeper","white apron, rolled up sleeves, red cheeks","carrying a tray with mugs","wiping a mug with a cloth"),
'lampionaio':("lamplighter of 1850","dark coat, flat cap, long pole with a small flame","reaching up with the pole","leaning on the pole"),
'gendarme':("police constable of about 1900","dark navy uniform with golden buttons, tall custodian helmet, truncheon","blowing a whistle","raising the truncheon, running pose"),
'pompiere_a':("firefighter of about 1900","dark blue coat with brass buttons, shiny brass helmet, axe","spraying water from a hose, facing right","swinging a bucket of water"),
'soldato_a':("army soldier on parade of about 1900","khaki uniform, peaked cap, leather belt, rifle on the shoulder","military salute","presenting the rifle upright at attention"),
'postino':("mail carrier of about 1920","blue-grey uniform with red piping, cap, big leather mail bag","holding out a letter","reading an address on an envelope"),
'poliziotto':("modern police officer","navy blue uniform shirt, police cap, belt with radio, badge","stopping traffic with one palm raised","speaking into the radio"),
'militare':("modern soldier on patrol","camouflage uniform, green beret, boots, backpack, rifle held low across the chest","military salute","kneeling and looking through binoculars"),
'pompiere':("modern firefighter","dark tan turnout coat with yellow reflective stripes, red helmet, oxygen tank","spraying water from a hose, facing right","holding an axe ready"),
'medico':("modern doctor and paramedic","white coat over green scrubs, stethoscope, red medical bag","kneeling and bandaging, hands forward","holding up a clipboard"),
'insegnante':("school teacher","cardigan, glasses, tweed skirt or trousers, books under the arm","pointing up with a wooden pointer","reading from an open book"),
'operaio':("construction worker","yellow hard hat, orange reflective vest, blue jeans, tool belt","using a jackhammer","carrying a wooden beam on the shoulder"),
'cuoco':("chef","tall white chef hat, white jacket, red neckerchief","flipping a pancake in a pan","stirring a big pot"),
'musicista':("modern street musician","black leather jacket, coloured spiky hair, electric guitar","playing the guitar, leaning back","playing the guitar, jumping with legs bent"),
'giornalista':("reporter","beige trench coat, press hat for the man, short bob hair for the woman, camera around the neck","taking a photo with a flash","holding out a microphone"),
'impiegato':("office worker","grey business suit, tie or blouse, briefcase","checking the wristwatch","talking on a mobile phone"),
'prete_m':("modern priest and nun","black simple suit with white collar for the man, grey nun habit with white veil for the woman, wooden necklace","blessing with one hand raised","joined hands in prayer, standing"),
'ladro':("thief","dark grey hooded cloak, black eye mask, sack over the shoulder","sneaking on tiptoe with the sack","hands up, surrendering, sack on the ground"),
'agente':("future police officer","sleek white and navy armour suit with glowing cyan lines, visor helmet","palm raised projecting a small cyan holographic shield","tapping a hologram on the wrist"),
'milite':("future soldier","graphite powered armour with orange lights, full helmet, energy rifle held low","fist on the chest salute","kneeling behind a small glowing energy shield"),
'curatore':("future medic","white and turquoise suit, transparent visor, a small floating medical drone at the shoulder","hands forward with healing turquoise light","scanning with a holographic tablet"),
'robotico':("robot engineer","graphite and yellow overall, mechanical arm, goggles on the forehead","welding with bright sparks","remote control in the hands, small robot at the feet"),
'astronauta':("astronaut","white space suit with orange stripes, golden visor bubble helmet, life support backpack","waving slowly with one arm high","planting a small flag"),
'illusionista':("hologram magician of the future","long midnight-blue coat with glowing cyan edges, top hat, white gloves, floating light cards","throwing glowing cards in an arc","both arms wide with a glowing light bird above the hands"),
'custode':("star priest","long luminous white and gold robe, floating golden halo ring behind the head, serene face","holding a small floating star between the hands","floating cross-legged slightly above the ground"),
'sentinella':("star guardian","ornate teal and gold armour, long cape of light, spear with a glowing crystal tip","spear raised high, shining","spear planted, standing at attention"),
'scienziato':("scientist","white lab coat, round glasses, messy hair, pens in the pocket","looking into a glowing test tube","writing on a clipboard, excited"),
'strega':("village witch / warlock","ragged dark green dress or tunic, crooked wide black hat, broom","stirring a small bubbling cauldron","riding the broom, floating, in profile facing right"),
}
COPPIE=[('sciamano','druido'),('mago','alchimista'),('sole','veggente'),('mare','monaco'),('prete','bardo'),('guardia','nobile'),('giullare','mercante'),('locandiere','lampionaio'),('gendarme','pompiere_a'),('soldato_a','postino'),('poliziotto','militare'),('pompiere','medico'),('insegnante','operaio'),('cuoco','musicista'),('giornalista','impiegato'),('prete_m','ladro'),('agente','milite'),('curatore','robotico'),('astronauta','illusionista'),('custode','sentinella'),('scienziato','strega')]
T={}
for a,b in COPPIE:
    righe=[]
    for k in (a,b):
        chi,ve,g1,g2=F[k]
        for s in ('MAN','WOMAN'): righe.append(f"Row {len(righe)+1}: ADULT {s}, {chi}: {ve}. Six frames: walking in profile facing RIGHT frame 1 (legs wide apart); walking in profile facing RIGHT frame 2 (legs together, passing); standing still seen from the FRONT; walking away seen from BEHIND; {g1}; {g2}.")
    T[f'fi_{a}']=G64+"\nSUBJECT: animation frames of FOUR characters, one per row. Same person, same clothes, same colours and same body size across the six frames of a row; all four standing adults equally tall (about 65% of the cell). Robes and shapes are instantly recognisable even when tiny. No purple or pink anywhere.\n"+'\n'.join(righe)
ED="Seen in 3/4 top-down view from the front, entrance facing the viewer at the bottom. Each one is instantly recognisable even when small, by shape and one big symbolic object. No people, no letters on signs (use pictures: star, shield, flame, bell, book, mug).\n"
T['fe_a']=G64+"\nSUBJECT: 24 different buildings of a world that goes from prehistory to the modern age. "+ED+"""Row 1: shaman hut of hides with skulls and feathers; druid ring of mossy standing stones around a glowing old tree; tall crooked WIZARD TOWER with pointed teal roof, golden stars and a glowing orange window; alchemist laboratory with copper pipes and green smoke; desert sun shrine with a golden disc; ice chapel with blue crystals.
Row 2: sea shrine on stilts with giant shell and coral; mountain monastery with red pillars and prayer flags; small stone village church with bell; half-timbered inn with a mug sign and lanterns; medieval guardhouse with shields and a brazier; medieval barracks with palisade and training dummies.
Row 3: brick police station of 1900 with blue lamps and a shield; brick fire station of 1900 with red arched doors and bell tower; army barracks of 1900 with flag pole and sentry box; brick school with bell and small yard; post office with envelope sign and pigeons; stone prison with bars and a tower.
Row 4: modern police station of glass with blue lights; modern fire station with red garage doors and training tower; modern army base with radar and camouflage nets; modern school with coloured windows and playground; restaurant with terrace, umbrellas and chef hat sign; open air concert stage with lights and speakers."""
T['fe_b']=G64+"\nSUBJECT: 24 different buildings of a whimsical world, from fairy tale to far future. "+ED+"""Row 1: crooked witch hut on tree roots with a cauldron; enchanted fountain with floating glowing water drops; red and yellow striped circus tent; small puppet theatre wagon; observatory tower of an astrologer with a brass telescope; ancient stone portal with glowing turquoise runes.
Row 2: courthouse with columns and golden scales; newspaper building with a rotating globe; science laboratory with domes and antennas; supermarket with fruit sign; grand hotel; television studio with a satellite dish.
Row 3: future police headquarters, white and navy with cyan holographic shield; future rescue centre with drones on the roof; future military fortress of graphite with orange energy lines; robot workshop with a giant robot arm; hologram theatre with a glowing light bird above; space chapel, a white dome with a golden ring.
Row 4: star temple floating above a golden light ring; star guardian citadel of teal crystal and gold; medieval training ground with archery targets and dummies; zen garden with raked sand and a small pavilion; statue of a great wizard holding a glowing orb; monument with an eternal flame and shields."""
T['fe_mezzi']=G64+"""
SUBJECT: vehicles in profile facing LEFT, no letters, no people.
Row 1: horse-drawn fire pump of 1880 in red and brass (with two horses); horse-drawn police wagon dark blue with bars (with one horse); painted travelling theatre wagon pulled by a horse; wizard's flying carpet with tassels and a lantern; old army supply truck 1930; vintage black police car 1930.
Row 2: vintage red fire engine 1930 with ladder; vintage white ambulance 1930; modern red fire engine long; modern ambulance white and orange; modern police motorbike; military jeep green.
Row 3: modern army truck with canvas; armoured vehicle on eight wheels; yellow school bus; ice cream van; excavator yellow; garbage truck green.
Row 4: future police hover car white navy with cyan lights; future ambulance drone with four rotors; future fire drone red with water tank; armoured hover transport graphite orange; six wheeled moon rover; floating crystal chariot of the stars teal and gold."""
T['fe_arredi']=G64+"""
SUBJECT: small props and scene details, no letters.
Row 1: bubbling cauldron on fire; ritual circle of candles and stones; crystal ball on a small table; stack of old spell books with a candle; small wooden wayside shrine with flowers; stone altar with offerings.
Row 2: wooden pillory; weapon rack with halberds and shields; straw archery target; wooden training dummy with shield; sentry box striped red and white; flag pole with a blue flag.
Row 3: red fire hydrant; blue police lamp post; red and white road barrier; red letter box; blackboard on an easel with drawings of a sun and a tree; market cart with fruits.
Row 4: sandbag wall; radar dish on a tripod; camouflage tent; glowing cyan holographic barrier; small floating patrol drone with a blue light; floating golden star lantern."""
T['fe_magie']=G64+"""
SUBJECT: animated magic and action effects. Each row is ONE effect in SIX frames from left to right, from birth to the end, always centred on the same point, same scale. Bright glowing colours (cyan, turquoise, gold, orange, white, green), never purple or pink.
Row 1: spell explosion: small golden star spark, growing swirl of cyan and golden stars, big ring of stars, fading sparkles.
Row 2: healing light: soft green and golden light rising with small leaves and plus-shaped sparkles, column of light, fading.
Row 3: water jet cloud hitting a fire: small splash, big splash with white steam, steam cloud, fading steam puffs.
Row 4: magic bolt impact: orange fireball hit, burst with flames and golden runes shaped like simple triangles and circles, ring, fading embers."""
for k,t in T.items(): open(f'{Q}/{k}.md','w').write(TESTA.format(nome=k)+t)
print(' '.join(T))
