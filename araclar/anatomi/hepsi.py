from kaspis import *
from multiprocessing import Pool
L=[ # yapı, bölüm, ağ, üçgen (Z-Anatomy'de trapeziusun Ascending ve Descending adları ters: oksiputtan başlayan ağ Ascending adını taşıyor)
('ks-trapezius','üst (inen) lifler','Ascending part of trapezius muscle',1100),('ks-trapezius','orta (transvers) lifler','Transverse part of trapezius muscle',800),('ks-trapezius','alt (çıkan) lifler','Descending part of trapezius muscle',1000),
('ks-latissimus-dorsi','','Latissimus dorsi muscle',1900),('ks-levator-skapula','','Levator scapulae',800),('ks-romboid-minor','','Rhomboid minor muscle',500),('ks-romboid-major','','Rhomboid major muscle',800),
('ks-teres-major','','Teres major muscle',900),('ks-pektoralis-major','klavikular baş','Clavicular head of pectoralis major muscle',850),('ks-pektoralis-major','sternokostal baş','Sternocostal head of pectoralis major muscle',1400),('ks-pektoralis-major','abdominal bölüm','(Abdominal part of pectoralis major muscle)',600),
('ks-pektoralis-minor','','Pectoralis minor muscle',1000),('ks-serratus-anterior','','Serratus anterior muscle',2600),('ks-subklavius','','Subclavius muscle',500),('ks-korakobrakialis','','Coracobrachialis muscle',800),
('ks-biseps-kisa','','Short head of biceps brachii',1200),('ks-biseps-uzun','','Long head of biceps brachii',1300),('ks-brakialis','','Brachialis muscle',1300),
('ks-triseps-uzun','','Long head of triceps brachii',1300),('ks-triseps-lateral','','Lateral head of triceps brachii',1200),('ks-triseps-medial','','Medial head of triceps brachii',1100)]
def f(a):
    (id,bo,n,h),y=a
    if n+'.'+y not in K: return None,(n,y,'yok')
    V,F,M=sade_(n,y,h); V,k=it(V,F,y); p=paket(V,F,M); p.update(id=id,s=y.upper(),bo=bo); return p,(n,y,len(V),len(F),'içerden alınan',k,'boy KB %.1f'%(len(p['b'])/1024))
if __name__=='__main__':
    with Pool(4) as H: R=H.map(f,[(x,y) for y in 'rl' for x in L],chunksize=1)
    for _,r in R: print(*r)
    json.dump([p for p,_ in R if p],open('kas.json','w'),ensure_ascii=False)
