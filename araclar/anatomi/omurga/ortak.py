# üst klasördeki araçları boyun, sırt ve gövde verisiyle kullan
import sys,os,pickle; B=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.environ.get('UST',os.path.dirname(B)))
import ort
_k=pickle.load(open('z.pkl','rb')); [a.clear() or a.update(b) for a,b in zip((ort.K,ort.S,ort.BN),_k)]
from ort import *
KEM=['_omurga','_gogus','_kafa','sakrum','pelvis','asetabulum','klavikula','skapula']
def kemA(r,Y): return kemik(r,'M' if r[0]=='_' or r=='sakrum' else Y)
def tendon(mt,m): return np.array([1 if x=='Tendon' or x=='Ligament' else 0 for x in mt])[m]
if 'Iliocostalis colli muscle.l' not in K: K['Iliocostalis colli muscle.l']=K['Iliocostalis colli muscle.m']
def kes(v,f,m,s):
    # ağı orta düzlemden (x=0) böler; iki yarı aynı kesit köşelerini paylaşır
    v=[tuple(x) for x in np.asarray(v,float)]; F=[];M=[];ke={}
    def orta(a,b):
        k=(min(a,b),max(a,b))
        if k not in ke: p,q=np.array(v[k[0]]),np.array(v[k[1]]); t=p[0]/(p[0]-q[0]); w=p+t*(q-p); w[0]=0.; ke[k]=len(v); v.append(tuple(w))
        return ke[k]
    for t,mm in zip(np.asarray(f).tolist(),m):
        d=[s*v[i][0]>=0 for i in t]
        if all(d): F.append(t); M.append(mm); continue
        if not any(d): continue
        P=[]
        for i in range(3):
            a,b=t[i],t[(i+1)%3]
            if d[i]: P.append(a)
            if d[i]!=d[(i+1)%3]: P.append(orta(a,b))
        for i in range(1,len(P)-1): F.append([P[0],P[i],P[i+1]]); M.append(mm)
    F=np.array(F); u,j=np.unique(F.ravel(),return_inverse=True); return np.array(v)[u],j.reshape(-1,3),np.array(M)
