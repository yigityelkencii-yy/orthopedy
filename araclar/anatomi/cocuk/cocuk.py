# 12–13 yaş şematik iskelet: erişkin kemikler büyüme plaklarından ayrılır. Çıktı parca.pkl
import sys,os,pickle; B=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[B,os.path.dirname(B)]
from esle import iskelet
from kes import *
from scipy.spatial import cKDTree
P=iskelet(); N=lambda *q:np.array(q,float)/np.linalg.norm(q)
KEM={'humerus':['proksimal-humerus','humerus-saft','distal-humerus'],'radius':['radius-basi','radius-saft','distal-radius'],'ulna':['olekranon','ulna-saft','distal-ulna'],'femur':['femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur'],'tibia':['tibia-plato','tibia-saft','distal-tibia','malleol/0'],'fibula':['fibula','malleol/1'],'pelvis':['pelvis','asetabulum'],'kalkaneus':['kalkaneus']}
def al(b,s):
    L=[]
    for r in KEM[b]: r,_,i=r.partition('/'); q=P[(r,s)]; L+=[(x[1],x[2]) for x in (q if i=='' else [q[int(i)]])]
    return kaynak(L)
G=lambda r,w:np.exp(-(r/w)**2)
# kemik, kod, epifiz adı, fiz adı, merkez, normal (epifize doğru), kalınlık, yükseklik h(p-c), maske(p), bölge
def sph(c,r): c=np.array(c,float); return lambda p:np.linalg.norm(p-c,axis=1)<r
C_=np.array([-81.4,820.1,93.]); nb=N(.56,.81,.17)
KES=[
('femur','femur-bas','Femur başı epifizi','Femur başı fizi',C_-7*nb,nb,2.2,lambda d:3.2*(1-(np.linalg.norm(d-(d@nb)[:,None]*nb,axis=1)/17)**2).clip(-1,1),sph(C_,25.5),'femur-basi'),
('femur','troch-major','Trokanter majör apofizi','Trokanter majör fizi',(-133,802,82),N(-.68,.73,0),2.,lambda d:0,lambda p:(p[:,0]<-117)&(p[:,1]>779),'intertrokanterik'),
('femur','troch-minor','Trokanter minör apofizi','Trokanter minör fizi',(-90.5,756,72),N(.88,.05,-.47),1.3,lambda d:0,sph((-88,756,72),15),'intertrokanterik'),
('femur','femur-dist','Distal femur epifizi','Distal femur fizi',(-75,438,72),N(0,-1,0),2.4,lambda d:-2.6*np.cos(2*np.pi*d[:,0]/46)*G(d[:,2],34)+1.2*np.cos(2*np.pi*d[:,2]/40),lambda p:p[:,1]<470,'distal-femur'),
('tibia','tibia-prox','Proksimal tibia epifizi','Proksimal tibia fizi',(-77,388,70),N(0,1,0),2.2,lambda d:0,lambda p:p[:,1]>340,'tibia-plato'),
('tibia','tibia-dist','Distal tibia epifizi','Distal tibia fizi',(-77,82,60),N(0,-1,0),2.,lambda d:-2.6*G(np.hypot(d[:,0]-10,d[:,2]-9),9),lambda p:p[:,1]<100,'distal-tibia'),
('fibula','fibula-prox','Proksimal fibula epifizi','Proksimal fibula fizi',(-113,376,59),N(0,1,0),1.7,lambda d:0,lambda p:p[:,1]>360,'fibula'),
('fibula','fibula-dist','Distal fibula epifizi','Distal fibula fizi',(-104,71,50),N(0,-1,0),1.6,lambda d:0,lambda p:p[:,1]<90,'malleol'),
('humerus','humerus-prox','Humerus başı ve tüberkül epifizi','Proksimal humerus fizi',(-168,1315,73),N(.25,.968,0),2.2,lambda d:4.*G(np.hypot(d[:,0]-6,d[:,2]+6),13)-1.5,lambda p:p[:,1]>1292,'proksimal-humerus'),
('humerus','med-epikondil','Medial epikondil apofizi','Medial epikondil fizi',(-189.5,1062,56),N(.95,.1,-.28),1.4,lambda d:0,lambda p:(p[:,0]>-204)&(p[:,1]<1085),'distal-humerus'),
('humerus','humerus-dist','Kapitellum, troklea ve lateral epikondil epifizi','Distal humerus fizi',(-211,1056.5,62),N(0,-1,0),1.6,lambda d:-np.clip(-(d[:,0]+16)*.55,0,7),lambda p:p[:,1]<1078,'distal-humerus'),
('radius','radius-bas','Radius başı epifizi','Proksimal radius fizi',(-232,1036,68),N(0,1,-.12),1.3,lambda d:0,lambda p:p[:,1]>1022,'radius-basi'),
('radius','radius-dist','Distal radius epifizi','Distal radius fizi',(-264,829.5,111),N(0,-1,0),1.7,lambda d:-1.*np.cos(d[:,0]/7),lambda p:p[:,1]<845,'distal-radius'),
('ulna','olekranon','Olekranon epifizi','Olekranon fizi',(-208,1055.5,51),N(0,.96,-.28),1.3,lambda d:0,lambda p:p[:,1]>1046,'olekranon'),
('ulna','ulna-dist','Distal ulna epifizi','Distal ulna fizi',(-239,827,111),N(0,-1,0),1.4,lambda d:0,lambda p:p[:,1]<840,'distal-ulna'),
('kalkaneus','kalk-apofiz','Kalkaneus apofizi','Kalkaneus apofiz fizi',(-79,20,17.5),N(0,-.12,-1),1.7,lambda d:-.006*(d[:,1]**2)+1,lambda p:p[:,2]<34,'kalkaneus'),
]
TN=N(0,.433,.901); TB=np.array([-90,388,90.])
def tibprox(p,c): a=p[:,1]-c[1]; b=np.minimum((p-(TB+(c-np.array([-77,388,70]))))@TN,p[:,1]-(c[1]-27)); return np.maximum(a,b)   # yatay fiz + öne inen dil
def kur(s):
    O=[]; bones={b:al(b,s) for b in KEM}; m=np.array([1,1,1.]) if s=='R' else np.array([-1,1,1.])
    for b,kod,ea,fa,c,n,t,h,mk,reg in KES:
        v,f=bones[b]; c=np.array(c,float); 
        if s=='L': # aynalanan sağ kemikle sol arasındaki yerel kayma
            a=al(b,'R')[0]; q=v*m; y=lambda w:w[np.linalg.norm(w-c,axis=1)<45]; ka=(y(q).min(0)+y(q).max(0)-y(a).min(0)-y(a).max(0))/2; c=c+np.clip(ka,-4,4)
        dc=c-np.array([x for x in KES if x[1]==kod][0][4],float)
        def alan(p,k=0.,c=c,n=n,h=h,mk=mk,dc=dc,kod=kod):
            q=p*m; d=q-c; f0=tibprox(q,c)-k if kod=='tibia-prox' else d@n-h(d)-k
            if kod=="med-epikondil": f0=np.minimum(f0,q[:,1]-c[1]+8.5-k)
            return np.where(mk(q-dc),f0,-9.)
        (pv,pf),(nv,nf)=bol(v,f,alan,2.2 if t<1.5 else 3.4)
        if not len(pf): print('BOŞ',s,kod); continue
        (ev,ef),(fv,ff)=bol(pv,pf,lambda p:alan(p,t),2.2 if t<1.5 else 3.4)
        # küçük artık parçalar kemiğe dönmesin diye en büyük bileşenler
        E=sorted(parcalar(ev,ef),key=lambda q:-hacim(*q)); Z=sorted(parcalar(fv,ff),key=lambda q:-hacim(*q))
        print(s,kod,'epifiz hacim',round(hacim(*E[0])/1000,1),'cm3, ek',len(E)-1,[round(hacim(*x)) for x in E[1:4]],'fiz',round(hacim(*Z[0])),'ek',[round(hacim(*x)) for x in Z[1:4]],'açık kenar',acik(ev,ef),acik(fv,ff),acik(nv,nf))
        O.append(dict(s=s,k=reg,kod=kod,tur='epifiz',ad=ea,v=ev,f=ef)); O.append(dict(s=s,k=reg,kod=kod,tur='fiz',ad=fa,v=fv,f=ff)); bones[b]=(nv,nf)
    for o in O: o['b']=[k[0] for k in KES if k[1]==o['kod']][0]
    # tibial tüberkül: epifizden kıkırdakla ayrı kemikleşme merkezi
    e=[o for o in O if o['kod']=='tibia-prox' and o['tur']=='epifiz'][0]; dy=0
    tf=lambda p,k=0.: np.where((p*m)[:,2]>70,379.5-k-p[:,1]+.25*((p*m)[:,2]-95),-9.)
    (pv,pf),(nv,nf)=bol(e['v'],e['f'],tf,1.6); (tv,tf_),(zv,zf)=bol(pv,pf,lambda p:tf(p,2.2),1.6)
    e.update(v=nv,f=nf); O.append(dict(s=s,k='tibia-plato',kod='tuberkul',tur='epifiz',ad='Tibial tüberkül apofizi',v=tv,f=tf_,b='tibia')); O.append(dict(s=s,k='tibia-plato',kod='tuberkul',tur='fiz',ad='Tüberkül ile epifiz arası kıkırdak',v=zv,f=zf,b='tibia')); print(s,'tüberkül',round(hacim(tv,tf_)),acik(tv,tf_),acik(nv,nf))
    # triradiat kıkırdak
    v,f=bones['pelvis']; cz=lambda z:np.where(z>90,824+(z-90)*.27,824+(90-z)*.48); f1=lambda p,k:(p[:,1]-cz(p[:,2]))*.93-k
    (iv,if_),(rv,rf)=bol(v,f,lambda p:f1(p,1.3)); (xv,xf),(rv,rf)=bol(rv,rf,lambda p:f1(p,-1.3))
    d2=lambda p:(p[:,2]-90)*.863+(p[:,1]-824)*.507                      # iskiopubik kol: tüm kemiği böl, ramustaki parçayı geri kaynat
    (av,af),(bv,bf)=bol(rv,rf,lambda p:d2(p)-1.3,1.6); (zv,zf),(cv,cf)=bol(bv,bf,lambda p:d2(p)+1.3,1.6)
    Q=parcalar(zv,zf); yv,yf=max(Q,key=lambda q:q[0][:,1].mean()); L=[(av,af),(cv,cf)]+[q for q in Q if q[0] is not yv]; W=[]
    for u,g in L: # ramus kesit yüzleri atılır
        y=u[g]; dd=d2(y.reshape(-1,3)).reshape(-1,3); ic=((abs(dd-1.3)<.02).all(1)|(abs(dd+1.3)<.02).all(1))&(y[:,:,1].mean(1)<800); W.append((u,g[~ic]))
    rv,rf=kaynak(W); print(s,'triradiat',round(hacim(xv,xf)),round(hacim(yv,yf)),'ilium',round(hacim(iv,if_)/1000),'iskiopubis',round(hacim(rv,rf)/1000),[len(q[0]) for q in parcalar(rv,rf)],acik(iv,if_),acik(rv,rf),acik(yv,yf))
    bones['pelvis']=(iv,if_); bones['iskiopubis']=(rv,rf)
    for q in((xv,xf),(yv,yf)): O.append(dict(s=s,k='asetabulum',kod='triradiat',tur='fiz',ad='Triradiat kıkırdak',v=q[0],f=q[1],b='pelvis'))
    O+=krest(iv,if_,s)
    # korakoid
    v,f=al2('skapula',s); n=N(-.15,.12,.97); 
    fk=lambda p,k=0.:np.where((np.linalg.norm(p*m-np.array([-122,1337,86]),axis=1)<29)&((p*m)[:,1]<1352)&((p*m)[:,0]>-146),(p*m-np.array([-118,1338,74]))@n-k,-9.)
    (pv,pf),(nv,nf)=bol(v,f,fk,1.6); (ev,ef),(zv,zf)=bol(pv,pf,lambda p:fk(p,1.5),1.6); bones['skapula']=(nv,nf); print(s,'korakoid',round(hacim(ev,ef)),[round(hacim(*q)) for q in parcalar(ev,ef)],acik(nv,nf))
    O.append(dict(s=s,k='skapula',kod='korakoid',tur='epifiz',ad='Korakoid kemikleşme merkezi',v=ev,f=ef,b='skapula')); O.append(dict(s=s,k='skapula',kod='korakoid',tur='fiz',ad='Korakoid fizi',v=zv,f=zf,b='skapula'))
    # el ve ayak kısa tübüler kemikleri
    for reg,bas in(('metakarp',(0,1,0)),('el-falanks',(0,1,0)),('metatars',(0,0,-1)),('ayak-falanks',(0,0,-1))):   # bas: proksimal yön
        for j,(ad,v,f) in enumerate(P[(reg,s)]):
            v,f=kaynak([(v,f)]); q=v-v.mean(0); w,e=np.linalg.eigh(q.T@q); a=e[:,2]; a=a*np.sign(a@np.array(bas,float)); pr=q@a; L=np.ptp(pr); prox=reg.endswith('falanks') or ad.startswith('1.'); 
            if L<9: bones[f'{reg}/{j}']=(v,f); print('kısa',ad,round(L,1)); continue
            y=a if prox else -a; o_=q@y; pay=.17 if reg=='metakarp' and prox else .2 if not prox else .13 if reg[0:2]=='el' or L>16 else .16; c=o_.max()-max(2.2,pay*L); t=.9 if L<30 else 1.2; M_=v.mean(0)
            fa=lambda p,k=0.:(p-M_)@y-c-k; (pv,pf),(nv,nf)=bol(v,f,fa,1.2); (ev,ef),(zv,zf)=bol(pv,pf,lambda p:fa(p,t),1.2); bones[f'{reg}/{j}']=(nv,nf)
            O.append(dict(s=s,k=reg,kod=reg,tur='epifiz',ad=ad+(', taban epifizi' if prox else ', baş epifizi'),v=ev,f=ef,b=f'{reg}/{j}',p=ad)); O.append(dict(s=s,k=reg,kod=reg,tur='fiz',ad=ad+' fizi',v=zv,f=zf,b=f'{reg}/{j}',p=ad))
    return O,bones
def al2(r,s): return kaynak([(x[1],x[2]) for x in P[(r,s)]])
def bolal(v,f,k=1): # orta nokta bölme
    for _ in range(k):
        V=list(map(tuple,v)); y={}; F=[]
        def o(a,b):
            q=(min(a,b),max(a,b))
            if q not in y: y[q]=len(V); V.append(tuple((v[a]+v[b])/2))
            return y[q]
        for a,b,c in f.tolist(): x,z,w=o(a,b),o(b,c),o(c,a); F+=[(a,x,w),(x,b,z),(w,z,c),(x,z,w)]
        v,f=np.array(V),np.array(F)
    return v,f
def krest(v,f,s):
    m=1 if s=='R' else -1; t=[]
    for th in np.radians(np.arange(18,157,2.5)): # SİAS'tan (ön) SİPS'e
        d=np.array([0,np.sin(th),np.cos(th)]); q=(v-np.array([0,878,84]))[:,1:]@d[1:]; w=abs((v-np.array([0,878,84]))[:,1:]@np.array([d[2],-d[1]]))<4; w&=q>30
        if w.any(): i=np.where(w)[0]; t.append(v[i[np.argsort(-q[i])[:3]]].mean(0))
    t=np.array(t); 
    for _ in range(3): t[1:-1]=.5*t[1:-1]+.25*(t[:-2]+t[2:])
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(t,axis=0),axis=1))]; x=np.linspace(0,L[-1],160); C=np.stack([np.interp(x,L,t[:,k]) for k in range(3)],1); T=cKDTree(C)
    d,_=T.query(v); z=f[(d[f]<24).any(1)&(d[f]<34).all(1)]; a,b=temiz(v,z); a,b=bolal(a,b,1); 
    for _ in range(2): # yüzeyi hafif yumuşat
        pass
    fn=np.cross(a[b[:,1]]-a[b[:,0]],a[b[:,2]]-a[b[:,0]]); n=np.zeros_like(a); [np.add.at(n,b[:,k],fn) for k in range(3)]; n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
    d,i=T.query(a); sp=x[i]/L[-1]; dis=C[i]-np.array([0,878,84]); dis[:,0]=0; dis/=np.linalg.norm(dis,axis=1)[:,None]; n=.45*n+.55*dis; n/=np.linalg.norm(n,axis=1)[:,None]; O=[]
    uc=np.clip(np.minimum(sp,1-sp)/.03,0,1)
    for tur,h,w,ad in(('fiz',1.3,9.5,'İliak krest apofiz fizi'),('risser',5.,8.6,'İliak krest apofizi')):
        k=np.clip(1-(d/w)**2,0,1)**.5*h*uc-(d>w)*.6-.15; u=a+n*k[:,None]; g=(d[b]<w+1.4).all(1)&((sp[b]>.002)&(sp[b]<.998)).all(1); idx=np.unique(b[g]); mp=-np.ones(len(a),int); mp[idx]=np.arange(len(idx)); O.append(dict(s=s,k='pelvis',kod='iliak-krest',tur=tur,ad=ad,v=u[idx],f=mp[b[g]],b='pelvis',sp=sp[idx]))
    print(s,'krest',round(L[-1]),t[0].round(),t[-1].round(),len(O[1]['v'])); return O
if __name__=='__main__':
    H={s:kur(s) for s in 'RL'}; pickle.dump(H,open(os.path.join(B,'parca.pkl'),'wb'))
