"""Taglia i fogli disegnati da ChatGPT (grafica/originali) e crea img/atlante.png + img/atlante.json.
Uso: python3 strumenti/taglia.py
I fogli sono griglie 6x4 su fondo magenta. 32 pixel dell'atlante = 1 casella del mondo."""
import json, os, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

QUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(QUI, 'grafica/originali'), os.path.join(QUI, 'img')
os.makedirs(OUT, exist_ok=True)

# nome -> (misura, valore): h = altezza in pixel, w = larghezza in pixel
H = lambda v: ('h', v)
W = lambda v: ('w', v)
FOGLI = {
 'natura': [('quercia',H(92)),('pino',H(96)),('betulla',H(88)),('pino_neve',H(96)),('alberello',H(34)),('ceppo',W(38)),
            ('cespuglio_bacche',W(46)),('cespuglio',W(46)),('roccia',W(48)),('rame_min',W(50)),('stagno_min',W(50)),('ferro_min',W(50)),
            ('argilla',W(50)),('canne',H(44)),('grano_selv',H(38)),('erbe',H(32)),('funghi',H(28)),('fiori',H(26)),
            ('quercia_spoglia',H(90)),('palma',H(92)),('cactus',H(58)),('alveare',H(56)),('pesci',W(40)),('erba_secca',H(22))],
 'edifici': [('totem_cerchio',W(84)),('fuoco',W(76)),('riparo',W(78)),('tenda',W(84)),('capanna',W(90)),('casa_legno',W(94)),
             ('casa_pietra',W(96)),('magazzino',W(94)),('officina',W(94)),('fornace_arg',W(80)),('fonderia',W(76)),('forgia',W(94)),
             ('recinto',W(116)),('pozzo',W(56)),('forno',W(88)),('erborista',W(90)),('mercato',W(94)),('tempio',W(118)),
             ('consiglio',W(122)),('biblioteca',W(96)),('cantiere',W(90)),('tomba',W(44)),('torre',H(110)),('totem',H(82))],
 'persone': [(f'{p}_{r}',None) for p in ('p1','p2','p3') for r in ('uomo','donna','bimbo','bimba','vecchio','vecchia')] +
            [(n,None) for n in ('capo','sciamano','viandante','cacciatore','fiorita','fabbro')],
 'persone2': [(f'{p}_{r}',None) for p in ('p4','p5','p6') for r in ('uomo','donna','bimbo','bimba','vecchio','vecchia')] +
            [(n,None) for n in ('re','cavaliere','scienziato','aviatore','medico','sacerdote')],
 'animali-icone': [('cervo',H(44)),('coniglio',H(14)),('lupo',H(28)),('cinghiale',H(27)),('pecora',H(22)),('mucca',H(34)),
                   ('cavallo',H(44)),('orso',H(46)),('volpe',H(20)),('corvo',H(13)),('capra',H(24)),('gallina',H(13)),
                   ('i_legno',W(32)),('i_pietra',W(32)),('i_corda',W(32)),('i_bacche',W(32)),('i_carne',W(32)),('i_pesce',W(32)),
                   ('i_pane',W(32)),('i_grano',H(32)),('i_vaso',H(32)),('i_vesti',H(32)),('i_ascia',H(32)),('i_metallo',H(32))],
 'preistoria': [('trex',H(150)),('triceratopo',H(84)),('brachiosauro',H(218)),('raptor',H(40)),('stegosauro',H(92)),('pterodattilo',H(58)),
                ('mammut',H(108)),('smilodonte',H(38)),('megaterio',H(82)),('dodo',H(22)),('megacero',H(70)),('rino_lanoso',H(62)),
                ('elefante',H(100)),('leone',H(38)),('rinoceronte',H(58)),('struzzo',H(52)),('coccodrillo',H(20)),('testuggine',H(18)),
                ('cane',H(21)),('gatto',H(15)),('bisonte',H(52)),('scimmia',H(26)),('muschiato',H(56)),('lucente',H(56))],
 'edifici2': [('mulino',H(116)),('mulino_acqua',W(100)),('castello',W(136)),('casa_borgo',W(96)),('casa_mattoni',W(94)),('palazzina',W(94)),
              ('cattedrale',W(118)),('universita',W(130)),('stamperia',W(96)),('faro',H(112)),('porto',W(104)),('fabbrica',W(126)),
              ('stazione',W(122)),('centrale',W(126)),('ospedale',W(122)),('radio',H(116)),('hangar',W(130)),('osservatorio',W(92)),
              ('miniera',W(96)),('macchina',W(72)),('veliero',W(84)),('vaporetto',W(92)),('mongolfiera',H(92)),('aereo',W(76))],
 'oggetti': [('tavola',W(46)),('zattera',W(50)),('canoa',W(56)),('barca_remi',W(58)),('barca_vela',H(72)),('motoscafo',W(64)),
             ('bruciato',H(84)),('rovina',W(84)),('ossa',W(38)),('teschio_grande',W(56)),('nido',W(40)),('relitto',W(72)),
             ('o_lancia',W(34)),('o_arco',H(30)),('o_spada',W(32)),('o_scudo',H(24)),('palizzata',W(34)),('lapide',H(30)),
             ('o_clava',W(28)),('stendardo',H(44)),('torcia',H(32)),('idolo',H(40)),('essiccatoio',W(50)),('spaventapasseri',H(46))],
 'creature': [('soffione',H(56)),('lumacolle',H(66)),('orsofungo',H(60)),('cervofiore',H(58)),('tartaroccia',H(50)),('balena',H(92)),
              ('gattofalena',H(44)),('serpiuma',H(52)),('talpalume',H(32)),('volpebrace',H(42)),('teierone',H(60)),('polpofoglia',H(46)),
              ('istrice',H(36)),('tendone',H(56)),('bicefalo',H(60)),('rospostagno',H(52)),('stellata',H(44)),('arieteghiaccio',H(52)),
              ('airone',H(68)),('batuffolo',H(28)),('manta',H(56)),('mielarmo',H(36)),('ippomare',H(62)),('draghetto',H(56))],
 'cammina': [(f'w_p{e}_{t}_{f}',None) for e,t in [(1,'uomo'),(1,'donna'),(2,'uomo'),(2,'donna'),(3,'uomo'),(3,'donna'),(4,'uomo'),(4,'donna'),(5,'uomo'),(5,'donna'),(6,'uomo'),(6,'donna')] for f in 'ab'],
 'cammina2': [(f'w_p{e}_{t}_{f}',None) for e,t in [(1,'bimbo'),(1,'bimba'),(1,'vecchio'),(1,'vecchia'),(3,'bimbo'),(3,'bimba'),(4,'vecchio'),(4,'vecchia'),(5,'bimbo'),(5,'bimba'),(6,'vecchio'),(6,'vecchia')] for f in 'ab'],
 'schiena': [(f's_p{e}_{t}',None) for e,t in [(1,'uomo'),(1,'donna'),(1,'bimbo'),(1,'bimba'),(1,'vecchio'),(1,'vecchia'),(2,'uomo'),(2,'donna'),(2,'bimbo'),(2,'bimba'),(3,'uomo'),(3,'donna'),
                                              (4,'uomo'),(4,'donna'),(4,'bimbo'),(4,'bimba'),(5,'uomo'),(5,'donna'),(5,'bimbo'),(5,'bimba'),(6,'uomo'),(6,'donna'),(6,'bimbo'),(6,'bimba')]],
 'culture': [(f'cu_{c}_{i}',W(m)) for c in ('gelo','sabbia','riva') for i,m in zip(range(1,7),(80,86,94,96,96,96))] +
            [('cu_gelo_tempio',W(118)),('cu_gelo_centro',W(86)),('cu_sabbia_tempio',W(118)),('cu_sabbia_centro',W(84)),('cu_riva_tempio',W(112)),('cu_riva_centro',W(86))],
 'meraviglie': [('m_cerchio',W(128)),('m_testa',W(100)),('m_piramide',W(136)),('m_tumulo',W(112)),('m_falo',H(116)),('m_antenato',H(108)),
                ('m_arena',W(150)),('m_acquedotto',W(150)),('m_terme',W(140)),('m_palazzo',W(140)),('m_arco',W(116)),('m_eroe',H(110)),
                ('m_porta',W(136)),('m_orologio',H(140)),('m_campanile',H(124)),('m_monastero',W(150)),('m_municipio',W(136)),('m_teatro',W(136)),
                ('m_museo',W(140)),('m_opera',W(140)),('m_serra',W(126)),('m_fondatore',H(132)),('m_parco',W(128)),('m_grattacielo',H(168))],
 'animali-cammina': [(f'c_{n}_{f}',H(h)) for n,h in [('cervo',44),('lupo',28),('cinghiale',27),('pecora',22),('mucca',34),('cavallo',44),('orso',46),('volpe',20),('capra',24),('cane',21),('gallina',13),('coniglio',14)] for f in 'ab'],
 'veicoli': [('v_carretto',W(60)),('v_carro_bue',W(92)),('v_carro',W(100)),('v_slitta',W(64)),('v_carriola',W(44)),('v_biga',W(92)),
             ('v_carrozza',W(100)),('v_locomotiva',W(96)),('v_vagone',W(90)),('v_auto',W(76)),('v_camion',W(84)),('v_tram',W(110)),
             ('o_bancarella',W(64)),('o_lampione',H(54)),('o_panchina',W(46)),('o_vasi',W(40)),('o_botti',W(42)),('o_balle',W(48)),
             ('o_fontanella',W(50)),('o_cartello',H(40)),('o_panni',W(56)),('o_pentola',W(48)),('o_essic_pesce',W(52)),('o_cuccia',W(42))],
 'fronte': [(f'f_p{e}_{t}_{f}',None) for e,t in [(1,'uomo'),(1,'donna'),(2,'uomo'),(2,'donna'),(3,'uomo'),(3,'donna'),(4,'uomo'),(4,'donna'),(5,'uomo'),(5,'donna'),(6,'uomo'),(6,'donna')] for f in 'ab'],
 'schiena-passi': [(f'b_p{e}_{t}_{f}',None) for e,t in [(1,'uomo'),(1,'donna'),(2,'uomo'),(2,'donna'),(3,'uomo'),(3,'donna'),(4,'uomo'),(4,'donna'),(5,'uomo'),(5,'donna'),(6,'uomo'),(6,'donna')] for f in 'ab'],
 'lavori': [(f'l_{e}_{g}_{f}',None) for e,gg in [(1,('ascia','scava','pietra')),(2,('ascia','zappa','mazza')),(3,('ascia','falce','martello')),(5,('piccone','zappa','martello'))] for g in gg for f in 'ab'],
 'gesti': [(f'g_{r}_{q}',None) for r in ('p1_uomo','p2_donna','p4_uomo','p5_donna') for q in ('prega','siede','parla','saluta','lotta_a','lotta_b')],
 'bimbi': [(n+'_'+f,None) for n in ('k_corre1','k_salta1','k_neonato1','k_corre4','k_salta4','k_gattona4','k_corre5','k_corda5','k_palla6','t_legna1','t_cesto4','t_sacco5') for f in 'ab'],
 'guerra-fuoco': [('gf_tenda',W(70)),('gf_catapulta',W(66)),('gf_ariete',W(74)),('gf_armi',W(54)),('gf_palizzata',W(64)),('gf_stendardo',H(52)),
                  ('gf_cannone',W(64)),('gf_polveri',W(54)),('gf_trincea',W(70)),('gf_tenda_cura',W(70)),('gf_filo',W(64)),('gf_vedetta',H(70)),
                  ('f_albero_bruciato',H(78)),('f_ceppo_bruciato',W(44)),('f_albero_fulminato',H(80)),('f_cenere',W(60)),('f_rovina_bruciata',W(70)),('f_capanna_allagata',W(76)),
                  ('vf_carretto',W(46)),('vf_carro_bue',W(56)),('vf_carrozza',W(56)),('vf_locomotiva',W(56)),('vf_auto',W(52)),('vf_camion',W(54))],
 'culture-cose': [('cc_pupazzo',H(40)),('cc_sci',W(48)),('cc_slitta',W(52)),('cc_buca_ghiaccio',W(52)),('cc_orso_ghiaccio',W(54)),('cc_pista',W(64)),
                  ('cc_cammello',H(50)),('cc_oasi',W(66)),('cc_fornace',W(54)),('cc_vetro',W(54)),('cc_obelisco',H(56)),('cc_mattoni',W(48)),
                  ('cc_reti',W(56)),('cc_piroga',W(60)),('cc_pontile',W(60)),('cc_totem_conchiglie',H(52)),('cc_pesce',W(52)),('cc_rimessa_barche',W(66)),
                  ('cc_totem',H(64)),('cc_legnaia',W(52)),('cc_casa_albero',H(84)),('cc_trofei',W(56)),('cc_arnie',W(54)),('cc_intaglio',W(56))],
 'meraviglie2': [(f'm2_{n}',W(w)) for n,w in [('palazzo_ghiaccio',140),('sala_drago',140),('faro_ghiacci',H(130)[1] if False else 110),('trampolino',110),('balene',128),('torre_aurora',100),
                  ('piramide_bianca',140),('leone_sabbia',136),('ziggurat',140),('obelisco_oro',90),('mercato_carovane',140),('ruota_acqua',136),
                  ('casa_canoe',140),('guardiano',100),('tempio_corallo',120),('porto_gru',140),('mercato_galleggiante',136),('faro_strisce',90),
                  ('albero_sala',130),('totem_aquila',100),('quercia_sacra',128),('ponte_palafitte',140),('forte_legno',136),('orso_legno',100)]],
 'culture-gente': [(f'cg_{n}_{f}',None) for n in ('sci','slitta','pupazzo','carovana','anfora','tornio','rete','pagaia','nuoto','intaglia','miele','arco') for f in 'ab'],
 'veicoli2': [('v2_carretto',W(84)),('v2_fieno',W(94)),('v2_mercante',W(94)),('v2_diligenza',W(98)),('v2_botte',W(84)),('v2_calesse',W(88)),
              ('v2_auto1900',W(66)),('v2_berlina',W(72)),('v2_spider',W(72)),('v2_auto_blu',W(72)),('v2_pickup',W(76)),('v2_bus',W(92)),
              ('ba_kayak',W(54)),('ba_corteccia',W(56)),('ba_drakkar',W(96)),('ba_cocca',W(86)),('ba_rompighiaccio',W(100)),('ba_zattera_casa',W(74)),
              ('ba_giunchi',W(58)),('ba_feluca',W(80)),('ba_dhow',W(94)),('ba_bilanciere',W(72)),('ba_doppia',W(90)),('ba_peschereccio',W(82))],
 'veicoli-fronte': [(f'v{q}_{n}',H(h)) for n,h in [('carretto',58),('fieno',64),('mercante',66),('bue',58),('diligenza',70),('calesse',60),
                    ('auto1900',44),('berlina',44),('auto_blu',42),('pickup',46),('camion',52),('bus',56)] for q in 'fs'],
 'dettagli-paese': [('dp_orto',W(46)),('dp_spaventapasseri',H(40)),('dp_abbeveratoio',W(40)),('dp_pollaio',W(48)),('dp_colombaia',H(54)),('dp_casotto',H(48)),
                    ('dp_muretto',W(46)),('dp_staccionata',W(42)),('dp_ponticello',W(56)),('dp_pozzo',H(50)),('dp_legnaia',W(46)),('dp_attrezzi',W(42)),
                    ('dp_fioriera',W(34)),('dp_carriola',W(42)),('dp_anfore',W(36)),('dp_cartello',W(34)),('dp_lanterna',H(46)),('dp_edicola',H(42)),
                    ('dp_casse',W(42)),('dp_botte',W(40)),('dp_mastello',W(36)),('dp_incudine',W(32)),('dp_panca',W(46)),('dp_altalena',W(46))],
 'dettagli-natura': [('dn_rossi',W(24)),('dn_porcini',W(24)),('dn_felce',W(36)),('dn_tronco',W(46)),('dn_ceppo_funghi',W(38)),('dn_sassi',W(38)),
                     ('dn_stagno',W(58)),('dn_tife',H(40)),('dn_azzurri',W(28)),('dn_gialli',W(28)),('dn_lamponi',W(36)),('dn_cardo',H(32)),
                     ('dn_masso',W(44)),('dn_arco',W(60)),('dn_formicaio',W(34)),('dn_nido',W(30)),('dn_castoro',W(50)),('dn_tana',W(38)),
                     ('dn_fico',W(32)),('dn_rovo',W(32)),('dn_pinetto',H(42)),('dn_ghiaccio',W(40)),('dn_palmetta',H(44)),('dn_conchiglie',W(28))],
 'dettagli-culture': [('dc_igloo',W(58)),('dc_lanterna_ghiaccio',W(26)),('dc_pelli',W(42)),('dc_ometto',H(42)),('dc_cani_slitta',W(48)),('dc_cigno',W(42)),
                      ('dc_tenda_ombra',W(62)),('dc_tappeti',W(48)),('dc_lampade',W(44)),('dc_dattero_vaso',H(56)),('dc_meridiana',W(34)),('dc_spezie',W(44)),
                      ('dc_amaca',W(56)),('dc_cocchi',W(34)),('dc_tavole',W(44)),('dc_nasse',W(46)),('dc_arco_pesce',W(56)),('dc_brace',W(38)),
                      ('dc_orsetto',H(36)),('dc_casetta_uccelli',H(48)),('dc_cesto_funghi',W(32)),('dc_casina_erba',W(56)),('dc_bersaglio',H(40)),('dc_sonagli',H(48))],
 'dettagli-moderni': [('dm_statua',H(62)),('dm_fontana',W(54)),('dm_arco_rose',W(46)),('dm_burattini',W(52)),('dm_stemma',H(52)),('dm_abbeveratoio',W(48)),
                      ('dm_lampione',H(60)),('dm_buca',H(32)),('dm_colonna',H(50)),('dm_edicola',W(48)),('dm_velocipede',W(38)),('dm_carbone',W(44)),
                      ('dm_cabina',H(50)),('dm_benzina',H(46)),('dm_bici',W(42)),('dm_idrante',H(22)),('dm_panchina',W(44)),('dm_palo',H(66)),
                      ('dm_tulipani',W(48)),('dm_siepe',H(42)),('dm_gazebo',W(60)),('dm_vaschetta',H(34)),('dm_pergola',W(58)),('dm_zucche',W(50))],
 'interazioni': [(f'x_{n}_{f}',None) for n in ('cane','abbraccio','coppia','pastore','galline','mungi','girotondo','balla','flauto','pentola','racconta','canna') for f in 'ab'],
 'torri': [(f'to_{n}',H(h)) for n,h in [('vedetta',118),('albero',138),('campanile_legno',130),('druido',122),('falconi',126),('ruota',118),
           ('ghiaccio',132),('fuoco_neve',118),('rune',130),('balena',112),('cupola_neve',126),('orologio_neve',138),
           ('minareto',142),('vento',122),('spirale',136),('fango',114),('colombi',122),('astronomo',130),
           ('bambu',118),('corallo',128),('tonda',124),('acquedotto',122),('ferro',176),('deco',178)]],
 'monumenti': [(f'mo_{n}',W(v)) for n,v in [('cervo',110),('sorgente',124),('anfiteatro',136),('porta_albero',124),('giardino_legno',128),('gufo',100),
               ('mammut',124),('arco_ghiaccio',118),('nave_tomba',136),('terme_neve',134),('lago_pattini',136),('orso_roccia',112),
               ('rupe',138),('cisterna',132),('re_seduto',108),('giardini',138),('disco',106),('leoni_alati',132),
               ('polpo',124),('colosso',122),('arco_balena',120),('colonna',90),('ruota',136),('ponte',142)]],
 'lavori2': [(f'l_{n}_{f}',None) for n in ('1_asciaf','1_pietraf','1_zappam','2_asciaf','2_mazzaf','2_zappam','3_asciaf','3_martellof','3_falcem','5_asciaf','5_martellof','5_zappam') for f in 'ab'],
 'lavori3': [(f'l_{n}_{f}',None) for n in ('4_asciam','4_zappam','6_asciaf','6_zappaf','6_martellof','7_asciam','7_zappam','7_martellom','7_asciaf','7_zappaf','7_martellof','6_asciam') for f in 'ab'],
 'soldati': [(f'so_{n}_{f}',None) for n in ('arco1','arco2m','arco2f','arco3m','arco3f','balestra','mosc4m','mosc4f','fuc5','fuc6m','fuc6f','fionda') for f in 'ab'],
 'navi-guerra': [(f'na_{n}',v if type(v) is tuple else W(v)) for n,v in [('pirata', 128), ('pirata_fuoco', ('k','na_pirata')), ('pirata_affonda', 118), ('corsaro', 84), ('corsaro_affonda', 78), ('tana', 112), ('galeone', 128), ('galeone_fuoco', ('k','na_galeone')), ('galeone_affonda', 118), ('corazzata', 124), ('corazzata_fuoco', ('k','na_corazzata')), ('corazzata_affonda', 112)]] + [(f'pi_{n}',H(48)) for n in ('uomo_a','uomo_b','capo_a','capo_b','lotta_a','lotta_b')] + [(f'na_{n}',W(v)) for n,v in [('arsenale', 100), ('batteria', 78), ('relitto', 58), ('forziere', 34), ('spruzzo', 30), ('nave_affonda', 88)]],
 'navi-affondano': [(f'nf_{n}_{i+1}',('k',f'na_{n}')) for n in ('pirata','corsaro','galeone','corazzata') for i in range(6)],
 'gesti2': [(f'g_{r}_{q}',None) for r in ('p1_donna','p2_uomo','p3_uomo','p3_donna') for q in ('prega','siede','parla','saluta','lotta_a','lotta_b')],
 'gesti3': [(f'g_{r}_{q}',None) for r in ('p4_donna','p5_uomo','p6_uomo','p6_donna') for q in ('prega','siede','parla','saluta','lotta_a','lotta_b')],
 'speciali-cammina': [(f'w_{n}_{f}',None) for n in ('capo','sciamano','viandante','cacciatore','fiorita','fabbro','re','cavaliere','scienziato','aviatore','medico','sacerdote') for f in 'ab'],
 'alberi': [(f'al_{n}',H(h)) for n,h in [('acero',94),('salice',92),('pioppo',108),('castagno',98),('faggio',98),('melo',72),
            ('larice',96),('peccio',112),('abete',94),('abete_neve',96),('betulla_neve',88),('pino_storto',84),
            ('acacia',84),('baobab',104),('ulivo',72),('cipresso',98),('dattero',96),('drago',84),
            ('cocco',96),('mangrovia',76),('banano',70),('bambu',86),('ciliegio',84),('fico',98)]],
 'teschi': [(f'te_{n}',W(v)) for n,v in [('muschio', 138), ('drago', 150), ('mammut', 140), ('rupe', 146), ('corallo', 142), ('balena', 140), ('torre', 112), ('piramide', 140), ('ghiaccio', 138), ('cervo', 132), ('faro', 132), ('festa', 132), ('totem', 58), ('altare', 118), ('ariete', 102), ('trono', 112), ('cristallo', 92), ('fontana', 100), ('palo', 34), ('lapide', 56), ('bue', 60), ('mucchio', 56), ('torcia', 26), ('lanterna', 42)]],
 'sport': [(f'sp_{n}',W(v)) for n,v in [('campetto',176),('campo_tribuna',190),('stadio',228),('stadio_grande',236),('pista',214),('velodromo',206),
           ('pista_sci',214),('seggiovia',226),('pattini',184),('slittino',196),('sauna',92),('hockey',200),
           ('lotta',164),('cammelli',204),('sferisterio',176),('piscina',180),('volley',164),('regata',178),
           ('arcieri',164),('percorso',172),('ippodromo',206),('tennis',176),('bocce',164),('giochi',150)]],
 'giocatori': [(f'j_{n}_{f}',None) for n in ('rosso','blu','portiere','rossa','sciatore','sciatrice','pattina','slittino','arciere','tifoso','tifosa','surf') for f in 'ab'],
 'icone': [(n,('q',48)) for n in ('u_fulmine','u_pioggia','u_neve','u_sole','u_tornado','u_meteora','u_bosco','u_cesto','u_cervo','u_lupo','u_idea','u_cura',
           'u_orme','u_libro','u_gente','u_lavoro','u_mondo','u_dono','u_luna','u_occhio','u_preghiera','u_fiamma','u_teschio','u_neonato')],
}

def leggi(nome, sfondo=None):
    a = np.asarray(Image.open(f'{SRC}/{nome}.png').convert('RGB')).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = np.minimum(r, b) - g
    fondo = (mag > 110) & (abs(r - b) < 70)
    # frange rosate attaccate al fondo
    bordo = nd.binary_dilation(fondo, iterations=3) & (mag > 38) & (abs(r - b) < 80)
    return a.astype(np.uint8), ~(fondo | bordo)

def celle(mask):
    hh, ww = mask.shape
    lab, n = nd.label(mask, structure=np.ones((3, 3)))
    ch, cw = hh / 4, ww / 6
    out = [np.zeros_like(mask) for _ in range(24)]
    if n == 0: return out
    com = nd.center_of_mass(mask, lab, range(1, n + 1)); peso = nd.sum(mask, lab, range(1, n + 1))
    slices = nd.find_objects(lab)
    for i, (cy, cx) in enumerate(com):
        if peso[i] < 14: continue
        k = min(3, int(cy / ch)) * 6 + min(5, int(cx / cw))
        s = slices[i]; out[k][s] |= (lab[s] == i + 1)
    return out

def riduci(a, m, w, h):
    f = m.astype(np.float32)
    ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    f = f[y0:y1, x0:x1]; c = a[y0:y1, x0:x1].astype(np.float32) * f[..., None]
    al = np.asarray(Image.fromarray(f, 'F').resize((w, h), Image.BOX))
    ch = [np.asarray(Image.fromarray(c[..., i], 'F').resize((w, h), Image.BOX)) for i in range(3)]
    rgb = np.stack(ch, -1) / np.maximum(al, 1e-3)[..., None]
    # un filo di nitidezza, per non impastare i pixel
    sf = np.stack([nd.uniform_filter(rgb[..., i], 3) for i in range(3)], -1)
    rgb = np.clip(rgb + (rgb - sf) * 0.35, 0, 255)
    return np.dstack([rgb, np.where(al > 0.45, 255, 0)]).astype(np.uint8)

def tinta(img, natura):
    """La tavolozza di Albori: ombre prugna, verdi che vanno verso il verde acqua, luci calde."""
    o = img.copy().astype(np.float32); rgb = o[..., :3] / 255
    mx, mn = rgb.max(-1), rgb.min(-1); d = np.maximum(mx - mn, 1e-5)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    if natura:
        verde = np.clip((g - np.maximum(r, b)) / d, 0, 1) * np.clip((d - .06) * 6, 0, 1)
        giallo = ((r >= b) & (g > b) & (g >= r * .92)).astype(np.float32) * np.clip((d - .08) * 5, 0, 1)
        q = np.clip(verde + giallo * .75, 0, 1)[..., None]
        nuovo = np.stack([r * .62, g * .93, np.clip(b * .75 + g * .42, 0, 1)], -1)
        rgb = rgb * (1 - q * .72) + nuovo * q * .72
    lum = rgb @ np.array([.3, .59, .11])
    k = np.clip(1 - lum / .34, 0, 1)[..., None] * .55
    prugna = np.array([44, 22, 58]) / 255
    rgb = rgb * (1 - k) + (prugna * (.55 + lum[..., None] * 1.4)) * k
    o[..., :3] = np.clip(rgb * 255, 0, 255)
    return o.astype(np.uint8)

def rotazione(img, fun):
    o = img.copy().astype(np.float32) / 255; r, g, b = o[..., 0], o[..., 1], o[..., 2]
    o[..., :3] = np.clip(np.stack(fun(r, g, b), -1), 0, 1); o[..., 3] = img[..., 3] / 255
    return (o * 255).astype(np.uint8)

# le celle con un adulto in piedi, da cui si prende la misura di tutto il foglio
RIF = {'lavori2': (0, 6, 12, 18), 'lavori3': (0, 6, 12, 18), 'soldati': (0, 6, 12, 18), 'gesti': (3, 9, 15, 21), 'gesti2': (3, 9, 15, 21), 'gesti3': (3, 9, 15, 21), 'interazioni': (2, 4, 14, 8), 'giocatori': (0, 2, 6, 18), 'speciali-cammina': (4, 6, 10, 16, 20)}
VERDI = ('natura', 'alberi', 'dettagli-natura')
sprite = {}; scale = {}
def vecchi():
    for foglio, voci in FOGLI.items():
        a, m = leggi(foglio); cc = celle(m); scala = None
        if foglio.startswith('persone') or foglio in ('cammina', 'cammina2', 'schiena', 'fronte', 'schiena-passi', 'lavori', 'gesti', 'bimbi', 'culture-gente', 'lavori2', 'lavori3', 'soldati', 'gesti2', 'gesti3', 'speciali-cammina', 'interazioni', 'giocatori'):
            rif = RIF[foglio] if foglio in RIF else (18, 20, 22) if foglio == 'bimbi' else (6, 8, 18) if foglio == 'culture-gente' else (0, 6, 12) # nei bimbi la misura la danno gli adulti dell'ultima riga
            alt = [np.ptp(np.where(cc[i])[0]) + 1 for i in rif]; scala = 46 / np.median(alt)
        for (nome, mis), c in zip(voci, cc):
            if c.sum() < 50: print('VUOTO', foglio, nome); continue
            ys, xs = np.where(c); sh, sw = np.ptp(ys) + 1, np.ptp(xs) + 1
            if mis is None: k = scala
            elif mis[0] == 'k': k = scale[mis[1]] # stessa scala di un altro sprite già tagliato
            elif mis[0] == 'h': k = mis[1] / sh
            elif mis[0] == 'w': k = mis[1] / sw
            else: k = mis[1] / max(sh, sw)
            scale[nome] = k
            img = riduci(a, c, max(1, round(sw * k)), max(1, round(sh * k)))
            if foglio == 'soldati' or nome.startswith('pi_'): # i piedi stanno al centro: mirando e sparando la figura non si sposta
                piedi = np.where(img[-max(3, img.shape[0] // 12):, :, 3] > 0)[1]; cx = int(round((piedi.min() + piedi.max()) / 2)); lato = max(cx, img.shape[1] - cx) + 1
                img = np.pad(img, ((0, 0), (lato - cx, lato - (img.shape[1] - cx)), (0, 0)))
            if nome.startswith('nf_') or nome in ('na_pirata', 'na_pirata_fuoco', 'na_galeone', 'na_galeone_fuoco', 'na_corazzata', 'na_corazzata_fuoco', 'na_corsaro'): # stesso centro per tutta la sequenza
                col = [n for n, _ in voci].index(nome) % 6; cx = min(img.shape[1], max(0, round(((col + .5) * m.shape[1] / 6 - xs.min()) * k))); lato = max(cx, img.shape[1] - cx)
                img = np.pad(img, ((0, 0), (lato - cx, lato - (img.shape[1] - cx)), (0, 0)))
            sprite[nome] = img if foglio == 'creature' else tinta(img, foglio in VERDI or nome in ('riparo', 'recinto', 'tomba', 'u_bosco', 'muschiato'))

    # varianti ricavate, senza chiedere altri disegni
    def autunno(r, g, b):
        q = np.clip((g - r * .95) * 8, 0, 1); l = g
        return r * (1 - q) + np.clip(l * 1.45 + .12, 0, 1) * q, g * (1 - q) + l * .62 * q, b * (1 - q) + l * .42 * q
    def fiorito(r, g, b):
        q = np.clip((g - r * .95) * 8, 0, 1); l = g
        return r * (1 - q) + np.clip(l * 1.35 + .18, 0, 1) * q, g * (1 - q) + l * .82 * q, b * (1 - q) + np.clip(l * .95 + .08, 0, 1) * q
    for n in ('quercia', 'betulla', 'cespuglio', 'al_acero', 'al_pioppo', 'al_castagno', 'al_faggio', 'al_melo', 'al_ciliegio'): sprite[n + '_aut'] = rotazione(sprite[n], autunno)
    for n in ('betulla', 'quercia', 'al_melo'): sprite[n + '_fior'] = rotazione(sprite[n], fiorito)
    sprite['carbone'] = rotazione(sprite['roccia'], lambda r, g, b: (r * .36, g * .33, b * .42))
    sprite['cristallo'] = rotazione(sprite['stagno_min'], lambda r, g, b: (r * .55, np.clip(g * 1.05 + .08, 0, 1), np.clip(b * 1.25 + .16, 0, 1)))
    sprite['i_libro'] = sprite['u_libro']; sprite['i_fiamma'] = sprite['u_fiamma']

# ---- le tavole del giro 17, tagliate in parallelo ----
def riga_celle(mask, cols, rows):
    hh, ww = mask.shape; lab, n = nd.label(mask, structure=np.ones((3, 3))); out = [np.zeros_like(mask) for _ in range(cols * rows)]
    if n == 0: return out
    com = nd.center_of_mass(mask, lab, range(1, n + 1)); peso = nd.sum(mask, lab, range(1, n + 1)); sl = nd.find_objects(lab)
    for i, (cy, cx) in enumerate(com):
        if peso[i] < 14: continue
        k = min(rows - 1, int(cy / (hh / rows))) * cols + min(cols - 1, int(cx / (ww / cols))); s = sl[i]; out[k][s] |= (lab[s] == i + 1)
    return out
def taglia17(foglio):
    from tavole17 import T
    cols, rows, gruppi = T[foglio]; a, m = leggi(foglio); cc = riga_celle(m, cols, rows); cw, ch = m.shape[1] / cols, m.shape[0] / rows; out = {}; q = 0
    for nomi, mis, anc in gruppi:
        celle_ = cc[q:q + len(nomi)]; ind = list(range(q, q + len(nomi))); q += len(nomi); box = []
        for c in celle_: ys, xs = np.where(c); box.append(None if len(ys) < 50 else (ys.min(), ys.max() + 1, xs.min(), xs.max() + 1))
        alt = lambda i: box[i][1] - box[i][0]
        lar = lambda i: box[i][3] - box[i][2]
        if box[0] is None: print('VUOTO', foglio, nomi[0]); continue
        t, v = mis
        k = v / {'h': lambda: alt(0), 'w': lambda: lar(0), 'q': lambda: max(alt(0), lar(0)), 'adulto': lambda: np.median([alt(i) for i in ((14, 20) if foglio[:3] in ('gb_', 'gn_') else (2, 8)) if box[i]]), 'secondo': lambda: alt(1), 'terzo': lambda: alt(2), 'fisso': lambda: 1, 'quarto_w': lambda: lar(3)}[t]()
        terra = max(b[1] - (ind[i] // cols) * ch for i, b in enumerate(box) if b)
        for i, (nome, c, b) in enumerate(zip(nomi, celle_, box)):
            if b is None: print('VUOTO', foglio, nome); continue
            y0, y1, x0, x1 = b; img = riduci(a, c, max(1, round((x1 - x0) * k)), max(1, round((y1 - y0) * k)))
            if anc != 'centro':
                if anc == 'cella': cx = round(((ind[i] % cols + .5) * cw - x0) * k)
                elif anc == 'testa': cx = round(np.where(img[:max(3, int(img.shape[0] * .4)), :, 3] > 0)[1].mean())
                else: p = np.where(img[-max(3, img.shape[0] // 9):, :, 3] > 0)[1]; cx = int(round((p.min() + p.max()) / 2)) if not (nome.endswith('_5')) else img.shape[1] // 2
                lato = max(cx, img.shape[1] - cx); img = np.pad(img, ((0, 0), (max(0, lato - cx), max(0, lato - (img.shape[1] - cx))), (0, 0)))
                if anc == 'cella' and not (nome[:2] == 'dr' and nome.split('_')[-1] in ('3', '4', '5', '8', '9', '10')): giu = round((terra - (y1 - (ind[i] // cols) * ch)) * k); img = np.pad(img, ((0, max(0, giu)), (0, 0), (0, 0)))
            img = tinta(img, foglio == 'colture'); img[..., :3] = np.minimum(255, (img[..., :3].astype(np.uint16) + 4) // 8 * 8); out[nome] = img
    return out

# ogni tavola già ritagliata resta in memoria finché non cambiano il disegno, le misure o questo programma
def in_memoria(foglio):
    import hashlib, pickle
    from tavole17 import T
    base = os.path.expanduser('~/Library/Caches/albori-ritagli'); os.makedirs(base, exist_ok=True)
    k = hashlib.md5(open(f'{SRC}/{foglio}.png', 'rb').read() + repr(T[foglio]).encode() + open(os.path.abspath(__file__), 'rb').read()).hexdigest(); p = f'{base}/{foglio}.pkl'
    if os.path.exists(p):
        try:
            v, r = pickle.load(open(p, 'rb'))
            if v == k: return r
        except Exception: pass
    r = taglia17(foglio); pickle.dump((k, r), open(p, 'wb')); return r

if __name__ == '__main__':
    import sys
    from concurrent.futures import ProcessPoolExecutor
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from tavole17 import T
    ci = [f for f in T if os.path.exists(f'{SRC}/{f}.png')]; print('mancano', [f for f in T if f not in ci]); nuovi = {}
    with ProcessPoolExecutor(6) as ex:
        for r in ex.map(in_memoria, ci): nuovi.update(r)
    vecchi(); LARGO, ALTO = 2048, 4096; from concurrent.futures import ThreadPoolExecutor; scrive = ThreadPoolExecutor(3); salva = []; pos = {}; pagine = []
    def impagina(gruppo, primo):
        x = y = riga = 0; pag = primo; fogli = {}
        for n in sorted(gruppo, key=lambda n: -gruppo[n].shape[0]):
            h, w = gruppo[n].shape[:2]
            if x + w + 2 > LARGO: x, y, riga = 0, y + riga + 2, 0
            if y + h + 2 > ALTO: x = y = riga = 0; pag += 1
            pos[n] = [x + 1, y + 1, w, h] + ([pag] if pag else []); fogli.setdefault(pag, []).append(n); x += w + 2; riga = max(riga, h)
        for p, l in fogli.items():
            at = np.zeros((max(pos[n][1] + pos[n][3] for n in l) + 1, LARGO, 4), np.uint8)
            for n in l: px, py, w, h = pos[n][:4]; at[py:py + h, px:px + w] = gruppo[n]
            salva.append(scrive.submit(Image.fromarray(at).save, f'{OUT}/atlante{p or ""}.png', compress_level=9)); pagine.append(at.shape)
        return pag + 1
    # le icone nuove stanno nella prima pagina, quella che usa anche l'interfaccia
    for n in [n for n in nuovi if n.startswith('u2_')]: sprite[n] = nuovi.pop(n)
    prox = impagina(sprite, 0); prox = impagina(nuovi, prox); [s.result() for s in salva]
    for n, da in {'pecora': 'c_pecora_b', 'mucca': 'c_mucca_b'}.items(): pos.setdefault(n, pos[da]) # le bestie che hanno solo la camminata stanno ferme sul secondo passo
    from tavole17 import ALIAS
    for n, da in ALIAS.items():
        if da in pos: pos.setdefault(n, pos[da])
    json.dump(pos, open(f'{OUT}/atlante.json', 'w'), separators=(',', ':')); print(len(pos), 'sprite', pagine)

    # logo, copertina, icona
    a, m = leggi('logo'); ys, xs = np.where(m)
    rgba = np.dstack([a, np.where(m, 255, 0).astype(np.uint8)])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(rgba).save(f'{OUT}/logo.png', optimize=True); print('logo', rgba.shape)
    Image.open(f'{SRC}/copertina.png').convert('RGB').save(f'{OUT}/copertina.jpg', quality=90)
