from ortak import *; import json
from kaspis import sade_,paket
from multiprocessing import Pool
L=[('ks-pronator-teres','humeral baş','Superficial head of pronator teres',900),('ks-pronator-teres','ulnar baş','Deep head of pronator teres',500),('ks-fkr','','Flexor carpi radialis',900),('ks-palmaris-longus','','Palmaris longus muscle',1000),
('ks-fku','humeral baş','Humeral head of flexor carpi ulnaris',1000),('ks-fku','ulnar baş','Ulnar head of flexor carpi ulnaris',700),('ks-fds','humeroulnar baş','Humero-ulnar head of flexor digitorum superficialis',2500),('ks-fds','radial baş','Radial head of flexor digitorum superficialis',700),
('ks-fdp','','Flexor digitorum profundus',2700),('ks-fpl','','Flexor pollicis longus',900),('ks-pronator-kuadratus','','Pronator quadratus',500),('ks-brakioradialis','','Brachioradialis muscle',1400),('ks-ekrl','','Extensor carpi radialis longus',1100),('ks-ekrb','','Extensor carpi radialis brevis',1000),
('ks-edk','','Extensor digitorum',2300),('ks-edm','','Extensor digiti minimi',900),('ks-eku','','Humeral head of extensor carpi ulnaris',600),('ks-ankoneus','','Anconeus muscle',500),('ks-supinator','','Supinator',900),
('ks-apl','','Abductor pollicis longus',900),('ks-epb','','Extensor pollicis brevis',600),('ks-epl','','Extensor pollicis longus',800),('ks-ei','','Extensor indicis',600)]
def it(V,Y):
    M=[Mesh(*kemik(r,Y)) for r in KEM]; k=0; X=V.copy()
    for i,p in enumerate(V):
        for m in M:
            h=m.t.find_nearest(Vector(p),6.)
            if h[0] is not None and m.ic(p): q=np.array(h[0]); w=q-p; X[i]=q+w/max(np.linalg.norm(w),1e-6)*.3; k+=1; break
    return X,k
def f(a):
    (id,bo,n,h),y=a; V,F,M=sade_(n,y,h); V,k=it(V,y.upper()); p=paket(V,F,M); p.update(id=id,s=y.upper(),bo=bo); return p,(n,y,len(V),len(F),'kemikten çıkan',k,round(len(p['b'])/1024,1))
if __name__=='__main__':
    with Pool(4) as H: R=H.map(f,[(x,y) for y in 'rl' for x in L],chunksize=1)
    for _,r in R: print(*r)
    json.dump([p for p,_ in R],open('kas.json','w'),ensure_ascii=False)
