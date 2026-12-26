# Çizilen yolların ince kıvrımlarını alır: kasın ittiği küçük dalgalar gider, seyir ve bağlantılar kalır.   python3 duz.py ust|alt R|L
# Birbirinin devamı olan damarlar tek eğri olarak yumuşatılır; dallar kökleriyle birlikte taşınır. Çıktı: {ust,alt}_{R,L}s.json
from yol import *
from scipy.sparse import eye,diags
from scipy.sparse.linalg import spsolve
w,Y=sys.argv[1:3]; J=json.load(open(f'{IS}/{w}_{Y}.json')); S=Yol(Y,(lambda v:v[:,1].max()>690) if w=='ust' else (lambda v:v[:,1].min()<1010))
KY={}
for o in J: o['p']=np.array(o['p'],float); a=o['ad'] if o['ad'] not in KY else o['kayit']+'|'+o['ad']; KY[a]=o; o['a']=a; o['p0']=o['p'].copy()
ZN=[z for z in(['A. subclavia','A. axillaris','A. brachialis'],['V. basilica','V. axillaris','V. subclavia'],['A. iliaca communis','A. iliaca externa','A. femoralis','A. poplitea'],['V. poplitea','V. femoralis','V. iliaca externa','V. iliaca communis'],['-V. saphena magna','Arcus venosus dorsalis pedis','V. saphena parva']) if all(k.strip('-') in KY for k in z)]   # eksi: ters yönde
BY={'A. subclavia':34,'V. subclavia':40,'A. axillaris':55,'A. brachialis':75,'V. basilica':60,'V. axillaris':60,'A. femoralis':95,'V. femoralis':95,'A. poplitea':75,'V. poplitea':75,'A. iliaca externa':70,'V. iliaca externa':70,'A. iliaca communis':45,'V. iliaca communis':40,'A. profunda femoris':70,'V. profunda femoris':70,'V. saphena magna':70}
def boy(o):              # bundan kısa dalgalar silinir (mm)
    r=float(np.mean(o['r'])); return BY.get(o['ad'],65 if 'brachial' in o['ad'] and o['ad'][0]=='V' else float(np.clip(20*r,14,40)))
def yum(P,l,h=1.5):      # P eğrisi, l: her noktanın dalga boyu; uçlar sabit
    n=len(P); D=diags([1.,-2.,1.],[0,1,2],shape=(n-2,n)); W=diags((np.asarray(l)[1:-1]/6.283/h)**4); A=D.T@W@D; g=np.ones(n); g[0]=g[-1]=1e7; G=diags(g); return np.c_[tuple(spsolve((G+A).tocsc(),G@P[:,e]) for e in range(3))]
def kemik(X,rr,gir):
    for k,m in S.Q.K.items():
        if k[:2]!='k:' or any(g in k for g in gir): continue
        for i in np.where(((X>m.lo-4)&(X<m.hi+4)).all(1))[0]:
            if i in(0,len(X)-1): continue
            f=m.t.find_nearest(Vector(X[i]),14.)
            if f[0] is None: continue
            p=np.array(f[0]); v=X[i]-p; d=max(f[3],1e-6); c=rr[i]+.2
            if m.ic(X[i]): X[i]=p-v/d*c
            elif d<c: X[i]+=v/d*(c-d)
    return X
BIT=[]                   # biten damarlar: sonrakiler bunlara girmez
def it(X,rr,l):          # sinirden ve biten damardan uzaklaş
    V=np.zeros_like(X); ng=sum((list(o['ngir']) for o in l),[]); sm=np.array([not any(g in a for g in ng) for a in S.sad]); ad={o['a'] for o in l}|{o[k] for o in l for k in('ebe','uc')}
    T=[(S.NP[sm],S.NR[sm],.1,np.ones(len(X),bool))]
    for q in BIT:
        m=np.ones(len(X),bool)
        for u in(q['p'][0],q['p'][-1],X[0],X[-1]): m&=np.linalg.norm(X-u,axis=1)>(12 if q['a'] in ad or min(np.linalg.norm(q['p'][[0,-1]]-X[0],axis=1).min(),np.linalg.norm(q['p'][[0,-1]]-X[-1],axis=1).min())<14 else 3)
        T.append((q['p'],np.linspace(*q['r'],len(q['p'])),.15,m))
    for P,R,pay,m in T:
        d,i=cKDTree(P).query(X); e=rr+R[i]+pay-d; k=(e>0)&m; v=X-P[i]; v/=np.maximum(np.linalg.norm(v,axis=1),1e-6)[:,None]; V[k]+=(v*e[:,None])[k]
    V[0]=V[-1]=0; return X+np.clip(V,-2.5,2.5)
def isle(l):
    P=[];L=[];R=[];K=[0]
    for j,o in enumerate(l):
        n=max(4,int(np.linalg.norm(np.diff(o['p'],axis=0),axis=1).sum()/1.5)); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o['p'],axis=0),axis=1))]; t=np.linspace(0,u[-1],n+1); q=np.c_[tuple(np.interp(t,u,o['p'][:,e]) for e in range(3))]
        if j: q=q[1:]
        P.append(q); L+=[boy(o)]*len(q); R+=list(np.linspace(*o['r'],len(q))); K.append(K[-1]+len(q)-(j==0))
    P=np.concatenate(P); L=np.convolve(np.pad(L,8,'edge'),np.ones(17)/17,'valid'); R=np.array(R); gir=set.intersection(*[set(o['gir']) for o in l]); X=yum(P,L)
    for _ in range(6): X=yum(kemik(it(X,R,l),R,gir),L*.4)
    if not all(o['ham'] for o in l):
        for _ in range(4): Y_=X.copy(); Y_[1:-1]=.25*X[:-2]+.5*X[1:-1]+.25*X[2:]; X=kemik(Y_,R,gir)
    for j,o in enumerate(l): o['p']=X[K[j]:K[j+1]+1]
    BIT.extend(o for o in l if np.mean(o['r'])>.9)
def kok(o,son=False):    # kökü taşınan dalı kaydır: uca doğru söner
    for e,b in((o['ebe'],0),(o['uc'],-1)):
        if not e or KY.get(e) is None or KY[e] is o: continue
        E=KY[e]; i=np.argmin(np.linalg.norm(E['p0']-o['p0'][b],axis=1)); 
        if np.linalg.norm(E['p0'][i]-o['p0'][b])>3: continue
        t=i/(len(E['p0'])-1); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(E['p0'],axis=0),axis=1))]; v=np.r_[0,np.cumsum(np.linalg.norm(np.diff(E['p'],axis=0),axis=1))]; h=np.array([np.interp(u[i]/u[-1]*v[-1],v,E['p'][:,q]) for q in range(3)])-o['p'][b]
        s=np.linalg.norm(o['p']-o['p'][b],axis=1); o['p']=o['p']+h*np.exp(-(s/22)**2)[:,None]
var=set()
for o in J:                # önce atardamarlar
    z=next((z for z in ZN if o['a'] in [k.strip('-') for k in z]),None)
    if z:
        if o['a'] not in var:
            T=[KY[k[1:]] for k in z if k[0]=='-']
            def cevir():
                for t in T: t['p']=t['p'][::-1]; t['r']=t['r'][::-1]
            cevir(); isle([KY[k.strip('-')] for k in z]); cevir(); var|={k.strip('-') for k in z}
        continue
    kok(o)
    if not o['ham'] and len(o['p'])>5 and not any(g in o['ad'] for g in('Arcus','arcus')): isle([o])
for o in J:
    X=o['p']; a=S.denet(dict(o,p=o['p0']),o['gir'],o['ngir']); b=S.denet(o,o['gir'],o['ngir']); k=cKDTree(o['p0']).query(X)[0].max(); f={q:(a.get(q,[0,0])[1],v[1]) for q,v in b.items() if v[1]>a.get(q,[0,0])[1]+.6}
    if k>2.5 or f: print(f"{o['a']:44s} kayma {k:4.1f}",f)
U=[o for o in J if np.mean(o['r'])>1.1]
for i,o in enumerate(U):
    for q in U[i+1:]:
        d,j=cKDTree(o['p']).query(q['p']); e=np.linspace(*q['r'],len(d))+np.linspace(*o['r'],len(o['p']))[j]-d; y=(np.linalg.norm(q['p']-q['p'][0],axis=1)>12)&(np.linalg.norm(q['p']-q['p'][-1],axis=1)>12)&(np.linalg.norm(q['p']-o['p'][0],axis=1)>12)&(np.linalg.norm(q['p']-o['p'][-1],axis=1)>12)
        if y.any() and e[y].max()>.6: print('  DAMAR',o['a'],'×',q['a'],round(e[y].max(),1),q['p'][y][e[y].argmax()].round())
json.dump([dict({k:v for k,v in o.items() if k not in('a','p0')},p=o['p'].round(2).tolist()) for o in J],open(f'{IS}/{w}_{Y}s.json','w'),ensure_ascii=False)
