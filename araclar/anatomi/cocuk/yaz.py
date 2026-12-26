# parca.pkl -> depo/veri/cocuk-iskelet.js
import sys,os,json,pickle,base64,re; B=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[B,os.path.dirname(B)]
import kaspis; from kaspis import sirala,vk
from esle import iskelet,R
import numpy as np
from scipy.spatial import cKDTree
H=pickle.load(open('parca.pkl','rb'))
# erişkin gölgesi (AO) en yakın köşeden alınır
t=open(R+'veri/iskelet.js',encoding='utf8').read(); D=json.loads(t[t.index('{'):t.rindex('}')+1]); g=open(R+'veri/iskelet-golge.js',encoding='utf8').read(); g=base64.b64decode(re.search(r'"([A-Za-z0-9+/=]{200,})"',g).group(1)); B=base64.b64decode(D['b64']); o=0; V=[]
for p in D['parts']: V.append(np.frombuffer(B,np.uint16,p['nv']*3,p['po']).reshape(-1,3)/65535*D['ext']+np.array(D['min']))
AV=np.concatenate(V); AG=np.frombuffer(g,np.uint8)[:len(AV)]; print(len(AV),len(g)); AT=cKDTree(AV)
def keskin(v,f,aci=60): # keskin kenarda köşeyi ayır
    u,inv=np.unique(np.round(v,2),axis=0,return_inverse=True); f=inv.ravel()[f]; ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]); f=f[ok]; v=u
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); a=np.linalg.norm(n,axis=1); n=n/np.maximum(a,1e-9)[:,None]; c=np.cos(np.radians(aci)); kom=[[] for _ in v]; [kom[i].append((t,k)) for t,x in enumerate(f.tolist()) for k,i in enumerate(x)]
    F=f.copy(); W=list(map(tuple,v)); es=list(range(len(v)))
    for i,L in enumerate(kom):
        G=[]
        for t,k in L:
            for q in G:
                if n[t]@q[0]>c*np.linalg.norm(q[0]): q[0]=q[0]+n[t]*max(a[t],.02); q[1].append((t,k)); break
            else: G.append([n[t]*max(a[t],.02),[(t,k)]])
        for q in G[1:]:
            j=len(W); W.append(W[i])
            for t,k in q[1]: F[t,k]=j
    return np.array(W),F
def paket(v,f,adim=.08,**ek):
    f,_=sirala(f); yeni=-np.ones(len(v),int); k=0; s=[]
    for i in f.ravel():
        if yeni[i]<0: yeni[i]=k; k+=1; s.append(i)
    v=v[s]; f=yeni[f]; mn=v.min(0); q=np.round((v-mn)/adim).astype(int); I=[];Dl=[];gor=-1
    for t in f.tolist():
        for i in t:
            if i>gor: o=[x for x in t if x<=gor]; p=np.floor(q[o].sum(0)/len(o)+.5).astype(int) if o else (q[gor] if gor>=0 else np.zeros(3,int)); Dl.append(q[i]-p); gor=i; I.append(0)
            else: I.append(gor+1-i)
    d,j=AT.query(v); ao=np.where(d<1.2,AG[j],170).astype(int); b=vk(I)+vk(np.array(Dl).T)
    x=ek.pop('sp',None); b+=bytes(((ao>>4)[::2]<<4|np.r_[ao>>4,0][1::2][:len(ao[::2])]).astype(np.uint8).tolist()) # 4 bit gölge
    if x is not None: b+=bytes(np.clip(np.round(x[s]*255),0,255).astype(np.uint8).tolist())
    return {**ek,'nv':len(v),'nf':len(f),'mn':np.round(mn,2).tolist(),'ad':adim,'b':base64.b64encode(b).decode()}
REG={'humerus':['proksimal-humerus','humerus-saft','distal-humerus'],'radius':['radius-basi','radius-saft','distal-radius'],'ulna':['olekranon','ulna-saft','distal-ulna'],'femur':['femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur'],'tibia':['tibia-plato','tibia-saft','distal-tibia','malleol'],'fibula':['fibula','malleol'],'pelvis':['pelvis','asetabulum'],'iskiopubis':['pelvis','asetabulum'],'kalkaneus':['kalkaneus'],'skapula':['skapula']}
AD={'pelvis':'İlium','iskiopubis':'İskium ve pubis','humerus':'Humerus','radius':'Radius','ulna':'Ulna','femur':'Femur','tibia':'Tibia','fibula':'Fibula','kalkaneus':'Kalkaneus','skapula':'Skapula'}
A=json.loads('[]'); P=iskelet(); L=[]
for s in 'RL':
    O,bones=H[s]
    for b,(v,f) in bones.items():
        r,_,j=b.partition('/'); v,f=keskin(v,f); L.append(paket(v,f,s=s,t='kemik',k=r if j else '',kem=b,isim=P[(r,s)][int(j)][0] if j else AD[b],r=[r] if j else REG[b]))
    for o in O:
        if o['tur']=='risser': v,f,sp=o['v'],o['f'],o['sp']
        elif 'sp' in o: v,f,sp=o['v'],o['f'],o['sp']
        else: (v,f),sp=keskin(o['v'],o['f']),None
        L.append(paket(v,f,s=s,t=o['tur'],k=o['k'],kem=o['b'],kod=o['kod'],isim=o['ad'],r=[o['k']],**({'sp':sp} if sp is not None else {})))
print(len(L),sum(p['nv'] for p in L),sum(p['nf'] for p in L))
bas='/* 12–13 yaş için şematik çocuk iskeleti: erişkin kemikler (BodyParts3D) büyüme plaklarından ayrılmıştır. Üreten: araclar/anatomi/cocuk/ (oku: OKU.md). Açan: js/cocuk.js */\n'
t=bas+'window.COCUK_ISKELET='+json.dumps(L,ensure_ascii=False,separators=(',',':'))+';\n'; open(R+'veri/cocuk-iskelet.js','w').write(t); print(len(t))
