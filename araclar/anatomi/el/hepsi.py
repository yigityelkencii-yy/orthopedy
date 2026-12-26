from ortak import *; import json
import kaspis; from kaspis import paket
from multiprocessing import Pool
# yapı, bölüm, ağlar, üçgen
L=[('ks-apb','',['Abductor pollicis brevis'],420),('ks-fpb','',['Superficial head of flexor pollicis brevis','Deep head of flexor pollicis brevis'],600),('ks-opponens-pollisis','',['Opponens pollicis muscle'],300),
('ks-adduktor-pollisis','oblik baş',['Oblique head of adductor pollicis'],360),('ks-adduktor-pollisis','transvers baş',['Transverse head of adductor pollicis'],500),('ks-palmaris-brevis','',['PB'],160),
('ks-adm','',['Abductor digiti minimi of hand'],420),('ks-fdmb','',['Flexor digiti minimi of hand'],260),('ks-odm','',['Opponens digiti minimi muscle of hand'],320),
('ks-lumbrikal-el','',['Lumbrical muscles of hand'],1100),('ks-interosseoz-dorsal-el','',['Dorsal interossei muscles of hand'],1200),('ks-interosseoz-palmar','',['Palmar interossei muscles'],500),('el-tkl','',['TKL'],420)]
def levha(G,kal):   # ızgaradan kapalı ince levha
    n,m=G.shape[:2]; k=lambda i,j,u:u*n*m+i*m+j; V=np.concatenate([G.reshape(-1,3),(G+[0,0,kal]).reshape(-1,3)]); F=[]
    for i in range(n-1):
        for j in range(m-1):
            a,b,c,d=(i,j),(i+1,j),(i+1,j+1),(i,j+1); F+=[(k(*a,1),k(*b,1),k(*c,1)),(k(*a,1),k(*c,1),k(*d,1)),(k(*a,0),k(*c,0),k(*b,0)),(k(*a,0),k(*d,0),k(*c,0))]
    kn=[(i,0) for i in range(n)]+[(n-1,j) for j in range(1,m)]+[(i,m-1) for i in range(n-2,-1,-1)]+[(0,j) for j in range(m-2,0,-1)]
    for a,b in zip(kn,kn[1:]+kn[:1]): F+=[(k(*a,0),k(*b,0),k(*b,1)),(k(*a,0),k(*b,1),k(*a,1))]
    F=np.array(F); vol=np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]])).sum(); return V,(F if vol>0 else F[:,::-1])
def ust(G,H,r,ek,tur=6):   # yüzeyi altındaki noktaların (H) volarında tut
    z=G[:,:,2].copy(); t=np.array([[H[np.hypot(H[:,0]-p[0],H[:,1]-p[1])<r,2].max(initial=-1e9) for p in s] for s in G])+ek; z=np.maximum(z,t)
    for _ in range(tur): q=np.pad(z,1,mode='edge'); z=np.maximum((q[1:-1,1:-1]*2+q[:-2,1:-1]+q[2:,1:-1]+q[1:-1,:-2]+q[1:-1,2:])/6,t)
    return z
def palmarisbrevis(y):
    # modelde yok: hipotenar kasların üstünde, transvers karpal ligament hizasından avucun ulnar kenarına uzanan ince tabaka (şematik); ulnar sinirin yüzeyel dalı altında kalır
    s=-1 if y=='r' else 1; H=np.concatenate([np.asarray(K[n+'.'+y][0],float) for n in('Abductor digiti minimi of hand','Flexor digiti minimi of hand','Opponens digiti minimi muscle of hand')]+[kemik('karpal',y.upper())[0]])
    G=np.array([[[s*(245.5-19.5*q),(803-3*q)-p*(17+2*q),134.-4*q**3] for p in np.linspace(0,1,7)] for q in np.linspace(0,1,9)]); G[:,:,2]=ust(G,H,4.5,2.); V,F=levha(G,1.1); return V,F,np.zeros(len(F),int),['Kas']
def tkl(y):
    # transvers karpal ligament: skafoid tüberkülü ve trapezium çıkıntısından pisiform ve hamatum çengeline; tendonların ve median sinirin volarında gerilir (şematik)
    b=lambda n:np.asarray(BN[n+'.'+y][0],float); vol=lambda v:v[np.argsort(-v[:,2])[:6]].mean(0); sk,tr,pi,ha=vol(b('Scaphoid bone')),vol(b('Trapezium bone')),vol(b('Pisiform bone')),vol(b('Hamate bone')); s=-1 if y=='r' else 1
    # ulnar kenar pisiformun radial yüzüne ve hamatum çengeline: ulnar sinir ligamentin volarında kalır (Guyon kanalı)
    pb=b('Pisiform bone'); pi=np.array([(pb[:,0].min() if s<0 else pb[:,0].max())+s*.1,807.,127.6]); ha=ha+[0,-1.6,.2]; tr=tr+[0,-5.,0]; med=np.array(json.load(open(os.environ.get('ONK','/home/claude/is/onkol')+f'/sinir_{y.upper()}.json'))['N. medianus'][0])+[0,0,1.6]
    H=[np.asarray(K[n+'.'+y][0],float) for n in('Humero-ulnar head of flexor digitorum superficialis','Flexor digitorum profundus','Flexor pollicis longus')]; H=np.concatenate(H+[med]); H=H[(H[:,1]>785)&(H[:,1]<835)]; m,n=9,15; G=np.zeros((n,m,3))
    for i,q in enumerate(np.linspace(0,1,n)):
        for j,p in enumerate(np.linspace(0,1,m)): G[i,j]=(sk*(1-p)+tr*p)*(1-q)+(pi*(1-p)+ha*p)*q+[0,0,4.4*np.sin(np.pi*min(1,q*1.08))]
    z0=G[:,:,2].copy(); z=ust(G,H,2.6,.5,4); q=np.linspace(0,1,n)[:,None]; w=np.clip(np.minimum(q,1-q)/.14,0,1); G[:,:,2]=z0*(1-w)+z*w; V,F=levha(G,1.5); return V,F,np.ones(len(F),int),['Kas','Ligament']
for y in 'rl': K['PB.'+y]=palmarisbrevis(y); K['TKL.'+y]=tkl(y)
def topla(ns,y):
    V=[];F=[];M=[];k=0
    for n in ns:
        v,f,m,mt=K[n+'.'+y]; f=np.asarray(f); V.append(v); F.append(f+k); M.append(np.asarray(m) if n in('PB','TKL') else tendon(mt,m)); k+=len(v)
    return np.concatenate(V),np.concatenate(F),np.concatenate(M)
def it(V,Y):
    M=[Mesh(*kemik(r,Y)) for r in KEM]; k=0; X=V.copy()
    for i,p in enumerate(V):
        for m in M:
            h=m.t.find_nearest(Vector(p),6.)
            if h[0] is not None and m.ic(p): q=np.array(h[0]); w=q-p; X[i]=q+w/max(np.linalg.norm(w),1e-6)*.25; k+=1; break
    return X,k
def f(a):
    (id,bo,ns,h),y=a; v,g,m=topla(ns,y); K['_'+id+'.'+y]=(v,g,m,None); V,F,M=kaspis.sade_('_'+id,y,h); V,k=it(V,y.upper()); p=paket(V,F,M); p.update(id=id,s=y.upper(),bo=bo); return p,(id,bo,y,len(V),len(F),'kemikten çıkan',k,round(len(p['b'])/1024,1))
if __name__=='__main__':
    with Pool(4) as H: R=H.map(f,[(x,y) for y in 'rl' for x in L],chunksize=1)
    for _,r in R: print(*r)
    json.dump([p for p,_ in R],open('kas.json','w'),ensure_ascii=False); print('toplam KB',sum(r[-1] for _,r in R))
