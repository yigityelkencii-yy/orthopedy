from ortak import *; import json
import kaspis; from kaspis import paket
from multiprocessing import Pool
# yapı, bölüm, ağlar, üçgen
L=[('ks-skm','',['Sternocleidomastoid muscle'],700),('ks-skalen-anterior','',['Scalenus anterior muscle'],400),('ks-skalen-medius','',['Scalenus medius muscle'],500),('ks-skalen-posterior','',['Scalenus posterior muscle'],300),('ks-longus-kolli','',['Longus colli muscle'],1100),('ks-longus-kapitis','',['Longus capitis muscle'],500),
('ks-rkp-major','',['Rectus posterior major capitis muscle'],250),('ks-rkp-minor','',['Rectus posterior minor capitis muscle'],180),('ks-oblikus-kapitis-superior','',['Obliquus superior capitis muscle'],220),('ks-oblikus-kapitis-inferior','',['Obliquus inferior capitis muscle'],220),
('ks-splenius-kapitis','',['Splenius capitis muscle'],600),('ks-splenius-servisis','',['Splenius colli muscle'],500),
('ks-iliokostalis','lomber',['Iliocostalis lumborum muscle'],1300),('ks-iliokostalis','torakal',['Iliocostalis thoracis muscle'],1100),('ks-iliokostalis','servikal',['Iliocostalis colli muscle'],450),
('ks-longissimus','torakal',['Longissimus thoracis muscle'],1700),('ks-longissimus','servikal',['Longissimus colli muscle'],450),('ks-longissimus','kapitis',['Longissimus capitis muscle'],350),
('ks-spinalis','torakal',['Spinalis thoracis muscle'],1000),('ks-spinalis','servikal',['Spinalis colli muscle'],180),
('ks-semispinalis','kapitis',['Spinalis capitis muscle'],600),('ks-semispinalis','servikal',['Semispinalis colli muscle'],600),('ks-semispinalis','torakal',['Semispinalis thoracis muscle'],1000),
('ks-multifidus','servikal',['Multifidus colli muscle'],450),('ks-multifidus','torakal',['Multifidus thoracis muscle'],1100),('ks-multifidus','lomber',['Multifidus lumborum muscle'],800),('ks-rotatorlar','',['Rotatores'],1700),
('ks-serratus-posterior-superior','',['Serratus posterior superior muscle'],700),('ks-serratus-posterior-inferior','',['Serratus posterior inferior muscle'],800),('ks-kuadratus-lumborum','',['Quadratus lumborum muscle'],600),
('ks-rektus-abdominis','',['Rectus abdominis muscle'],1500),('ks-eksternal-oblik','',['External abdominal oblique muscle'],2000),('ks-internal-oblik','',['Internal abdominal oblique muscle'],2000),('ks-transversus-abdominis','',['Transversus abdominis muscle'],2000),
('ks-interkostal-eksterna','',['External intercostal muscles'],4200),('ks-interkostal-interna','',['Internal intercostal muscles'],4200),('ks-diyafram','',['Diaphragm'],2600)]
OMURGA=30   # ilk 30 satır veri/omurga-anatomi.js, kalanı veri/govde-anatomi.js
def topla(ns,y):
    V=[];F=[];M=[];k=0
    for n in ns:
        v,f,m,mt=K.get(n+'.'+y) or K[n+'.m']; v,f=np.asarray(v,float),np.asarray(f); t=tendon(mt,m).copy()
        if n in APO: q=v[f].mean(1); t[APO[n](abs(q[:,0]),q[:,1],q[:,2])]=1
        if n in ACIK: g=~ACIK[n](abs(q[:,0]),q[:,1],q[:,2]); f=f[g]; t=t[g]; u,j=np.unique(f.ravel(),return_inverse=True); v=v[u]; f=j.reshape(-1,3)
        V.append(v); F.append(f+k); M.append(t); k+=len(v)
    return np.concatenate(V),np.concatenate(F),np.concatenate(M)
# karın duvarı: modelde aponevroz işaretli değil. Rektusun dış kenarının (linea semilunaris) medialindeki ön bölüm aponevroz sayılır; eksternal oblikte krista iliaka ön-üst çıkıntısının altı da öyle
R_=K['Rectus abdominis muscle.r'][0]; _y=np.arange(815,1206,10.); _x=np.array([(-R_[abs(R_[:,1]-a)<8][:,0]).max() for a in _y])
yk=lambda y:np.interp(y,_y,_x)
APO={'External abdominal oblique muscle':lambda x,y,z:(z>95)&((x<yk(y)+9)|(y<935)),'Internal abdominal oblique muscle':lambda x,y,z:(z>95)&(x<yk(y)+5)|(z<62)&(x<78),'Transversus abdominis muscle':lambda x,y,z:(z>95)&(x<yk(y)+5)|(z<62)&(x<78)}
# rektusun önünü kapatan kılıf yaprakları alınır (internal oblik; linea arcuatanın altında transversus), yoksa kas görünmez
ACIK={'Internal abdominal oblique muscle':lambda x,y,z:(z>95)&(x<yk(y)-3),'Transversus abdominis muscle':lambda x,y,z:(z>95)&(x<yk(y)-3)&(y<915)}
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
    (id,bo,ns,h),y=a; v,g,m=topla(ns,y); K['_'+id+'.'+y]=(v,g,m,None); V,F,M=kaspis.sade_('_'+id,y,h)
    if id=='ks-diyafram': V,F,M=kes(V,F,M,-1 if y=='r' else 1)
    V,k=it(V,y.upper()); p=paket(V,F,M); p.update(id=id,s=y.upper(),bo=bo); return p,(id,bo,y,len(V),len(F),'kemikten çıkan',k,round(len(p['b'])/1024,1))
if __name__=='__main__':
    print('rektus kenarı',np.round(_x[::6]))
    with Pool(4) as H: R=H.map(f,[(x,y) for y in 'rl' for x in L],chunksize=1)
    for _,r in R: print(*r)
    json.dump([p for p,_ in R],open('kas.json','w'),ensure_ascii=False); print('toplam KB',sum(r[-1] for _,r in R))
