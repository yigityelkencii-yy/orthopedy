# Kapalı ağı skaler alana göre böler, kesiti kapatır.
import numpy as np, collections
from scipy.spatial import Delaunay
def kaynak(L):
    v=np.concatenate([q[0] for q in L]); f=[];k=0
    for q in L: f.append(q[1]+k); k+=len(q[0])
    f=np.concatenate(f); u,first,inv=np.unique(np.round(v,2),axis=0,return_index=True,return_inverse=True); f=inv.ravel()[f]; f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]; return u.astype(float),f
def temiz(v,f):
    k=np.unique(f); m=-np.ones(len(v),int); m[k]=np.arange(len(k)); return v[k],m[f]
def cokgende(P,q):
    x,y=q[:,0],q[:,1]; ic=np.zeros(len(q),bool)
    for a,b in P: 
        c=(a[1]>y)!=(b[1]>y); 
        with np.errstate(divide='ignore',invalid='ignore'): ic^=c&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])
    return ic
def kapak(v,E,alan,adim):
    """E: yönlü sınır kenarları (neg parçanın dışarı bakan kapağı için), döngülere ayrılıp üçgenlenir"""
    son={}; [son.setdefault(a,[]).append(b) for a,b in E]; kalan=set(map(tuple,E)); D=[]
    while kalan:
        a,b=next(iter(kalan)); kalan.discard((a,b)); l=[a]; x=b
        while x!=a:
            l.append(x); y=[z for z in son.get(x,[]) if (x,z) in kalan]
            if not y: break
            kalan.discard((x,y[0])); x=y[0]
        if len(l)>2: D.append(l)
    V=[v]; F=[]; n0=len(v)
    # iç içe döngüleri birlikte ele al: en büyük döngünün düzlemi
    D.sort(key=lambda l:-np.ptp(v[l],0).max()); grup=[]
    def duz(l): p=v[l]; c=p.mean(0); n=np.zeros(3); q=np.roll(p,-1,0); n=np.cross(p-c,q-c).sum(0); return c,n/np.linalg.norm(n)
    for l in D:
        c,n=duz(l); ek=False
        for g in grup:
            if abs(g['n']@(c-g['c']))<4 and abs(g['n']@n)>.6:
                uv=lambda p:np.c_[(p-g['c'])@g['u'],(p-g['c'])@g['w']]; K=uv(v[g['l'][0]]); 
                if cokgende(list(zip(K,np.roll(K,-1,0))),uv(c[None]))[0]: g['l'].append(l); ek=True; break
        if not ek:
            u=np.cross(n,[0,0,1.] if abs(n[2])<.8 else [1.,0,0]); u/=np.linalg.norm(u); grup.append(dict(l=[l],c=c,n=n,u=u,w=np.cross(n,u)))
    for g in grup:
        ids=[i for l in g['l'] for i in l]; ids=list(dict.fromkeys(ids)); uv=lambda p:np.c_[(p-g['c'])@g['u'],(p-g['c'])@g['w']]; B=uv(v[ids]); ed=[]
        for l in g['l']: K=uv(v[l]); ed+=list(zip(K,np.roll(K,-1,0)))
        lo,hi=B.min(0),B.max(0); a=min(adim,np.ptp(B,0).max()/6); X,Y=np.meshgrid(np.arange(lo[0]+a/2,hi[0],a),np.arange(lo[1]+a/2,hi[1],a)); Q=np.c_[(X+(np.arange(X.shape[0])%2)[:,None]*a/2).ravel(),Y.ravel()]
        Q=Q[cokgende(ed,Q)]; 
        if len(Q): 
            from scipy.spatial import cKDTree; Q=Q[cKDTree(B).query(Q)[0]>a*.45]
        P3=g['c']+Q[:,:1]*g['u']+Q[:,1:]*g['w'] if len(Q) else np.zeros((0,3))
        # yakın sınır noktalarından başlangıç yüksekliği, sonra alan=0'a indir
        if len(P3):
            d,i=cKDTree(B).query(Q,min(8,len(B))); w=1/(d+1e-3)**2; h=((v[ids]-g['c'])@g['n'])[i]; h=(h*w).sum(1)/w.sum(1); P3=P3+h[:,None]*g['n']
            for _ in range(12): e=.05; f0=alan(P3); df=(alan(P3+e*g['n'])-f0)/e; P3=P3-np.clip(np.where(abs(df)>.2,f0/np.where(abs(df)>.2,df,1),0),-1.5,1.5)[:,None]*g['n']
        A=np.r_[B,Q]; tr=Delaunay(A).simplices; T=A[tr]; ar=(T[:,1,0]-T[:,0,0])*(T[:,2,1]-T[:,0,1])-(T[:,1,1]-T[:,0,1])*(T[:,2,0]-T[:,0,0]); tr=np.where((ar<0)[:,None],tr[:,::-1],tr); tr=tr[(abs(ar)>1e-7)&cokgende(ed,A[tr].mean(1))]
        mp=np.r_[np.array(ids),n0+np.arange(len(Q))]; V.append(P3); n0+=len(Q); F.append(mp[tr])
    return np.concatenate(V),(np.concatenate(F) if F else np.zeros((0,3),int))
def bol(v,f,alan,adim=2.):
    """-> (alan>0 parçası, alan<0 parçası); ikisi de kapalı"""
    s=alan(v); s=np.where(abs(s)<1e-4,1e-4,s); yeni={}; V=list(map(tuple,v)); FP,FN,E=[],[],[]
    def ara(a,b):
        k=(min(a,b),max(a,b))
        if k not in yeni: a,b=k; t=s[a]/(s[a]-s[b]); yeni[k]=len(V); V.append(tuple(v[a]+(v[b]-v[a])*t))
        return yeni[k]
    for t in f.tolist():
        p=[s[i]>0 for i in t]; k=sum(p)
        if k==3: FP.append(t); continue
        if k==0: FN.append(t); continue
        yal=p.index(k==1); a,b,c=t[yal],t[(yal+1)%3],t[(yal+2)%3]; x,y=ara(a,b),ara(a,c); tek=[a,x,y]; cift=[[x,b,c],[x,c,y]]
        if k==1: FP.append(tek); FN+=cift; E.append((x,y))     # kenar, pozitif parçada x->y
        else: FN.append(tek); FP+=cift; E.append((y,x))
    V=np.array(V); 
    if not E: return (v,np.array(FP or np.zeros((0,3),int),int).reshape(-1,3)),(v,np.array(FN or np.zeros((0,3),int),int).reshape(-1,3))
    W,C=kapak(V,[(b,a) for a,b in E],alan,adim)               # pozitif parçayı kapatan yüz
    P=np.r_[np.array(FP).reshape(-1,3),C]; N=np.r_[np.array(FN).reshape(-1,3),C[:,::-1]]
    n=len(V); kp=np.r_[np.zeros(len(FP),bool),np.ones(len(C),bool)]
    return (*temiz(W,P),),(*temiz(W,N),)
def parcalar(v,f):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    u,inv=np.unique(np.round(v,3),axis=0,return_inverse=True); g=inv.ravel()[f]; n,l=connected_components(coo_matrix((np.ones(len(g)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),(len(u),len(u)))); r=l[g[:,0]]; return [temiz(v,f[r==i]) for i in np.unique(r)]
def acik(v,f):
    u,inv=np.unique(np.round(v,3),axis=0,return_inverse=True); f=inv.ravel()[f]; f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]; c=collections.Counter(tuple(sorted(e)) for t in f.tolist() for e in((t[0],t[1]),(t[1],t[2]),(t[2],t[0]))); return sum(1 for x in c.values() if x%2)
def hacim(v,f): T=v[f]; return np.einsum('ij,ij->i',T[:,0],np.cross(T[:,1],T[:,2])).sum()/6
