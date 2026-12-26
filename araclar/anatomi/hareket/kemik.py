import json,numpy as np
s=open('/tmp/kemik.json').read().split('\nSAYFA')[0]; K=json.loads(s)
for m in K: m['P']=np.array(m['P']).reshape(-1,3); m['I']=np.array(m['I']).reshape(-1,3)
def B(k,s,l=None): return [m for m in K if m['k']==k and m['s']==s and (l is None or m['l']==l)]
def V(k,s,l=None): return np.vstack([m['P'] for m in B(k,s,l)])
def kure(p):
    A=np.c_[2*p,np.ones(len(p))]; x=np.linalg.lstsq(A,(p**2).sum(1),rcond=None)[0]; c=x[:3]; r=(x[3]+c@c)**.5; return c,r,np.abs(np.linalg.norm(p-c,axis=1)-r)
def kure_r(p,n=12):
    for _ in range(n): c,r,e=kure(p); p=p[e<max(np.median(e)*2.5,.3)]
    return c,r,np.median(kure(p)[2]),len(p)
from scipy.optimize import minimize
from scipy.spatial import cKDTree
def eks_fit(p,c0,d0,bins=10,yari=None):
    """donel yuzey ekseni: r(a) sacilmasi en az. c0 nokta, d0 yon"""
    d0=np.array(d0,float); d0/=np.linalg.norm(d0); u=np.cross(d0,[0,1,0]) if abs(d0[1])<.9 else np.cross(d0,[1,0,0]); u/=np.linalg.norm(u); w=np.cross(d0,u); c0=np.array(c0,float)
    def ax(x): d=d0+u*x[2]+w*x[3]; return c0+u*x[0]+w*x[1],d/np.linalg.norm(d)
    def f(x,tam=False):
        c,d=ax(x); q=p-c; a=q@d; r=np.linalg.norm(q-np.outer(a,d),axis=1); b=np.clip(((a-a.min())/(np.ptp(a)+1e-9)*bins).astype(int),0,bins-1); e=np.zeros(len(p))
        for i in range(bins):
            k=b==i
            if k.sum()>3: A=np.c_[a[k],np.ones(k.sum())]; e[k]=r[k]-A@np.linalg.lstsq(A,r[k],rcond=None)[0]
        return (np.median(np.abs(e)),r) if tam else np.minimum(e*e,4).mean()+1e-3*(x[0]**2+x[1]**2)/100
    best=None
    for dx in (0,3,-3):
        r=minimize(f,[dx,0,0,0],method='Nelder-Mead',options=dict(maxiter=1500,xatol=1e-3,fatol=1e-6,initial_simplex=np.array([[dx,0,0,0],[dx+3,0,0,0],[dx,3,0,0],[dx,0,.1,0],[dx,0,0,.1]])))
        if best is None or r.fun<best.fun: best=r
    c,d=ax(best.x); return c,d,f(best.x,True)[0],np.median(f(best.x,True)[1])
def yakin(p,q,m): return p[cKDTree(q).query(p)[0]<m]
from scipy.spatial.transform import Rotation as Ro
def yuz(ms,yog=2):
    """yogun yuzey noktalari + disa normal"""
    P=[];N=[]
    for m in ms:
        p,i=m['P'],m['I']; a,b,c=p[i[:,0]],p[i[:,1]],p[i[:,2]]; n=np.cross(b-a,c-a); l=np.linalg.norm(n,axis=1,keepdims=True); ok=l[:,0]>1e-6; a,b,c,n=a[ok],b[ok],c[ok],(n/np.maximum(l,1e-9))[ok]
        vn=np.zeros_like(p); 
        for j in range(3): np.add.at(vn,i[ok][:,j],n*l[ok])
        vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-9; P.append(p);N.append(vn)
        for w in [(1/3,1/3,1/3),(.5,.5,0),(0,.5,.5),(.5,0,.5)]+([(.67,.17,.16),(.17,.67,.16),(.16,.17,.67)] if yog>1 else []): P.append(w[0]*a+w[1]*b+w[2]*c);N.append(n)
    return np.vstack(P),np.vstack(N)
class Yuz:
    def __init__(s,ms,yog=2): s.P,s.N=yuz(ms,yog); s.t=cKDTree(s.P)
    def d(s,q,k=6):
        r,i=s.t.query(q,k=k); 
        if k==1: return ((q-s.P[i])*s.N[i]).sum(-1)
        sg=((q[:,None]-s.P[i])*s.N[i]).sum(-1); isa=np.sign(sg.sum(1)); return np.where(np.abs(sg).min(1)<r[:,0], np.where(r[:,0]<1.5,sg[np.arange(len(q)),np.argmin(r,1)],isa*r[:,0]),isa*r[:,0])
def dondur(p,c,d,a): return Ro.from_rotvec(np.array(d)/np.linalg.norm(d)*np.radians(a)).apply(p-c)+c
