# Depodaki kemik, kas ve sinir modelini açar; damar yollarını bunlardan kaçırmak ve denetlemek için ortak araçlar. Birim mm; x eksi = sağ, y yukarı, z öne
import bpy,os,sys,json,re,base64,pickle,numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
B=os.path.dirname(os.path.abspath(__file__)); UST=os.path.dirname(B); sys.path.insert(0,UST)
from esle import iskelet,R
IS=os.environ.get('IS','/home/claude/is/d')
Pk=iskelet()
def paketler():
    o={}
    for f in ('omuz','onkol','el','kalca','bacak','omurga','govde'):
        t=open(f'{R}veri/{f}-anatomi.js',encoding='utf8').read(); t=t[t.index('=',t.index('window.'))+1:].strip().rstrip(';'); o[f]=json.loads(t)
    return o
def ac(p):
    b=base64.b64decode(p['b']); o=0; n=p['nf']*3; I=np.empty(n,int); g=-1
    def al():
        nonlocal o; x=k=0
        while 1:
            c=b[o]; o+=1; x|=(c&127)<<k; k+=7
            if not c&128: break
        return -((x+1)>>1) if x&1 else x>>1
    for i in range(n):
        c=al()
        if c: I[i]=g+1-c
        else: g+=1; I[i]=g
    nv=p['nv']; D=np.array([al() for _ in range(nv*3)]).reshape(3,nv).T; Q=np.zeros((nv,3),int); g=-1
    for t in range(0,n,3):
        q=I[t:t+3]
        for i in q:
            if i<=g: continue
            l=q[q<=g]; Q[i]=D[i]+(np.floor(Q[l].sum(0)/len(l)+.5).astype(int) if len(l) else Q[g] if g>=0 else 0); g=i
    return Q*p['ad']+np.array(p['mn']),I.reshape(-1,3)
def model():   # açılmış ağlar önbelleğe yazılır
    f=IS+'/model.pkl'
    if os.path.exists(f) and os.path.getmtime(f)>max(os.path.getmtime(f'{R}veri/{x}-anatomi.js') for x in('omuz','el','bacak')): return pickle.load(open(f,'rb'))
    K={'R':{},'L':{}};N={'R':{},'L':{}}
    for d,M in paketler().items():
        for p in M['kas']: K[p['s']][p['id']+('|'+p['bo'] if p['bo'] else '')]=ac(p)
        for p in M['sinir']:
            for j,q in enumerate(p.get('pc') or [p['p']]): N[p['s']][p['id']+'|'+p['ad']+(f'|{j}' if p.get('pc') else '')+('' if d not in('onkol',) else '~2')]=(np.cumsum(np.array(q,float).reshape(-1,3),0)*.1,p['r'])
    pickle.dump((K,N),open(f,'wb')); return K,N
ISIN=[Vector(q).normalized() for q in((.137,.211,.968),(-.94,.28,.17),(.31,-.91,-.25))]
class Mesh:
    def __init__(s,v,f): s.v,s.f=np.asarray(v,float),np.asarray(f); s.t=BVHTree.FromPolygons(s.v.tolist(),s.f.tolist()); s.lo,s.hi=s.v.min(0),s.v.max(0)
    def ic(s,p):
        if (np.asarray(p)<s.lo).any() or (np.asarray(p)>s.hi).any(): return False
        k=0
        for y in ISIN:
            o=Vector(p); c=0
            while c<60:
                h=s.t.ray_cast(o,y)
                if h[0] is None: break
                c+=1; o=h[0]+y*1e-4
            k+=c%2
        return k>=2
def kaslar():
    t=open(R+'veri/kaslar.js',encoding='utf8').read(); L=json.loads(t[t.index('['):t.rindex(']')+1]); o={'R':{},'L':{}}
    for k in L:
        nt,ns=k['nt'],k['ns']; U,A=np.frombuffer(base64.b64decode(k['b64']),np.uint16).reshape(2,nt,ns,3)/65535*k['ext']+np.array(k['min']); I=lambda i,j:i*ns+j; f=[]; n=nt*ns
        for i in range(nt-1):
            for j in range(ns-1): a,b,c,d=I(i,j),I(i,j+1),I(i+1,j),I(i+1,j+1); f+=[(a,b,c),(b,d,c),(n+a,n+c,n+b),(n+b,n+c,n+d)]
        for i in range(nt-1):
            for j in(0,ns-1): a,c=I(i,j),I(i+1,j); f+=[(a,c,n+a),(c,n+c,n+a)]
        for i in(0,nt-1):
            for j in range(ns-1): a,b=I(i,j),I(i,j+1); f+=[(a,n+a,b),(b,n+a,n+b)]
        o[k['s']][k['id']+('-%d'%k['bolum'] if k.get('bolum') is not None else '')]=(np.r_[U.reshape(-1,3),A.reshape(-1,3)],np.array(f))
    return o
class Sahne:   # bir tarafın engelleri
    def __init__(s,Y,alan=None):
        K,N=model(); s.Y=Y; s.K={}; ic=lambda v:alan is None or alan(v)
        for (r,y),L in Pk.items():
            if y in(Y,'M'):
                for i,(l,v,f) in enumerate(L):
                    if ic(v): s.K[f'k:{r}/{i}']=Mesh(v,f)
        for n,(v,f) in list(K[Y].items())+list(kaslar()[Y].items()):
            if ic(v): s.K[n]=Mesh(v,f)
        s.N={n:v for n,v in N[Y].items() if ic(v[0])}
def orn(P,h=2.5):
    P=np.asarray(P,float)
    if len(P)==2: L=np.linalg.norm(P[1]-P[0]); return P[0]+(P[1]-P[0])*np.linspace(0,1,max(3,int(L/h)+1))[:,None]
    d=np.r_[0,np.cumsum(np.maximum(np.linalg.norm(np.diff(P,axis=0),axis=1),.01)**.5)]; Q=CubicSpline(d,P)(np.linspace(0,d[-1],500)); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; x=np.linspace(0,L[-1],max(4,int(L[-1]/h)+1)); return np.stack([np.interp(x,L,Q[:,k]) for k in range(3)],1)
