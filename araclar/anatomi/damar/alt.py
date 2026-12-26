# Sağ alt ekstremite damarları. Yol noktaları: Z-Anatomy eğrileri + kitaplardaki komşuluklar (sinire göre yazılan noktalar) -> alt_R.json
from yol import *
S=pickle.load(open(IS+'/z.pkl','rb')); z=lambda n,i=0,a=0,b=None:[tuple(p) for p in S[n+'.r'][i][a:b]]
Y=Yol('R',lambda v:v[:,1].min()<1010 and v[:,0].min()>-165 and v[:,0].min()<-3); ek,n,v,es=Y.ek,Y.n,Y.v,Y.es
def nz(ad,zz,dx=0,dy=0,dz=0): P=Y.Q.N[ad][0]; return P[np.argmin(abs(P[:,2]-zz))]+[dx,dy,dz]
OM=('omurga','sakrum'); TIB='sn-tibial|'; SAF='sn-safen|'; DP='sn-peroneal-derin|Ana gövde'; OB='sn-obturator|'; MPN='sn-plantar-medial|'; LPN='sn-plantar-lateral|'; LPD='sn-plantar-lateral|Derin dal'
# ---- pelvis
K='dm-iliaka-komunis'
ek(K,'Aorta abdominalis (son bölüm)',[(2,1012,123),(2,997,125),(1,982,126)],(7.5,7.2),ham=True)
ek(K,'A. iliaca communis',[(1,983,126),(-7,971,126),(-15,957,124),(-22,946,119),(-27,939,112)],(4.6,4.3),ebe='Aorta abdominalis (son bölüm)')
X='dm-iliaka-eksterna'
ek(X,'A. iliaca externa',[(-27,939,112),(-37,921,102),(-44,902,100),(-48,886,103),(-51,868,113),(-51,855,125),(-50,842,133)],(4.,3.8),ebe='A. iliaca communis')
ek(X,'A. epigastrica inferior',[(-51,860,120),(-48,874,124),(-44,884,138),(-34,898,150),(-32,921,163),(-32,945,167),(-30,970,170),(-27,986,171)],(1.3,.8),ebe='A. iliaca externa',gir=('rektus-abd',))
ek(X,'A. circumflexa ilium profunda',[(-52,857,123),(-62,863,136),(-76,871,143),(-92,880,146),(-106,892,146),(-113,906,144),(-117,922,137)],(1.2,.7),ebe='A. iliaca externa',gir=('oblik','transversus-abd','sartorius'))
I='dm-iliaka-interna'
ek(I,'A. iliaca interna',[(-27,939,112),(-29,924,103),(-31,911,94),(-33,901,87)],(3.3,3.),ebe='A. iliaca communis')
ek(I,'Ön bölüm',[(-33,901,87),(-32,892,83),(-32,884,80)],(2.4,2.1),ebe='A. iliaca interna')
ek(I,'Arka bölüm',[(-33,901,87),(-33,895,81)],(2.3,2.2),ebe='A. iliaca interna')
ek(I,'A. iliolumbalis',[(-33,896,82),(-34,907,77),(-38,919,71),(-45,928,65),(-55,937,60),(-64,944,60),(-78,953,67),(-91,957,78)],(1.2,.7),ebe='Arka bölüm',gir=('psoas','iliakus')+OM)
ek(I,'A. sacralis lateralis',[(-33,895,81),(-29,886,72),(-25,873,61),(-23,860,50),(-22,846,41),(-19,833,33)],(1.1,.6),ebe='Arka bölüm',gir=('piriformis',))
G='dm-gluteal-superior'
ek(G,'A. glutea superior',[(-33,895,81),(-35,885,70),(-44,875,62),(-53,871,55),(-58,873,47)],(2.2,2.),ebe='Arka bölüm')
ek(G,'Yüzeyel dal',[(-58,873,47),(-60,876,40),(-61,882,33),(-70,889,33),(-84,894,36)],(1.3,.7),ebe='A. glutea superior',gir=('gluteus-maks','gluteus-med'))
ek(G,'Derin dal',[(-58,873,47),(-64,877,52),(-74,884,57),(-88,889,62),(-104,890,74),(-114,888,92)],(1.4,.7),ebe='A. glutea superior',gir=('gluteus-med','gluteus-min'))
G='dm-gluteal-inferior'
ek(G,'A. glutea inferior',[(-32,884,80),(-35,868,73),(-41,855,59),(-46,847,49),(-49,835,43),(-51,820,41),(-54,808,41),(-59,795,41),(-65,781,40)],(1.9,1.),ebe='Ön bölüm',gir=('piriformis',))
ek(G,'Gluteus maksimus dalları',[(-50,824,41.5),(-55,820,33),(-64,814,25),(-76,806,20)],(1.,.6),ebe='A. glutea inferior',gir=('gluteus-maks',))
ek(I,'A. pudenda interna',[(-32,884,80),(-32,868,70),(-35,853,57),(-40,841,49),(-43,828,45),(-44,814,45),(-45,800,46),(-43,787,54),(-37,778,65),(-29,771,78)],(1.3,.8),ebe='Ön bölüm',gir=('piriformis','obturator-int','gemellus'))
O='dm-obturator'
ek(O,'A. obturatoria',[(-32,887,81),(-39,874,84),n(OB,864,1,-3,-5),n(OB,850,1,-3,-5),n(OB,836,1,-3,-5),(-41,819,109),(-42,811,112)],(1.3,1.1),ebe='Ön bölüm',gir=('obturator-int',))
ek(O,'Ön dal',[(-42,811,112),(-38,803,118),(-32,794,121),(-27,784,121)],(.8,.5),ebe='A. obturatoria',gir=('obturator-eks','adduktor','pektineus'))
ek(O,'Arka dal',[(-42,811,112),(-47,805,105),(-51,799,95),(-52,792,85)],(.9,.6),ebe='A. obturatoria',gir=('obturator-eks','obturator-int'))
ek(O,'Asetabular dal ve baş (lig. teres) arteri',[(-51,799,96),(-56,801,94),(-60,805,92),(-61.5,812,91)],(.7,.4),ebe='Arka dal',ham=True)
ek(X,'Corona mortis (değişken bağlantı)',[(-48,873,123),(-44,860,122),(-41,845,118.5),(-40,831,114),(-41,819,109)],(.9,.8),ebe='A. epigastrica inferior',uc='A. obturatoria',gir=('obturator-int',))
# ---- uyluk
F='dm-femoral'
ek(F,'A. femoralis',[(-50,842,133),(-49,826,140),(-51.5,808,143),n(SAF,790,5.5,-1),n(SAF,770,5.2,-2),n(SAF,740,3.5,-4.2),n(SAF,700,0,-5.5),n(SAF,660,-3,-4.8),n(SAF,625,-4.6,-2.5),n(SAF,600,-5.2,-1.5),(-54,575,110),(-55,557,103),(-59,545,94),(-64,533,85)],(3.8,3.2),ebe='A. iliaca externa')
ek(F,'A. circumflexa ilium superficialis',[(-50,832,139),(-62,838,150),(-80,847,156),(-98,862,158),(-113,880,157)],(.9,.5),ebe='A. femoralis',gir=('oblik','sartorius'))
ek(F,'A. epigastrica superficialis',[(-49,829,140),(-48,840,157)]+z('Superficial epigastric artery',0,3,9),(.9,.5),ebe='A. femoralis',gir=('oblik','rektus-abd','transversus'))
ek(F,'A. pudenda externa superficialis',[(-50,820,143),(-42,816,150),(-32,808,153),(-22,800,154),(-12,797,152)],(.8,.5),ebe='A. femoralis',gir=('oblik',))
ek(F,'A. pudenda externa profunda',[(-51,806,143),(-42,799,146.5),(-32,793,148),(-20,787,147)],(.8,.5),ebe='A. femoralis',gir=('pektineus','adduktor-longus'))
P='dm-profunda-femoris'
ek(P,'A. profunda femoris',[(-51.5,807,143),(-58,801,139),(-67,793,128),(-74,782,119),(-82,765,111),(-88,745,106.5),(-90,722,103),(-89,700,100.5),(-86,665,97),(-82,640,95.5),(-78,612,92),(-76,584,91),(-77,568,86)],(3.,1.4),ebe='A. femoralis')
ad_=('adduktor','gluteus-maks','vastus','biseps-femoris','iliakus','psoas','pektineus')
for i,q in enumerate([[(-88,748,107),(-86,742,92),(-89,735,74),(-102,731,65),(-117,731,67),(-126,735,77)],[(-90,704,101),(-88,698,85),(-96,692,75),(-109,689,75),(-120,690,83)],[(-83,649,96),(-85,641,84),(-96,635,77),(-109,633,79),(-118,635,88)],[(-77,568,86),(-83,561,75),(-94,557,72),(-105,557,77),(-112,561,86)]]): ek(P,f'{i+1}. perforan arter'+(' (son dal)' if i==3 else ''),q,(1.3,.7),ebe='A. profunda femoris',gir=ad_)
ek(P,'A. nutricia femoris',[(-95,692,76),(-97,680,79),(-98,668,82.5)],(.6,.45),ebe='2. perforan arter',gir=ad_+('k:femur-saft',))
M='dm-msfa'
ek(M,'A. circumflexa femoris medialis',[(-68,792,127),(-71,786,116),(-70,778,103),(-71,774,90),(-76,775,78),(-84,781,70),(-94,790,67),(-103,800,67),(-108,810,69),(-107,818,71),(-104,825,77)],(1.8,1.),ebe='A. profunda femoris',gir=('kuadratus','obturator-eks','gemellus'))
ek(M,'Yüzeyel (asendan) dal',[(-70.5,781,107),(-60,779,109),(-50,781,112),(-40,784,115)],(.8,.5),ebe='A. circumflexa femoris medialis',gir=('adduktor','pektineus','obturator-eks'))
B='dm-femur-basi'
ek(B,'Üst retinaküler arterler',[(-104,825,77),(-100,829,82),(-95,833,86),(-90,837,90)],(.8,.45),ebe='A. circumflexa femoris medialis',gir=('piriformis','gluteus-min'))
ek(B,'Alt retinaküler arterler',[(-72,774,87),(-76,783,86),(-76,792,86),(-73,799,88)],(.7,.4),ebe='A. circumflexa femoris medialis',gir=('obturator-eks',))
L='dm-lsfa'; RF=('rektus-femoris','vastus','tfl')
ek(L,'A. circumflexa femoris lateralis',[(-73,784,120),(-84,785,117),(-94,785,110),(-101,784,106)],(1.8,1.5),ebe='A. profunda femoris',gir=('iliakus',))
ek(L,'Asendan dal',[(-101,784,106),(-109,795,107),(-118,808,109),(-125,822,109),(-126,840,111),(-122,858,113)],(1.1,.6),ebe='A. circumflexa femoris lateralis',gir=('gluteus','tfl'))
ek(L,'Transvers dal',[(-101,784,106),(-115,777,106),(-128,771,101),(-139,768,90),(-141,767,77),(-134,768,64)],(1.,.6),ebe='A. circumflexa femoris lateralis',gir=('vastus','tfl','gluteus'))
ek(L,'Desendan dal',[(-101,784,106),(-105,771,108),(-113,745,113),(-122,705,118),(-127,660,120),(-127,610,117),(-122,560,111),(-117,510,103),(-113,472,98)],(1.4,.7),ebe='A. circumflexa femoris lateralis',gir=('vastus',))
ek(B,'Ön kapsül dışı halka',[(-103,785,106),(-107,795,106),(-112,806,104),(-114,815,99),(-111,823,91),(-104,825,77)],(.9,.8),ebe='Asendan dal',uc='A. circumflexa femoris medialis',gir=('gluteus-min','vastus','piriformis'))
ek(F,'A. descendens genus',[(-55,558,103),(-49,548,104),(-44,530,100),(-41,505,95),(-40,480,93),(-41,460,94),(-46,444,99)],(1.3,.7),ebe='A. femoralis',gir=('vastus-medialis','sartorius'))
ek(F,'Safen dal',[(-44,532,100),n(SAF,510,2,-2.4),n(SAF,480,2,-2.4),n(SAF,450,2,-2.4),n(SAF,425,2,-2.4)],(.8,.5),ebe='A. descendens genus',gir=('sartorius','grasilis'))
# ---- diz
Pp='dm-popliteal'
ek(Pp,'A. poplitea',[(-64,533,85),(-69,515,78),(-73,496,71),(-74,475,61),(-73,455,51.5),(-72,437,43),(-72,420,37.5),(-73,405,35.5),(-79,388,40),(-88,372,46),(-93,358,48),(-95,351,48.5)],(3.2,2.8),ebe='A. femoralis',gir=('gastroknemius|medial',))
Ge='dm-genikuler'
ek(Ge,'A. superior lateralis genus',[(-74,478,62),(-84,479,64),(-97,474,68),(-106,467,74),(-111,458,83),(-111,449,95),(-107,441,103)],(1.1,.6),ebe='A. poplitea',gir=('biseps-femoris','plantaris','vastus'))
ek(Ge,'A. superior medialis genus',[(-73.5,480,64),(-63,478,69),(-53,473,76),(-47,465,86),(-47,454,95),(-55,443,103)],(1.1,.6),ebe='A. poplitea',gir=('adduktor-magnus','vastus','semimem'))
ek(Ge,'A. media genus',[(-72.5,447,47),(-73,441,51),(-74,437,57),(-75,434,64)],(.9,.5),ebe='A. poplitea',gir=('gastroknemius|medial',))
ek(Ge,'A. inferior lateralis genus',[(-73,408,35.5),(-84,408,41),(-97,406,47),(-109,405,55),(-116,405,68),(-114,404,83),(-106,402,95)],(1.,.6),ebe='A. poplitea',gir=('popliteus','gastroknemius|lateral','plantaris','tfl'))
ek(Ge,'A. inferior medialis genus',[(-74,401,36),(-62,393,38),(-49,387,45),(-40,384,58),(-41,383,75),(-50,387,90),(-62,397,100)],(1.,.6),ebe='A. poplitea',gir=('semimem','semitend','grasilis','gastroknemius|medial'))
rp=[(-84,441,109),(-98,438,107),(-106,428,104),(-107,415,102),(-101,402,101),(-90,394,104),(-77,394,104),(-66,402,102),(-61,415,103),(-63,429,106),(-73,439,109),(-84,441,109)]
ek(Ge,'Rete patellare',rp,.55,gir=('rektus','vastus','tfl'))
# ---- bacak
A='dm-tibialis-anterior'
ek(A,'A. tibialis anterior',[(-95,351,48.5),(-99,354,53),(-102.5,351,60),(-104,342,67),n(DP,328,4,2.5),n(DP,300,4,2),n(DP,260,3.8,1.5),n(DP,220,3.6,1.5),n(DP,180,3.6,1.5),n(DP,150,3.4,1),(-90,125,74),(-86,108,77.5),(-83.5,94,81),(-82.5,82,83),(-80.5,72,86.5)],(2.1,1.6),ebe='A. poplitea',gir=('soleus',))
ek(A,'A. recurrens tibialis anterior',[(-104,341,68),(-107,352,74),(-108,367,81),(-104,381,90),(-100,393,99)],(.9,.5),ebe='A. tibialis anterior',gir=('tibialis-anterior','edl','tfl'))
ek(A,'A. malleolaris anterior lateralis',[(-83.5,86,82),(-92,82,81),(-99,76,74),(-104,68,69)],(.8,.5),ebe='A. tibialis anterior',gir=('edl','peroneus-ter'))
ek(A,'A. malleolaris anterior medialis',[(-82,82,82.5),(-73,79,82),(-62,75,78),(-54,69,74)],(.8,.5),ebe='A. tibialis anterior',gir=('tibialis-ant','ehl'))
T='dm-tibialis-posterior'
ek(T,'Tibioperoneal kök',[(-95,351,48.5),(-95,342,53),(-95,331,56)],(2.7,2.5),ebe='A. poplitea',gir=('soleus',))
ek(T,'A. tibialis posterior',[(-95,331,56),n(TIB,315,3.5,3.8),n(TIB,295,4.8,3.),n(TIB,260,5,1.5),n(TIB,220,5,.5),n(TIB,185,5,0),n(TIB,150,5,-.5),n(TIB,120,5,-.5),n(TIB,95,4.4,-.8),n(TIB,80,3.6,-2.6),(-61.3,66,38.6),(-59.2,57,35.6),(-58,51,36.2),(-57.8,47.5,40),(-59,45,45)],(2.1,1.6),ebe='Tibioperoneal kök',gir=('fdl',))
ek(T,'A. nutricia tibiae',[(-92,318,55.5),(-87,310,61),(-83,300,65.5)],(.8,.55),ebe='A. tibialis posterior',gir=('k:tibia','tibialis-post','fdl'))
ek(T,'A. circumflexa fibularis',[(-95,346,51),(-104,352,45.5),(-114,354,43.5),(-123,353,49),(-124,351,60)],(.9,.6),ebe='Tibioperoneal kök',gir=('soleus','peroneus','edl'))
ek(T,'Medial malleol dalı',[(-64,82,42),(-58,76,42),(-51,70,47),(-46.5,64,56)],(.8,.5),ebe='A. tibialis posterior',gir=('tibialis-post','fdl'))
ek(T,'Medial kalkaneal dal',[(-60,56,42.5),(-60.5,44,36),(-61.5,31,31),(-62,17,28)],(.9,.5),ebe='A. tibialis posterior',gir=('fhl','fdl'))
R='dm-peroneal'
ek(R,'A. peronea (fibularis)',[(-95,331,56),(-101,316,53),(-105,295,51.5),(-104,265,55),(-103,240,57.5),(-101,210,58.5),(-99,185,59.5),(-98,155,59),(-96.5,128,54.5),(-94.5,105,46.5),(-93.5,85,38.5),(-94,68,36),(-95,52,37)],(2.,1.),ebe='Tibioperoneal kök',gir=('fhl','tibialis-post','soleus'))
ek(R,'Perforan dal',[(-96,117,51),(-95.5,109,58),(-96.5,102,67),(-98,92,73),(-99,80,75),(-98,66,81)],(.9,.6),ebe='A. peronea (fibularis)',gir=('fhl','peroneus-ter','edl'))
ek(R,'Birleştirici dal',[(-94.5,105,46.5),(-86,103,46.5),(-77,102,45.5),(-68,101,41)],(.9,.8),ebe='A. peronea (fibularis)',uc='A. tibialis posterior',gir=('fhl','tibialis-post','fdl'))
ek(R,'Lateral malleol dalı',[(-94,70,36),(-101,63,37.5),(-109,58,44),(-113.5,56,53)],(.7,.45),ebe='A. peronea (fibularis)',gir=('peroneus',))
ek(R,'Lateral kalkaneal dal',[(-95,52,37),(-97,42,40),(-97,31,41),(-96,20,42)],(.9,.5),ebe='A. peronea (fibularis)')
# ---- ayak
D='dm-dorsalis-pedis'; EK=('ehb','edb','ehl','edl','peroneus','interosseoz','tibialis-ant')
ek(D,'A. dorsalis pedis',[(-80.5,72,86.5),(-79.5,65,92.5),(-78.6,59.5,100),(-77.4,55.5,109),(-78,53,115.5),(-81.5,50.3,121),(-83.4,47.2,126),(-83.2,43,131),(-83,39,137)],(1.6,1.2),ebe='A. tibialis anterior',gir=('ehb','ehl'))
ek(D,'A. tarsalis lateralis',[(-79.5,63,94),(-87,56,93),(-96,47,95),(-104,37,94),(-109,29,90)],(1.,.6),ebe='A. dorsalis pedis',gir=EK)
ek(D,'A. tarsalis medialis',[(-79.5,59,101),(-71,57,99),(-63,51,98),(-59,43,97)],(.7,.45),ebe='A. dorsalis pedis',gir=EK)
ek(D,'A. arcuata',[(-81,49.5,120),(-90,50,117),(-99,46,111),(-106,39.5,104),(-110,32,96)],(.95,.6),ebe='A. dorsalis pedis',gir=EK)
ek(D,'A. metatarsea dorsalis I',[(-83,39,137),(-83.5,32,148),(-83.5,24,159),(-83.5,18,168),(-85.5,14,178)],(.9,.7),ebe='A. dorsalis pedis',gir=EK)
for i in(1,2,3): ek(D,f'A. metatarsea dorsalis {"II III IV".split()[i-1]}',z('Dorsal metatarsal arteries',i),(.7,.5),ebe='A. arcuata',gir=EK)
Lp='dm-plantar-lateral'; SL=('kuadratus-pl','fdb','abduktor-d','lumbrikal-ayak','adduktor-hal','interosseoz','fdmb')
ek(Lp,'A. plantaris lateralis',[(-59,45,45),(-60.5,37,48),(-62,31,54),(-67,24.5,61),(-73,17.5,68),(-79.5,11,75),(-91,8.5,83),(-99,7.5,91),(-104,8.5,100),(-106,10.5,106)],(1.5,1.2),ebe='A. tibialis posterior',gir=SL)
ek(Lp,'A. plantaris profunda',[(-83,39,137),(-84,35.5,133),(-85,31,130.5),(-87,28.5,132)],(1.,.9),ebe='A. dorsalis pedis',gir=('interosseoz','adduktor-hal'))
ek(Lp,'Arcus plantaris',[(-106,10.5,106),(-106,14,114),n(LPD,18,0,0,2),(-99.5,21.5,126),(-94,24,130),(-87,28.5,132)],(1.2,1.),ebe='A. plantaris lateralis',uc='A. plantaris profunda',gir=SL,ngir=('Derin dal',))
Mp='dm-plantar-medial'
ek(Mp,'A. plantaris medialis',[(-59,45,45),(-57.5,37,50),nz(MPN,60,2.6,-1),nz(MPN,72,2.8,-.8),nz(MPN,85,2.8,-.5),nz(MPN,100,2.8,0),nz(MPN,115,2.6,.6),nz(MPN,130,2.6,.8),(-78,8,146),(-84,6,158)],(1.2,.7),ebe='A. tibialis posterior',ngir=('Başparmak',),gir=('fhb','abduktor-hal','fdb','lumb'))
ek(Mp,'Yüzeyel dal',[nz(MPN,86,2.8,-.5),(-66,18.5,99),(-62,21,110),(-61,20,126),(-61,17,144),(-62,13,158)],(.7,.45),ebe='A. plantaris medialis',gir=('abduktor-hal','fhb'),ngir=('Başparmak',))
Da='dm-dijital-ayak'; DG=('fd','ed','ehl','fhl','ehb','fhb','lumb','interosseoz','adduktor-hal','kemik-yok')
web={1:(-86,7,173),2:(-101.5,5.5,170),3:(-113,3.5,163),4:(-122,1.5,152)}
for i,(a,q) in enumerate([('I',[(-89,27.5,131),(-87.5,21,143),(-86.5,14,156),web[1]]),('II',[(-96,23,129),(-99,20,138),(-101,14.5,150),(-101.5,8,162),web[2]]),('III',[(-101.5,19.5,122),(-107,15,130),(-110.5,11,142),(-111.5,6,153),web[3]]),('IV',[(-105,14.5,114),(-112,9.5,122),(-116.5,5,136),(-119.5,2,145),web[4]])]): ek(Lp,f'A. metatarsea plantaris {a}',q,(.85,.7),ebe='Arcus plantaris',gir=SL+('fhb','fd'))
for i,(no,yan,zi,a) in enumerate([(1,'lateral',0,1),(2,'medial',1,3),(2,'lateral',2,1),(3,'medial',3,1),(3,'lateral',7,1),(4,'medial',4,1),(4,'lateral',8,1),(5,'medial',5,1)]): w=i//2+1; ek(Da,f'{no}. parmak {yan} plantar dijital arteri',[web[w]]+z('Proper plantar digital arteries',zi,a),(.65,.4),ebe=f'A. metatarsea plantaris {"I II III IV".split()[w-1]}',gir=DG)
ek(Da,'1. parmak medial plantar dijital arteri',[web[1],(-79,2,170),(-70,-1.5,174),(-65,1,181),(-66,2,192),(-70,2,204),(-74,1.5,215)],(.65,.4),ebe='A. metatarsea plantaris I',gir=DG+('abduktor',))
ek(Da,'5. parmak lateral plantar dijital arteri',[(-104,8.5,101)]+z('Proper plantar digital arteries',6,1),(.7,.4),ebe='A. plantaris lateralis',gir=DG+('abduktor',))
for i,(ad,zi,e) in enumerate([('1. parmak lateral',7,'I'),('2. parmak medial',6,'I'),('2. parmak lateral',5,'II'),('3. parmak medial',4,'II'),('3. parmak lateral',3,'III'),('4. parmak medial',2,'III'),('5. parmak medial',1,'IV')]):
    q=z('Dorsal digital arteries of foot',zi); 
    if zi==7: q=[(-85.5,14,178),(-83.5,11,186),(-83,9.5,194),(-85,8.5,202),(-88,7.5,210)]
    ek(Da,ad+' dorsal dijital arteri',q,(.5,.35),ebe=f'A. metatarsea dorsalis {e}',gir=DG)
ek(Da,'4. parmak lateral dorsal dijital arteri',[(-121,7,143),(-122,6,153),(-123.5,5,164),(-126,5,174),(-129,4,182),(-133,3,190)],(.5,.35),ebe='A. metatarsea dorsalis IV',gir=DG)
ek(Da,'5. parmak lateral dorsal dijital arteri',[(-110,32,96)]+z('Dorsal digital arteries of foot',0,1),(.6,.35),ebe='A. arcuata',gir=DG+('peroneus','abduktor'))
Ta='dm-talus'
ek(Ta,'Tarsal sinüs arteri',[(-89,54.5,93),(-93,53,87),(-94.5,51,80),(-93,50,75),(-87,46.4,72)],(.75,.6),ebe='A. tarsalis lateralis',gir=('ehb','edb'))
ek(Ta,'Tarsal kanal arteri',[(-60,51,43.5),(-60,48,50),(-63,45.4,56),(-69,44.5,60),(-75,42.8,63),(-81,41.8,69),(-87,46.4,72)],(.75,.6),ebe='A. tibialis posterior',uc='Tarsal sinüs arteri',gir=('fhl','fdl'),bas=0,cek=.3)
ek(Ta,'Deltoid dalı',[(-61,47.2,52),(-58.5,51,55),(-57,55,58),(-56.5,58,62)],(.55,.4),ebe='Tarsal kanal arteri',gir=('fdl','tibialis-post'))
# ---- toplardamarlar
V='vn-iliaka'
ek(V,'V. cava inferior (son bölüm)',[(-13,972,113),(-15,985,115),(-16,1000,117),(-17,1012,118)],(6.5,7.),gir=OM+('psoas',))
ek(V,'V. iliaca externa',[(-41,842,134),(-41.5,855,124),(-40.5,868,113),(-38,886,100),(-35,905,95),(-28,922,99),(-22,936,105)],(4.2,4.8),gir=OM+('psoas',))
ek(V,'V. iliaca interna',[(-29,889,75),(-27,902,83),(-24,918,93),(-22,936,105)],(3.,3.6),uc='V. iliaca externa',gir=OM)
ek(V,'V. iliaca communis',[(-22,936,105),(-19,950,109),(-16,962,112),(-13,972,113)],(5.2,5.8),ebe='V. iliaca externa',uc='V. cava inferior (son bölüm)',gir=OM+('psoas',))
W='vn-popliteal'
ek(W,'V. poplitea',[(-88,357,43),(-84,371,41),(-79,386,33),(-73,402,28.5),(-71,418,30.5),(-73,434,35.5),(-78,449,49),(-80.5,466,61),(-80.5,482,68),(-79,500,72.5),(-75,517,77),(-71,533,82)],(3.4,3.7),gir=('gastroknemius|medial',))
W='vn-femoral'; fv=lambda y,dx,dz:v('A. femoralis',y,dx,dz)
ek(W,'V. femoralis',[(-71,533,82),fv(548,-8,-1),fv(565,-7.5,-3),fv(600,-6,-5),fv(640,-4,-7),fv(680,-1,-8),fv(720,1.5,-7.8),fv(750,4,-6.5),fv(775,7,-3.5),fv(792,8.2,-1.2),fv(808,9,0),fv(826,9,0),(-41,842,134)],(3.7,4.2),ebe='V. poplitea',uc='V. iliaca externa')
ek(W,'V. profunda femoris',[v('A. profunda femoris',590,-1,4),v('A. profunda femoris',640,1,4.8),v('A. profunda femoris',690,2,5.5),v('A. profunda femoris',740,4,5.5),v('A. profunda femoris',770,6,5),(-62,785,131),(-50,798,138)],(1.8,2.8),uc='V. femoralis',gir=('adduktor','pektineus'))
E_='vn-bacak-derin'
for q,a in((-1,'medial'),(1,'lateral')):
    es(E_,f'V. tibialis anterior, {a}','A. tibialis anterior',(1.3,1.),yan=-q,a=.03,b=.97,ebe='V. poplitea')
    es(E_,f'V. tibialis posterior, {a}','A. tibialis posterior',(1.4,1.1),yan=-q,a=.04,b=.97,ebe='V. poplitea')
    es(E_,f'V. peronea, {a}','A. peronea (fibularis)',(1.3,1.),yan=-q,a=.05,b=.8,gir=('fhl','tibialis-post','soleus'),ebe=f'V. tibialis posterior, {a}')
G='vn-safena-magna'
ek(G,'V. saphena magna',[(-69,44,131),(-65,52,115),(-61.5,61,100),n(SAF,75,-.5,2.6),n(SAF,95,-1,2.6),n(SAF,130,-.6,2.8),n(SAF,180,0,2.8),n(SAF,240,.6,2.8),n(SAF,300,1,2.8),n(SAF,340,2,-1.5),(-45,365,69),(-34,393,63),(-28,419,61),(-25,446,63),(-25,470,72),(-25,507,86),(-33,557,108),(-35,617,121),(-35,677,130),(-34,712,136),(-31,754,143),(-32,782,150),(-36,799,152),(-41.5,808,146)],(1.6,2.4),uc='V. femoralis',gir=('sartorius','grasilis'))
G='vn-safena-parva'
ek(G,'V. saphena parva',[(-109,31,69),(-111,29,61)]+[n('sn-sural|',y,2.4,-2.2) for y in(48,65,90,130,180,220,260)]+[n('sn-sural|',y,2.8,.4) for y in(300,340,370,400)]+[(-77,418,24),(-77,432,29),(-79,445,40),(-79,455,50)],(1.4,1.9),uc='V. poplitea',gir=('gastroknemius',))
H='vn-ayak-sirti'
ek(H,'Arcus venosus dorsalis pedis',[(-69,44,131),(-78,47.5,131),(-89,46,127),(-98,42,122),(-106,37,116),(-111.5,32.5,106),(-113.5,30,94),(-112,31,81),(-109,31,69)],(1.4,1.3),ebe='V. saphena magna',uc='V. saphena parva',gir=EK)
for i,ad in((2,'1.'),(1,'2.'),(3,'3.'),(0,'4.')): ek(H,f'V. metatarsea dorsalis, {ad} aralık',z('Dorsal metatarsal veins',i,0,-1)+[z('Dorsal metatarsal veins',i)[-1]],(.8,1.),uc='Arcus venosus dorsalis pedis',gir=EK)
Y.yaz(IS+'/alt_R.json')
