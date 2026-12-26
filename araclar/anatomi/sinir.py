# Omuz ve brakiyal pleksus sinir yolları. Kitaba göre yazılan yol + kemik/kaslardan kaçınma. Çıktı: sinir_R.json
from ort import *
import sys,json
from scipy.interpolate import CubicSpline
Y_=sys.argv[1] if len(sys.argv)>1 else 'R'; y_=Y_.lower()
OB={}
for r in ('skapula','klavikula','proksimal-humerus','humerus-saft','distal-humerus'): OB['k:'+r]=(Mesh(*kemik(r,Y_)),1.6)
OB['k:gogus']=(Mesh(*kemik('_gogus','M')),1.6); OB['k:omurga']=(Mesh(*kemik('_omurga','M')),1.2) if ('_omurga','M') in Pk else None
for (k,s),(v,f) in KG.items():
    if s==Y_: OB[k]=(Mesh(v,f),1.2)
for n in K:
    if n.endswith('.'+y_) and not any(w in n for w in ('eltoid','nfraspin','upraspin','Teres minor','Subscap')): OB[n[:-2]]=(Mesh(*kas(n[:-2],y_)),1.1)
OB={k:v for k,v in OB.items() if v}
def orn(P,h=3.):
    P=np.asarray(P,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1)**.5)]; c=CubicSpline(d,P) if len(P)>2 else None
    t=np.linspace(0,d[-1],400); Q=c(t) if c is not None else P[0]+(P[-1]-P[0])*(t/d[-1])[:,None]
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; n=max(4,int(L[-1]/h)+1); x=np.linspace(0,L[-1],n); return np.stack([np.interp(x,L,Q[:,k]) for k in range(3)],1)
def gevset(P,gir=(),son=0,bas=0,it=70,ek=0.,yuzey=None):
    T=orn(P); X=T.copy(); n=len(X); ob=[(k,m,c+ek) for k,(m,c) in OB.items() if not any(k.startswith(g) for g in gir)]
    lo,hi=T.min(0)-15,T.max(0)+15; ob=[(k,m,c) for k,m,c in ob if (m.v.max(0)>lo).all() and (m.v.min(0)<hi).all()]
    ns=int(son/3); nb=int(bas/3)
    for q in range(it):
        A=X.copy(); A[1:-1]+=.45*(.5*(X[:-2]+X[2:])-X[1:-1])+.12*(T[1:-1]-X[1:-1])*(q<it-15)
        for i in range(max(1,nb),n-1-ns):
            for k,m,c in ob:
                h=m.t.find_nearest(Vector(A[i]),14.)
                if h[0] is None: continue
                p=np.array(h[0]); w=A[i]-p; d=h[3]; ic=m.ic(A[i])
                if ic: A[i]=p+(-w/max(d,1e-6) if d>1e-3 else np.array(h[1]))*min(c,2.); 
                elif d<c: A[i]=A[i]+(w/max(d,1e-6))*(c-d)*.6
            if yuzey:
                m=OB[yuzey][0]; h=m.t.find_nearest(Vector(A[i])); w=A[i]-np.array(h[0]); 
                if h[3]>2.5 and T[i][1]<1320: A[i]=A[i]-w*(1-2./h[3])*.5
        X=A
    return duz(X,ob,nb,ns)
def duz(X,ob,nb,ns,tur=14):   # titremeyi al, yalnız taşan noktayı it
    n=len(X)
    for q in range(tur):
        for _ in range(3): B=X.copy(); B[1:-1]=.5*X[1:-1]+.25*(X[:-2]+X[2:]); C=B.copy(); C[1:-1]=1.51*B[1:-1]-.255*(B[:-2]+B[2:]); X=C
        E=np.zeros_like(X); 
        for i in range(max(1,nb),n-1-ns):
            for k,m,c in ob:
                h=m.t.find_nearest(Vector(X[i]),14.)
                if h[0] is None: continue
                p=np.array(h[0]); w=X[i]-p; d=max(h[3],1e-6); c1=min(c,1.3)
                if h[3]>c1+3: continue
                if m.ic(X[i]): v=-w/d*(d+c1)
                elif d<c1: v=w/d*(c1-d)
                else: continue
                if np.linalg.norm(v)>np.linalg.norm(E[i]): E[i]=v
        F=E.copy()
        for _ in range(2): F[1:-1]=.5*F[1:-1]+.25*(F[:-2]+F[2:])
        g=np.linalg.norm(E,axis=1)>0; F[g]=.5*F[g]+.5*E[g]; F[0]=F[-1]=0; X=X+F
        if q==tur-1:
            u=np.minimum(np.arange(n),np.arange(n)[::-1]); Y=X.copy()   # son düzleme: uçlara doğru azalan Gauss
            for i in range(1,n-1):
                r=min(u[i],3); j=np.arange(i-r,i+r+1); g_=np.exp(-((j-i)/1.25)**2); Y[i]=(X[j]*g_[:,None]).sum(0)/g_.sum()
            X=Y
        for i in range(max(1,nb),n-1-ns):            # kemik önceliklidir
            for k,m,c in ob:
                if k[:2]!='k:': continue
                h=m.t.find_nearest(Vector(X[i]),9.)
                if h[0] is None: continue
                p=np.array(h[0]); w=X[i]-p; d=max(h[3],1e-6)
                if m.ic(X[i]): X[i]=p-w/d*.9
                elif d<.9: X[i]=X[i]+w/d*(.9-d)
    return X
def denet(X,gir=(),son=0):
    o={}
    for i in range(1,len(X)-1-int(son/3)):
        for k,(m,c) in OB.items():
            if any(k.startswith(g) for g in gir): continue
            h=m.t.find_nearest(Vector(X[i]),14.)
            if h[0] is not None and m.ic(X[i]) and h[3]>.4: a=o.setdefault(k,[0,0]); a[0]+=1; a[1]=max(a[1],round(h[3],1))
    return o
z=lambda n,i=0: S[n+'.r'][0][i]
def bagla(P,ebe): # ilk nokta ebeveyn eğrisine otursun
    P=np.array(P,float); e=np.concatenate(ebe) if isinstance(ebe,list) else ebe; j=np.argmin(np.linalg.norm(e-P[0],axis=1)); P[0]=e[j]; return P
SN={}; RAP={}
def ek(id,ad,P,r,ebe=None,uc=None,**kw):
    P=np.array(P,float)
    if ebe: P=bagla(P,SN[ebe][0])
    if uc is not None: P[-1]=SN[uc[0]][0][uc[1]]
    X=gevset(P,**kw); SN[ad]=(X,r,id); RAP[ad]=(round(float(np.linalg.norm(X-orn(P),axis=1).max()),1) if len(orn(P))==len(X) else None,denet(X,kw.get('gir',()),kw.get('son',0))); print(ad,RAP[ad],flush=True)
SK=('Scalenus','Levator','k:omurga'); AD=SK
GIRDI={}
_ek=ek
def ek(id,ad,P,r,**kw): GIRDI[ad]={k:v for k,v in kw.items()}; _ek(id,ad,P,r,**kw)
if __name__=='__main__' and Y_=='L': exec(open('sol.py').read())
if __name__=='__main__' and Y_=='R':
    PL='sn-pleksus'
    ek(PL,'C5 kökü',[(-13,1430,83),(-26,1422,86),(-33,1416,87),(-53,1394,86)],1.5,gir=('k:omurga',),bas=12)
    ek(PL,'C6 kökü',[(-17,1413,82),(-27,1406,84),(-53,1394,86)],1.6,gir=('k:omurga',),bas=9)
    ek(PL,'C7 kökü',[(-15,1399,76),(-28,1393,79),(-51,1383,76)],1.6,gir=('k:omurga',),bas=9)
    ek(PL,'C8 kökü',[(-14,1390,70),(-24,1384,73),(-32,1380,77),(-54,1375,84)],1.5,gir=('k:omurga',),bas=9)
    ek(PL,'T1 kökü',[(-14,1376,65),(-27,1375,67),(-38,1375,74),(-54,1375,84)],1.4,gir=('k:omurga',),bas=9)
    ek(PL,'Üst trunkus',[(-53,1394,86),(-62,1386,85),(-70,1378,84)],2.,)
    ek(PL,'Orta trunkus',[(-51,1383,76),(-61,1374,78),(-70,1366,79)],1.9)
    ek(PL,'Alt trunkus',[(-54,1375,84),(-64,1368,86),(-72,1359,87)],1.9)
    A=np.array([(-82,1343,90),(-92,1337,88),(-104,1329,85),(-117,1319,83),(-129,1306,84)],float)
    d=np.gradient(A,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; lat=np.c_[d[:,1],-d[:,0],0*d[:,0]]; lat*=np.sign(lat[:,1])[:,None]; lat/=np.linalg.norm(lat,axis=1)[:,None]
    LC=A[1:4]+lat[1:4]*6; MC=A[1:]-lat[1:]*6; PC=A[1:4]+np.array([0,0,-8.])
    ek(PL,'Lateral kord',np.r_[LC,[A[4]+lat[4]*5.5]],2.1); ek(PL,'Medial kord',MC,2.); ek(PL,'Posterior kord',PC,2.3)
    son=lambda n:SN[n][0][-1]; ilk=lambda n:SN[n][0][0]
    def bol(ad,a,b,r=1.4):
        p,q=son(a),ilk(b); m=(p+q)/2; ek(PL,ad,[p,m,q],r)
    bol('Üst trunkusun ön bölünmesi','Üst trunkus','Lateral kord'); bol('Üst trunkusun arka bölünmesi','Üst trunkus','Posterior kord')
    bol('Orta trunkusun ön bölünmesi','Orta trunkus','Lateral kord'); bol('Orta trunkusun arka bölünmesi','Orta trunkus','Posterior kord')
    bol('Alt trunkusun ön bölünmesi','Alt trunkus','Medial kord'); bol('Alt trunkusun arka bölünmesi','Alt trunkus','Posterior kord',1.1)
    # supraklaviküler dallar
    ek('sn-dorsal-skapular','N. dorsalis scapulae',[(-26,1422,86)]+[tuple(p) for p in z('Dorsal scapular nerve')[1:]],.9,ebe='C5 kökü',gir=SK+('Rhomb',))
    ek('sn-torasikus-longus','N. thoracicus longus',[(-30,1417,87),(-36,1400,78),(-45,1382,70),(-58,1362,68),(-74,1342,72),(-96,1318,80),(-118,1298,82)]+[tuple(p) for p in z('Long thoracic nerve')[7:]],1.,ebe='C5 kökü',gir=('Scalenus',),yuzey='Serratus anterior muscle')
    ek('sn-torasikus-longus','N. thoracicus longus, C6 kökü',[(-24,1408,83),(-34,1402,79),(-38,1396,76)],.8,ebe='C6 kökü',uc=('N. thoracicus longus',8),gir=('Scalenus',))
    ek('sn-torasikus-longus','N. thoracicus longus, C7 kökü',[(-30,1392,79),(-36,1388,75),(-43,1385,72)],.8,ebe='C7 kökü',uc=('N. thoracicus longus',12),gir=('Scalenus',))
    s=z('Suprascapular nerve'); ek('sn-supraskapular','N. suprascapularis',[(-62,1386,85),(-72,1377,75),(-84,1362,62)]+[tuple(p) for p in s[3:]],1.2,ebe='Üst trunkus',gir=('omz-infra','omz-supra'),son=12)
    ek('sn-supraskapular','Supraspinatus dalı',[tuple(p) for p in z('Suprascapular nerve',1)],.8,ebe='N. suprascapularis',gir=('omz-supra',),son=9)
    ek('sn-supraskapular','İnfraspinatus dalı',[tuple(p) for p in z('Suprascapular nerve',2)],.8,ebe='N. suprascapularis',gir=('omz-infra',),son=9)
    ek('sn-subklavius','N. subclavius',[(-58,1390,85),(-58,1370,93),(-60,1350,102),(-62,1339,122)],.7,ebe='Üst trunkus',gir=('Subclavius',),son=6)
    # pektoral sinirler
    ek('sn-pektoral-lateral','N. pectoralis lateralis',[(-101,1340,88),(-103,1334,99),(-100,1324,112),(-96,1312,124),(-91,1297,137),(-84,1283,150)],1.,ebe='Lateral kord',gir=('k:klav',),son=4)
    ek('sn-pektoral-lateral','Klavikular bölüm dalı',[(-100,1324,112),(-90,1322,118),(-78,1322,128)],.7,ebe='N. pectoralis lateralis',son=4)
    ek('sn-pektoral-medial','N. pectoralis medialis',[(-101,1322,84),(-106,1312,93),(-108,1302,106),(-107,1292,124),(-102,1280,141),(-96,1268,153)],1.,ebe='Medial kord',gir=('Pectoralis minor',),son=4)
    # posterior kord dalları
    ek('sn-subskapular-ust','Üst n. subscapularis',[(-101,1331,77)]+[tuple(p) for p in z('Superior subscapular nerve')[1:3]],.9,ebe='Posterior kord',gir=('omz-subsk',),son=9)
    ek('sn-torakodorsal','N. thoracodorsalis',[(-112,1323,75)]+[tuple(p) for p in z('Thoracodorsal nerve')[1:]],1.,ebe='Posterior kord',gir=('Latissimus','Teres major'),son=6)
    q=z('Inferior subscapular nerve'); ek('sn-subskapular-alt','Alt n. subscapularis',[(-115,1320,75)]+[tuple(p) for p in q[1:]],.9,ebe='Posterior kord',gir=('omz-subsk','Teres major'),son=9)
    ek('sn-aksiller','N. axillaris',[(-117,1319,75),(-128,1309,70),(-138,1302,62),(-147,1297,52),(-158,1294,43),(-171,1294,41),(-184,1297,46),(-193,1300,57),(-196,1302,69),(-193,1304,82)],1.7,ebe='Posterior kord',son=4)
    ek('sn-aksiller','Teres minör dalı',[(-156,1295,44),(-152,1297,36),(-146,1300,30)],.8,ebe='N. axillaris',gir=('omz-teres-minor','omz-infra'),son=6)
    ek('sn-aksiller','Üst lateral brakiyal kutanöz dal',[(-160,1294,42),(-164,1282,33),(-172,1268,22),(-188,1256,16),(-205,1262,24),(-217,1280,38)],.8,ebe='N. axillaris')
    ek('sn-radial','N. radialis',[(-119,1317,75),(-133,1300,75),(-144,1283,77),(-153,1267,77),(-161,1251,73),(-171,1236,63),(-182,1223,56)]+[tuple(p) for p in z('Radial nerve')[3:]],2.,ebe='Posterior kord',gir=('Medial head of tri','Lateral head of tri'))
    # lateral ve medial kord uç dalları
    e=son('Lateral kord')
    ek('sn-muskulokutanoz','N. musculocutaneus',[e,(-140,1291,86),(-148,1274,83),(-157,1262,81),(-167,1249,82),(-180,1230,82)]+[tuple(p) for p in z('Musculocutaneous nerve')[1:]],1.6,gir=('Coracobrach','Brachialis'))
    M=[(-140,1294,88),(-141,1282,85),(-143,1270,83),(-148,1255,81),(-153,1240,79),(-159,1225,77),(-166,1210,76),(-172,1195,75)]
    m=[tuple(p) for p in z('Median nerve') if p[1]<1170 and p[1]>1060]
    ek('sn-medianus','N. medianus',M+m,2.); 
    ek('sn-medianus','Median sinirin lateral kökü',[e,(-136,1303,88),SN['N. medianus'][0][0]],1.5); f=son('Medial kord'); ek('sn-medianus','Median sinirin medial kökü',[f,(-134,1298,90),SN['N. medianus'][0][0]],1.4)
    u=[tuple(p) for p in z('Ulnar nerve') if p[1]<1140 and p[1]>1036]
    ek('sn-ulnaris','N. ulnaris',[f,(-134,1284,80),(-139,1268,77),(-146,1250,75),(-155,1226,72),(-165,1196,68),(-171,1165,65)]+u,1.8)
    c=[tuple(p) for p in z('Medial antebrachial cutaneous nerve')[4:]]
    ek('sn-antebrakiyal-medial','N. cutaneus antebrachii medialis',[(-121,1301,80),(-129,1286,84),(-136,1262,88),(-150,1232,86),(-164,1203,84)]+c,.9,ebe='Medial kord')
    c=[tuple(p) for p in z('Medial brachial cutaneous nerve')[4:]]
    ek('sn-brakiyal-medial','N. cutaneus brachii medialis',[(-116,1306,79),(-126,1284,80),(-136,1256,77),(-148,1226,70)]+c[1:],.8,ebe='Medial kord')
    ek('sn-aksesorius','N. accessorius',[tuple(p) for p in z('Accessory nerve (XI)',2)],1.1,gir=('Trapez','Ascending','Descending','Transverse','Sternocl'))
    json.dump(GIRDI,open('girdi.json','w'),ensure_ascii=False)
    json.dump({k:[np.round(X,2).tolist(),r,i] for k,(X,r,i) in SN.items()},open('sinir_R.json','w'),ensure_ascii=False); 
