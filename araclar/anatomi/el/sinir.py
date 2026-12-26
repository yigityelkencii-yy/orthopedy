# El sinirleri: dijital dallar Z-Anatomy eğrilerinden, motor dallar kitaba göre; kemik, kas ve tendonlardan kaçırılır. python3 sinir.py ; python3 sinir.py L
import sys,json; from ortak import *
Y_=sys.argv[1] if len(sys.argv)>1 else 'R'; y_=Y_.lower(); UST=os.environ.get('UST',os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); ONK=os.environ.get('ONK',os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'onkol'))
t=open(UST+'/sinir.py').read(); a_=t.index('def orn('); b_=t.index("if __name__=='__main__' and Y_=='L'")
from scipy.interpolate import CubicSpline, RBFInterpolator
from scipy.spatial import cKDTree
OB={'k:'+r:(Mesh(*kemik(r,Y_)),.6) for r in KEM}
for n in K:
    if n.endswith('.'+y_) and 'etinac' not in n and 'aponeur' not in n and 'ligament' not in n and 'Palmaris long' not in n: OB[n[:-2]]=(Mesh(*kas(n[:-2],y_)),.35)
exec(t[a_:b_])
kol=lambda n,Y=Y_:np.array(json.load(open(f'{ONK}/sinir_{Y}.json'))[n][0])
for n in('N. medianus','N. ulnaris','Yüzeyel dal','Dorsal dal'): SN['kol:'+n]=(kol(n),1,'')
if __name__=='__main__':
    if Y_=='R':
        c=lambda n,i,a=0,b=None:[tuple(p) for p in S[n+'.r'][0][i][a:b]]; m=tuple(kol('N. medianus')[-1]); u=tuple(kol('N. ulnaris')[-1]); q=lambda n,y:tuple(SN[n][0][np.argmin(abs(SN[n][0][:,1]-y))])
        CM,CU,PM,PU,DR,DU='Common palmar digital branches of median nerve','Common palmar digital branches of ulnar nerve','Proper palmar digital branches of median nerve','Proper palmar digital branches of ulnar nerve','Dorsal digital branches of radial nerve','Dorsal digital branches of ulnar nerve'
        TEN=('Thenar',); P='sn-dijital-palmar'; LU=('Lumbrical',)
        ek('sn-rekurren','N. medianus, tenar motor dal',[m,(-259,794.5,133),(-264,791,136.5),(-270,790.5,140.5),(-277,793,142.8),(-283,797,142.6)],.8,gir=('Abductor pollicis brevis','Superficial head','Deep head'))
        ek(P,'Lateral bölüm: 2. parmağın radial siniri',[m]+c(CM,0,1)+c(PM,0,1),.85); ek(P,'2. aralığın ortak siniri',[m,(-262,782,133.5)]+c(CM,1,1),1.,gir=LU); ek(P,'3. aralığın ortak siniri',[m,(-257,782,132)]+c(CM,2,1),1.,gir=LU)
        ek(P,'Başparmağın radial siniri',c(PM,1),.85,ebe='Lateral bölüm: 2. parmağın radial siniri',gir=('Superficial head',)); ek(P,'Başparmağın ulnar siniri',c(PM,2),.85,ebe='Lateral bölüm: 2. parmağın radial siniri')
        ek(P,'2. parmağın ulnar siniri',c(PM,3),.75,ebe='2. aralığın ortak siniri'); ek(P,'3. parmağın radial siniri',c(PM,4),.75,ebe='2. aralığın ortak siniri'); ek(P,'3. parmağın ulnar siniri',c(PM,5),.75,ebe='3. aralığın ortak siniri'); ek(P,'4. parmağın radial siniri',c(PM,6),.75,ebe='3. aralığın ortak siniri')
        ek(P,'Ulnar sinirin yüzeyel dalı, 4. aralığın ortak siniri',[u,(-243,795,133)]+c(CU,0,1),1.,gir=LU)
        ek(P,'4. parmağın ulnar siniri',c(PU,2),.75,ebe='Ulnar sinirin yüzeyel dalı, 4. aralığın ortak siniri'); ek(P,'5. parmağın radial siniri',c(PU,0),.75,ebe='Ulnar sinirin yüzeyel dalı, 4. aralığın ortak siniri')
        ek(P,'5. parmağın ulnar siniri',[u,(-238.5,794,138),(-233,784,141.5),(-228.5,770,144.5),(-224,755,144),(-222,745,142)]+c(PU,1,5),.75)
        ek(P,'Median–ulnar birleştirici dal',[(-243,774,133),(-250,763,134.5)]+c(CU,1,1),.5,ebe='Ulnar sinirin yüzeyel dalı, 4. aralığın ortak siniri',uc=('3. aralığın ortak siniri',-1))
        ek('sn-ulnar-derin','N. ulnaris, derin motor dal',[u,(-240.5,798.5,131),(-240,793.5,128.8),(-243.5,789.5,126),(-250,788.5,123.6),(-257,788.5,122.8),(-264,787,125),(-270,783,127.5),(-276,780,128.5)],.95,gir=('Opponens digiti','Oblique head','Transverse head','Flexor digiti min'))
        r=[q('kol:Yüzeyel dal',822),(-281.5,808,112.5),(-275,794,110.5),(-271.5,784,110)]; D='sn-dijital-dorsal'
        ek(D,'Radial sinir, el sırtı dalı',r+c(DR,3,1,4),.8)          # 3. parmağın radial yanı
        ek(D,'2. parmağın radial dorsal siniri',c(DR,1,0,7),.6,ebe='Radial sinir, el sırtı dalı'); ek(D,'2. parmağın ulnar dorsal siniri',c(DR,2,0,6),.6,ebe='Radial sinir, el sırtı dalı'); ek(D,'3. parmağın ulnar dorsal siniri',c(DR,4,0,6),.6,ebe='Radial sinir, el sırtı dalı'); ek(D,'4. parmağın radial dorsal siniri',c(DR,5,0,5),.6,ebe='3. parmağın ulnar dorsal siniri')
        e=tuple(kol('Yüzeyel dal')[-1]); ek(D,'Başparmağın ulnar dorsal siniri',[e]+c(DR,0,1,4)+[(-314,754.5,146.5)],.6); ek(D,'Başparmağın radial dorsal siniri',[e]+c(DR,6,1,4)+[(-319,757,156.5)],.6)
        d=tuple(kol('Dorsal dal')[-1]); ek(D,'Ulnar sinirin dorsal dalı, 5. parmağın ulnar yanı',[d,(-229.5,788,117)]+[(-228.5,773,124),(-224,744,133)]+c(DU,1,1,4),.75)
        ek(D,'Ulnar sinirin dorsal dalı, 4. aralık',[d,(-234.5,786,113.5),(-238.5,768,117.5),(-240,745,127)]+c(DU,2,1,4),.7); ek(D,'5. parmağın radial dorsal siniri',c(DU,0,0,4),.6,ebe='Ulnar sinirin dorsal dalı, 4. aralık')
        json.dump(GIRDI,open('girdi.json','w'),ensure_ascii=False)
    else:
        SG=json.load(open('sinir_R.json')); G=json.load(open('girdi.json')); rng=np.random.default_rng(1); A=[];C=[]
        for n in BN:
            if n.endswith('.r'):
                a=np.asarray(BN[n][0],float)*[-1,1,1]; b=np.asarray(BN[n[:-2]+'.l'][0],float); d=b.mean(0)-a.mean(0)
                if len(a)==len(b) and abs(np.linalg.norm(a-b,axis=1)-np.linalg.norm(d)).max()<4: i=rng.choice(len(a),min(80,len(a)),False); A.append(a[i]); C.append(b[i])
                else: i=rng.choice(len(a),min(80,len(a)),False); dd,j=cKDTree(b).query(a[i]+d); A.append(a[i]); C.append(b[j]); print('yakın nokta',n)
        A=np.concatenate(A);C=np.concatenate(C); _,k=np.unique(np.round(A,1),axis=0,return_index=True); W=RBFInterpolator(A[k],(C-A)[k],neighbors=60,smoothing=30.,kernel='thin_plate_spline'); print('kayma',np.median(np.linalg.norm(C-A,axis=1)))
        KOK={'N. medianus, tenar motor dal':'N. medianus','Lateral bölüm: 2. parmağın radial siniri':'N. medianus','2. aralığın ortak siniri':'N. medianus','3. aralığın ortak siniri':'N. medianus','Ulnar sinirin yüzeyel dalı, 4. aralığın ortak siniri':'N. ulnaris','5. parmağın ulnar siniri':'N. ulnaris','N. ulnaris, derin motor dal':'N. ulnaris','Radial sinir, el sırtı dalı':'Yüzeyel dal','Başparmağın ulnar dorsal siniri':'Yüzeyel dal','Başparmağın radial dorsal siniri':'Yüzeyel dal','Ulnar sinirin dorsal dalı, 5. parmağın ulnar yanı':'Dorsal dal','Ulnar sinirin dorsal dalı, 4. aralık':'Dorsal dal'}
        for ad,(X,r,i) in SG.items():
            X=np.array(X)*[-1,1,1]; X=X+W(X); kw=G[ad]; e=kw.pop('ebe',None); uc=kw.pop('uc',None); kw['gir']=tuple(kw.get('gir',())); bg='kol:'+KOK[ad] if ad in KOK else e
            j=SN[bg][0]; X[0]=j[np.argmin(np.linalg.norm(j-X[0],axis=1))]
            if uc: X[-1]=SN[uc[0]][0][uc[1]]
            X=gevset(X,it=30,**kw); SN[ad]=(X,r,i); print(ad,denet(X,kw['gir'],kw.get('son',0)),flush=True)
    json.dump({k:[np.round(X,2).tolist(),r,i] for k,(X,r,i) in SN.items() if k[:4]!='kol:'},open(f'sinir_{Y_}.json','w'),ensure_ascii=False)
