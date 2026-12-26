from ortak import *; import json
import kaspis; from kaspis import paket
from multiprocessing import Pool
# yapı, bölüm, ağlar, üçgen
L=[('ks-psoas-major','',['Psoas major'],900),('ks-iliakus','',['Iliacus muscle'],900),('ks-tfl','kas',['Tensor fasciae latae'],500),('ks-tfl','iliotibial bant',['Iliotibial tract'],1100),
('ks-gluteus-maksimus','',['Gluteus maximus muscle'],1100),('ks-gluteus-medius','',['Gluteus medius muscle'],900),('ks-gluteus-minimus','',['Gluteus minimus muscle'],700),('ks-piriformis','',['Piriformis muscle'],450),('ks-gemellus-superior','',['Superior gemellus muscle'],300),('ks-obturator-internus','',['Obturator internus'],700),('ks-gemellus-inferior','',['Inferior gemellus muscle'],300),('ks-kuadratus-femoris','',['Quadratus femoris muscle'],400),('ks-obturator-eksternus','',['Obturator externus'],500),
('ks-sartorius','',['Sartorius muscle'],800),('ks-rektus-femoris','',['Rectus femoris muscle'],1000),('ks-vastus-lateralis','',['Vastus lateralis muscle'],1300),('ks-vastus-intermedius','',['Vastus intermedius muscle'],900),('ks-vastus-medialis','',['Vastus medialis muscle'],1000),
('ks-pektineus','',['Pectineus muscle'],450),('ks-adduktor-longus','',['Adductor longus'],600),('ks-adduktor-brevis','',['Adductor brevis'],500),('ks-adduktor-magnus','',['Adductor magnus'],1300),('ks-adduktor-magnus','üst bölüm (adduktor minimus)',['(Adductor minimus)'],300),('ks-grasilis','',['Gracilis muscle'],600),
('ks-semitendinosus','',['Semitendinosus muscle'],800),('ks-semimembranosus','',['Semimembranosus muscle'],1000),('ks-biseps-femoris-uzun','',['Long head of biceps femoris'],1000),('ks-biseps-femoris-kisa','',['Short head of biceps femoris'],600),
('ks-tibialis-anterior','',['Tibialis anterior muscle'],900),('ks-ehl','',['Extensor hallucis longus'],700),('ks-edl','',['Extensor digitorum longus','Tendon of extensor digitorum longus'],1500),('ks-peroneus-tertius','',['Fibularis tertius muscle'],300),('ks-peroneus-longus','',['Fibularis longus muscle'],1100),('ks-peroneus-brevis','',['Fibularis brevis muscle'],700),
('ks-gastroknemius','lateral baş',['Lateral head of gastrocnemius'],900),('ks-gastroknemius','medial baş',['Medial head of gastrocnemius'],1000),('ks-gastroknemius','Aşil tendonu',['Calcaneal tendon'],600),('ks-soleus','',['Soleus muscle'],1100),('ks-plantaris','',['Plantaris muscle'],600),('ks-popliteus','',['Popliteus muscle'],500),
('ks-fhl','',['Flexor hallucis longus'],1000),('ks-fdl','',['Flexor digitorum longus'],1700),('ks-tibialis-posterior','',['Tibialis posterior muscle'],1200),
('ks-abduktor-hallusis','',['Abductor hallucis'],500),('ks-fdb','',['Flexor digitorum brevis'],1100),('ks-abduktor-digiti-minimi-ayak','',['Abductor digiti minimi of foot'],400),('ks-kuadratus-plantae','',['Quadratus plantae muscle'],350),('ks-lumbrikal-ayak','',['Lumbrical muscles of foot'],800),('ks-fhb','medial baş',['Medial head of flexor hallucis brevis'],300),('ks-fhb','lateral baş',['Lateral head of flexor hallucis brevis'],350),
('ks-adduktor-hallusis','oblik baş',['Oblique head of adductor hallucis'],350),('ks-adduktor-hallusis','transvers baş',['Transverse head of adductor hallucis'],300),('ks-fdmb-ayak','',['Flexor digiti minimi of foot'],250),('ks-interosseoz-plantar','',['Plantar interossei muscles'],500),('ks-interosseoz-dorsal','',['Dorsal interossei muscles of foot'],800),('ks-ehb','',['Extensor hallucis brevis'],400),('ks-edb','',['Extensor digitorum brevis'],900)]
KALCA=28   # ilk 28 satır veri/kalca-anatomi.js, kalanı veri/bacak-anatomi.js
def topla(ns,y):
    V=[];F=[];M=[];k=0
    for n in ns:
        v,f,m,mt=K[n+'.'+y]; f=np.asarray(f); t=tendon(mt,m)
        if n.startswith(('Vastus','Rectus fem')): t[np.asarray(v)[f][:,:,1].mean(1)<448]=1   # patella çevresi ve altı tendondur
        V.append(v); F.append(f+k); M.append(t); k+=len(v)
    return np.concatenate(V),np.concatenate(F),np.concatenate(M)
def it(V,Y):
    lo,hi=V.min(0)-8,V.max(0)+8; M=[]
    for r in KEM:
        a,b=kemA(r,Y)
        if (a.max(0)>lo).all() and (a.min(0)<hi).all(): M.append(Mesh(a,b))
    k=0; X=V.copy()
    for i,p in enumerate(V):
        for m in M:
            h=m.t.find_nearest(Vector(p),7.)
            if h[0] is not None and m.ic(p): q=np.array(h[0]); w=q-p; X[i]=q+w/max(np.linalg.norm(w),1e-6)*.3; k+=1; break
    return X,k
def f(a):
    (id,bo,ns,h),y=a; v,g,m=topla(ns,y); K['_'+id+'.'+y]=(v,g,m,None); V,F,M=kaspis.sade_('_'+id,y,h); V,k=it(V,y.upper()); p=paket(V,F,M); p.update(id=id,s=y.upper(),bo=bo); return p,(id,bo,y,len(V),len(F),'kemikten çıkan',k,round(len(p['b'])/1024,1))
if __name__=='__main__':
    with Pool(4) as H: R=H.map(f,[(x,y) for y in 'rl' for x in L],chunksize=1)
    for _,r in R: print(*r)
    json.dump([p for p,_ in R],open('kas.json','w'),ensure_ascii=False); print('toplam KB',sum(r[-1] for _,r in R))
