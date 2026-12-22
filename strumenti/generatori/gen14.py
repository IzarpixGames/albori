import json,glob,collections
A={}
def y(**k): A.update(k)
y(fuoco=1,scheggiatura=1,canestri=1,lancia=1,pesca=1,corda=8,tavola=5,miele=12,concia=22,racconti=20,pittura=40,trappole=48,capanna=55,riti=66,zattera=75,domesticazione=85)
y(semina=100,ceramica=115,erboristeria=130,arco=145,patto=155,giochi=165,moli=178,cristalli=188)
y(allevamento=200,tessitura=215,pane=230,sci=245,canoa=260,apicoltura=280)
y(carpenteria=300,ruota=320,pozzo=340,guardia=360,carri=380)
y(calendario=400,baratto=415,cavalcare=440,carovane=465)
y(rame=500,leggi=530,aratro=560)
y(bronzo=600,muratura=630,scrittura=660)
y(templi=700,ferro=730,lastricato=770)
y(mulino=800,vela=830,rotte=870)
y(borghi=900,fari=925,carbone=950,carrozze=980)
y(cattedrali=1000,scienza=1040,gare=1080)
y(polvere=1130)
y(stampa=1230,sport=1290)
y(medicina=1310,mongolfiera=1370)
y(vapore=1400,fucili=1430,vaporetti=1470)
y(ferrovia=1500)
y(elettricita=1600,motori=1640)
y(asfalto=1700,radio=1720,cinema=1750)
y(cemento=1800,antibiotici=1820,trattori=1850)
y(televisione=1900,sole_vento=1930,calcolatore=1950)
y(volo=2000,aviogetti=2000,razzi=2000,rete=2000)
for k in 'robotica fusione levitazione orti_verticali cupole ascensore giardini_lune luce_solida portale canto_stelle'.split(): A[k]=999999
S={}
def s(id,nome,era,ric,anno,da,ef,desc,rac,costo):
    S[id]=dict(nome=nome,era=era,richiede=ric,da=da,costo=costo,anno=anno,descrizione=desc,racconto=rac); 
    if ef: S[id]['effetti']=ef
st=lambda **k:k
s('formaggio','Formaggio','villaggi',['allevamento'],270,st(cucina=1,raccogli=.4),{'cibo':1.05},'Latte che ha avuto pazienza.','{chi} dimentica il latte in un sacco. Tre giorni dopo {villaggio} litiga per l\'ultima fetta.',150)
s('vino','Vino','villaggi',['ceramica','semina'],355,st(raccogli=1,cucina=.6),{'umore':1.05},'Uva che racconta storie.','{chi} assaggia l\'uva dimenticata nella giara. A {villaggio} quella sera cantano anche i sassi.',200)
s('mercati_notte','Fiere','villaggi',['baratto'],485,st(commercia=1),{'commercio':1.08},'Tutto quello che non serve, in un posto solo.','{chi} chiama i vicini con un tamburo. A {villaggio} si vende, si compra e ci si perde.',260)
s('gioielli','Gioielli','metalli',['rame'],515,st(artigianato=1),{'umore':1.04},'Piccole cose che brillano.','{chi} piega un filo di rame attorno a una pietra. A {villaggio} nessuno guarda più altro.',280)
s('sapone','Sapone','metalli',['erboristeria','fuoco'],585,st(cucina=1,cura=1),{'cura':1.08},'Cenere e grasso, e profumo.','{chi} si lava le mani con uno strano sasso morbido. A {villaggio} si respira meglio.',300)
s('acquedotti','Acquedotti','metalli',['muratura'],645,st(costruisci=1),{'fertilita':1.05,'cura':1.04},'L\'acqua viene a piedi.','{chi} convince il fiume a passare sopra la strada. {villaggio} apre la bocca e beve.',480)
s('monete','Monete','metalli',['bronzo','baratto'],685,st(commercia=1,artigianato=.5),{'commercio':1.12},'Un disco piccolo che vale una capra.','{chi} stampa una faccia su un pezzo di bronzo. {villaggio} scopre il resto sbagliato.',460)
s('teatro','Teatro','metalli',['racconti','muratura'],715,st(gioca=.5,sogna=1),{'umore':1.06},'Fingere tutti insieme.','{chi} si mette una maschera e muore tre volte. {villaggio} vuole il bis.',460)
s('terme','Terme','metalli',['acquedotti'],750,st(costruisci=1,cura=1),{'umore':1.05,'cura':1.05},'Acqua calda e pettegolezzi.','{chi} scalda una vasca grande come una casa. A {villaggio} le decisioni importanti ora si prendono a mollo.',560)
s('mantici','Acciaio','regni',['ferro'],850,st(artigianato=1,scava=.6),{'caccia.danno':1.1},'Ferro che ha preso fiato.','{chi} soffia sul fuoco più forte di tutti. A {villaggio} le lame non si piegano più.',640)
s('tre_campi','Rotazione dei campi','regni',['aratro','calendario'],890,st(coltiva=1),{'resa.coltiva':1.12},'Un campo dorme, due lavorano.','{chi} lascia riposare un campo e tutti ridono. L\'anno dopo {villaggio} chiede scusa.',620)
s('vetro','Vetro','regni',['ceramica','carbone'],1020,st(artigianato=1),{'umore':1.03},'Sabbia che si lascia attraversare.','{chi} soffia dentro una goccia di fuoco. {villaggio} ha la sua prima finestra.',900)
s('scacchi','Scacchi','regni',['giochi','leggi'],1060,st(gioca=1,studia=.4),{'sapere':1.03},'Una guerra che finisce in tempo per cena.','{chi} intaglia un piccolo re. A {villaggio} due vecchi non si parlano da una settimana, e sono felici.',800)
s('occhiali','Occhiali','regni',['vetro','scienza'],1105,st(studia=1,artigianato=.6),{'sapere':1.06},'Il mondo aveva i bordi.','{chi} si mette due vetri sul naso e legge fino a notte. A {villaggio} scoprono di essere pieni di rughe.',950)
s('armature','Armature','regni',['mantici','borghi'],1155,st(artigianato=1,combatti=1),{'difesa':1.1},'Un vestito che fa rumore.','{chi} esce di casa vestito di ferro. A {villaggio} lo sentono arrivare dal giorno prima.',950)
s('orologi','Orologi','regni',['ferro','scienza'],1200,st(studia=1,artigianato=1),{'velocita.artigianato':1.06},'Adesso si può arrivare in ritardo.','{chi} mette dodici segni su una torre. Da quel giorno a {villaggio} hanno tutti fretta.',1000)
s('banche','Banche','regni',['monete','scrittura'],1215,st(commercia=1,studia=.5),{'commercio':1.1},'Una casa dove i soldi dormono.','{chi} promette di ridare tutto, e qualcosa in più. {villaggio} ci pensa, poi firma.',1000)
s('pittura_olio','Arte','regni',['pittura','borghi'],1260,st(artigianato=.7,sogna=1),{'umore':1.07},'Persone ferme, ma vive.','{chi} dipinge un sorriso che a {villaggio} nessuno sa spiegare.',1000)
s('bussola','Bussola','macchine',['rotte','ferro'],1300,st(naviga=1,esplora=1),{'commercio':1.08},'Un ago testardo.','{chi} si accorge che l\'ago guarda sempre a nord. Da {villaggio} si parte senza salutare per sempre.',1200)
s('cannocchiale','Cannocchiale','macchine',['occhiali'],1330,st(studia=1,esplora=1),{'sapere':1.05},'La luna ha i buchi.','{chi} guarda la luna da vicino e resta in silenzio. {villaggio} fa la fila per vedere.',1250)
s('caffe','Caffè','macchine',['carovane','fuoco'],1350,st(commercia=1,cucina=1),{'velocita.studia':1.08,'umore':1.03},'Il sonno, ma al contrario.','{chi} beve una cosa nera e amara, poi riordina tutta {villaggio} in una notte.',1200)
s('serre','Serre','macchine',['vetro','aratro'],1390,st(coltiva=1),{'resa.coltiva':1.08},'Un\'estate in scatola.','{chi} coltiva limoni sotto la neve. A {villaggio} qualcuno grida alla magia.',1300)
s('telai','Telai a vapore','macchine',['vapore','tessitura'],1445,st(artigianato=1),{'resa.artigianato':1.1},'Mille mani che non si stancano.','{chi} attacca il vapore al telaio. {villaggio} si sveglia coperta di stoffa.',1700)
s('telegrafo','Telegrafo','macchine',['ferrovia','scienza'],1525,st(studia=1),{'commercio':1.06},'Punto. Linea. Punto.','{chi} batte tre colpi su un filo, e lontano qualcuno risponde. {villaggio} non è più sola.',1900)
s('fotografia','Fotografia','macchine',['vetro','scienza'],1550,st(artigianato=1,studia=1),{'umore':1.04},'Fermi così. Fermi. Ho detto fermi.','{chi} chiede a {villaggio} di non muoversi. Nella prima foto sono tutti mossi.',1900)
s('bicicletta','Bicicletta','macchine',['ferro','ruota','gare'],1580,st(gioca=1,artigianato=1),{'umore':1.04},'Sta in piedi solo se scappa.','{chi} attraversa {villaggio} su due ruote, e si ferma contro il fornaio.',1800)
s('telefono','Telefono','cielo',['elettricita','telegrafo'],1620,st(studia=1),{'commercio':1.06},'Pronto? Pronto?','{chi} parla dentro una scatola e la scatola risponde. A {villaggio} non si dorme più.',2500)
s('tram','Tram','cielo',['elettricita','ferrovia'],1670,st(costruisci=1,artigianato=.5),{'commercio':1.05},'Ultima corsa a mezzanotte.','{chi} stende un filo sopra la strada. {villaggio} impara a stare in piedi tenendosi per la mano.',2400)
s('frigo','Frigorifero','cielo',['elettricita'],1735,st(cucina=1,artigianato=1),{'spreco':.7},'L\'inverno in cucina.','{chi} chiude il freddo in un armadio. A {villaggio} si mangia gelato a colazione.',2500)
s('plastica','Plastica','citta',['carbone','scienza','elettricita'],1780,st(artigianato=1,studia=.5),{'resa.artigianato':1.08},'Dura più di chi la butta.','{chi} versa una goccia scura in uno stampo. A {villaggio} tutto diventa leggero, e colorato.',2600)
s('grattacieli','Grattacieli','citta',['cemento'],1835,st(costruisci=1),{'umore':1.03},'Una strada messa in piedi.','{chi} mette un piano sopra l\'altro e non si ferma più. Da {villaggio} si vede il mare.',2900)
s('autostrade','Autostrade','citta',['asfalto','cemento'],1870,st(costruisci=1,commercia=.6),{'commercio':1.1},'Dritto fino a dopo.','{chi} disegna una riga da {villaggio} all\'orizzonte. Il giorno dopo c\'è già la coda.',2900)
s('metropolitana','Metropolitana','citta',['tram','cemento'],1915,st(scava=1,costruisci=1),{'commercio':1.06},'La città di sotto.','{chi} scava una galleria sotto {villaggio}. Ora anche sotto terra c\'è chi spinge.',3000)
s('telefonini','Telefonini','rete',['telefono','calcolatore'],1970,st(studia=1,commercia=.5),{'commercio':1.06},'Tutti insieme, ognuno per conto suo.','{chi} telefona camminando e finisce nella fontana di {villaggio}.',3300)
s('elicotteri','Elicotteri','rete',['volo','motori'],2000,st(studia=1,artigianato=1),{'cura':1.08},'Sale dritto, come un\'idea.','{chi} si alza in volo senza rincorsa. A {villaggio} volano via tutti i cappelli.',3300)
s('satelliti','Satelliti','rete',['razzi'],2000,st(studia=1),{'sapere':1.1,'commercio':1.08},'Una luna piccola, fatta in casa.','{chi} manda in cielo una sfera che fa bip. {villaggio} resta fuori tutta la notte ad ascoltare.',3700)
s('treni_lampo','Treni lampo','rete',['ferrovia','calcolatore'],2000,st(costruisci=1,studia=1),{'commercio':1.1},'Arriva prima del caffè.','{chi} chiude gli occhi a {villaggio} e li riapre due città più in là.',3400)
s('droni','Droni','rete',['telefonini','volo'],2000,st(studia=1,artigianato=1),{'commercio':1.05},'Il pacco è sul tetto.','{chi} fa volare una scatola con quattro eliche. A {villaggio} i piccioni sporgono reclamo.',3400)
s('stazione_spaziale','Stazione spaziale','rete',['satelliti','aviogetti'],2000,st(studia=1),{'sapere':1.12},'La casa più lontana da casa.','{chi} saluta {villaggio} da un oblò. Sotto, qualcuno accende e spegne la luce in cucina.',3900)
E={}
def e(id,nome,sp,serve,da,dim,ogni=None,prio=1.5,fino=None,ef=None,mez=None,ragg=None,costo=None,lav=900):
    d=dict(nome=nome,sprite=sp,dim=dim,costo=costo or dict(pietra=70,acciaio=8),lavoro=lav,prio=prio,serve=serve,da=da,luce=True)
    if ogni: d['ogni']=ogni
    else: d['unico']=True
    if fino: d['fino']=fino
    if ef: d['effetti']=ef
    if mez: d['mezzo']=mez[0]; d['mezzi']=mez
    if ragg: d['raggio']=ragg
    E[id]=d
e('ap_aeroporto','Aeroporto','ap_0','aviogetti',12,[6,4],None,4,None,{'commercio':1.3},['jet','ae_1','ae_2','ae_4'],11)
e('ap_torre','Torre di controllo','ap_1','aviogetti',14,[2,2],None,3.4,None,None,['ae_3'],10)
e('ap_hangar','Hangar','ap_2','volo',14,[4,3],30,3.2,None,None,['ae_7','ae_8'],11)
e('ap_eliporto','Eliporto','ap_6','elicotteri',12,[3,2],30,3.2,None,{'cura':1.05},['ae_12','ae_13'],8)
e('ap_radar','Radar','ap_7','volo',16,[2,2],None,2,None,None,None,10)
e('ap_merci','Aeroporto merci','ap_8','aviogetti',24,[4,3],None,2.6,None,{'commercio':1.1},['ae_3','ae_5'],12)
e('ap_rampa','Base spaziale','ap_12','razzi',18,[4,4],None,3,None,{'sapere':1.1},['ae_23'],12)
e('ap_controllo','Centro di controllo','ap_14','satelliti',20,[3,2],None,2.4,None,{'sapere':1.08},None,8)
I=[('fabbrica','Fabbrica','telai',10,[3,2],14,1.6),('auto','Fabbrica di automobili','motori',18,[4,2],None,1.8),('raffineria','Raffineria','plastica',18,[4,3],None,1.7),('torre_vapore','Torre di raffreddamento','cemento',20,[3,3],None,1.5),('acciaieria','Acciaieria','ferrovia',16,[3,2],None,1.6),('chimica','Impianto chimico','plastica',20,[3,2],None,1.4),
('gratt1','Grattacielo di vetro','grattacieli',14,[2,2],16,2.4),('gratt2','Torri gemelle','grattacieli',22,[3,2],None,1.9),('gratt3','Grattacielo di mattoni','cemento',14,[2,2],18,2.2),('gratt4','Torre rotonda','grattacieli',18,[2,2],26,2.1),('casermone','Palazzone','cemento',12,[3,2],16,2),('cantiere','Cantiere','grattacieli',22,[3,2],None,1.2),
('container','Deposito di container','autostrade',16,[4,2],30,1.5),('gru','Gru del porto','autostrade',22,[2,2],None,1.2),('parcheggio','Parcheggio a piani','autostrade',16,[3,2],30,1.5),('benzina','Stazione di servizio','motori',12,[3,2],30,1.6),('logistica','Magazzino della logistica','autostrade',18,[4,2],30,1.4),('sottostazione','Sottostazione elettrica','elettricita',14,[2,2],None,1.3),
(None,)*7,(None,)*7,('discarica','Discarica','plastica',20,[3,2],None,1),('depuratore','Depuratore','antibiotici',18,[3,2],None,1.2),('antenna','Torre delle telecomunicazioni','telefonini',18,[2,2],None,1.5),('auto_park','Parcheggio','autostrade',12,[3,2],20,1.3)]
for i,q in enumerate(I):
    if q[0]: e('ci_'+q[0],q[1],f'ci_{i}',q[2],q[3],q[4],q[5],q[6])
Z=[('sala','Grande sala','carpenteria',12),('fiori','Casa dei fiori','apicoltura',14),('argilla','Palazzo d\'argilla','rame',16),('bagni','Bagni di pietra','terme',16),('coperto','Mercato coperto','mercati_notte',14),('rotoli','Casa dei rotoli','scrittura',16),('municipio','Municipio','borghi',16),('duomo','Duomo','cattedrali',20),('reggia','Reggia','armature',24),('mercanti','Palazzo dei mercanti','banche',18),('galleria','Galleria d\'arte','pittura_olio',18),('teatro','Teatro dell\'opera','caffe',22),
('inverno','Giardino d\'inverno','serre',20),('liberty','Casa liberty','telefono',14),('magazzini','Grandi magazzini','tram',18),('decò','Grattacielo decò','frigo',18),('museo','Museo moderno','televisione',20),('bosco','Torre verde','sole_vento',18)]
for i,(k,n,sv,da) in enumerate(Z): e('pz_'+k.replace('ò','o'),n,f'pz_{i}',sv,da,[3,2],None,1.6,None,{'umore':1.04},None,None,dict(pietra=50,legno=20),700)
M={}
def m(i,nome,s,via='aria',quota=4,passo=.55,**k): M[f'ae_{i}']=dict(nome=nome,sesso=s,sprite=f'ae_{i}',via=via,quota=quota,passo=passo,alto=2,guarda=-1,**k)
m(1,'aereo arancione','m',quota=4.4);m(2,'aereo verde','m',quota=4.8);m(3,'aereo da carico','m',quota=4,passo=.45);m(4,'jet privato','m',quota=5,passo=.7);m(5,'gigante dei cieli','m',quota=5.2,passo=.5)
m(7,'aereo sportivo','m',quota=3.2,passo=.36);m(8,'bimotore','m',quota=3.6,passo=.42);m(12,'elicottero di soccorso','m',quota=2.8,passo=.32);m(13,'elicottero della polizia','m',quota=2.8,passo=.34);m(23,'navetta spaziale','f',quota=6,passo=.8)
def t(id,nome,s,sp,serve,peso,passo): M[id]=dict(nome=nome,sesso=s,sprite=sp,guarda=-1,via='terra',passo=passo,alto=1.6,serve=serve,peso=peso,carico=2,usi='paese')
t('ap_bagagli','trattore dei bagagli','m','ap_18',['aviogetti'],.6,.24);t('ap_bus','autobus dell\'aeroporto','m','ap_19',['aviogetti'],.6,.34)
rit=dict(scoperte={k:dict(anno=v) for k,v in A.items()},ere=dict(cielo=dict(quando2=['elettricita','motori'])),figure=dict(astronauta=dict(serve='razzi'),illusionista=dict(serve='telefonini',ere=[6,10])))
json.dump(dict(id='duemila',nome='Duemila anni',descrizione='Un calendario lungo: ogni secolo ha le sue scoperte, le sue case e i suoi vestiti. Il cielo si riempie solo alla fine.',presagio='Qualcuno ha contato i secoli sulle dita, e ha finito le dita.',scoperte=S,edifici=E,mezzi=M,ritocchi=rit),open('contenuti/14-duemila.json','w'),ensure_ascii=False,indent=1)
c=json.load(open('contenuti/manifest.json'))
if not any(p['file']=='14-duemila.json' for p in c['pacchetti']): c['pacchetti'].append(dict(file='14-duemila.json',ingresso='subito'))
json.dump(c,open('contenuti/manifest.json','w'),ensure_ascii=False,indent=1)
tutte={}
for f in glob.glob('contenuti/[01]*.json'): tutte.update(json.load(open(f)).get('scoperte',{}))
an={k:A.get(k,v.get('anno')) for k,v in tutte.items()}
print('senza anno',[k for k in tutte if an[k] is None]); print('ordine',[(k,r) for k,v in tutte.items() for r in v.get('richiede',[]) if an[r]>an[k]])
print(sorted(collections.Counter(min(x//100,99) for x in an.values()).items()),len(tutte))
