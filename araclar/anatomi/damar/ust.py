# Sağ üst ekstremite damarları. Yol noktaları: Z-Anatomy eğrileri + kitaplardaki komşuluklar (sinire göre yazılan noktalar) -> ust_R.json
from yol import *
S=pickle.load(open(IS+'/z.pkl','rb')); z=lambda n,i=0,a=0,b=None:[tuple(p) for p in S[n+'.r'][i][a:b]]
Y=Yol('R',lambda v:v[:,1].max()>690 and v[:,0].min()<-5); ek,n,v,es=Y.ek,Y.n,Y.v,Y.es
M,U,RD='sn-medianus|','sn-ulnaris|','sn-radial|'; M2,U2=M+'~2',U+'~2'; SY='sn-radial|Yüzeyel dal~2'; PIN='sn-pin|~2'; AIN='sn-ain|~2'
# ---- subklavya ve aksiller
A='dm-subklavia'; SK=('skalen','_omurga')
ek(A,'A. subclavia',[(-15,1353,113),(-29,1361,99),(-45,1366,93),(-58,1363,93),(-70,1357,93),(-80,1350,91)],(4.2,3.8),gir=('_omurga','skm'))
ek(A,'Truncus thyrocervicalis',[(-42,1364,97),(-42.5,1374,100)],(1.9,1.7),ebe='A. subclavia',gir=SK)
ek('dm-supraskapularis','A. suprascapularis',[(-42.5,1374,100),(-65,1369,103),(-86,1363,84),(-100,1353,64),(-112,1342,51),(-126,1334,45),(-136,1330,43),(-140,1323,43),(-134,1312,38),(-120,1308,30)],(1.5,.9),ebe='Truncus thyrocervicalis',gir=('omz-supra','omz-infra')+SK,son=20)
ek(A,'A. dorsalis scapulae',[(-56,1364,93),(-66,1374,78),(-76,1376,60),(-81,1370,43),(-77,1360,31),(-66,1340,20),(-60,1310,10),(-60,1280,8),(-66,1245,2),(-76,1222,0)],(1.4,.7),ebe='A. subclavia',gir=SK+('levator','romboid'))
A='dm-aksillaris'; ax=[(-80,1350,91),(-92,1337,89),(-104,1329,86),(-117,1318.5,84),(-129,1305,84.5),(-136,1288,82),(-139.5,1272,81),(-143,1257,80),(-147.5,1244,78)]
ek(A,'A. axillaris',ax,(3.7,2.9),ebe='A. subclavia',ngir=('kök',))
ek(A,'A. thoracica superior',[(-86,1344,91),(-86,1335,101),(-87,1320,109),(-92,1302,117)],(1.,.6),ebe='A. axillaris')
TA='dm-torakoakromiyal'
ek(TA,'A. thoracoacromialis',[(-96,1334,88),(-97,1338,96),(-98,1340,104)],(1.8,1.6),ebe='A. axillaris')
ek(TA,'Pektoral dal',[(-98,1340,104),(-98,1326,117),(-96,1308,130),(-98,1290,140),(-104,1268,148)],(1.1,.6),ebe='A. thoracoacromialis',gir=('pektoralis-major',))
ek(TA,'Akromiyal dal',[(-98,1340,104),(-115,1345,110),(-133,1351,104),(-148,1358,90),(-157,1364,74)],(1.,.6),ebe='A. thoracoacromialis',gir=('deltoid',))
ek(TA,'Deltoid dal',[(-98,1340,104),(-112,1336,113),(-134,1323,116),(-147,1310,118),(-158,1297,116),(-168,1282,109)],(1.,.6),ebe='A. thoracoacromialis',gir=('deltoid','pektoralis-major'))
ek(TA,'Klavikular dal',[(-98,1340,104),(-86,1343,112),(-68,1342,118),(-48,1343,123)],(.8,.5),ebe='A. thoracoacromialis',gir=('subklavius','pektoralis-major'))
ek(A,'A. thoracica lateralis',[(-108,1326,86)]+z('Lateral thoracic artery',0,2,8),(1.3,.6),ebe='A. axillaris',gir=('pektoralis-minor',))
SB='dm-subskapularis'
ek(SB,'A. subscapularis',[(-126,1309,84),(-124,1298,74),(-125,1288,66)],(2.2,2.),ebe='A. axillaris')
ek(SB,'A. circumflexa scapulae',[(-125,1288,66),(-131,1283,56),(-137,1281,46),(-138,1283,35),(-131,1286,24),(-120,1284,16)],(1.7,.8),ebe='A. subscapularis',gir=('infraspin',))
ek(SB,'A. thoracodorsalis',[(-125,1288,66),n('sn-torakodorsal|',1275,-1,4),n('sn-torakodorsal|',1260,-1,3),n('sn-torakodorsal|',1240,-1,3),n('sn-torakodorsal|',1220,-1,3),n('sn-torakodorsal|',1200,-1,3)],(1.6,.7),ebe='A. subscapularis')
CH='dm-sirkumfleks-humeral'
ek(CH,'A. circumflexa humeri posterior',[(-133,1296,82),n('sn-aksiller|',i=5,dy=-3,dz=1),(-150,1297,60),(-161,1296,51),(-176,1297,50),(-187,1299,58),(-193,1302,72)],(1.8,.8),ebe='A. axillaris',gir=('deltoid',))
ek(CH,'A. circumflexa humeri anterior',[(-136,1291,83),(-141,1291,78),(-148,1292,77.5),(-157,1294,79.5),(-165,1296,83.5),(-173,1298,86),(-181,1299,85.5),(-187,1300,82.5),(-193,1302,74)],(1.2,.7),ebe='A. axillaris',uc='A. circumflexa humeri posterior',gir=('biseps-uzun','latiss','subskap'))
ek(CH,'Asendan (arkuat) dal',[(-183,1299,85),(-185,1306,86),(-185.5,1314,87),(-183,1324,89),(-179,1333,89)],(.9,.6),ebe='A. circumflexa humeri anterior',gir=('biseps-uzun','supra','subskap'))
# ---- brakiyal
B_='dm-brakiyal'
ek(B_,'A. brachialis',[(-147.5,1244,78),n(M,1225,3.8,-1),n(M,1205,1.5,-3.8),n(M,1185,-3,-3.5),n(M,1160,-4.5,0),n(M,1135,-4.8,1),n(M,1110,-5,1),n(M,1090,-5.5,0),n(M,1070,-6,1),n(M,1050,-8,3),(-221.5,1043,86),(-224,1036,88)],(2.9,2.3),ebe='A. axillaris')
P_='dm-profunda-brakii'
ek(P_,'A. profunda brachii',[(-155,1228,77),n(RD,1228,3,0,-6),n(RD,1215,2,-1,-5),n(RD,1200,1,-1,-5),n(RD,1185,1,-1,-5),n(RD,1170,1,-1,-5)],(1.9,1.4),ebe='A. brachialis',gir=('triseps',))
ek(P_,'A. collateralis radialis',[n(RD,1170,1,-1,-5),n(RD,1150,1,-1,-4),n(RD,1130,1,0,-4),n(RD,1110,2.5,-2),n(RD,1090,3,-2),n(RD,1072,3,-2),n(RD,1058,-4,0)],(1.2,.8),ebe='A. profunda brachii',gir=('triseps','brakialis'))
ek(P_,'A. collateralis media',[n(RD,1170,1,-1,-5),(-207,1145,48),(-209,1120,46.5),(-214,1090,45.5),(-221,1068,46)],(1.1,.7),ebe='A. profunda brachii',gir=('triseps',))
ek(B_,'A. collateralis ulnaris superior',[(-174,1163,71),n(U,1145,-1,3.4),n(U,1120,-1,3.2),n(U,1095,-1,3.),n(U,1070,-3,1.8),(-183.5,1054,54.5)],(1.1,.8),ebe='A. brachialis',gir=('triseps-medial',))
ek(B_,'A. collateralis ulnaris inferior',[(-193,1098,86),(-187,1088,82),(-188,1074,81),(-193,1062,82),(-196,1050,82)],(1.1,.7),ebe='A. brachialis',gir=('brakialis','pronator','fkr','fds'))
# ---- önkol
R_='dm-radial'; U_='dm-ulnar'; GP=('fdp','fds')
ek(R_,'A. radialis',[(-224,1036,88),(-226.5,1029,93.5),(-229.5,1020,97.5),(-234,1005,100),(-242,988,100),(-248,970,98.5),(-252,950,98),(-254,925,101),(-257,890,106),(-261,857,113),(-266,838,119),(-272,829,120.5),(-277,821,118.5),(-278.5,813,115),(-279.5,805,112.5),(-281,798,114.5)],(1.7,1.35),ebe='A. brachialis')
ek(U_,'A. ulnaris',[(-224,1036,88),(-223,1026,84.5),(-222.5,1015,81),(-221.5,1003,77.5),(-217,988,81),n(M2,972,4,-7),n(U2,955,-6,5),n(U2,930,-4.2,2.5),n(U2,900,-4,1),n(U2,870,-3.8,1),n(U2,850,-3.8,1),n(U2,835,-3.8,1.2),n(U2,820,-3.8,1.4),(-247.6,810,134.6),(-248,803,136.4)],(2.,1.35),ebe='A. brachialis',gir=('fdp',))
ek(R_,'A. recurrens radialis',[(-229,1013,94),(-236,1019,92),(-240,1030,88),(-239.5,1042,84),n(RD,1058,-4,0)],(1.2,.8),ebe='A. radialis',uc='A. collateralis radialis',gir=('brakiorad',))
ek(R_,'Henry demeti: brakioradialis dalı',[(-236,1019,92),(-243,1017,94),(-250,1012,94)],(.7,.4),ebe='A. recurrens radialis',gir=('brakiorad',))
ek(R_,'Henry demeti: EKRL dalı',[(-239,1026,89),(-247,1024,85),(-254,1018,79)],(.7,.4),ebe='A. recurrens radialis',gir=('brakiorad','ekrl'))
ek(U_,'A. recurrens ulnaris anterior',[(-221,1008,78),(-211,1015,80),(-203,1028,82),(-198,1040,82),(-196,1050,82)],(1.,.7),ebe='A. ulnaris',uc='A. collateralis ulnaris inferior',gir=('brakialis','pronator','fds','fkr','palmaris'))
ek(U_,'A. recurrens ulnaris posterior',[(-219,995,78),(-207,1002,70),n(U2,1012,-3,-2),n(U2,1028,-3,-1.5),n(U2,1042,-3,-1),(-183.5,1054,54.5)],(1.1,.8),ebe='A. ulnaris',uc='A. collateralis ulnaris superior',gir=('fdp','fds','fku'))
I_='dm-interosseoz'
ek(I_,'A. interossea communis',[(-221.5,1002,77.5),(-226,992,75),(-230,983,74.5)],(1.5,1.4),ebe='A. ulnaris',gir=('fdp','supinator'))
ek(I_,'A. interossea anterior',[(-230,983,74.5),(-234.5,970,81),n(AIN,950,2.6,-1.5),n(AIN,930,2.6,-1.5),n(AIN,905,2.8,-1),n(AIN,880,2.8,-1),n(AIN,860,2.8,-1),n(AIN,842,2.6,-1),(-245,836,112)],(1.2,.8),ebe='A. interossea communis',gir=('fdp','fpl','pronator-kuad'))
ek(I_,'A. interossea posterior',[(-230,983,74.5),(-232.5,972,69),n(PIN,955,3.4,0),n(PIN,930,3.4,0),n(PIN,905,3.4,0),n(PIN,880,4,-3),(-244,860,91),(-248,838,99.5)],(1.2,.7),ebe='A. interossea communis',gir=('supinator','apl','epl','edk','edm','eku'))
ek(I_,'A. interossea recurrens',[(-233.5,968,68),(-235,980,60),(-235,1000,54),(-233,1018,51),(-231,1034,49),(-227,1050,46.5),(-221,1068,46)],(1.,.7),ebe='A. interossea posterior',uc='A. collateralis media',gir=('ankoneus','supinator','eku','edk','triseps'))
# ---- el
TEN=('apb','fpb','opponens-pol'); PA=('palmaris-longus','palmaris-brevis')
ek(R_,'Ramus palmaris superficialis',[(-265,840,118.5),(-268,829,125),(-271,818,130.5),(-274,806,137),(-276,796,139.5),(-275,787,138.5)],(.9,.8),ebe='A. radialis',gir=TEN)
ek(R_,'Palmar karpal dal',[(-264,842,118),(-255,836,118.5),(-246,834,119.5),v('A. ulnaris',836)],(.7,.6),ebe='A. radialis',uc='A. ulnaris',gir=('pronator-kuad',))
ek(R_,'Dorsal karpal dal',[(-279,806,112),(-272,805,107.5),(-262,803.5,105.5),(-250,804,105.5),(-240,805,108.5),(-233,810,113.5),(-233.5,818,119),v('A. ulnaris',827)],(.8,.6),ebe='A. radialis',uc='A. ulnaris',gir=('ed','ek','ei','ep','fku'))
ek(R_,'Dorsal skafoid dalları',[(-278.5,812,114.5),(-273.5,812.5,111),(-270.5,813,110)],(.6,.4),ebe='A. radialis',ham=True)
ek(R_,'Volar skafoid dalı',[(-272,814,132.5),(-268,812.5,129),(-265.5,812,127.5)],(.5,.35),ebe='Ramus palmaris superficialis',ham=True)
AY='dm-ark-yuzeyel'; AD='dm-ark-derin'; DE='dm-dijital-el'
DP='sn-dijital-palmar|'
ek(AY,'Arcus palmaris superficialis',[(-248,803,136.4),(-247,793,137),(-246,783,136.8),(-249,776,136.6),(-255,772,136.4),(-262,772,136.4),(-269,775,136.8),(-274,781,138),(-275,787,138.5)],(1.3,.9),ebe='A. ulnaris',uc='Ramus palmaris superficialis',gir=PA+TEN)
ek(AD,'Ulnar arterin derin palmar dalı',[(-248,802,136.4),(-243.5,797.5,132.5),(-242.5,794.5,128.5),(-246,793.5,125.8)],(1.,.9),ebe='Arcus palmaris superficialis',gir=('odm','fdmb','adm','lumb'),ngir=('ulnar-derin',))
ek(AD,'Arcus palmaris profundus',[(-281,798,114.5),(-282,795,119),(-279.5,792.5,125),(-272,792.5,128),(-263,793,126.5),(-254,793.5,125),(-246,793.5,125.8)],(1.25,.95),ebe='A. radialis',uc='Ulnar arterin derin palmar dalı',gir=('adduktor','interosseoz','opponens','lumb'))
ek(AD,'A. princeps pollicis',[(-279.5,792,125),(-287,785,130.5),(-294,777,136.5),(-298.5,771,141)],(1.05,.95),ebe='Arcus palmaris profundus',gir=('adduktor','interosseoz','opponens','fpb'))
ek(DE,'1. parmak ulnar dijital arteri',[(-298.5,771,141)]+z('Proper palmar digital arteries',1,5),(.8,.5),ebe='A. princeps pollicis',gir=('adduktor','fpb'))
ek(DE,'1. parmak radial dijital arteri',[(-298.5,771,141),(-303,770,147.5),(-309,765,154.5)]+z('Proper palmar digital arteries',0,11),(.8,.5),ebe='A. princeps pollicis',gir=('adduktor','fpb','fpl','apb'))
for i,(j,ad) in enumerate([(2,'2. metakarpal aralık'),(1,'3. metakarpal aralık'),(0,'4. metakarpal aralık')]):
    pass
def parmak(ad,sinir,ust,ebe,r=(.75,.45)):       # parmakta arter sinirin dorsalindedir; avuçta volarinde
    P=Y.Q.N[DP+sinir][0]; d=np.gradient(P,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; q=np.c_[0*d[:,0],d[:,2],-d[:,1]]; q/=np.linalg.norm(q,axis=1)[:,None]; w=np.clip((P[:,1].max()-P[:,1])/10-.3,0,1)[:,None]; a=P-q*(2.1*w)+q*(1.6*(1-w)); a=a[a[:,1]<ust[1]-5]; ek(DE,ad,[ust]+[tuple(x) for x in a[::3]]+[tuple(a[-1])],r,ebe=ebe,gir=('lumb','interosseoz','fd','ed'))
web={2:(-273,744,138.5),3:(-256,745,139),4:(-239.5,752,142)}
ek(AY,'2. aralık ortak dijital arteri',[(-267,774,136.6),(-270,762,137),web[2]],(.95,.85),ebe='Arcus palmaris superficialis',gir=PA+('lumb','fd'))
ek(AY,'3. aralık ortak dijital arteri',[(-257,772,136.4),(-257,760,136.6),web[3]],(.95,.85),ebe='Arcus palmaris superficialis',gir=PA+('lumb','fd'))
ek(AY,'4. aralık ortak dijital arteri',[(-247.5,778,136.6),(-243.5,765,138.5),web[4]],(.95,.85),ebe='Arcus palmaris superficialis',gir=PA+('lumb','fd'))
parmak('2. parmak ulnar dijital arteri','2. parmağın ulnar siniri',web[2],'2. aralık ortak dijital arteri'); parmak('3. parmak radial dijital arteri','3. parmağın radial siniri',web[2],'2. aralık ortak dijital arteri')
parmak('3. parmak ulnar dijital arteri','3. parmağın ulnar siniri',web[3],'3. aralık ortak dijital arteri'); parmak('4. parmak radial dijital arteri','4. parmağın radial siniri',web[3],'3. aralık ortak dijital arteri')
parmak('4. parmak ulnar dijital arteri','4. parmağın ulnar siniri',web[4],'4. aralık ortak dijital arteri'); parmak('5. parmak radial dijital arteri','5. parmağın radial siniri',web[4],'4. aralık ortak dijital arteri')
ek(DE,'5. parmak ulnar dijital arteri',[(-246.5,789,137),(-238,780,142),(-231.5,768,146),(-228,756,146.5)]+[tuple(p) for p in Y.Q.N[DP+'5. parmağın ulnar siniri'][0][-14::3]-np.array([0,1.1,1.6])],(.8,.45),ebe='Arcus palmaris superficialis',gir=PA+('fdmb','adm','fd','lumb'))
ek(AD,'A. radialis indicis',[(-280,793,124.5),(-281,782,128),(-283,770,132),(-286.5,757,135),(-291,745,136.5)]+[tuple(p) for p in Y.Q.N[DP+'Lateral bölüm: 2. parmağın radial siniri'][0][-14::3]-np.array([0,1.2,1.4])],(.9,.45),ebe='Arcus palmaris profundus',gir=('adduktor','lumb','interosseoz','fd','ed'))
ek(AD,'2. palmar metakarpal arter',[(-267,793,127.5),(-268,780,126.5),(-269,765,129.5),(-271,752,134)],(.65,.5),ebe='Arcus palmaris profundus',gir=('adduktor','interosseoz','lumb'))
ek(AD,'3. palmar metakarpal arter',[(-256.5,793.5,125.3),(-256,780,125),(-256,765,128),(-256.5,752,134)],(.65,.5),ebe='Arcus palmaris profundus',gir=('adduktor','interosseoz','lumb'))
ek(AD,'4. palmar metakarpal arter',[(-247,793.5,125.8),(-244,780,125.5),(-242,768,130),(-241,757,136.5)],(.65,.5),ebe='Arcus palmaris profundus',gir=('adduktor','interosseoz','lumb','odm'))
# ---- toplardamarlar
V='vn-aksillaris'
ek(V,'V. subclavia',[(-91,1339,102),(-76,1348,105),(-58,1352,110),(-40,1349,114),(-22,1342,116)],(4.6,5.),gir=('skm','subklavius'))
ek(V,'V. axillaris',[(-146,1243,87),(-139,1262,89),(-132,1284,92),(-124,1304,94),(-114,1320,96),(-103,1330,99),(-91,1339,102)],(3.8,4.6),uc='V. subclavia',ngir=('antebrakiyal','brakiyal-medial','pektoral'),gir=('pektoralis-minor',))
W='vn-bazilik'
ek(W,'V. basilica',[(-230,806,108),(-226,826,107.5),(-221,859,105),(-212,889,98),(-199,924,90),(-187,955,85),(-181,987,84),(-181,1020,84),(-181,1045,82),(-179,1072,78),(-176,1096,77),(-172,1128,77),(-165,1162,78),(-158,1197,82),(-151,1224,86),(-146,1243,87)],(1.6,2.9),uc='V. axillaris')
C='vn-sefalik'
ek(C,'V. cephalica',[(-280,797,108.5),(-280,812,107.5),(-281.5,830,102),(-277,855,100),(-275,880,105),(-273,905,108),(-267,930,108),(-256,955,107.5),(-246,975,107),(-240,1000,107.5),(-238,1024,105),(-240,1050,100),(-239,1080,95),(-234.5,1110,93),(-230,1145,92),(-225.5,1180,91),(-218,1210,94),(-204,1236,104),(-186,1264,112),(-170,1286,117),(-155,1304,121),(-141,1319,119),(-124,1330,113),(-108,1332,106),(-101,1331.5,101)],(1.5,2.),uc='V. axillaris',gir=('pektoralis-major','deltoid'))
K='vn-mediana-kubiti'
ek(K,'V. mediana cubiti',[(-239,1018,106),(-228,1030,102),(-214,1044,97),(-198,1058,91),(-181,1072,79)],(1.7,1.9),ebe='V. cephalica',uc='V. basilica')
ek(K,'V. mediana antebrachii',[(-252,832,133),(-245,850,130),(-240,880,126),(-231,910,121.5),(-226,940,118.5),(-222,970,115),(-219,1000,107),(-216,1025,101),(-214,1044,97)],(1.,1.4),uc='V. mediana cubiti')
E_='vn-ust-derin'
for y,a in((-1,'medial'),(1,'lateral')):
    es(E_,f'V. brachialis, {a}','A. brachialis',(1.5,1.2),yan=-y,a=.02,b=.98,ebe='V. axillaris')
    es(E_,f'V. radialis, {a}','A. radialis',(.9,.8),yan=-y,a=.03,b=.72,ebe=f'V. brachialis, {a}')
    es(E_,f'V. ulnaris, {a}','A. ulnaris',(1.,.8),yan=-y,a=.03,b=.94,gir=('fdp',),ebe=f'V. brachialis, {a}')
H='vn-el-sirti'
ek(H,'Dorsal venöz ağ',[(-280,797,108.5),(-283,785,110),(-279,772,111),(-270,763,112.5),(-259,762,113),(-248,766,113.5),(-239,774,114),(-233,790,110),(-230,806,108)],(1.2,1.3),ebe='V. cephalica',uc='V. basilica',gir=('ed','ei','epl'))
for ad,(q) in {'2. aralık dorsal metakarpal veni':[(-274,742,122),(-273,752,117),(-271.5,763,112.5)],'3. aralık dorsal metakarpal veni':[(-257,736,125),(-257.5,749,117.5),(-258,762,113)],'4. aralık dorsal metakarpal veni':[(-240,746,124),(-241,757,117.5),(-244,768,113.5)]}.items(): ek(H,ad,q,(.8,1.),uc='Dorsal venöz ağ',gir=('ed','ei','interosseoz'))
Y.yaz(IS+'/ust_R.json')
