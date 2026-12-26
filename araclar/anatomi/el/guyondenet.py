# Ulnar sinir ile dalları transvers karpal ligamentin volarında mı? python3 guyondenet.py
import hepsi,json,os,numpy as np
from ortak import *
from scipy.interpolate import griddata
for s in 'rl':
    V=np.asarray(hepsi.K['TKL.'+s][0]); G=V[135:].reshape(9,15,3); A=V[:135].reshape(9,15,3); print(s,'volar yüz ulnar kenar',[G[i,j].round(1).tolist() for i in(6,7,8) for j in (0,7,14)])
    S={**json.load(open(os.environ['ONK']+f'/sinir_{s.upper()}.json')),**json.load(open(f'sinir_{s.upper()}.json'))}; P=Mesh(*kemik('karpal',s.upper()))
    for n,(X,r,_) in S.items():
        if 'ulnar' not in n.lower() and 'median' not in n: continue
        q=np.array(X); q=q[(q[:,1]<822)&(q[:,1]>780)&(q[:,2]>122)]; 
        if not len(q): continue
        z=griddata(G.reshape(-1,3)[:,:2],G.reshape(-1,3)[:,2],q[:,:2]); a=griddata(A.reshape(-1,3)[:,:2],A.reshape(-1,3)[:,2],q[:,:2]); k=[P.t.find_nearest(Vector(p))[3]-r for p in q]
        print(n,r,'| volar yüze',[(round(y,1),round(b,1)) for y,b in zip(q[:,1],q[:,2]-r-z) if b==b],'| derin yüze',[round(b,1) for b in a-q[:,2]-r if b==b],'| kemiğe en az',round(min(k),1))
    H=[np.asarray(hepsi.K[n+'.'+s][0],float) for n in('Humero-ulnar head of flexor digitorum superficialis','Flexor digitorum profundus','Flexor pollicis longus')]
    for h in H: a=griddata(A.reshape(-1,3)[:,:2],A.reshape(-1,3)[:,2],h[:,:2]); print('  tendon bağın altında, en az',np.nanmin(a-h[:,2]).round(2))
