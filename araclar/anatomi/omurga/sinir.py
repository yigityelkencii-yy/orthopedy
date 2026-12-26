# Omurilik, kökler, interkostal sinirler, sempatik zincir (Z-Anatomy eğrileri, kemik ve kaslardan kaçırılır); frenik, vagus–rekürren laringeal ve oksipital sinirler kitaba göre. python3 sinir.py ; python3 sinir.py L
import sys,json; from ortak import *
Y_=sys.argv[1] if len(sys.argv)>1 else 'R'; y_=Y_.lower(); UST=os.environ.get('UST',os.path.dirname(B))
t=open(UST+'/sinir.py').read(); a_=t.index('def orn('); b_=t.index("if __name__=='__main__' and Y_=='L'")
from scipy.interpolate import CubicSpline, RBFInterpolator
from scipy.spatial import cKDTree
OB={'k:'+r:(Mesh(*kemA(r,Y_)),.6) for r in KEM}
for n in K:
    if n.endswith('.'+y_): OB[n[:-2]]=(Mesh(*kas(n[:-2],y_)),.35)
_v,_f=K['Diaphragm.m'][:2]; OB['Diaphragm']=(Mesh(_v,_f),.35)
exec(t[a_:b_])
IK=('External inter','Internal inter','Transversus abd','Internal abd','External abd','Rectus abd','Diaphragm'); SK=('Scalenus','Levator')
KAN=np.array([(1500,73),(1470,76),(1450,76),(1410,72),(1370,57),(1330,40),(1290,30),(1250,27.5),(1210,30),(1170,36),(1130,46),(1090,58),(1050,67.5),(1010,73),(975,73),(947,68),(912,50),(895,38),(877,25),(858,19),(832,14)],float)[::-1]
kz=CubicSpline(KAN[:,0],KAN[:,1])   # omurga kanalının orta çizgisi
SEV=['C2','C3','C4','C5','C6','C7','C8']+['T%d'%i for i in range(1,13)]+['L1','L2']
COK={}   # çok çizgili sinirler: ad -> (çizgiler, yarıçap, yapı)
def cok(id,ad,l,r): COK[ad]=([orn(np.array(p,float),6.).tolist() if len(p)>2 else p for p in l],r,id)
def bagla_(q): return [tuple(p) for p in q]
if Y_=='R':
    A=sorted(S['Anterior root of spinal nerve.r'][0],key=lambda q:-q[0][1]); D=sorted(S['Posterior root of spinal nerve.r'][0],key=lambda q:-q[0][1])
    FOR={s:tuple(A[i][1]) for i,s in enumerate(SEV)}; FOR['C2']=(-17,1467,70)
    ORT=lambda y,r:[(0,a,float(kz(a))) for a in y]
    M_='sn-medulla'
    cok(M_,'Omurilik, servikal bölüm',[ORT(range(1498,1368,-10),0)],4.7); cok(M_,'Omurilik, torakal bölüm',[ORT(range(1372,1116,-10),0)],3.5); cok(M_,'Omurilik, lomber genişleme',[ORT(range(1122,1068,-8),0)],4.2)
    cok(M_,'Konus medullaris',[ORT((1072,1067,1062,1058),0)],2.9); cok(M_,'Konus medullaris ucu',[ORT((1060,1056,1051,1047),0)],1.5); cok(M_,'Filum terminale',[ORT(range(1049,833,-12),0)],.5)
    # kökler: ön kök + ventral ramusun başı, arka kök + dorsal ramusun başı
    HED={'C3':(-22,1452,90),'C4':(-24,1438,90)}
    def kokler(l):
        o=[]
        for s in l:
            i=SEV.index(s); f=np.array(FOR[s]); a,d=A[i][0].copy(),D[i][0].copy(); r=4.3 if s[0]=='C' else 3.4
            a[0]=-r*.75; d[0]=-r*.75; o.append([tuple(a),tuple(f)]+([HED[s]] if s in HED else [])); dr=f+np.array([-7,-3,-13] if s[0]!='C' else [-6,-2,-15]); o.append([tuple(d),tuple(f*.92+d*.08+np.array([0,0,-.8])),tuple(f+np.array([-3.5,-1,-5])),tuple(dr)])
        return o
    cok('sn-spinal','Servikal kökler (C1–C8)',[[(-3.5,1486,77),(-14,1487,71),(-23,1486,68)],[(-3.5,1486,69),(-14,1487,68),(-20,1486,62)]]+kokler(SEV[:7]),.75)
    cok('sn-spinal','Torakal kökler (T1–T12)',kokler(SEV[7:19]),.65)
    # kauda ekuina: konustan başlayıp foramenlerine inen lomber ve sakral kökler
    L_=json.load(open(os.environ.get('ALT',os.path.join(UST,'alt'))+'/sinir_R.json'))
    b=lambda n:tuple(L_[n+' kökü'][0][0]); HEF=[('L1',b('L1')),('L2',b('L2')),('L3',b('L3')),('L4',b('L4')),('L5',b('L5')),('S1',b('S1')),('S2',b('S2')),('S3',b('S3')),('S4',(-13,849,19))]
    l=[]
    for i,(s,h) in enumerate(HEF):
        y0=1078-i*3.2; u=1.6+(8-i)*.62; q=[(-min(u,3.),y0,float(kz(y0))-1)]; ys=np.arange(y0-14,h[1]+14,-14)
        for y in ys: q.append((-u*(1. if y>915 else .8),y,float(kz(y))+(.8 if i%2 else -2.2)*(1. if y>930 else .4)))
        q.append((-(abs(h[0])*.45),h[1]+7,.5*(float(kz(h[1]+7))+h[2]))); q.append(h); l.append(q)
        l.append([h,(h[0]-5,h[1]-3,h[2]-12)] if s[0]=='L' else [h,(h[0]*1.02,h[1]-2,h[2]-7)])
    cok('sn-spinal','Lomber ve sakral kökler (kauda ekuina)',l,.75)
    # interkostal sinirler
    sira='First Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth Eleventh Twelfth'.split()
    I=[np.array(q) for q in S['Intercostal nerves.r'][0]]; I=[q if q[0,2]<70 and abs(q[0,0]+14)<4 else q[::-1] for q in I]; I.sort(key=lambda q:-q[0,1])
    I=[q[:max(int(np.argmax(q[:,2]))+1,len(q)-3)] if i<6 else q for i,q in enumerate(I)]   # üst sinirlerin sternuma çengel yapan ucu
    I=[q[:-1] if i<6 and q[-1,2]<q[:,2].max()-2 else q for i,q in enumerate(I)]; I=[q[:-1] if i<6 and q[-1,2]<q[:,2].max()-2 else q for i,q in enumerate(I)]
    for i,q in enumerate(I): ek('sn-interkostal','T%d interkostal sinir'%(i+1),q,.9 if i else .7,gir=IK)
    r=BN['Twelfth rib.r'][0]; e=[]
    for x in np.arange(-24,r[:,0].min()+6,-12.): w=r[abs(r[:,0]-x)<5]; j=w[np.argmin(w[:,1])]; e.append((j[0],j[1]-1.6,j[2]+1.2))
    q=I[10]; uz=q[q[:,2]>75]; son=np.array(e[-1]); bas=uz[0]; kay=son-bas; w=np.linspace(1,0,len(uz)); uz=uz+np.c_[kay[0]*w,np.interp(np.arange(len(uz)),[0,len(uz)-1],[kay[1],-38]),kay[2]*w]
    ek('sn-interkostal','T12 subkostal sinir',[FOR['T12']]+e+[tuple(p) for p in uz[2:]],.9,gir=IK+('Quadratus',))
    # sempatik zincir; lomber bölüm vertebra cisimlerinin önyanında, psoasın medialinde
    q=S['Sympathetic trunk.r'][0][0]; q=q[np.argsort(-q[:,1])]; ps=[tuple(p) for p in q[(q[:,1]<1348)&(q[:,1]>1100)][::6]]
    lk=[]
    vm,vf=kemik('_omurga','M')
    for y in (1078,1058,1035,1010,985,960,938): w=vm[(abs(vm[:,1]-y)<4)&(vm[:,2]>75)]; j=w[w[:,0]<0]; zt=w[:,2].max(); c=j[np.argmin((j[:,0]+17)**2+0*(j[:,2]))]; o=j[abs(j[:,0]-c[0])<3]; lk.append((c[0]-2.,y,o[:,2].max()+1.5))
    # servikal bölüm longus kapitis ve kollinin önünde
    lm=OB['Longus colli muscle'][0]; lc=OB['Longus capitis muscle'][0]; sv=[]
    for y in range(1478,1392,-14):
        z=[h[0][2] for m in (lm,lc) for x in (-15,-18) for h in [m.t.ray_cast(Vector((x,y,160)),Vector((0,0,-1)))] if h[0] is not None]; sv.append((-17,y,(max(z) if z else 98)+1.4))
    ek('sn-sempatik','Truncus sympathicus',sv+[(-20.5,1386,92),(-22,1374,85),(-21.5,1360,74)]+ps+lk,1.1)
    # frenik: C3–C5, skalenus anteriorun önü
    sa=OB['Scalenus anterior muscle'][0]
    def on(x,y,e=1.3): h=sa.t.ray_cast(Vector((x,y,170)),Vector((0,0,-1))); return (x,y,h[0][2]+e) if h[0] is not None else None
    sp=[p for p in (on(-31,1418),on(-34,1406),on(-36,1394),on(-37,1382),on(-37,1370)) if p]; print('skalen önü',sp)
    ek('sn-frenik','N. phrenicus',[HED['C4'],(-28,1428,96)]+sp+[(-33,1356,109),(-28,1340,113),(-27,1318,119),(-30,1290,116),(-38,1255,112),(-41,1228,108),(-36,1206,104)],1.1,gir=SK+('Diaphragm',)); ek('sn-frenik','C3 kökünden',[HED['C3'],(-27,1442,95),(-30,1424,100)],.7,uc=None,gir=SK); ek('sn-frenik','C5 kökünden',[(-32,1418,86),(-33.5,1412,92),(-34,1403,102)],.7,gir=SK)
    ek('sn-rekurren-laringeal','N. vagus',[tuple(p) for p in np.array(S['Vagus nerve (X).r'][0][int(np.argmax([len(q) for q in S['Vagus nerve (X).r'][0]]))])[3:20:3]]+[(-26,1400,101),(-25,1378,105),(-24,1358,109),(-20,1335,104),(-14,1312,95)],1.2)
    ek('sn-rekurren-laringeal','N. laryngeus recurrens',[(-24,1358,109),(-24.5,1348,107),(-21,1343,101),(-16.5,1350,95),(-13,1366,92),(-10.5,1384,93),(-10,1401,97),(-12,1410,102)],.9)
    # oksipital sinirler
    GO=('Spinalis cap','Splenius'); ek('sn-oksipital','Büyük oksipital sinir (C2)',[FOR['C2'],(-22,1459,65),(-22.5,1461,58.5),(-18,1469,51),(-15,1479,43),(-16,1489,34),(-21,1501,27.5),(-27,1515,18),(-32,1535,8),(-36,1560,.8)],1.1,gir=('Semispinalis','Spinalis cap','Splenius')); ek('sn-oksipital','Üçüncü oksipital sinir (C3)',[FOR['C3'],(-19,1448,66),(-18,1449,58),(-12,1458,49),(-8,1470,43),(-7,1482,36),(-8,1496,27.5),(-10,1510,18),(-12,1526,3)],.8,gir=('Semispinalis','Spinalis cap','Splenius'))
    json.dump(GIRDI,open('girdi.json','w'),ensure_ascii=False)
else:
    SG=json.load(open('sinir_R.json')); G=json.load(open('girdi.json')); rng=np.random.default_rng(1); A=[];C=[]
    for n in BN:
        if n.endswith('.l'): continue
        a=np.asarray(BN[n][0],float)*[-1,1,1]; b=np.asarray(BN[n[:-2]+'.l' if n.endswith('.r') else n][0],float); d=b.mean(0)-a.mean(0); i=rng.choice(len(a),min(80,len(a)),False); dd,j=cKDTree(b).query(a[i]+d); q=dd<3; A.append(a[i][q]); C.append(b[j][q])
    A=np.concatenate(A);C=np.concatenate(C); _,k=np.unique(np.round(A,1),axis=0,return_index=True); W=RBFInterpolator(A[k],(C-A)[k],neighbors=60,smoothing=60.,kernel='thin_plate_spline'); print('kayma',np.median(np.linalg.norm(C-A,axis=1)))
    ay=lambda X:(lambda Z:Z+W(Z))(np.array(X,float)*[-1,1,1])
    for ad,(X,r,i) in SG.items():
        if isinstance(X[0][0],list): COK[ad]=(X if i=='sn-medulla' else [ay(q).tolist() for q in X],r,i); continue
        if i=='sn-rekurren-laringeal' or ad=='N. phrenicus': continue
        kw=G[ad]; kw.pop('uc',None); kw.pop('ebe',None); kw['gir']=tuple(kw.get('gir',())); X=gevset(ay(X),it=30,**kw); SN[ad]=(X,r,i); print(ad,denet(X,kw['gir']),flush=True)
    # iki yanda farklı seyredenler: sol frenik (sol ventrikülün yanından), sol vagus ve rekürren (arkus aortanın altından)
    F=ay(SG['N. phrenicus'][0]); F=F[F[:,1]>1366][::4]; ek('sn-frenik','N. phrenicus',[tuple(p) for p in F]+[(32,1352,108),(31,1332,106),(36,1312,104),(52,1288,108),(66,1264,112),(76,1238,116),(80,1214,120),(77,1196,122)],1.1,gir=SK+('Diaphragm',))
    V=ay(SG['N. vagus'][0]); V=V[V[:,1]>1372][::5]; ek('sn-rekurren-laringeal','N. vagus',[tuple(p) for p in V]+[(25,1355,102),(27,1335,97),(28,1316,90),(24,1298,82)],1.2)
    ek('sn-rekurren-laringeal','N. laryngeus recurrens',[(28,1316,90),(26,1303,91),(20,1300,92),(14.5,1308,88),(12,1330,84),(10.5,1355,87),(10,1380,92),(10,1400,97),(12,1410,102)],.9)
def kirik_al(X,es=32,tur=12):   # kemikten itilirken oluşan keskin kıvrımları açar: kıvrımın çevresindeki noktalar atılıp eğri yeniden geçirilir
    X=np.asarray(X,float)
    for q in range(tur):
        d=np.diff(X,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]+1e-9; a=np.degrees(np.arccos(np.clip((d[1:]*d[:-1]).sum(1),-1,1))); k=np.where(a>es)[0]+1
        if not len(k): break
        tut=np.ones(len(X),bool); w=1+q//4
        for i in k: tut[max(1,i-w):min(len(X)-1,i+w+1)]=0
        P=X[tut]
        for _ in range(2): P[1:-1]=.5*P[1:-1]+.25*(P[:-2]+P[2:])
        X=orn(P)
    return X
for k,(X,r,i) in list(SN.items()):
    Y=kirik_al(X)
    if len(Y)!=len(X) or abs(Y-X).max()>.01: SN[k]=(Y,r,i); print('kıvrım açıldı',k,denet(Y,GIRDI.get(k,{}).get('gir',()) if Y_=='R' else tuple(G.get(k,{}).get('gir',()))))
O={k:[np.round(X,2).tolist(),r,i] for k,(X,r,i) in SN.items()}; O.update({k:[[np.round(q,2).tolist() for q in l],r,i] for k,(l,r,i) in COK.items()})
# kökler kemik içinde mi (kanal ve foramen)
for ad,(l,r,i) in COK.items():
    n=0; d=0
    for q in l:
        for p in q:
            for k in('k:_omurga','k:sakrum'):
                m=OB[k][0]
                if m.ic(p): n+=1; d=max(d,m.d(p)[0]*-1 if m.d(p)[0]<0 else 0)
    print(ad,'kemik içinde nokta',n,'/',sum(map(len,l)),'en derin %.1f'%d)
json.dump(O,open(f'sinir_{Y_}.json','w'),ensure_ascii=False)
