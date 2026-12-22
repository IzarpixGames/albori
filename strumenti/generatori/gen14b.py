import json
p='contenuti/14-duemila.json'; d=json.load(open(p))
L=[ # sei luoghi per secolo
['Il fuoco grande','Essiccatoio','Riparo delle schegge','Roccia dipinta','Tana','Cerchio degli spiriti'],
['Forno di argilla','Capanno dei vasi','Granaio su pali','Capanna dei pescatori','Capanna delle erbe','Capanna degli arcieri'],
['Capanna del telaio','Forno del pane','Ovile','Arnie','Conceria','Capanna degli sci'],
['Cantiere dei carpentieri','Bottega delle ruote','Pozzo coperto','Torre di legno','Stalla','Rimessa dei carri'],
['Loggia del mercato','Tempio della meridiana','Caravanserraglio','Scuderia','Bottega delle spezie','Fienile'],
['Fonderia del rame','Sala delle leggi','Bottega degli aratri','Bottega dei gioielli','Granaio grande','Bagno'],
['Casa degli scribi','Fonderia del bronzo','Torre di mattoni','Archivio','Arena','Acquedotto'],
['Tempio con le colonne','Forgia','Teatro','Casa della fontana','Frantoio','Porta della città'],
['Mulino a vento','Bottega delle vele','Cantiere navale','Mercato del pesce','Mulino ad acqua','Sala dell\'idromele'],
['Locanda','Fabbro','Porta delle mura','Panificio','Cantina del carbone','Faro'],
['Cappella','Torre del castello','Sala delle gilde','Casa dell\'astronomo','Bottega delle vetrate','Chiostro'],
['Tribuna del torneo','Mulino delle polveri','Armeria','Vetreria','Falconeria','Torre del ponte'],
['Stamperia','Torre dell\'orologio','Banca','Bottega del pittore','Chiesa con la cupola','Campo da palla'],
['Ospedale con giardino','Bottega dei palloni','Bottega delle mappe','Casa del tè','Orto botanico','Teatro grande'],
['Casa della pompa','Fonderia','Fabbrica d\'armi','Magazzino','Ufficio dei battelli','Torre dell\'acqua'],
['Stazioncina','Serra di ferro','Telegrafo','Officina del gas','Grandi magazzini','Tessitura'],
['Centrale elettrica','Rimessa dei tram','Fabbrica di lampadine','Autorimessa','Primo cinema','Caffè elegante'],
['Cinema decò','Stazione radio','Fabbrica grande','Fabbrica dell\'asfalto','Locale di musica','Torre antincendio'],
['Supermercato','Raffineria','Casello','Ospedale moderno','Fabbrica di trattori','Bowling'],
['Centro commerciale','Centro dati','Metropolitana','Impianto solare','Torre della tivù','Uffici di vetro']]
for i in range(6):
    d['edifici'][f'lu_{i}']=dict(nome='Luogo',sprite=f'se_10_{i+6}',luogo=i,nomi=[q[i] for q in L],dim=[3,2],costo=dict(legno=22,pietra=8),lavoro=420,prio=2.3-i*.12,da=7+i*3,ogni=34,luce=True,effetti={'umore':1.01})
V=[('slitta di pelli','f','travois','m'),('canoa in spalla','f','slitta di ceste','f'),('asino da soma','m','zattera sui rulli','f'),('carro dei buoi','m','carretto a mano','m'),('cavallo da soma','m','carro della carovana','m'),('bue con l\'aratro','m','carretto di rame','m'),('carro di bronzo','m','portantina','f'),
('carro delle anfore','m','biga','f'),('carro del fieno','m','carro delle botti','m'),('carrozza semplice','f','carro del mercante','m'),('carro del cavaliere','m','carrozza reale','f'),('carro da guerra','m','carrozza da viaggio','f'),('carrozza di vetro','f','corriera','f'),('carro del pallone','m','carrozza elegante','f'),
('trattore a vapore','m','omnibus a cavalli','m'),('locomotiva da strada','f','calesse','m'),('prima automobile','f','tram','m'),('automobile tondeggiante','f','autobus a due piani','m'),('automobile cromata','f','camion lungo','m'),('automobile di città','f','treno lampo','m')]
for c,(a,sa,b,sb) in enumerate(V):
    for j,(n,s) in enumerate([(a,sa),(b,sb)]):
        d['mezzi'][f'se_{c+1:02d}_{j}']=dict(nome=n,sesso=s,sprite=f'se_{c+1:02d}_{16+j}',guarda=-1,via='terra',passo=[.1,.12,.12,.13,.15,.15,.17,.19,.19,.2,.21,.21,.23,.24,.24,.28,.3,.32,.36,.4][c],alto=1.6,secolo=c,peso=4,carico=2,usi='paese')
import glob
def sp(nome,pl,sesso,alto,indole,vita,passo,resa,dono=None,**k):
    q=dict(nome=nome,plurale=pl,alto=alto,indole=indole,vita=vita,passo=passo,n=3,tetto=7,nasce=.08,temp=[-20,60],dove=['erba','bosco','secca','desertо'.replace('о','o'),'sabbia','tundra','neve'],resa=resa,serve='trappole',strano=True,raro=0,sesso=sesso,**k)
    if dono: q['dono']=dono
    return q
d['specie']=dict(pappagallone=sp('pappagallone','pappagalloni','m',1.8,'schivo',60,.09,{'carne':8,'fibra':3},{'umore':1.05}),granchione=sp('granchio forziere','granchi forziere','m',1.6,'placido',120,.03,{'carne':12},{'commercio':1.06}),scimmia_ladra=sp('scimmia ladra','scimmie ladre','f',1.2,'preda',30,.14,{'carne':4}),camaleonte=sp('camaleone a strisce','camaleoni a strisce','m',1.2,'placido',50,.03,{'carne':6},{'sapere':1.03}))
for k in d['specie']: d['specie'][k]['sprite']=k
def fg(m,f,ere,comp,da,ogni,peso,tr,pens,serve=None,casa=None,rac=None):
    q=dict(nome=[m,f],ere=ere,compiti=comp,da=da,ogni=ogni,peso=peso,tratto=tr,pensiero=pens,anima=1)
    if serve: q['serve']=serve
    if casa: q['casa']=casa
    if rac: q['racconto']=rac
    return q
d['figure']=dict(
 pittore=fg('pittore','pittrice',[3,10],['spettacolo','giro'],14,45,1.3,'cur','Quel blu non esiste. Devo farlo io.','scrittura',['pz_museo','pz_galleria'],'{chi} pianta tre gambe di legno in piazza e dipinge {villaggio}. Tutti si cercano nel quadro.'),
 fioraio=fg('fioraio','fioraia',[3,10],['bottega','giro'],14,45,1.2,'soc','I gialli vicino ai blu. Sempre.','medicina',['pz_fiori']),
 sarto=fg('sarto','sarta',[2,8],['bottega'],14,40,1.3,'lab','Un punto dritto, uno storto. No, due dritti.','tessitura',['pz_magazzini','mercato'],'{chi} taglia una stoffa come nessuno a {villaggio}. Il giorno dopo la vogliono tutti così.'),
 farmacista=fg('farmacista','farmacista',[4,10],['bottega','cura'],16,45,1.3,'cur','Tre gocce. Non quattro.','medicina',['erborista','ospedale']),
 architetto=fg('architetto','architetta',[4,10],['bottega','giro'],18,50,1.3,'cur','Qui ci starebbe bene un arco.','muratura',['pz_municipio','cp_tribunale'],'{chi} srotola un foglio grande come un letto: dentro c\'è {villaggio}, ma più bella.'),
 pilota=fg('pilota','pilota',[7,10],['giro','spettacolo'],18,30,1.8,'cor','Da lassù le case sembrano briciole.','volo',['ap_aeroporto','ap_torre'],'{chi} si allaccia il casco e guarda in su. A {villaggio} il cielo adesso è un mestiere.'),
 programmatore=fg('programmatore','programmatrice',[7,10],['bottega'],18,35,1.6,'cur','Manca una virgola. Da tre giorni.','calcolatore',['pz_magazzini','cp_laboratorio'],'{chi} parla a una scatola accesa, e la scatola risponde. A {villaggio} nessuno chiede che cosa.'),
 creatore=fg('creatore di video','creatrice di video',[7,10],['spettacolo','giro'],20,40,1.5,'soc','Rifacciamola. Con più luce.','rete'),
 ingegnere=fg('ingegnere','ingegnera',[5,10],['bottega','giro'],16,40,1.4,'lab','Regge. Quasi sicuramente.','vapore',['fabbrica','ci_fabbrica','ci_cantiere']),
 tessiluce=fg('tessiluce','tessiluce',[8,10],['magia','spettacolo'],16,40,1.4,'cur','Un filo di luce, poi un altro.',None),
 giardiniere=fg('giardiniere','giardiniera',[7,10],['bottega','giro'],14,40,1.3,'lab','Piano, che sta crescendo.','medicina',['m_parco','m_serra','pz_fiori']),
 ambasciatore=fg('ambasciatore','ambasciatrice',[7,10],['giro','spettacolo'],18,60,1.1,'soc','Con un inchino si evita mezza guerra.','leggi',['consiglio','pz_municipio']))
T={}
for f in sorted(glob.glob('contenuti/*.json')):
    if '14-' in f: continue
    T.update({k:v for k,v in json.load(open(f)).get('edifici',{}).items()})
E=d['ritocchi']['edifici']={}
for k,e in T.items():
    if e.get('svago'):
        w,h=e['dim']; W,H=round(w*1.7),round(h*1.7); q=dict(e['svago']); c=q['campo']; q['campo']=[round(c[0]*W/w,2),round(c[1]*H/h,2),round(c[2]*W/w,2),round(c[3]*H/h,2)]; E[k]=dict(dim=[W,H],svago=q,raggio=17)
    elif e['dim']==[2,2] and not e.get('centro') and not e.get('piano') and not e.get('vicino') and k not in('pozzo','recinto','pallonaio','torre'): E[k]=dict(dim=[3,2]); 
    if e.get('letti'): E[k]['raggio']=4
SCALE=dict(castello=1.45,cattedrale=1.45,faro=1.5,ospedale=1.35,universita=1.3,palazzina=1.25,palazzo=1.25,trasmettitore=1.35,aeroporto=1.35,fabbrica=1.2,stazione=1.25,centrale=1.2,torre=1.25,mulino=1.1,tempio=1.15,osservatorio=1.15,biblioteca=1.1,casa_rete=1.2,cp_monastero=1.25,cp_chiesetta=1.1,cp_guardia=1.2,cp_prigione=1.15,cp_base=1.3,cp_hotel=1.3,cp_circo=1.3,cp_tribunale=1.2,cp_scuola_m=1.3,cp_supermercato=1.2,cp_fortezza=1.3,scalo_aereo=1.3,eliporto=1.2,porto=1.25,molo_vapore=1.3)
for k,e in T.items():
    if e.get('meraviglia'): SCALE.setdefault(k,1.25)
for k,v in SCALE.items():
    if k in T: E.setdefault(k,{})['scala']=v
    else: print('NO',k)
d['ritocchi']['mezzi']={k:dict(scala=v) for k,v in dict(jet=1.7,aereo=1.3,elicottero=1.35,mongolfiera=1.3,veliero=1.35,vaporetto=1.5,galeone=1.25,corazzata=1.5,bilanciere=1.1,astronave=1.3,m_bus=1.08).items()}
d['ritocchi']['nodi']={k:dict(scala=v) for k,v in dict(pesci=.55,funghi=.65,fiori=.75,erbe=.75,erba_secca=.8,quercia=1.14,pino=1.2,betulla=1.12,palma=1.14).items()}
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1)
