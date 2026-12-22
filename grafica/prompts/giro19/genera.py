"""Giro 19: le cose strane della modalità Divina (zombie, alieni, kamikaze, mostri, bombe, scoppi). Uso: python3 genera.py ; ./disegna.sh nome..."""
import os
Q=os.path.dirname(os.path.abspath(__file__)); testa=open(f'{Q}/../giro18/fe_magie.md').read().split('SUBJECT:')[0]
S={}
CAM="walking in profile facing RIGHT frame 1 (legs wide apart); walking in profile facing RIGHT frame 2 (legs together, passing); standing still seen from the FRONT; walking away seen from BEHIND"
RIGHE="animation frames of FOUR characters, one per row, six frames each. Same character, same clothes, same colours and same body size across the six frames of a row, all feet on the same line. Funny and cartoonish, no gore, no blood. No purple or pink anywhere.\n"
S['sx_zombie']=RIGHE+f"""Row 1: ZOMBIE MAN, green skin, torn brown clothes, one eye bigger than the other, arms stretched forward. Six frames: {CAM}; lunging to bite with arms forward facing right; climbing out of the ground, only upper half visible with dirt around.
Row 2: ZOMBIE WOMAN, green skin, messy hair, torn blue dress. Same six frames.
Row 3: FAT BIG ZOMBIE, one third bigger, green skin, tiny torn shirt, belly out. Same six frames.
Row 4: SKELETON with rusty helmet and small round shield. Same six frames."""
S['sx_alieni']=RIGHE+f"""Row 1: LITTLE GREEN ALIEN, big head, huge black eyes, silver suit, small ray gun. Six frames: {CAM}; shooting the ray gun facing right; waving hello seen from the front.
Row 2: ALIEN WAR WALKER, small dome cockpit with an alien inside on three thin metal legs, teal and silver, taller than the others. Six frames: walking in profile facing RIGHT frame 1; walking frame 2; standing front view; seen from behind; firing a cyan ray facing right; broken and smoking on the ground.
Row 3: CARTOON DAREDEVIL MAN with aviator goggles, leather flying cap, long red scarf, hugging a huge round black cartoon bomb with a lit sparkling fuse. Six frames: {CAM}; sprinting and shouting facing right with the bomb held over the head; standing front view with the bomb over the head, fuse almost finished, covering one ear.
Row 4: CARTOON DAREDEVIL WOMAN with aviator goggles, leather flying cap, long red scarf, hugging a huge round black cartoon bomb with a lit sparkling fuse. Same six frames."""
S['sx_mostri']=RIGHE+"""Row 1: GIANT LIZARD MONSTER standing on two legs, green with orange back spikes, long tail. Six frames: walking in profile facing RIGHT frame 1; walking frame 2; standing front view; seen from behind; breathing fire facing right; roaring with head up facing right.
Row 2: GIANT EVIL ROBOT, rusty red and grey metal, glowing yellow eyes, claw hands. Six frames: walking in profile facing RIGHT frame 1; walking frame 2; standing front view; seen from behind; punching facing right; broken in pieces on the ground.
Row 3: GHOST, white pale-blue sheet ghost with a cute scary face, floating. Six frames: floating facing right frame 1; floating facing right frame 2; front view; from behind; scaring with arms up; fading away with small wisps.
Row 4: LITTLE RED DEMON with horns, tail and trident. Six frames: walking in profile facing RIGHT frame 1; walking frame 2; standing front view; seen from behind; throwing a fireball facing right; laughing front view."""
S['sx_bombe']="""24 different single objects, no text, no symbols that look like letters.
Row 1: round black cartoon bomb with lit fuse; bundle of three red dynamite sticks with fuse; wooden gunpowder barrel with fuse; glass bottle with burning rag; big olive aerial bomb with fins, nose DOWN, falling vertically; huge yellow and black atomic bomb with fins, nose DOWN, falling vertically.
Row 2: ice bomb, frosty light-blue sphere with snowflake; green slime bomb, dripping sphere; black hole bomb, dark sphere with orange ring; party bomb, colourful sphere with confetti in yellow, teal, orange; naval mine with spikes; long white missile with red fins, nose DOWN, falling vertically.
Row 3: small classic flying saucer silver with green dome; very big alien mothership, wide, many cyan lights; small alien drop pod landed in the ground; toxic waste barrel yellow leaking green slime; broken gravestone with a green hand coming out; swirling green portal standing on stones.
Row 4: black hole vortex, dark swirling disc with orange glow; crashed flying saucer half in the ground; egyptian sarcophagus standing open; giant rubber duck yellow; giant chicken standing in profile facing right; giant carnivorous plant with teeth in a clump of leaves."""
S['sx_scoppi']="""animated explosions. Each row is ONE effect in SIX frames from left to right, from birth to the end, always centred on the same point, same scale, all resting on the same ground line. Never purple or pink.
Row 1: big fiery explosion: white flash, orange fireball, bigger fireball with debris, dark smoke ball, smoke breaking up, last puffs.
Row 2: atomic mushroom cloud: white flash dome, rising orange fireball, mushroom cloud with glowing cap, big tall mushroom cloud, fading brown mushroom, thin smoke.
Row 3: ice explosion: small pale-blue spark, burst of ice crystals, big ring of ice spikes, snow cloud, falling snowflakes, last flakes.
Row 4: green slime explosion: small green splash, big splash, giant splash with drops, slime puddle with bubbles, puddle, small puddle."""
for n,t in S.items(): open(f'{Q}/{n}.md','w').write(testa.replace('fe_magie','%s'%n)+'SUBJECT: '+t)
