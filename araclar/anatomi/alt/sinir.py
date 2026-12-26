# Alt ekstremite sinirleri: kitaba göre yazılan yol + kemik/kaslardan kaçınma. python3 sinir.py ; python3 sinir.py L
import sys,json; from ortak import *
Y_=sys.argv[1] if len(sys.argv)>1 else 'R'; UST=os.environ.get('UST',os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
t=open(UST+'/sinir.py').read(); a=t.index('def orn('); b=t.index("if __name__=='__main__' and Y_=='L'")
from scipy.interpolate import CubicSpline
OB={'k:'+r:(Mesh(*kemA(r,Y_)),1.4) for r in KEM}; OB['k:omurga']=(Mesh(*kemik('_omurga','M')),1.2)
for n in K:
    if n.endswith('.'+Y_.lower()) and n[0]!='_' and 'embrane' not in n: OB[n[:-2]]=(Mesh(*kas(n[:-2],Y_.lower())),.9)
exec(t[a:b])
# solda başlangıcı ebeveynine oturtulanlar
BAGLI={'N. ischiadicus':'Lumbosakral trunkus','N. pudendus':'S3 kökü','N. iliohypogastricus':'L1 kökü','N. ilioinguinalis':'L1 kökü','N. genitofemoralis':'L2 kökü','N. cutaneus femoris lateralis':'L2 kökü','N. femoralis':'L3 kökü','N. obturatorius':'L3 kökü','Üst dal':'Lumbosakral trunkus','Üst dal ':'N. ischiadicus','N. cutaneus femoris posterior':'N. ischiadicus','N. tibialis':'N. ischiadicus','N. fibularis communis':'N. ischiadicus','Ana gövde':'N. fibularis communis','Ana gövde ':'N. fibularis communis','Lumbosakral trunkus':'L4 kökü'}
if __name__=='__main__':
    PS=('Psoas','k:omurga','k:sakrum')
    if Y_=='R':
        E=ek; q=lambda n,i=-1:tuple(SN[n][0][i])
        def yak(n,y): X=SN[n][0]; return tuple(X[np.argmin(abs(X[:,1]-y))])
        P='sn-lumbosakral'
        E(P,'L1 kökü',[(-17,1052,70),(-24,1046,73),(-32,1037,75)],1.3,gir=PS); E(P,'L2 kökü',[(-17,1021,73),(-27,1014,77),(-38,1004,80),(-46,990,82)],1.4,gir=PS)
        E(P,'L3 kökü',[(-19,990,77),(-30,982,80),(-42,972,81),(-53,960,82)],1.5,gir=PS); E(P,'L4 kökü',[(-21,962,72),(-33,955,77),(-48,946,80),(-60,938,84)],1.5,gir=PS)
        E(P,'Lumbosakral trunkus',[yak('L4 kökü',956),(-32,945,81),(-33,930,82),(-34,915,82),(-36,900,80),(-39,885,77),(-44,871,73)],1.7,gir=('Psoas',))
        E(P,'L5 kökü',[(-26,932,70),(-30,924,79),yak('Lumbosakral trunkus',910)],1.5,gir=PS)
        E('sn-siyatik','N. ischiadicus',[q('Lumbosakral trunkus'),(-48,858,69),(-52,846,63),(-60,833,51),(-70,822,43),(-79,805,40),(-86,785,48),(-88,768,57),(-86,745,63),(-80,720,69),(-70,690,73),(-67,640,71),(-73,590,70),(-76,540,64),(-75,508,60)],2.9,gir=('Soleus',),bas=6)
        s=SN['N. ischiadicus'][0]; ys=lambda y:tuple(s[np.argmin(abs(s[:,1]-y))])
        E(P,'S1 kökü',[(-21,889,61),(-30,882,67),(-39,873,70),ys(862)],1.5,gir=('k:sakrum',)); E(P,'S2 kökü',[(-18,880,38),(-28,873,49),(-38,863,60),ys(855)],1.3,gir=('k:sakrum',)); E(P,'S3 kökü',[(-18,866,27),(-26,859,40),(-37,851,55),ys(848)],1.1,gir=('k:sakrum',))
        E('sn-pudendal','N. pudendus',[tuple(SN['S3 kökü'][0][3]),(-27,853,40),(-33,840,40),(-41,829,42),(-42,820,45),(-37,810,50),(-34,796,58),(-31,782,72),(-22,771,92),(-12,776,112)],1.1,gir=('k:sakrum',),bas=3)
        E('sn-pudendal','S4 kökü',[(-18,848,22),(-24,845,31),yak('N. pudendus',846)],.9,gir=('k:sakrum',))
        E('sn-iliohipogastrik','N. iliohypogastricus',[yak('L1 kökü',1044),(-40,1042,70),(-55,1036,66),(-70,1025,60),(-80,1005,60),(-98,983,79),(-112,962,112)],1.,gir=PS)
        E('sn-ilioinguinal','N. ilioinguinalis',[yak('L1 kökü',1040),(-42,1034,72),(-60,1022,66),(-76,1000,60),(-98,975,79),(-116,951,112),(-120,935,134),(-116,915,152),(-105,893,154),(-91,868,152),(-68,843,152),(-47,824,151),(-35,808,152)],1.,gir=PS+('Ingu',))
        g=[yak('L2 kökü',1008),(-38,1000,95),(-44,980,108),(-46,960,113),(-50,935,116)]; E('sn-genitofemoral','N. genitofemoralis',g,1.,gir=PS+('Psoas',))
        E('sn-genitofemoral','Femoral dal',[q('N. genitofemoralis'),(-56,905,121),(-59,880,130),(-58,860,138),(-54,840,143),(-51,820,149),(-49,800,152),(-48,775,150)],.8,ebe='N. genitofemoralis')
        E('sn-genitofemoral','Genital dal',[q('N. genitofemoralis'),(-50,905,122),(-50,880,134),(-44,855,146),(-32,825,152),(-22,795,153),(-17,765,145)],.8,ebe='N. genitofemoralis',gir=('Ingu',))
        E('sn-lfks','N. cutaneus femoris lateralis',[yak('L2 kökü',996),(-60,982,86),(-72,962,92),(-86,935,109),(-97,908,131),(-101.5,888,143.5),(-105.5,876,147.5),(-110,860,151.5),(-113,845,152),(-119,830,150),(-129,795,147),(-136,750,146),(-142,690,146),(-141,630,143),(-135,580,141),(-129,530,135)],1.1,gir=PS+('Ingu',))
        E('sn-femoral','N. femoralis',[yak('L3 kökü',962),(-60,948,84),(-70,930,93),(-77,908,110),(-74,885,121),(-68,865,128),(-66,845,134),(-62,822,139),(-61,808,141)],2.4,gir=PS,bas=9)
        E(P,'L4 – femoral bağlantı',[q('L4 kökü'),yak('N. femoralis',930)],1.3,gir=PS+('Ili',)); del SN['L4 – femoral bağlantı']; GIRDI.pop('L4 – femoral bağlantı')
        f=q('N. femoralis'); E('sn-femoral','Rektus femoris dalı',[f,(-72,795,139),(-85,778,134),(-95,755,128)],1.,ebe='N. femoralis',gir=('Rectus',)); E('sn-femoral','Vastus lateralis dalı',[f,(-74,792,134),(-90,775,122),(-105,755,117),(-122,730,119)],1.,ebe='N. femoralis',gir=('Vastus','Rectus'))
        E('sn-femoral','Vastus medialis dalı',[f,(-65,780,137),(-70,740,131),(-73,700,129),(-73,660,131),(-70,630,129)],1.,ebe='N. femoralis',gir=('Vastus medialis',)); E('sn-femoral','Ön kutanöz dal',[f,(-62,790,146),(-60,760,150),(-60,720,145),(-66,670,147),(-62,610,148),(-58,550,141),(-56,500,133)],.9,ebe='N. femoralis')
        E('sn-obturator','N. obturatorius',[yak('L3 kökü',966),(-42,950,78),(-38,930,79),(-40,908,80),(-46,888,88),(-49,866,95),(-45,846,101),(-39,824,109),(-41,812,115)],1.7,gir=PS+('Obturator int',),bas=6)
        o=q('N. obturatorius'); AD_=('Adductor','(Adductor','Obturator ext','Pectineus','Gracilis')   # kas arası düzlemde düz iner; derinliği kesitlerle denetlendi
        E('sn-obturator','Ön dal',[o,(-42,798,126),(-42,783,132),(-41,768,132),(-40.5,754,129.5),(-39.5,740,124),(-41,715,117.5),(-42,690,112.5),(-39,660,111.5),(-34,635,111)],1.2,ebe='N. obturatorius',gir=AD_); E('sn-obturator','Arka dal',[o,(-45,797,117),(-47,780,117.5),(-48.5,766,117.5),(-49,755,115.5),(-50,742,110.8),(-51,730,107.6),(-53,705,107),(-55,680,108)],1.2,ebe='N. obturatorius',gir=AD_)
        E('sn-gluteal-superior','Üst dal',[q('Lumbosakral trunkus'),(-51,867,67),(-60,866,62.5),(-68,870,60),(-76,880,60),(-88,892,62),(-103,898,69),(-114,897,80)],1.2); E('sn-gluteal-superior','Alt dal',[yak('Üst dal',871),(-85,870,58),(-98,864,60),(-112,860,67),(-125,857,82),(-131,857,98),(-128,860,114)],1.2,ebe='Üst dal',gir=('Tensor',))
        E('sn-gluteal-inferior','Üst dal ',[ys(852),(-45,843,60),(-48,833,46),(-56,827,34),(-70,828,24),(-88,836,22),(-103,842,28)],1.2,gir=('Gluteus max',),bas=6); E('sn-gluteal-inferior','Alt dal ',[yak('Üst dal ',830),(-56,812,28),(-60,792,28),(-68,772,33)],1.1,ebe='Üst dal ',gir=('Gluteus max',))
        E('sn-femoral-kutanoz-arka','N. cutaneus femoris posterior',[ys(850),(-46,842,60),(-50,831,46),(-57,818,38),(-66,800,34),(-72,775,38),(-72,745,34),(-64,715,34),(-61,680,34),(-62,640,32),(-66,590,27),(-73,540,34),(-76,500,34),(-78,465,32)],1.1,bas=6)
        E('sn-tibial','N. tibialis',[q('N. ischiadicus'),(-80,474,55),(-81,452,46),(-81,430,39),(-84,400,40),(-88,385,39.5),(-90,365,41),(-91,345,50),(-92,320,51.5),(-92,280,51),(-88,230,49),(-82,180,46.5),(-79,140,42.5),(-75,110,41.5),(-70,90,41),(-65,70,41.5),(-60.5,50,39)],2.2,gir=('Soleus',),ebe='N. ischiadicus')
        E('sn-peroneal-ortak','N. fibularis communis',[q('N. ischiadicus'),(-83,485,50),(-92,460,43),(-104,440,39),(-116,422,38),(-122,400,41),(-123.5,384,43),(-125,371,47),(-125.5,363,53),(-122,357,59)],1.9,gir=('Fibularis longus',),ebe='N. ischiadicus')
        c=q('N. fibularis communis')
        E('sn-peroneal-derin','Ana gövde',[c,(-117,349,65),(-111,337,68),(-105,322,69),(-105,300,70),(-104,280,70.5),(-101,230,69),(-98,180,65.5),(-96,140,67),(-87.5,110,76.5),(-83.5,90,82),(-84,72,88),(-82,60,102),(-79.5,54,117),(-79.5,46.5,130),(-82.5,41,138),(-85.5,34,148),(-85.5,26,160),(-86,18,178),(-86,12,194)],1.3,gir=('Extensor digitorum longus','Fibularis longus'))
        E('sn-peroneal-derin','Lateral (motor) dal',[yak('Ana gövde',71),(-91,63,87),(-96,54,88),(-103,44,88)],.8,ebe='Ana gövde',gir=('Extensor digitorum brevis','Extensor hallucis brevis'))
        E('sn-peroneal-yuzeyel','Ana gövde ',[c,(-120.5,345,57.5),(-119,320,59),(-119,280,58),(-119.5,230,60),(-118.5,195,61),(-117,175,65),(-112,155,71),(-106,130,75),(-101,108,77)],1.3,gir=('Fibularis longus',))
        E('sn-peroneal-yuzeyel','Medial dorsal kutanöz dal',[q('Ana gövde '),(-96,92,83),(-90,74,97),(-87,65,107),(-82,57.5,119),(-77,51.5,130),(-73,41,146),(-70,32,161),(-68,22,182)],.9,ebe='Ana gövde '); E('sn-peroneal-yuzeyel','İntermediyer dorsal kutanöz dal',[q('Ana gövde '),(-103,88,79),(-105,73,84),(-108,63,92),(-109,54,106),(-109,48,118),(-110,42,130),(-111,33,146),(-111,25,161),(-113,16,182)],.9,ebe='Ana gövde ')
        E('sn-sural','N. suralis',[yak('N. tibialis',440),(-80,420,30),(-81,400,21),(-82,385,12),(-84,365,6),(-86,345,1),(-86.5,320,-2),(-88,280,1.5),(-91,230,6),(-93,185,17),(-96.5,140,23),(-97.5,110,26),(-97,90,29.5),(-102,70,32),(-106,52,35.5),(-109,36,46),(-112,26,62),(-114,21,78),(-117.5,17,92),(-122,14.5,106),(-127,11.5,120),(-132,9,134),(-138,6.5,148),(-142,3,166)],1.2,ebe='N. tibialis')
        E('sn-sural','Birleştirici dal (ortak peroneal)',[yak('N. fibularis communis',418),(-114,402,21),(-110,385,9),(-106,362,2),(-103,340,-3),(-99,315,-6),(-93,290,0),yak('N. suralis',268)],.8,ebe='N. fibularis communis')
        E('sn-safen','N. saphenus',[yak('N. femoralis',810),(-58,798,144),(-58,770,143),(-62,745,136),(-65,720,131),(-65,690,131),(-56,640,128),(-49,590,117),(-43,540,104),(-38,505,95),(-37,480,86),(-35.5,455,77),(-31,430,71),(-31.5,410,72),(-33.5,390,72),(-42,365,74),(-50,345,76),(-57,320,78),(-62,280,78),(-67,230,77),(-69,180,78),(-68,140,78),(-65,110,79),(-63,90,81),(-60,72,84),(-60,52,96),(-60,38,110),(-59,28,126),(-60,21,142)],1.2,ebe='N. femoralis')
        E('sn-safen','İnfrapatellar dal',[yak('N. saphenus',424),(-32,408,80),(-37,392,89),(-45,379,98),(-57,370,104),(-70,366,109),(-83,364.5,110),(-93,367,107)],.9,ebe='N. saphenus')
        d=q('N. tibialis'); E('sn-plantar-medial','N. plantaris medialis',[d,(-61,37,51),(-62,29,62),(-65,24,75),(-72,17,89),(-75,14.5,104),(-75.5,12.5,118),(-76.5,9,131),(-79,6,146),(-84,3,162),(-86,1,176)],1.2,ebe='N. tibialis'); E('sn-plantar-medial','Başparmak medial dalı',[yak('N. plantaris medialis',14.5),(-71,12.5,118),(-68,10,131),(-66,7,146),(-65,5,162)],.8,ebe='N. plantaris medialis')
        E('sn-plantar-lateral','N. plantaris lateralis',[d,(-62.5,33,48),(-66,23,56),(-71,16,64),(-79,11.7,76),(-88,9.3,90),(-97,8.6,100),(-103,8,108)],1.2,ebe='N. tibialis'); l=q('N. plantaris lateralis')
        E('sn-plantar-lateral','Yüzeyel dal',[l,(-107,6.5,117),(-111,5,130),(-117,3.5,145),(-121,2,160)],.8,ebe='N. plantaris lateralis'); E('sn-plantar-lateral','Derin dal',[l,(-107,13,113),(-106,20,119),(-102,27,124),(-95,30,128),(-88,31,131)],.8,ebe='N. plantaris lateralis',gir=('Oblique','Plantar int'))
        E('sn-plantar-lateral','İlk dal (Baxter)',[yak('N. plantaris lateralis',34),(-66,22,48),(-71,14,51),(-78,9,54),(-86,8,57),(-94,8,60),(-99,8,64)],.7,ebe='N. plantaris lateralis',gir=('Quadratus pl','Abductor dig'))
        json.dump(GIRDI,open('girdi.json','w'),ensure_ascii=False)
    else:
        t_=open(UST+'/sol.py').read(); a_=t_.index('A=np.concatenate(A)'); b_=t_.index('for ad,(X,r,i)')
        exec(t_[:t_.index("g=kemik('_gogus'")].replace("('skapula','klavikula','proksimal-humerus','humerus-saft','distal-humerus')",repr(tuple(r for r in KEM if r not in('sakrum','femur-boynu','intertrokanterik','subtrokanterik')))))
        for r in ('sakrum','_omurga'):
            g=kemik(r,'M')[0]; g=g[g[:,1]<1090]; w=g[rng.choice(len(g),400,False)]*[-1,1,1]; d,j=cKDTree(g).query(w); m=d<8; A.append(w[m]); B.append(g[j][m])
        exec(t_[a_:b_])
        for ad,(X,r,i) in SG.items():
            X=np.array(X)*[-1,1,1]; X=X+W(X); kw=G[ad]; e=kw.pop('ebe',None); kw['gir']=tuple(kw.get('gir',())); bg=BAGLI.get(ad) or e
            if bg: j=SN[bg][0]; X[0]=j[np.argmin(np.linalg.norm(j-X[0],axis=1))]
            X=gevset(X,it=30,**kw); SN[ad]=(X,r,i); print(ad,denet(X,kw['gir'],kw.get('son',0)),flush=True)
    json.dump({k:[np.round(X,2).tolist(),r,i] for k,(X,r,i) in SN.items()},open(f'sinir_{Y_}.json','w'),ensure_ascii=False)
