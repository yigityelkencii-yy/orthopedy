# Z-Anatomy'den sağ üst ve alt ekstremite damar merkez çizgileri. Kemikler tek tek (rijit) atlasa oturtulur, eğriler kemiklerin kaymasını izler (RBF) -> z.pkl
# python3 cek.py <Startup.blend> <çıktı klasörü>
import bpy,sys,os,pickle,re,numpy as np
B=os.path.dirname(os.path.abspath(__file__)); UST=os.path.dirname(B); sys.path.insert(0,UST)
from esle import iskelet
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
bpy.ops.wm.open_mainfile(filepath=sys.argv[1],use_scripts=False,load_ui=False)
Z=np.load(UST+'/don.npz'); s,Rm,t0=float(Z['s']),Z['R'],Z['t']; don=lambda v:s*v@Rm.T+t0
def yer(ob,v): M=np.array(ob.matrix_world); v=v@M[:3,:3].T+M[:3,3]; return don(np.c_[v[:,0],v[:,2],-v[:,1]]*1000)
def nok(ob): v=np.empty(len(ob.data.vertices)*3,np.float32); ob.data.vertices.foreach_get('co',v); return yer(ob,v.reshape(-1,3))
P=iskelet(); par=lambda l:np.concatenate([x[1] for r in l for x in P[(r,'R')]])
def rij(A,B,k=60):
    T=cKDTree(B); X=A.copy()
    for _ in range(k):
        d,i=T.query(X); q=d<=np.quantile(d,.85); a,b=X[q],B[i[q]]; ca,cb=a.mean(0),b.mean(0); U,S_,Vt=np.linalg.svd((a-ca).T@(b-cb)); G=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]); r=Vt.T@G@U.T; X=(X-ca)@r.T+cb
    return X
O=['First','Second','Third','Fourth','Fifth']; o_=[x.lower() for x in O]
UZUN={'Scapula':['skapula'],'Clavicle':['klavikula'],'Humerus':['proksimal-humerus','humerus-saft','distal-humerus'],'Radius':['radius-basi','radius-saft','distal-radius'],'Ulna':['olekranon','ulna-saft','distal-ulna'],
 'Hip bone':['pelvis','asetabulum'],'Femur':['femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur'],'Tibia':['tibia-plato','tibia-saft','distal-tibia','malleol/0'],'Fibula':['fibula','malleol/1'],'Patella':['patella'],'Talus':['talus'],'Calcaneus':['kalkaneus'],'Scaphoid bone':['skafoid']}
KUCUK=[x+' metacarpal bone' for x in O]+[f'{p} phalanx of {x} finger of hand' for p in('Proximal','Middle','Distal') for x in o_ if (p,x)!=('Middle','first')]+['Lunate bone','Triquetrum bone','Pisiform bone','Trapezium bone','Trapezoid bone','Capitate bone','Hamate bone']
AYAK=['Navicular bone','Medial cuneiform bone','Intermediate cuneiform bone','Lateral cuneiform bone','Cuboid bone']+[x+' metatarsal bone' for x in O]+[f'{p} phalanx of {x} toe' for p in('Proximal','Middle','Distal') for x in o_]+[f'{p} phalanx of {x} finger of foot' for p in('Proximal','Middle','Distal') for x in o_]
el=[x[1] for r in('karpal','metakarp','el-falanks') for x in P[(r,'R')]]; ay=[x[1] for r in('orta-ayak','metatars','ayak-falanks') for x in P[(r,'R')]]
def hed(l):
    o=[]
    for r in l:
        r,_,i=r.partition('/'); q=P[(r,'R')]; o+=[q[int(i)][1]] if i else [x[1] for x in q]
    return np.concatenate(o)
A=[];D=[];rng=np.random.default_rng(3)
def isle(n,b,secim=None):
    ob=bpy.data.objects.get(n+'.r')
    if ob is None: return print('yok',n) if n not in AYAK else None
    a=nok(ob)
    if b is None: b=min(secim,key=lambda q:np.linalg.norm(q.mean(0)-a.mean(0)))
    x=rij(a,b) if n!='Patella' else a; d0=cKDTree(b).query(a)[0]; d1,j=cKDTree(b).query(x); ok=np.where(d1<4)[0]; i=rng.choice(ok,min(len(ok),240 if n in UZUN and len(a)>600 else 80),False); A.append(a[i]); D.append(b[j[i]]-a[i]); print(n,'ham %.1f -> %.1f (p95 %.1f)'%(np.median(d0),np.median(d1),np.quantile(d1,.95)),'kayma',np.round(np.median(x-a,axis=0),1))
for n,l in UZUN.items(): isle(n,hed(l))
for n in KUCUK: isle(n,None,el)
for n in AYAK: isle(n,None,ay)
A=np.concatenate(A);D=np.concatenate(D); _,u=np.unique(np.round(A,1),axis=0,return_index=True); W=RBFInterpolator(A[u],D[u],neighbors=60,smoothing=40.,kernel='thin_plate_spline')
S={}
for ob in bpy.data.objects:
    if ob.type=='CURVE' and re.search('arter|vein|arch|trunk|aorta',ob.name,re.I) and not ob.name.endswith('.l'):
        L=[]
        for sp in ob.data.splines:
            p=[list(q.co)[:3] for q in(sp.bezier_points if sp.type=='BEZIER' else sp.points)]
            if len(p)>1: q=yer(ob,np.array(p,float)); L.append(q+W(q) if q[:,1].max()<1420 else q)
        if L: S[ob.name]=L
pickle.dump(S,open(os.path.join(sys.argv[2],'z.pkl'),'wb')); print(len(S))
