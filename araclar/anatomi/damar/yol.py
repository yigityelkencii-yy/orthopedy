# Damar yolu motoru: yazılan noktalardan geçen eğriyi kemik, kas, sinir ve öteki damarlardan kaçırır
from ortak import *
class Yol:
    def __init__(s,Y,alan=None):
        s.Y=Y; s.Q=Sahne(Y,alan); s.D=[]; s.ad={}; s.rap=[]
        P=[];Rr=[];s.sad=[]
        for k,(p,r) in s.Q.N.items(): q=orn(p,1.5); P.append(q); Rr.append(np.full(len(q),r)); s.sad+=[k]*len(q)
        s.NP=np.concatenate(P); s.NR=np.concatenate(Rr); s.NT=cKDTree(s.NP); s.sad=np.array(s.sad)
        s.DP=np.empty((0,3)); s.DR=np.empty(0); s.dad=np.empty(0,object)
    def n(s,ad,y=None,dx=0,dz=0,dy=0,i=None):     # sinirin y düzeyindeki noktası + kayma
        P=s.Q.N[ad][0]
        if i is not None: return P[i]+[dx,dy,dz]
        t=P[:,1]-y; k=np.where(t[:-1]*t[1:]<=0)[0]
        k=k[0] if len(k) else None; q=P[np.argmin(abs(t))] if k is None else P[k]+(P[k+1]-P[k])*(t[k]/(t[k]-t[k+1]+1e-9)); return q+[dx,dy,dz]
    def v(s,ad,y=None,dx=0,dz=0,dy=0,t=None):     # çizilmiş damarın noktası (y düzeyi ya da 0–1 konumu)
        P=s.ad[ad]['p']
        if t is not None: return P[int(round(t*(len(P)-1)))]+[dx,dy,dz]
        return P[np.argmin(abs(P[:,1]-y))]+[dx,dy,dz]
    def ek(s,kayit,ad,P,r,ebe=None,uc=None,gir=(),ngir=(),dgir=(),it=60,cek=.1,kc=.35,h=2.2,bas=0,son=0,ham=False,k0=.4):
        r=r if isinstance(r,(tuple,list)) else (r,r); P=np.array([np.asarray(p,float) for p in P]); 
        def bag(q,e): E=s.ad[e]['p']; j=np.argmin(np.linalg.norm(E-q,axis=1)); return E[j]
        if ebe: P[0]=bag(P[0],ebe)
        if uc: P[-1]=bag(P[-1],uc)
        T=orn(P,h); n=len(T); rr=np.linspace(r[0],r[1],n); X=T.copy(); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(T,axis=0),axis=1))]
        if not ham:
            lo,hi=T.min(0)-9,T.max(0)+9; ob=[(k,m) for k,m in s.Q.K.items() if not any(g in k for g in gir) and (m.hi>lo).all() and (m.lo<hi).all()]
            sm=np.array([not any(g in a for g in ngir) for a in s.sad]); sT=cKDTree(s.NP[sm]); sR=s.NR[sm]
            yak=set(dgir)|{ebe,uc}; dm=np.array([a not in yak for a in s.dad],bool); dT=cKDTree(s.DP[dm]) if dm.any() else None; dR=s.DR[dm]
            eb=[(s.ad[e],k) for e,k in((ebe,0),(uc,1)) if e]
            pr=[(s.ad[e]['r'][0]) for e in(ebe,uc) if e]
            serb=np.ones(n,bool); serb[0]=serb[-1]=False
            mx=np.full(n,1.)       # uçta ebeveynden çıkarken serbest
            for q in range(it):
                A=X.copy(); A[1:-1]+=.42*(.5*(X[:-2]+X[2:])-X[1:-1])+cek*(T[1:-1]-X[1:-1])*(q<it-12)
                V=np.zeros_like(A)
                def nokta(tr,RR,pay):
                    if tr is None: return
                    d,i=tr.query(A,k=4); 
                    for j in range(4):
                        g=np.isfinite(d[:,j]); ii=np.where(g,i[:,j],0); c=rr+RR[ii]+pay; m=g&(d[:,j]<c); w=A-tr.data[ii]; w/=np.maximum(np.linalg.norm(w,axis=1),1e-6)[:,None]; V[m]+=(w*(c-np.where(g,d[:,j],0))[:,None])[m]*.4
                nokta(sT,sR,.25); nokta(dT,dR,.15)
                for E,k in eb:   # ebeveynin içine geri girmesin
                    d,i=cKDTree(E['p']).query(A); c=np.minimum(E['r'][0]+rr+.1,(L if k==0 else L[-1]-L)*.8); m=d<c; w=A-E['p'][i]; w/=np.maximum(np.linalg.norm(w,axis=1),1e-6)[:,None]; V[m]+=(w*(c-d)[:,None])[m]*.4
                A[serb]+=np.clip(V[serb],-1.5,1.5)
                for i in range(max(1,int(bas/h)),n-1-int(son/h)):
                    for k,m in ob:
                        kb=k[:2]=='k:'; c=rr[i]+k0 if kb else rr[i]*.7+kc
                        if (A[i]<m.lo-c).any() or (A[i]>m.hi+c).any(): continue
                        f=m.t.find_nearest(Vector(A[i]),12.)
                        if f[0] is None: continue
                        p=np.array(f[0]); w=A[i]-p; d=max(f[3],1e-6)
                        if d<c or m.ic(A[i]):
                            if m.ic(A[i]): A[i]=p-w/d*min(c,1.)*(1. if kb or q<it-8 else .7)
                            elif d<c: A[i]=A[i]+w/d*(c-d)*(.8 if kb else .5)
                X=A
            for _ in range(2):       # son düzleme, sonra yalnız kemik
                Y=X.copy()
                for i in range(1,n-1): u=min(i,n-1-i,3); j=np.arange(i-u,i+u+1); g=np.exp(-((j-i)/1.4)**2); Y[i]=(X[j]*g[:,None]).sum(0)/g.sum()
                X=Y
                for i in range(1,n-1):
                    for k,m in ob:
                        if k[:2]!='k:' or (X[i]<m.lo-3).any() or (X[i]>m.hi+3).any(): continue
                        f=m.t.find_nearest(Vector(X[i]),12.)
                        if f[0] is None: continue
                        p=np.array(f[0]); w=X[i]-p; d=max(f[3],1e-6); c=rr[i]+.15
                        if m.ic(X[i]): X[i]=p-w/d*c
                        elif d<c: X[i]=X[i]+w/d*(c-d)
        o=dict(kayit=kayit,ad=ad,p=X,r=r,ebe=ebe,uc=uc,gir=list(gir),ngir=list(ngir),ham=ham); a=ad if ad not in s.ad else kayit+'|'+ad; s.ad[a]=o; s.D.append(o)
        q=orn(X,1.2); s.DP=np.r_[s.DP,q]; s.DR=np.r_[s.DR,np.linspace(*r,len(q))]; s.dad=np.r_[s.dad,np.array([a]*len(q),object)]
        z=s.denet(o,gir,ngir); kay=np.linalg.norm(X-T,axis=1).max(); s.rap.append((a,round(kay,1),z)); print(f'{a:46s} kayma {kay:4.1f}',z,flush=True); return X
    def denet(s,o,gir=(),ngir=()):
        X=o['p']; rr=np.linspace(*o['r'],len(X)); z={}
        for i in range(2,len(X)-2):
            for k,m in s.Q.K.items():
                if any(g in k for g in gir) or (X[i]<m.lo).any() or (X[i]>m.hi).any() or not m.ic(X[i]): continue
                d=m.t.find_nearest(Vector(X[i]))[3]
                if d>(.3 if k[:2]=='k:' else .9): a=z.setdefault(k,[0,0]); a[0]+=1; a[1]=max(a[1],round(d,1))
        d,i=s.NT.query(X); e=rr+s.NR[i]-d; j=np.where(e>.7)[0]
        for t in j[(j>1)&(j<len(X)-2)]:
            if not any(g in s.sad[i[t]] for g in ngir): a=z.setdefault('SİNİR '+s.sad[i[t]],[0,0]); a[0]+=1; a[1]=max(a[1],round(float(e[t]),1))
        return z
    def es(s,kayit,ad,kaynak,r,a=0.,b=1.,f=1.,yan=1,**kw):   # eşlik eden ven: arterin yanında koşut
        E=s.ad[kaynak]; P=E['p'][int(a*(len(E['p'])-1)):int(b*(len(E['p'])-1))+1]; d=np.gradient(P,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; o=np.array([1,0,.25*yan]); u=o-d*(d@o)[:,None]; u/=np.linalg.norm(u,axis=1)[:,None]
        r=r if isinstance(r,(tuple,list)) else (r,r); k=(np.mean(E['r'])+np.mean(r)+.25)*f; return s.ek(kayit,ad,(P+u*k*yan)[::3],r,it=30,**kw)
    def yaz(s,f): json.dump([dict(o,p=np.round(o['p'],2).tolist()) for o in s.D],open(f,'w'),ensure_ascii=False)
