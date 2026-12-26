# kesit denetimi. python3 kesit.py çıktı.png y|x yarı_en düzey… [L]
import sys,json,numpy as np
from ortak import *
def dil(v,f,e,k):
    v=np.asarray(v,float); f=np.asarray(f); d=v[:,e]-k; a=d[f]; q=f[(a>0).any(1)&(a<=0).any(1)]; o=[i for i in range(3) if i!=e]; R=[]
    for t in q:
        P=[]
        for i in range(3):
            a,b=t[i],t[(i+1)%3]
            if (d[a]>0)!=(d[b]>0): s=d[a]/(d[a]-d[b]); P.append((v[a]+s*(v[b]-v[a]))[o])
        if len(P)==2: R.append(P)
    return np.array(R)
if __name__=='__main__':
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt; from matplotlib.collections import LineCollection
    out,ek=sys.argv[1:3]; w=float(sys.argv[3]); L_='L' in sys.argv; Y='L' if L_ else 'R'; D=[float(a) for a in sys.argv[4:] if a!='L']; e=1 if ek=='y' else 0
    N=json.load(open(f'sinir_{Y}.json')); n=len(D); c=min(n,3); r=-(-n//c); fig,ax=plt.subplots(r,c,figsize=(8*c,(7 if e else 12)*r),squeeze=False); cm=plt.cm.tab20
    for q,k in enumerate(D):
        a=ax[q//c][q%c]; a.set_title(f'{ek}={k:g}',fontsize=9)
        for b in KEM:
            v,f=kemA(b,Y); s=dil(v,f,e,k)
            if len(s): a.add_collection(LineCollection(s if e else s[:,:,::-1],colors='k',lw=1.3))
        for i,m in enumerate(sorted(x[:-2] for x in K if x.endswith('.'+Y.lower()))):
            if m+'.'+Y.lower() not in K: continue
            v,f=K[m+'.'+Y.lower()][:2]; s=dil(v,f,e,k)
            if not len(s): continue
            s=s if e else s[:,:,::-1]; a.add_collection(LineCollection(s,colors=[cm(i%20)],lw=.8)); t=np.median(s.reshape(-1,2),0); a.text(*t,m.replace(' muscle','').replace(' muscles','')[:18],fontsize=6.5,color=cm(i%20),clip_on=True)
        for ad,(X,rr,i) in N.items():
            for X in (X if isinstance(X[0][0],list) else [X]):
                X=np.array(X)
                if e==0:
                    g=abs(X[:,0]-k)<4
                    if g.sum()>1: a.plot(np.where(g,X[:,2],np.nan),X[:,1],'r-',lw=1.2)
                    continue
                for j in range(len(X)-1):
                    if (X[j][1]-k)*(X[j+1][1]-k)<=0 and X[j][1]!=X[j+1][1]: s=(X[j][1]-k)/(X[j][1]-X[j+1][1]); p=X[j]+(X[j+1]-X[j])*s; a.add_patch(plt.Circle((p[0],p[2]),rr,color='r')); a.annotate(ad[:16],(p[0],p[2]),fontsize=6,color='r',xytext=(3,3),textcoords='offset points',clip_on=True)
        a.set_aspect('equal'); a.grid(alpha=.25); a.tick_params(labelsize=6)
        if e: a.set_xlim((-w,8) if Y=='R' else (-8,w)); a.set_ylim(-8,8+ (w*1.6 if w<70 else 220))
        else: a.set_xlim(-10,130); a.set_ylim(820,1510) if w>200 else a.set_ylim(820,820+w)
    plt.tight_layout(); plt.savefig(out,dpi=70)
