# Z-Anatomy sınırlarının anatomiye uymayan yerleri. Girdi K.pkl, çıktı K2.pkl
import numpy as np,pickle
from scipy.spatial import cKDTree
from esle import H,ad,puruz
K=[None if k is None else np.array(k) for k in pickle.load(open('K.pkl','rb'))]; G={}
for i,p in enumerate(H):
    G.setdefault(ad(p),[]).append(i); p['P']=np.array(p['P'],float).reshape(-1,3); n=np.array(p['N'],float).reshape(-1,3); p['N']=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
S=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def nokta(a,n=20000):
    P=[];N=[]
    for i in G[a]: 
        I=np.array(H[i]['I']).reshape(-1,3); t=H[i]['P'][I]; al=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1); r=np.random.default_rng(2); q=r.choice(len(I),n//len(G[a]),p=al/al.sum()); u=r.dirichlet([1,1,1],len(q)); P.append((t[q]*u[:,:,None]).sum(1)); N.append((H[i]['N'][I[q]]*u[:,:,None]).sum(1))
    P,N=np.vstack(P),np.vstack(N); return P,N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def temas(P,N,digerleri,D):  # normal yönünde D mm içinde karşı kemik yüzü payı 0–1
    o=np.zeros(len(P))
    for a,d in digerleri:
        q,m=nokta(a); t=cKDTree(q); dd,j=t.query(P,k=40,distance_upper_bound=D+1.5); ok=np.isfinite(dd); j=np.where(ok,j,0); v=q[j]-P[:,None]; c=(v*N[:,None]).sum(2)/np.maximum(np.linalg.norm(v,axis=2),1e-6); kr=(m[j]*N[:,None]).sum(2); g=ok&(c>.72)&(kr<-.35); en=np.where(g,dd,99).min(1); o=np.maximum(o,1-S(en,(D if d is None else d)-.8,(D if d is None else d)+.8))
    return o
for y in('.r','.l'):
    plaf=None
    ids=G['Tibia'+y]; P=np.vstack([H[i]['P'] for i in ids]); N=np.vstack([H[i]['N'] for i in ids]); k=np.concatenate([K[i] for i in ids]); m=(P[:,1]<120)&(N[:,1]<-.8)&(k>.6); plaf=np.median(P[m,1])
    # inkisura fibularis: lif bağlı eklem; kıkırdak yalnız alt kenarda kalır. Medial plato ön bölümü yüzey biçiminden tamamlanır
    top=np.quantile(P[(N[:,1]>.85)&(P[:,1]>300),1],.5)
    for i in ids:
        p,n=H[i]['P'],H[i]['N']; l=H[i]['l']
        if p[:,1].min()<200: K[i]*=np.where(np.abs(n[:,0])>.3,1-S(p[:,1],plaf+2,plaf+4),1)*np.where(p[:,1]>plaf+7,0,1)
        else:
            x,yy,z=(p[:,0] if y=='.r' else -p[:,0]-0.0)/1000,p[:,1]/1000,p[:,2]/1000
            pl=S(n[:,1],.70,.86)*S(yy,.388,.393)*np.maximum(S(x,-.0685,-.0655)*S(z,.102,.097),S(x,-.0865,-.0895)*S(z,.098,.094)); print(y,l,'plato eklenen köşe',int(((pl>.5)&(K[i]<.5)).sum())); K[i]=np.maximum(K[i],pl)
    # lateral malleol: talusa bakan yüz (temas), plafondun üstü sindesmoz
    for i in G['Fibula'+y]:
        p,n=H[i]['P'],H[i]['N']
        if p[:,1].min()>200 or H[i]['k']!='malleol': K[i]*=S(p[:,1],250,260); continue
        t=temas(p,n,[('Talus'+y,None)],6.5)*(1-S(p[:,1],plaf-1,plaf+2)); K[i]=t; print(y,'lat malleol temas',(t>.5).mean().round(2),'y aralığı plafonda göre',(p[t>.5,1].min()-plaf).round(1),(p[t>.5,1].max()-plaf).round(1))
    i,=G['Patella'+y]; p=H[i]['P']; a,b=p[:,1].min(),p[:,1].max(); K[i]*=S(p[:,1],a+.21*(b-a),a+.28*(b-a))   # alt uç eklem dışı
    r=[i for i in G['Radius'+y] if H[i]['k']=='distal-radius'][0]; p,n=H[r]['P'],H[r]['N']; ek=np.median(p[(K[r]>.6)&(n[:,1]<-.7),1]); K[r]*=1-S(p[:,1],ek+7,ek+9)
    u=[i for i in G['Ulna'+y] if H[i]['k']=='distal-ulna'][0]; p,n=H[u]['P'],H[u]['N']; eu=np.median(p[(K[u]>.5)&(n[:,1]<-.7),1]); K[u]*=1-S(p[:,1],eu+7,eu+9); print(y,'radius/ulna eklem y',ek.round(1),eu.round(1))
    h=[i for i in G['Humerus'+y] if H[i]['k']=='distal-humerus'][0]; p,n=H[h]['P'],H[h]['N']; x=np.abs(p[:,0])   # kapitellum ile troklea arasındaki oluk: kıkırdak kesintisizdir
    ol=S(x,214,216)*S(x,230,228)*S(p[:,2],56.5,58.5)*S(p[:,1],1065,1062.5)*np.maximum(S(n[:,2],0,.25),S(-n[:,1],.2,.45)); print(y,'kapitellotroklear oluk',int(((ol>.5)&(K[h]<.5)).sum())); K[h]=np.maximum(K[h],ol)
    KP=[x+y for x in('Scaphoid bone','Lunate bone','Triquetrum bone','Pisiform bone','Trapezium bone','Trapezoid bone','Capitate bone','Hamate bone')]; MC=[f'{x} metacarpal bone'+y for x in('First','Second','Third','Fourth','Fifth')]
    for a in KP:
        i,=G[a]; p,n=H[i]['P'],H[i]['N']; t=temas(p,n,[(b,3.2) for b in KP+MC if b!=a]+[('Radius'+y,4.5),('Ulna'+y,9)],9); ap=S(np.abs(n[:,2]),.72,.9); once=(K[i]>.5).mean(); K[i]=np.maximum(t,K[i]*(1-ap)*(.35+.65*(t>.2)) if a[:3]=='Lun' else K[i]*(1-.9*(S(np.abs(n[:,2]),.82,.96) if a[:3]=='Sca' else ap))); print(a,'önce',once.round(2),'temas',(t>.5).mean().round(2),'sonra',(K[i]>.5).mean().round(2))
for i,p in enumerate(H):
    if K[i] is None: continue
    _,iv=np.unique(np.round(p['P']/.02).astype(int),axis=0,return_inverse=True); iv=iv.ravel(); c=np.bincount(iv); K[i]=puruz(np.bincount(iv,K[i])/c,iv[np.array(p['I']).reshape(-1,3)],1)[iv]
pickle.dump(K,open('K2.pkl','wb'))
