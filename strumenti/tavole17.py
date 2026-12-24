"""Le tavole del giro 17: popoli diversi, epoche nuove, battaglie. Ogni voce dice come si taglia un foglio.
foglio -> (colonne, righe, [gruppi]); gruppo = (nomi, misura, ancora). La misura vale per la prima cella e poi per tutto il gruppo.
ancora: 'centro' (riquadro), 'piedi', 'testa', 'cella' (centro della cella e stessa linea di terra)."""
H = lambda v: ('h', v)
W = lambda v: ('w', v)
STILI = ['felci', 'graticci', 'corteccia', 'pagode', 'fiordi', 'yurte', 'fango', 'terrazze', 'palafitte', 'calce']
EPOCHE = ['vapore', 'elettrica', 'citta', 'rete', 'domani', 'orbita', 'stelle']
T = {}
uno = lambda pref, mis: [([f'{pref}_{i}'], m, 'centro') for i, m in enumerate(mis) if m]
for s in STILI:
    T[f'st_{s}'] = (6, 4, uno(f'st_{s}', [W(80), W(88), W(88), W(94), W(94), W(94), W(94), W(100), W(98), W(98), W(98), W(84),
                                          W(94), W(92), W(90), W(84), W(90), W(96), W(114), W(118), W(54), H(112), W(96), W(96)]))
for e in EPOCHE:
    for v in 'ns':
        T[f'em_{e}_{v}'] = (6, 4, uno(f'em_{e}_{v}', [W(92), W(86), W(94), W(96), W(98), W(96), W(92), W(94), W(94), W(96), H(172), W(92),
                                                      W(98), W(94), W(98), W(122), W(116), W(98), W(118), W(122), W(66), H(132), W(110), W(100)]))
persone = lambda n: (6, 4, [([f'{n}_{i}' for i in range(24)], ('adulto', 46), 'testa')])
for s in STILI: T[f'ga_{s}'] = persone(f'ga_{s}'); T[f'gb_{s}'] = persone(f'gb_{s}')
for e in EPOCHE:
    for v in 'ns': T[f'gm_{e}_{v}'] = persone(f'gm_{e}_{v}')
    T[f'gn_{e}'] = persone(f'gn_{e}')
# soldati: sei fotogrammi per riga (marcia, marcia, guardia, carica, colpo, caduto)
TRUPPE = {'primi': ['clava', 'lancia', 'fionda', 'capotribu'], 'bronzo': ['scudo', 'gladio', 'arco', 'giavellotto'], 'regni': ['cavaliere', 'alabarda', 'balestra', 'stendardo'],
          'polvere': ['moschetto', 'baionetta', 'fucile', 'granata'], 'popoli': ['fiordo', 'savana', 'bambu', 'laguna'], 'futuro': ['assalto', 'razzo', 'laser', 'stella']}
for f, l in TRUPPE.items(): T[f'ba_{f}'] = (6, 4, [([f'tr_{n}_{i}' for i in range(6)], ('secondo', 48), 'piedi') for n in l])
T['ba_cavalli'] = (6, 4, [([f'tr_{n}_{i}' for i in range(6)], ('terzo', 80), 'centro') for n in ['lanciere', 'paladino', 'ussaro', 'cammelliere']])
T['ba_macchine'] = (6, 4, [(['mg_catapulta_0', 'mg_catapulta_1', 'mg_catapulta_2'], W(82), 'cella'), (['mg_trabucco_0', 'mg_trabucco_1', 'mg_trabucco_2'], W(96), 'cella'),
    (['mg_ariete_0', 'mg_ariete_1'], W(90), 'cella'), (['mg_torre'], H(118), 'centro'), (['mg_cannone_0', 'mg_cannone_1', 'mg_cannone_2'], W(66), 'cella'),
    (['mg_obice_0', 'mg_obice_1'], W(74), 'cella'), (['mg_carro_0', 'mg_carro_1', 'mg_carro_2', 'mg_carro_rotto'], W(92), 'cella'),
    (['mg_carroscudi'], W(82), 'centro'), (['mg_balista_0', 'mg_balista_1'], W(80), 'cella'), (['mg_polveri'], W(54), 'centro'), (['mg_tenda'], W(92), 'centro'), (['mg_tamburo'], W(40), 'centro')])
T['ba_macchine2'] = (6, 4, [(['mg_tank_0', 'mg_tank_1', 'mg_tank_2'], W(98), 'cella'), (['mg_razzi_0', 'mg_razzi_1'], W(96), 'cella'), (['mg_tank_rotto'], W(94), 'centro'),
    (['mg_drone_0', 'mg_drone_1', 'mg_drone_2'], W(58), 'cella'), (['mg_robot_0', 'mg_robot_1', 'mg_robot_2'], H(74), 'cella'),
    (['mg_hover_0', 'mg_hover_1', 'mg_hover_2'], W(94), 'cella'), (['mg_cupola_0', 'mg_cupola_1'], W(80), 'cella'), (['mg_robot_rotto'], W(62), 'centro'),
    (['mg_canna_0', 'mg_canna_1'], W(96), 'cella'), (['mg_cristallo_0', 'mg_cristallo_1'], W(84), 'cella'), (['fx_missile'], W(38), 'centro'), (['fx_plasma'], W(34), 'centro')])
T['ba_effetti'] = (6, 4, [([f'fx_botto_{i}' for i in range(6)], ('terzo', 92), 'cella'), ([f'fx_polvere_{i}' for i in range(6)], ('quarto_w', 104), 'cella'),
    (['fx_stella'], W(18), 'centro'), (['fx_cozzo'], W(40), 'centro'), (['fx_schegge'], W(36), 'centro'), (['fx_scudorotto'], W(34), 'centro'), (['fx_palla'], W(42), 'centro'), (['fx_pietra'], W(34), 'centro'),
    (['re_frecce'], W(30), 'centro'), (['re_armi'], W(30), 'centro'), (['re_scudo'], W(28), 'centro'), (['re_bandiera'], W(34), 'centro'), (['re_elmo'], W(26), 'centro'), (['re_cratere'], W(48), 'centro')])
for f, l in {'antiche': [('drakkar', 128), ('proa', 112), ('galea', 132), ('dhow', 124)], 'moderne': [('galeone', 146), ('sloop', 104), ('corazzata', 146), ('incrociatore', 156)]}.items():
    T[f'ma_{f}'] = (6, 4, [([f'gn__{n}_{i}' for i in range(6)], W(v), 'cella') for n, v in l])
T['ma_effetti'] = (6, 4, [([f'fx_acqua_{i}' for i in range(6)], ('terzo', 78), 'cella'), ([f'fx_rogo_{i}' for i in range(6)], ('terzo', 52), 'cella'), ([f'fx_sparo_{i}' for i in range(6)], ('quarto_w', 58), 'cella'),
    (['rl_albero'], W(56), 'centro'), (['rl_barile'], W(48), 'centro'), (['rl_scialuppa'], W(62), 'centro'), (['rl_prua'], W(72), 'centro'), (['rl_asse'], W(48), 'centro'), (['rl_gorgo'], W(74), 'centro')])
T['pesci'] = (6, 4, [([f'pe_salto_{i}' for i in range(6)], ('quarto_w', 24), 'cella'), ([f'pe_ombra_{i}' for i in range(2)], W(20), 'cella'), ([f'pe_banco_{i}' for i in range(2)], W(46), 'cella'), ([f'pe_grosso_{i}' for i in range(2)], W(52), 'cella'),
    ([f'pe_delfino_{i}' for i in range(6)], ('quarto_w', 58), 'cella'), ([f'pe_onda_{i}' for i in range(3)], W(14), 'cella'), ([f'pe_tarta_{i}' for i in range(2)], W(34), 'cella'), (['pe_medusa'], W(20), 'centro')])
T['recinti'] = (3, 2, [([f'rec_{n}'], W(108), 'centro') for n in ['rami', 'legno', 'pietra', 'neve', 'adobe', 'bambu']])
T['colture'] = (6, 4, [([f'co_{n}_0', f'co_{n}_1'], W(46), 'centro') for n in ['grano', 'mais', 'riso', 'cavoli', 'zucche', 'vite', 'lino', 'girasoli', 'fagioli', 'cotone', 'patate', 'meloni']])
T['colture2'] = (6, 4, [([f'cm_{n}'], W(v), 'centro') for n, v in [('serra', 52), ('tunnel', 52), ('trattore', 56), ('mietitrebbia', 70), ('irriga', 60), ('silo', 48), ('lavanda', 46), ('meli', 50), ('aranci', 50), ('colza', 46), ('te', 46), ('fragole', 46),
    ('idro', 48), ('verticale', 46), ('robot', 36), ('solari', 50), ('alghe', 46), ('funghi', 46), ('cupola', 54), ('volante', 50), ('azzurro', 46), ('dorato', 46), ('api', 34), ('albero', 48)]])
T['passi_bestie'] = (6, 4, [([f'c_{n}_a', f'c_{n}_b'], H(v), 'centro') for n, v in [('trex', 150), ('triceratopo', 84), ('brachiosauro', 218), ('stegosauro', 92), ('raptor', 40), ('mammut', 108), ('smilodonte', 38), ('elefante', 100), ('leone', 38), ('bisonte', 52), ('rinoceronte', 58), ('struzzo', 52)]])
T['bestie_vive'] = (6, 4, [([f'bv_pecora_{i}' for i in range(6)], W(28), 'centro'), ([f'bv_nera_{i}' for i in range(4)], W(28), 'centro'), (['bv_agnello_0', 'bv_agnello_1'], W(18), 'centro'),
    (['bv_mucca_2', 'bv_mucca_3'], W(44), 'centro'), (['bv_bruna_0', 'bv_bruna_1', 'bv_bruna_2'], W(44), 'centro'), (['bv_vitello'], W(28), 'centro'), (['bv_maiale_0', 'bv_maiale_1', 'bv_maiale_2'], W(30), 'centro'), (['bv_capra'], H(30), 'centro'), (['bv_gallina'], H(13), 'centro'), (['bv_cane'], H(20), 'centro')])
T['icone2'] = (6, 4, [([f'u2_{n}'], ('q', 48), 'centro') for n in ['dio', 'pedine', 'aiuto', 'terremoto', 'alluvione', 'meteore', 'rogo', 'peste', 'eclissi', 'siccita', 'tempesta', 'locuste', 'cibo', 'materiali', 'pace', 'guerra', 'culla', 'segui', 'occhio', 'chiuso', 'famiglia', 'orma', 'pianta', 'carte']])
mezzi = lambda l: (6, 4, [([n], m, 'centro') for n, m in l])
T['mezzi_a'] = mezzi([('v3_tram', W(112)), ('v3_taxi900', W(68)), ('v3_furgone', W(76)), ('v3_autobus2', W(96)), ('v3_moto', W(44)), ('v3_pompieri', W(90))] if False else
    [('v3_utilitaria', W(66)), ('v3_suv', W(72)), ('v3_taxi', W(68)), ('v3_furgone', W(78)), ('v3_bus', W(104)), ('v3_polizia', W(70)), ('v3_elettrica', W(62)), ('v3_busverde', W(100)), ('v3_cargobici', W(50)), ('v3_capsula', W(54)), ('v3_camione', W(88)), ('v3_scooter', W(38)),
     ('v3_hover', W(68)), ('v3_hoversport', W(68)), ('v3_hoverbus', W(104)), ('v3_piattaforma', W(74)), ('v3_aerotaxi', W(74)), ('v3_monorotaia', W(110)), ('v3_rover', W(68)), ('v3_robot', H(48)), ('v3_aliante', W(72)), ('v3_carrozza', W(78)), ('v3_navetta', W(64)), ('v3_pulitore', W(34))])
T['mezzi_b'] = mezzi([('vo_jet', W(124)), ('vo_elicottero', W(80)), ('vo_caccia', W(72)), ('vo_zeppelin', W(132)), ('vo_drone', W(42)), ('vo_solare', W(96)), ('vo_razzo', H(140)), ('vo_razzo_via', H(170)), ('vo_shuttle', W(98)), ('vo_satellite', W(64)), ('vo_disco', W(70)), ('vo_astronave', W(150)),
     ('na_container', W(150)), ('na_crociera', W(150)), ('na_yacht', W(84)), ('na_traghetto', W(118)), ('na_catamarano', W(96)), ('na_sottomarino', W(84)), ('na_hover', W(84)), ('na_isola', W(130)), ('na_cristallo', W(120)), ('na_pulitrice', W(96)), ('na_eolica', W(110)), ('na_motovedetta', W(68))])
T['arredi_a'] = mezzi([('a3_lampione2', H(50)), ('a3_panca', W(40)), ('a3_colonna', H(46)), ('a3_pompa', H(38)), ('a3_carbone', W(44)), ('a3_chiosco', W(70)), ('a3_neon', H(56)), ('a3_fontana', W(58)), ('a3_telefono', H(44)), ('a3_giornali', W(46)), ('a3_insegna', H(56)), ('a3_fermata', W(58)),
     ('a3_lampione', H(60)), ('a3_semaforo', H(52)), ('a3_pensilina', W(58)), ('a3_alberello', H(56)), ('a3_bici', W(44)), ('a3_scivolo', W(50)), ('a3_cestini', W(32)), ('a3_foodtruck', W(66)), ('a3_skate', W(62)), ('a3_bar', W(56)), ('a3_canestro', H(56)), ('a3_barbecue', W(34))])
T['arredi_b'] = mezzi([('a4_solare', H(60)), ('a4_orto', H(44)), ('a4_eolica', H(66)), ('a4_ricarica', H(40)), ('a4_drone', H(46)), ('a4_vasca', W(42)), ('a4_lampada', H(56)), ('a4_globo', H(50)), ('a4_giardiniere', H(38)), ('a4_capsula', H(54)), ('a4_panca', W(44)), ('a4_schermo', H(46)),
     ('a5_parabola', H(44)), ('a5_ossigeno', W(42)), ('a5_aiutante', H(36)), ('a5_razzo', H(60)), ('a5_luna', W(42)), ('a5_antenna', H(66)), ('a6_lume', H(54)), ('a6_anello', W(54)), ('a6_isolotto', W(54)), ('a6_aiuola', W(50)), ('a6_balena', W(60)), ('a6_arco', H(70))])
T['opere_a'] = mezzi([('op_traliccio', H(220)), ('op_cristallo', W(170)), ('op_ruota', H(190)), ('op_ponte', W(176)), ('op_orologio', H(180)), ('op_stazione', W(176)), ('op_deco', H(230)), ('op_cinema', W(160)), ('op_diga', W(176)), ('op_telescopio', W(150)), ('op_terminal', W(180)), ('op_parco', W(170)),
     ('op_gemelle', H(230)), ('op_opera', W(176)), ('op_arena', W(180)), ('op_foresta', H(214)), ('op_solare', W(170)), ('op_acquario', W(168)), ('op_ascensore', H(270)), ('op_rampa', H(200)), ('op_robot', H(210)), ('op_isola', W(170)), ('op_osservatorio', W(160)), ('op_portale', W(170))])
IMPIANTI = {'sg_1': ['campetto', 'campo_tribuna', 'stadio', 'stadio_grande'], 'sg_2': ['pista', 'velodromo', 'ippodromo', 'cammelli'], 'sg_3': ['pista_sci', 'seggiovia', 'pattini', 'hockey'],
            'sg_4': ['slittino', 'lotta', 'sferisterio', 'volley'], 'sg_5': ['piscina', 'regata', 'arcieri', 'tennis'], 'sg_6': ['bocce', 'percorso', 'giochi', 'fiera']}
LARGHI = {'campetto': 9, 'campo_tribuna': 9, 'stadio': 11, 'stadio_grande': 12, 'pista': 10, 'velodromo': 10, 'ippodromo': 11, 'cammelli': 10, 'pista_sci': 9, 'seggiovia': 9, 'pattini': 8, 'hockey': 9, 'slittino': 8,
          'lotta': 6, 'sferisterio': 8, 'volley': 7, 'piscina': 8, 'regata': 9, 'arcieri': 8, 'tennis': 7, 'bocce': 6, 'percorso': 8, 'giochi': 6, 'fiera': 7}
for f, l in IMPIANTI.items(): T[f] = (2, 2, [([f'sg_{n}'], W(LARGHI[n] * 32), 'centro') for n in l])
# ---- giro 18: figure e mestieri, le loro case, i loro mezzi, le magie ----
COPPIE = {'sciamano': 'druido', 'mago': 'alchimista', 'sole': 'veggente', 'mare': 'monaco', 'prete': 'bardo', 'guardia': 'nobile', 'giullare': 'mercante', 'locandiere': 'lampionaio', 'gendarme': 'pompiere_a', 'soldato_a': 'postino', 'poliziotto': 'militare',
          'pompiere': 'medico', 'insegnante': 'operaio', 'cuoco': 'musicista', 'giornalista': 'impiegato', 'prete_m': 'ladro', 'agente': 'milite', 'curatore': 'robotico', 'astronauta': 'illusionista', 'custode': 'sentinella', 'scienziato': 'strega'}
# chi porta un cappello alto è più alto: così le facce restano tutte della stessa misura
ALTI = {'sciamano': 54, 'druido': 51, 'mago': 54, 'strega': 54, 'sole': 51, 'veggente': 49, 'mare': 49, 'cuoco': 52, 'giullare': 50, 'bardo': 49, 'guardia': 49, 'gendarme': 49, 'pompiere_a': 49, 'pompiere': 49, 'illusionista': 51, 'mercante': 49, 'sentinella': 49, 'milite': 50, 'agente': 49, 'custode': 50, 'astronauta': 49, 'musicista': 49}
for a, b in COPPIE.items(): T[f'fi_{a}'] = (6, 4, [([f'fi_{q}_{s}_{i}' for i in range(6)], ('secondo', ALTI.get(q, 47)), 'cella') for q in (a, b) for s in 'mf'])
T['fe_a'] = mezzi([('cp_' + n, m) for n, m in [('sciamano', W(74)), ('druidi', W(94)), ('torre_mago', H(116)), ('alchimista', W(94)), ('sole', W(96)), ('ghiaccio', H(104)), ('mare', W(94)), ('monastero', W(98)), ('chiesetta', W(90)), ('locanda', W(98)), ('guardia', W(96)), ('caserma', W(100)),
     ('polizia_a', W(98)), ('pompieri_a', W(98)), ('caserma_a', W(102)), ('scuola_a', W(98)), ('posta', W(94)), ('prigione', W(98)), ('polizia_m', W(102)), ('pompieri_m', W(102)), ('base', W(102)), ('scuola_m', W(102)), ('ristorante', W(98)), ('palco', W(104))]])
T['fe_b'] = mezzi([('cp_' + n, m) for n, m in [('strega', W(78)), ('fontana', W(70)), ('circo', W(100)), ('teatrino', W(74)), ('astrologo', W(86)), ('cerchio', W(74)), ('tribunale', W(98)), ('giornale', W(94)), ('laboratorio', W(98)), ('supermercato', W(98)), ('hotel', W(98)), ('tv', W(100)),
     ('polizia_f', W(98)), ('soccorso_f', W(98)), ('fortezza', W(102)), ('robot', W(98)), ('teatro_olo', W(98)), ('cappella', W(90)), ('tempio_stelle', W(98)), ('cittadella', W(96)), ('campo_armi', W(98)), ('zen', W(98)), ('statua_mago', W(70)), ('monumento', W(74))]])
T['fe_mezzi'] = mezzi([('me_' + n, W(m)) for n, m in [('pompa', 82), ('carro_pol', 78), ('teatro', 82), ('tappeto', 52), ('camion_a', 70), ('auto_pol_a', 56), ('autopompa_a', 72), ('ambulanza_a', 60), ('autopompa', 74), ('ambulanza', 64), ('moto_pol', 42), ('jeep', 54),
     ('camion_m', 72), ('blindato', 74), ('scuolabus', 76), ('gelati', 62), ('escavatore', 72), ('rifiuti', 72), ('hover_pol', 60), ('drone_med', 52), ('drone_pomp', 52), ('hover_mil', 68), ('rover', 58), ('cristallo', 64)]])
T['fe_arredi'] = mezzi([('ar_' + n, H(m)) for n, m in [('calderone', 34), ('candele', 26), ('sfera', 34), ('libri', 24), ('edicola', 40), ('altare', 34), ('gogna', 32), ('rastrelliera', 36), ('bersaglio', 34), ('manichino', 38), ('garitta', 48), ('bandiera', 56),
     ('idrante', 26), ('lampione', 58), ('transenna', 28), ('cassetta', 34), ('lavagna', 34), ('carretto', 42), ('sacchi', 24), ('radar', 50), ('tenda', 42), ('barriera', 32), ('drone', 24), ('lanterna', 32)]])
T['fe_magie'] = (6, 4, [([f'ma_{n}_{i}' for i in range(6)], ('terzo', m), 'cella') for n, m in [('stelle', 62), ('luce', 76), ('acqua', 54), ('fuoco', 60)]])

# ---- giri 19, 20 e 21: cose strane, mestieri e città belle, i secoli, il cielo del 2000, il polo, l'isola del tesoro. Entrano man mano che le tavole esistono ----
import os
_o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'grafica', 'originali'); _T = {}
def Q(n): return ('q', n)
_T['sx_zombie'] = (6, 4, [([f'sx_{n}_{i}' for i in range(6)], ('secondo', m), 'cella') for n, m in [('zombie', 48), ('zombia', 48), ('zombone', 66), ('scheletro', 48)]])
_T['sx_alieni'] = (6, 4, [([f'sx_{n}_{i}' for i in range(6)], ('secondo', m), 'cella') for n, m in [('alieno', 42), ('tripode', 112), ('temerario', 48), ('temeraria', 48)]])
_T['sx_mostri'] = (6, 4, [([f'sx_{n}_{i}' for i in range(6)], ('secondo', m), 'cella') for n, m in [('lucertolone', 156), ('robot', 150), ('fantasma', 46), ('demone', 42)]])
_T['sx_scoppi'] = (6, 4, [([f'sx_s_{n}_{i}' for i in range(6)], ('terzo', m), 'cella') for n, m in [('fuoco', 110), ('atomo', 150), ('gelo', 110), ('melma', 90)]])
_T['sx_bombe'] = mezzi([('sx_' + n, m) for n, m in [('b_tonda', H(30)), ('b_dinamite', H(30)), ('b_barile', H(34)), ('b_bottiglia', H(28)), ('b_aerea', H(48)), ('b_atomica', H(78)), ('b_ghiaccio', H(34)), ('b_melma', H(34)), ('b_buco', H(36)), ('b_coriandoli', H(34)), ('b_mina', H(28)), ('b_missile', H(74)),
     ('disco', W(92)), ('madre', W(260)), ('capsula', W(64)), ('tossico', H(36)), ('lapide', H(48)), ('portale', H(84)), ('vortice', W(90)), ('schianto', W(120)), ('sarcofago', H(62)), ('papera', H(120)), ('pollo', H(130)), ('pianta', H(96))]])
_NM = {'pittore': 'fioraio', 'sarto': 'farmacista', 'architetto': 'pilota', 'programmatore': 'creatore', 'ingegnere': 'tessiluce', 'giardiniere': 'ambasciatore'}
for a, b in _NM.items(): _T[f'fi_{a}'] = (6, 4, [([f'fi_{q}_{s}_{i}' for i in range(6)], ('secondo', 47), 'cella') for q in (a, b) for s in 'mf'])
_T['be_giardini'] = mezzi([(f'gi_{i}', Q(56)) for i in range(24)]); _T['be_palazzi'] = mezzi([(f'pz_{i}', Q(150)) for i in range(24)])
for c in range(1, 21):
    n = f'se_{c:02d}'; q = 96 if c < 15 else 112 if c < 19 else 132; r = [0, 34, 34, 36, 38, 38, 38, 38, 40, 40, 42, 42, 42, 42, 42, 42, 44, 44, 44, 44, 44][c]
    m = [62, 62, 62, 66, 68, 66, 64, 68, 74, 74, 80, 80, 80, 80, 78, 82, 76, 78, 84, 84][c - 1]
    _T[n] = (6, 4, [([f'{n}_{i}'], Q(q), 'centro') for i in range(6)] + [([f'{n}_{i + 6}'], Q(q + 4), 'centro') for i in range(6)] + [([f'{n}_{i + 12}'], Q(r), 'centro') for i in range(4)] + [([f'{n}_{i}'], W(m), 'centro') for i in (16, 17)] + [([f'{n}_{s}{i}' for i in range(3)], ('secondo', 47), 'cella') for s in 'rs'])
_T['ae_aerei'] = mezzi([(f'ae_{i}', W(m)) for i, m in enumerate([168, 132, 132, 140, 92, 190, 74, 62, 104, 96, 82, 90, 84, 84, 84, 124, 66, 98, 42, 46, 130, 120, 84, 118])])
_T['ae_aeroporti'] = mezzi([(f'ap_{i}', m) for i, m in enumerate([W(210), H(168), W(150), W(140), W(180), W(110), W(104), H(110), W(140), W(136), W(136), W(74), H(230), H(190), W(130), H(84), H(66), H(170), W(84), W(86), W(76), H(54), H(30), H(50)])])
_T['ci_industria'] = mezzi([(f'ci_{i}', m) for i, m in enumerate([W(112), W(132), W(130), H(120), W(118), W(112), H(230), H(220), H(200), H(210), H(150), H(190), W(132), H(140), W(116), W(104), W(128), W(84), H(84), W(130), W(100), W(108), H(180), W(110)])])
_T['po_polo'] = mezzi([(f'po_{i}', m) for i, m in enumerate([W(150), W(110), W(60), W(80), W(100), W(100), H(110), W(70), H(90), W(70), H(54), W(130), W(72), H(30), H(32), W(58), W(52), W(66), H(60), W(78), W(44), H(28), W(90), H(56)])])
_T['te_tesoro'] = mezzi([(f'te_t_{i}', m) for i, m in enumerate([W(52), W(56), W(130), W(150), W(96), H(84), H(100), W(56), W(52), H(58), W(100), H(66)])] + [(n, m) for a, h in [('pappagallone', 54), ('granchione', 50), ('scimmia_ladra', 38), ('camaleonte', 36)] for n, m in [(a, H(h)), (f'c_{a}_a', H(h)), (f'c_{a}_b', H(h))]])
# ---- giro 22: otto persone per secolo, feriti, pose di lotta, veicoli, fuoco, alberi ----
F = lambda v: ('fisso', v)
for c in range(1, 21): _T[f'pg_{c:02d}'] = (6, 4, [([f'pg_{c:02d}_{k}_{i}' for i in range(3)], ('secondo', 34 if k % 4 == 3 else 47), 'cella') for k in range(8)])
for c, l in {'primi': ['clava', 'lancia', 'capotribu', 'fiordo'], 'antichi': ['gladio', 'scudo', 'cavaliere', 'alabarda'], 'polvere': ['baionetta', 'moschetto', 'granata', 'stendardo'], 'moderni': ['fucile', 'assalto', 'stella', 'laser']}.items():
    for t in ('fg', 'fb'): _T[f'{t}_{c}'] = (6, 4, [([f'{t}_{n}_{i}' for i in range(6)], F(.325), 'cella') for n in l])
_T['au_epoca'] = mezzi([(f'au_e_{i}', W(m)) for i, m in enumerate([56, 60, 60, 62, 64, 84, 76, 68, 66, 70, 74, 74, 66, 70, 70, 74, 60, 76, 78, 76, 46, 84, 74, 74])])
_T['au_moderne'] = mezzi([(f'au_m_{i}', W(m)) for i, m in enumerate([60, 72, 74, 54, 76, 70, 68, 72, 68, 64, 76, 78, 72, 74, 80, 104, 74, 64, 74, 56, 90, 92, 96, 124])])
_T['av_aerei'] = mezzi([(f'av_{i}', W(m)) for i, m in enumerate([190, 190, 180, 215, 130, 170, 104, 84, 80, 110, 116, 120, 150, 78, 92, 80, 100, 96, 104, 104, 140, 108, 70, 70])])
_T['mf_mongolfiere'] = mezzi([(f'mf_{i}', H(m) if i < 16 else W(156)) for i, m in enumerate([118] * 14 + [124, 120] + [0] * 8)])
_T['nv_navi'] = mezzi([(f'nv_{i}', W(m)) for i, m in enumerate([66, 84, 78, 122, 104, 116, 112, 100, 118, 114, 142, 142, 128, 130, 120, 90, 210, 104, 84, 60, 160, 210, 110, 116])])
_T['fu_fiamme'] = (6, 4, [([f'fu_{n}_{i}' for i in range(6)], ('q', m), 'cella') for n, m in [('p', 34), ('m', 46), ('g', 96), ('f', 62)]])
_T['nt_alberi'] = mezzi([(f'nt_{i}', H(m)) for i, m in enumerate([104, 98, 88, 100, 108, 104, 100, 90, 92, 92, 90, 94, 98, 80, 92, 74, 90, 96, 96, 86, 78, 76, 106, 88])])
# ---- giro 23: la moneta, la banca che cambia ogni cinquant'anni, i Bracieri ----
_T['mo_banca'] = mezzi([(f'mo_b_{i}', Q(130)) for i in range(8)] + [(n, W(m)) for n, m in [('mo_carro', 58), ('mo_forziere', 40), ('mo_lingotti', 44), ('mo_caveau', 48), ('mo_stuoia', 46), ('mo_incudine', 44), ('mo_pressa', 46), ('mo_carriola', 44), ('mo_falo', 46), ('mo_rotta', 40), ('mo_sacco', 26), ('mo_bilancia', 40), ('mo_strappo', 36), ('mo_mucchio_0', 20), ('mo_mucchio_1', 32), ('mo_mucchio_2', 46)]])
_T['mo_valute'] = mezzi([(f'mv_{i}', Q(48)) for i in range(12)] + [('mv_' + n, Q(40)) for n in ['mucchio', 'buco', 'pressa', 'falo', 'su', 'giu', 'pane', 'fiducia', 'oro', 'mano', 'banca', 'nuova']])
_T['mo_ev1'] = mezzi([(f'mo_s_{i}', Q(92 + i * 2)) for i in range(24)])
_T['mo_ev2'] = mezzi([(f'mo_s_{i + 24}', Q(140 + i)) for i in range(24)])
_T['mo_comuni'] = mezzi([(f'mo_c_{i}', Q(96 + min(i, 19) * 1.5)) for i in range(24)])
# ---- giro 24: città aliene, dei morti e dei demoni, comandanti, lanciatori e cavalieri che combattono, icone dei governi ----
_AL = [92, 86, 88, 92, 80, 92, 104, 88, 60, 92, 98, 92, 112, 104, 62, 72, 88, 86, 100, 62, 34, 62, 76, 86]
_T['al_citta'] = mezzi([(f'al_{i}', W(m)) for i, m in enumerate(_AL)])
_T['mz_citta'] = mezzi([(f'mz_{i}', W(m)) for i, m in enumerate([88, 86, 92, 92, 88, 86, 88, 108, 72, 76, 86, 62, 92, 92, 80, 92, 90, 92, 78, 112, 76, 52, 92, 66])])
_T['sx_truppa'] = (6, 4, [([f'sx_{n}_{i}' for i in range(6)], ('secondo', m), 'cella') for n, m in [('capoalieno', 64), ('corazzato', 58), ('remorti', 70), ('redemoni', 70)]])
_T['fb_lancio'] = (6, 4, [([f'fb_{n}_{i}' for i in range(6)], ('terzo', 38), 'cella') for n in ['fionda', 'giavellotto', 'arco', 'balestra']])
_T['fb_popoli'] = (6, 4, [([f'fb_{n}_{i}' for i in range(6)], ('terzo', 42), 'cella') for n in ['bambu', 'savana', 'laguna', 'razzo']])
_T['fb_cavalli'] = (6, 4, [([f'fc_{n}_{i}' for i in range(6)], ('terzo', 86), 'cella') for n in ['lanciere', 'paladino', 'ussaro', 'cammelliere']])
_T['go_icone'] = mezzi([(f'go_{i}', Q(48)) for i in range(24)])
# ---- giri 25 e 26: stili lontani, governi, città strane, scuole di magia, specie aliene, chi se ne va, la peste, sport nuovi ----
import json as _j
BM_L = {"coniglio": 15, "cervo": 49, "cinghiale": 40, "capra": 26, "lupo": 39, "orso": 65, "volpe": 28, "cane": 28, "pecora": 27, "mucca": 46, "tirannosauro": 235, "triceratopo": 138, "brachiosauro": 240, "stegosauro": 140, "velociraptor": 65, "pterodattilo": 93, "mammut": 139, "smilodonte": 60, "megaterio": 113, "dodo": 24, "megacero": 77, "rinoceronte_lanoso": 98, "muschiato": 71, "lucente": 62, "struzzo": 57, "rinoceronte": 99, "testuggine": 28, "gallina": 14, "corvo": 18, "elefante": 147, "leone": 56, "bisonte": 74, "cavallo": 49, "soffione": 62, "lumacolle": 75, "orsofungo": 71, "cervofiore": 64, "tartaroccia": 69, "gattofalena": 49, "serpiuma": 57, "talpalume": 62, "volpebrace": 59, "teierone": 66, "polpofoglia": 57, "istrice": 46, "tendone": 67, "bicefalo": 66, "rospostagno": 63, "stellata": 77, "arieteghiaccio": 57, "airone": 75, "batuffolo": 31, "manta": 64, "mielarmo": 63, "ippomare": 69, "draghetto": 63, "pappagallone": 60, "granchione": 66, "scimmia_ladra": 42, "camaleonte": 57} # larghezza di ogni bestia distesa, dalla sua misura da viva
for s in ['gi', 'lo', 'pa', 've', 'no', 'ar', 'an', 'sa']:
    for e, q in ((0, 98), (1, 114)):
        _T[f'ra_{s}_{e}'] = mezzi([(f'ra_{s}_{e}_{i}', Q(q + (4 if 6 <= i < 12 else 0))) for i in range(24)])
        _T[f'rp_{s}_{e}'] = (6, 4, [([f'rp_{s}_{e}_{k}_{i}' for i in range(3)], ('secondo', 34 if k % 4 == 3 else 47), 'cella') for k in range(8)])
for f in 'abcd': _T[f'gv_{f}'] = mezzi([(f'gv_{f}_{i}', Q([140, 78, 108, 44][i // 6])) for i in range(24)])
_T['mg_citta'] = mezzi([(f'mc_{i}', Q([98, 122, 122, 84][i // 6] if i != 15 else 160)) for i in range(24)])
_T['mg_citta2'] = mezzi([(f'mc_{i + 24}', Q([98, 124, 116, 72][i // 6])) for i in range(24)])
_T['mg_volo'] = (6, 4, [([f'mw_{i}' for i in range(12)], W(58), 'cella'), ([f'mw_{i}' for i in range(12, 18)], H(50), 'cella')] + [([f'mw_{i}'], Q(m), 'centro') for i, m in ((18, 32), (19, 32), (20, 42), (21, 32), (22, 64), (23, 64))])
_T['al_futuro'] = mezzi([(f'af_{i}', Q([94, 128, 116, 78][i // 6])) for i in range(24)])
_T['al_porto'] = mezzi([(f'aw_{i}', Q([92, 112, 116, 78][i // 6])) for i in range(24)])
for f, p in (('ro_citta', 'ro'), ('lu_citta', 'lu')): _T[f] = mezzi([(f'{p}_{i}', Q([88, 104, 112, 74][i // 6])) for i in range(24)])
_T['nb_citta'] = mezzi([(f'nb_{i}', Q(([90, 100, 88, 88][i // 6]) if i not in (10, 11, 22, 23) else 56)) for i in range(24)])
sei_ = lambda l, p: (6, 4, [([f'{p}{n}_{i}' for i in range(6)], ('secondo', m), 'cella') for n, m in l])
_T['sx_gente'] = sei_([('robotino', 48), ('lucertolino', 50), ('paperotto', 40), ('rerobot', 66)], 'sx_')
_T['mt_a'] = sei_([('mfuoco_m', 53), ('mgelo_m', 51), ('mbosco_m', 52), ('mstelle_m', 53)], 'fi_')
_T['mt_b'] = sei_([('mombra_m', 51), ('mlampo_m', 51), ('mluna_m', 53), ('mferro_m', 53)], 'fi_')
_T['mt_c'] = sei_([('allievo_m', 47), ('allievo_f', 47), ('preside_m', 54), ('volatore_m', 50)], 'fi_')
_T['ax_a'] = sei_([('grigio', 54), ('insetto', 52), ('cristallo', 52), ('polpo', 48)], 'sx_')
_T['ax_b'] = sei_([('melma', 40), ('medusa', 54), ('fiorone', 54), ('cervello', 50)], 'sx_')
_T['ax_c'] = sei_([('monaco_luce', 50), ('corazziere', 50), ('sire_buio', 58), ('droide', 28)], 'sx_')
_T['mt_ga'] = (6, 4, [([f'mq_{n}_{i}' for i in range(6)], F(.31), 'cella') for n in ['mfuoco', 'mgelo', 'mbosco', 'mstelle']])
_T['mt_gb'] = (6, 4, [([f'mq_{n}_{i}' for i in range(6)], F(.31), 'cella') for n in ['mombra', 'mlampo', 'mluna', 'mferro']])
_T['ax_ga'] = (6, 4, [([f'sy_{n}_{i}' for i in range(6)], F(.31), 'cella') for n in ['grigio', 'insetto', 'cristallo', 'polpo']])
_T['ax_gb'] = (6, 4, [([f'sy_{n}_{i}' for i in range(6)], F(.31), 'cella') for n in ['melma', 'medusa', 'fiorone', 'cervello']])
_T['mi_a'] = (6, 4, [([f'ma_{n}_{i}' for i in range(6)], ('terzo', 66), 'cella') for n in ['mfuoco', 'mgelo', 'mbosco', 'mstelle']])
_T['mi_b'] = (6, 4, [([f'ma_{n}_{i}' for i in range(6)], ('terzo', m), 'cella') for n, m in [('mombra', 62), ('mlampo', 92), ('mluna', 60), ('mferro', 60)]])
_T['ax_navi'] = mezzi([(f'an_{i}', Q(m)) for i, m in enumerate([76, 76, 70, 74, 74, 70, 92, 96, 100, 110, 88, 92, 190, 180, 190, 56, 72, 74, 30, 44, 46, 62, 54, 52])])
IMPIANTI2 = {'sg_7': ['basket', 'palazzetto', 'boxe', 'dojo'], 'sg_8': ['rugby', 'skate', 'baseball', 'arrampicata'], 'sg_9': ['pista_rossa', 'trampolino', 'campo_moderno', 'scherma'], 'sg_10': ['scope', 'navicelle', 'scacchi', 'duelli']}
LARGHI2 = {'basket': 8, 'palazzetto': 9, 'boxe': 6, 'dojo': 7, 'rugby': 10, 'skate': 8, 'baseball': 10, 'arrampicata': 7, 'pista_rossa': 10, 'trampolino': 9, 'campo_moderno': 10, 'scherma': 7, 'scope': 11, 'navicelle': 11, 'scacchi': 7, 'duelli': 8}
for f, l in IMPIANTI2.items(): _T[f] = (2, 2, [([f'sg_{n}'], W(LARGHI2[n] * 32), 'centro') for n in l])
_T['jo_nuovi'] = (6, 4, [([f'jn_{n}_{i}' for i in range(3)], ('secondo', 45), 'cella') for n in ['basket_m', 'basket_t', 'basket_f', 'boxe_m', 'boxe_f', 'sumo']] + [([f'jn_{n}_{i}' for i in range(2)], ('secondo', 46), 'cella') for n in ['rugby', 'skate', 'roccia']])
_b = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'grafica', 'prompts', 'giro26', 'ordine_bestie.json')
for i, l in enumerate(_j.load(open(_b))): _T[f'bm_{i}'] = mezzi([(f'bm_{n}', W(BM_L.get(n, 40))) for n in l])
_T['ps_quiete'] = mezzi([(f'pq_{r}_{c}', W([50, 50, 48, 46, 38, 38][c])) for r in range(4) for c in range(6)])
_T['ps_congedo'] = (6, 4, [([f'pc_{i}', f'pc_{i + 1}'], W(m), 'cella') for i, m in ((0, 74), (2, 74), (4, 66))] + [([f'pc_{i}'], m, 'centro') for i, m in enumerate([W(66), W(78), W(74), W(80), W(44), W(48), H(34), H(38), H(36), H(48), H(34), H(44), W(64), H(66), H(32), W(26), H(60), W(40)], 6)])
_T['pn_peste'] = (6, 4, [([f'pn_{n}_{i}' for i in range(6)], ('secondo', 52), 'cella') for n in ('m', 'f')] + [(['pn_topo_0', 'pn_topo_1'], W(20), 'cella')] + [([f'pn_{n}'], m, 'centro') for n, m in [('carro', W(64)), ('porta', H(44)), ('falo', H(52)), ('campana', H(48)), ('erbe', H(28)), ('transenna', W(42)), ('candele', H(34)), ('pozzo', H(40)), ('bandiera', H(54)), ('letto', W(44))]])
_DR = ['drfuoco', 'drgelo', 'drbosco', 'drlampo', 'droriente', 'drombra', 'drcristallo', 'drdorato', 'drmare', 'drlava', 'drluna', 'drferro']
for i, x in enumerate('abc'):
    _T[f'dr_{x}'] = (6, 4, [([f'{n}_{j}' for j in range(6)], F(.62), 'cella') for n in _DR[i * 4:i * 4 + 4]])
    _T[f'dr_g{x}'] = (6, 4, [([f'{n}_{j + 6}' for j in range(6)], F(.62), 'cella') for n in _DR[i * 4:i * 4 + 4]])
    _T[f'dr_f{x}'] = (6, 4, [([f'df_{n}_{j}' for j in range(6)], F(.62), 'cella') for n in _DR[i * 4:i * 4 + 4]])
_T['dr_tana'] = mezzi([(f'dt_{i}', Q(m)) for i, m in enumerate([30] * 6 + [120, 120, 124, 120, 124, 130] + [46] * 6 + [60, 56, 76, 76, 84, 50])])
_T['nl_slitta'] = (2, 2, [([f'nl_slitta_{i}'], W(230), 'centro') for i in range(4)])
_T['nl_a'] = (6, 4, [([f'nl_babbo_{i}' for i in range(6)], ('secondo', 56), 'cella'), ([f'nl_elfo_{i}' for i in range(6)], ('secondo', 38), 'cella')] + [([f'nl_dono_{i}'], Q(24), 'centro') for i in range(6)] + [([n], m, 'centro') for n, m in [('nl_aperto', Q(34)), ('nl_albero', H(120)), ('nl_alberino', H(52)), ('nl_pupazzo', H(46)), ('nl_lampione', H(62)), ('nl_arco', W(70))]])
_T['nl_b'] = mezzi([(f'nl_banco_{i}', W(76)) for i in range(6)] + [(f'nb2_{i}', Q(106)) for i in range(6)] + [('nl_renna_0', W(48)), ('nl_renna_1', W(48)), ('nl_renna_2', H(48)), ('nl_mucchio', W(48)), ('nl_slittino', W(42)), ('nl_corona', Q(32)), ('nl_luci', W(66)), ('nl_stella', H(50)), ('nl_camino', H(46)), ('nl_trenino', W(44)), ('nl_angeli', H(50)), ('nl_panca', W(46))])
# le scuole di magia hanno un disegno solo per scuola: vale per tutti
ALIAS = {f'fi_{n}_f_{i}': f'fi_{n}_m_{i}' for n in ['mfuoco', 'mgelo', 'mbosco', 'mstelle', 'mombra', 'mlampo', 'mluna', 'mferro', 'preside', 'volatore'] for i in range(6)}
ALIAS['nl_mercatino'] = 'nl_banco_0'
for n, q in _T.items():
    if os.path.exists(os.path.join(_o, n + '.png')): T[n] = q
# giro 27: edifici distrutti per tipo, pezzi rotti dei campi, fulmine e crollo
T['rv_edifici'] = (6, 4, uno('rv_e', [W(86), W(84), W(84), W(88), W(92), W(90), W(66), W(104), W(110), W(86), W(94), W(94), W(108), W(104), W(100), W(116), W(96), W(92), W(100), W(98), W(92), W(94), W(92), W(96)]))
T['rv_campi'] = (6, 4, uno('rv_c', [W(74), W(66), W(62), W(70), W(64), W(64), W(50), W(64), W(60), W(60), W(64), W(64), W(54), W(52), W(52), W(48), W(32), W(66), W(38), W(40), W(40), W(38), W(38), W(36)]))
T['rv_fulmine'] = (6, 4, [([f'rv_{n}_{i}' for i in range(6)], m, 'cella') for n, m in [('lampo', ('terzo', 82)), ('arco', W(72)), ('polvere', ('terzo', 84)), ('fumo', ('terzo', 66))]])
T['u3_icone'] = (6, 4, [([f'u3_{i}'], ('q', 34), 'centro') for i in range(24)])
T['gz_bando'] = (6, 4, [(['gz_0'], W(54), None), (['gz_1'], W(54), None), (['gz_2'], W(56), None), (['gz_3'], W(56), None), (['gz_4'], W(78), None), (['gz_5'], W(44), None)] + [([f'gz_{i}'], ('q', 34), 'centro') for i in range(6, 18)] + [(['gz_18'], W(34), None), (['gz_19'], W(56), None), (['gz_20'], W(34), None), (['gz_21'], W(36), None), (['gz_22'], W(22), None), (['gz_23'], W(18), None)])
# giro 29: comandi, navi, volo, interni
T['vo_comandi'] = (6, 4, [([f'vo_{i}'], ('q', 40), 'centro') for i in range(24)])
# giro 30: aerei e navi visti da dietro (_su) e da davanti (_giu), armi nuove
import json as _j; _M = _j.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'viste.json')))
for f, l in _M.items():
    if not os.path.exists(os.path.join(_o, f + '.png')): continue
    g = []
    for r in (0, 6):
        for v in ('su', 'giu'): g += [([f'vs_{n}_{v}'], (W(round(a * 0.92)) if f[1] == 'a' else H(round(max(b * 1.08, a * 0.62)))), 'centro') for n, a, b in l[r:r + 6]]
    T[f] = (6, 4, g)
if os.path.exists(os.path.join(_o, 'ar_a.png')):
    T['ar_a'] = (6, 4, [([f'ar2_{n}'], ('q', m), 'centro') for n, m in [('spada', 36), ('lancia', 48), ('ascia', 38), ('balestra', 34), ('pistola', 26), ('doppietta', 34), ('mitra', 32), ('precisione', 42), ('fiamme', 38), ('razzo', 40), ('bacchetta', 34), ('dinamite', 30)]] + [([f'fx_vampa_{i}' for i in range(6)], ('terzo', 64), 'cella'), (['fx_razzetto'], W(30), 'centro'), (['fx_dardo'], W(24), 'centro'), ([f'fx_taglio_{i}' for i in range(4)], ('secondo_h', 56) if False else H(56), 'cella')])

# giro 31: tutti visti da dietro e da davanti. sc_ = persone (fermo di spalle, passo di spalle, passo di fronte), vs_ = una posa sola
_M = _j.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'viste2.json')))
for f, (t, l) in _M.items():
    if not os.path.exists(os.path.join(_o, f + '.png')): continue
    if t == 'otto': T[f] = (6, 4, [([f'sc_{l}_{p}_{i}' for i in range(3)], H(34 if p % 4 == 3 else 47), 'centro') for p in range(8)]); continue
    g = []
    for r in (0, 6):
        for v in ('su', 'giu'): g += [([f'vs_{n}_{v}'], H(round(b * 1.22) if n.startswith(('au_', 'me_', 'v')) else b), 'centro') for n, a, b in l[r:r + 6]]
    T[f] = (6, 4, g)
