"""İskelet ağları için köşe başına ortam gölgesi (AO) hesaplar → veri/iskelet-golge.js
Geometriye dokunmaz; yalnız görünüm verisidir. Gerekenler: numpy, trimesh, embreex
Kullanım: python3 araclar/golge_pisir.py"""
import json, base64, re, pathlib
import numpy as np, trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
K = pathlib.Path(__file__).resolve().parent.parent
D = json.loads(re.match(r'.*?window\.ISKELET=(\{.*\});?\s*$', (K/'veri/iskelet.js').read_text('utf8'), re.S).group(1))
buf = base64.b64decode(D['b64']); mn = np.array(D['min']); V=[];N=[];F=[];o=0
for p in D['parts']:
    n=p['nv']; v=np.frombuffer(buf,'<u2',n*3,p['po']).reshape(-1,3)/65535*D['ext']+mn
    q=np.frombuffer(buf,'i1',n*3,p['no']).reshape(-1,3).astype(float); q/=np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-6)
    f=np.frombuffer(buf,'<u4' if p['i32'] else '<u2',p['nf']*3,p['io']).reshape(-1,3).astype(np.int64)
    V.append(v);N.append(q);F.append(f+o);o+=n
V=np.concatenate(V);N=np.concatenate(N);F=np.concatenate(F)
rmi=RayMeshIntersector(trimesh.Trimesh(V,F,process=False))
rng=np.random.default_rng(7); T=np.where(abs(N[:,:1])>.8,[[0,1,0]],[[1,0,0]]); T=np.cross(N,T);T/=np.linalg.norm(T,axis=1,keepdims=True);B=np.cross(N,T)
acc=np.zeros(len(V)); S=192; R=55.0   # mm: bu uzaklıktan sonraki engel gölge yapmaz
for s in range(S):
    u=(s+rng.random(len(V)))/S; a=rng.random(len(V))*2*np.pi; r=np.sqrt(u)
    d=T*(r*np.cos(a))[:,None]+B*(r*np.sin(a))[:,None]+N*np.sqrt(1-u)[:,None]
    org=V+N*.6
    loc,ri,_=rmi.intersects_location(org,d,multiple_hits=False)
    t=np.linalg.norm(loc-org[ri],axis=1); acc[ri]+=np.clip(1-t/R,0,1)
ao=1-acc/S
# hafif yumuşatma (komşu ortalaması)
E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=np.concatenate([E,E[:,::-1]])
for _ in range(2):
    c=np.bincount(E[:,0],minlength=len(V)); m=np.bincount(E[:,0],ao[E[:,1]],len(V))/np.maximum(c,1); ao=np.where(c>0,.5*ao+.5*m,ao)
print('ao', ao.min(), np.percentile(ao,[5,25,50,75,95]), ao.max())
b=base64.b64encode((ao*255).round().astype('u1').tobytes()).decode()
(K/'veri/iskelet-golge.js').write_text('/* Köşe başına ortam gölgesi. Üretici: araclar/golge_pisir.py */\nwindow.ISKELET_GOLGE="'+b+'";\n','utf8')
