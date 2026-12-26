import json,pickle,re,numpy as np,sys
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
H=json.load(open('ham.json')); B,A=pickle.load(open('zb.pkl','rb'))
SY={'1':'First','2':'Second','3':'Third','4':'Fourth','5':'Fifth'}; sy=lambda x:SY[x]; EL={'Başparmak':'first','İşaret parmağı':'second','Orta parmak':'third','Yüzük parmağı':'fourth','Serçe parmak':'fifth'}; FL={'proksimal':'Proximal','orta':'Middle','distal':'Distal'}
KR={'Trapezoid':'Trapezoid bone','Skafoid':'Scaphoid bone','Lunat':'Lunate bone','Trikuetrum':'Triquetrum bone','Pisiform':'Pisiform bone','Trapezium':'Trapezium bone','Kapitat':'Capitate bone','Hamat':'Hamate bone','Naviküler':'Navicular bone','Medial küneiform':'Medial cuneiform bone','İntermediate küneiform':'Intermediate cuneiform bone','Lateral küneiform':'Lateral cuneiform bone','Küboid':'Cuboid bone'}
RG={'klavikula':'Clavicle','skapula':'Scapula','proksimal-humerus':'Humerus','humerus-saft':'Humerus','distal-humerus':'Humerus','radius-basi':'Radius','radius-saft':'Radius','distal-radius':'Radius','olekranon':'Ulna','ulna-saft':'Ulna','distal-ulna':'Ulna','tibia-plato':'Tibia','tibia-saft':'Tibia','distal-tibia':'Tibia','fibula':'Fibula','talus':'Talus','patella':'Patella','kalkaneus':'Calcaneus','femur-basi':'Femur','femur-boynu':'Femur','intertrokanterik':'Femur','subtrokanterik':'Femur','femur-saft':'Femur','distal-femur':'Femur','asetabulum':'Hip bone','pelvis':'Hip bone'}
def ad(p):
    k,l,y=p['k'],p['l'],{'R':'.r','L':'.l'}.get(p['s'],'')
    if k=='sakrum': return 'Sacrum'
    if k=='malleol': return ('Tibia' if l.startswith('Medial') else 'Fibula')+y
    if k in RG: return RG[k]+y
    if l in KR: return KR[l]+y
    m=re.match(r'(\d)\. (metakarp|metatars)',l)
    if m: return sy(m[1])+(' metacarpal bone' if m[2]=='metakarp' else ' metatarsal bone')+y
    m=re.match(r'(.+?) (proksimal|orta|distal) falanks',l)
    if m and k=='el-falanks': return f'{FL[m[2]]} phalanx of {EL[m[1]]} finger of hand'+y
    m=re.match(r'(\d)\. parmak.*?(proksimal|orta|distal) falanks',l)
    if m and k=='ayak-falanks': return f'{FL[m[2]]} phalanx of {sy(m[1]).lower()} finger of foot'+y
    if k=='_omurga': return 'OMURGA'
OM=['Atlas (C1)','Axis (C2)']+[f'Vertebra {a}{i}' for a,r in (('C',range(3,8)),('T',range(1,13)),('L',range(1,6))) for i in r]
def ornek(v,f,m,mt,n):
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]
    if np.einsum('ij,ij->i',a-v.mean(0),np.cross(b-v.mean(0),c-v.mean(0))).sum()<0: b,c=c,b
    N=np.cross(b-a,c-a); al=np.linalg.norm(N,axis=1); r=np.random.default_rng(3); i=r.choice(len(f),n,p=al/al.sum()); u=r.random((n,2)); k=u.sum(1)>1; u[k]=1-u[k]; kk=np.array([x=='Cartilage' for x in mt]+[False]*9)[m[i]]
    return a[i]+(b[i]-a[i])*u[:,:1]+(c[i]-a[i])*u[:,1:],(N/np.maximum(al,1e-12)[:,None])[i],kk
def icp(src,sn,dst,dn,it=40):   # benzerlik: src(Z) → dst(atlas)
    t=cKDTree(dst); p=src.copy(); n=sn.copy()
    for _ in range(it):
        d,j=t.query(p); k=(d<max(.8,np.quantile(d,.8)))&((n*dn[j]).sum(1)>.4); x,y=p[k],dst[j[k]]; cx,cy=x.mean(0),y.mean(0); U,S,V=np.linalg.svd((x-cx).T@(y-cy)); E=np.diag([1,1,np.sign(np.linalg.det(V.T@U.T))]); R=V.T@E@U.T; s=np.clip((S*np.diag(E)).sum()/((x-cx)**2).sum(),.9,1.1); p=(p-cx)@R.T*s+cy; n=n@R.T
    return p,n,t.query(p)[0]
def puruz(x,I,n):
    N=len(x); a=np.r_[I[:,0],I[:,1],I[:,2],I[:,1],I[:,2],I[:,0]]; b=np.r_[I[:,1],I[:,2],I[:,0],I[:,0],I[:,1],I[:,2]]; M=coo_matrix((np.ones(len(a)),(a,b)),shape=(N,N)).tocsr(); M.data[:]=1; d=np.maximum(np.asarray(M.sum(1)).ravel(),1)
    for _ in range(n): x=.5*x+.5*(M@x)/d
    return x
G={}
for i,p in enumerate(H):
    a=ad(p)
    if a: G.setdefault(a,[]).append(i)
K=[None]*len(H)
def isle(a,ids):
    for i in ids:
        for x in('P','N'): 
            if not isinstance(H[i][x],np.ndarray): H[i][x]=np.array(H[i][x],float).reshape(-1,3)
    P=np.vstack([H[i]['P'] for i in ids]); N=np.vstack([H[i]['N'] for i in ids]); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); I=[];o=0
    for i in ids: I.append(np.array(H[i]['I']).reshape(-1,3)+o); o+=len(H[i]['P'])
    I=np.vstack(I); r=np.random.default_rng(1); tri=P[I]; al=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1); w=al/al.sum(); q=r.choice(len(I),40000,p=w); u=r.dirichlet([1,1,1],40000); DP=(tri[q]*u[:,:,None]).sum(1); DN=(N[I[q]]*u[:,:,None]).sum(1); DN/=np.maximum(np.linalg.norm(DN,axis=1,keepdims=True),1e-9)
    if a=='OMURGA': S=[ornek(*B[x],4000) for x in OM]; S=[np.concatenate(x) for x in zip(*S)]; p,n,kk=S; d=cKDTree(DP).query(p)[0]
    else:
        p,n,kk=ornek(*B[a],30000 if len(P)>1200 else 9000); p0=p; p,n,d=icp(p,n,DP,DN)
    t=cKDTree(p); d2,j=t.query(P,k=24); ok=((n[j]*N[:,None]).sum(2)>.25); w=ok/(d2+.4)**2; s=w.sum(1); x=np.where(s>0,(w*kk[j]).sum(1)/np.maximum(s,1e-9),0)
    # aynı yerdeki köşeleri kaynakla (parça sınırı ve dikişler), sonra yumuşat
    _,iv=np.unique(np.round(P/.02).astype(int),axis=0,return_inverse=True); iv=iv.ravel(); c=np.bincount(iv); y=np.bincount(iv,x)/c; y=puruz(y,iv[I],2); x=y[iv]
    o=0
    for i in ids: m=len(H[i]['P']); K[i]=x[o:o+m]; o+=m
    print(f'{a:42s} uyum med {np.median(d):.2f} p95 {np.quantile(d,.95):.2f} mm · kıkırdak alan modelde %{100*kk.mean():.0f} atlasta %{100*(al*(x[I].mean(1)>.5)).sum()/al.sum():.0f}',flush=True)
if __name__=='__main__':
    eks=[a for a in G if a!='OMURGA' and a not in B]; print('eksik',eks,[ (H[i]['k'],H[i]['l']) for i in range(len(H)) if not ad(H[i])])
    from concurrent.futures import ThreadPoolExecutor
    for a,ids in G.items():
        if a not in eks: isle(a,ids)
    pickle.dump(K,open('K.pkl','wb'))
