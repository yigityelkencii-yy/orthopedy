import bpy,pickle,json,base64,re,numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from esle import iskelet,R
Pk=iskelet(); K,S,BN=pickle.load(open('z.pkl','rb'))
def kaslar():
    t=open(R+'veri/kaslar.js',encoding='utf8').read(); L=json.loads(t[t.index('['):t.rindex(']')+1]); o={}
    for k in L:
        nt,ns=k['nt'],k['ns']; q=np.frombuffer(base64.b64decode(k['b64']),np.uint16).reshape(2,nt,ns,3)/65535*k['ext']+np.array(k['min']); U,A=q
        I=lambda i,j:i*ns+j; f=[]
        for i in range(nt-1):
            for j in range(ns-1):
                a,b,c,d=I(i,j),I(i,j+1),I(i+1,j),I(i+1,j+1); f+=[(a,b,c),(b,d,c)]; n=nt*ns; f+=[(n+a,n+c,n+b),(n+b,n+c,n+d)]
        for i in range(nt-1):
            for j in (0,ns-1): a,c=I(i,j),I(i+1,j); n=nt*ns; f+=[(a,c,n+a),(c,n+c,n+a)] if j==0 else [(a,n+a,c),(c,n+a,n+c)]
        for i in (0,nt-1):
            for j in range(ns-1): a,b=I(i,j),I(i,j+1); n=nt*ns; f+=[(a,n+a,b),(b,n+a,n+b)] if i==0 else [(a,b,n+a),(b,n+b,n+a)]
        v=np.r_[U.reshape(-1,3),A.reshape(-1,3)]; f=np.array(f)
        T=v[f]; vol=np.einsum('ij,ij->i',T[:,0],np.cross(T[:,1],T[:,2])).sum()/6
        o[(k['id']+('-%d'%k['bolum'] if k.get('bolum') is not None else ''),k['s'])]=(v,f if vol>0 else f[:,::-1])
    return o
KG=kaslar()
ISIN=[Vector(q).normalized() for q in((.137,.211,.968),(-.94,.28,.17),(.31,-.91,-.25))]
class Mesh:
    def __init__(s,v,f): s.v,s.f=np.asarray(v,float),np.asarray(f); s.t=BVHTree.FromPolygons(s.v.tolist(),s.f.tolist())
    def d(s,p,mx=1e9):
        h=s.t.find_nearest(Vector(p),mx)
        if h[0] is None: return mx,None,None
        w=np.array(p)-np.array(h[0]); n=np.array(h[1]); return (h[3] if w@n>=0 else -h[3]),n,np.array(h[0])
    def ic(s,p):  # tek/çift ışın: içeride mi
        k=0
        for y in ISIN:
            o=Vector(p); c=0
            while c<60:
                h=s.t.ray_cast(o,y)
                if h[0] is None: break
                c+=1; o=h[0]+y*1e-4
            k+=c%2
        return k>=2
    def sd(s,p,mx=1e9): h=s.t.find_nearest(Vector(p),mx); return mx if h[0] is None else (-h[3] if s.ic(p) else h[3])
def kemik(r,y): 
    L=Pk[(r,y)]; v=[];f=[];k=0
    for _,a,b in L: v.append(a); f.append(b+k); k+=len(a)
    return np.concatenate(v),np.concatenate(f)
def kas(n,y='r'): v,f,m,mt=K[n+'.'+y]; return v,f
