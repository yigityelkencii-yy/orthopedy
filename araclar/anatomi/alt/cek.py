# Z-Anatomy'den alt ekstremite: kemik, kas (malzeme bölmeli), sinir ve damar merkez çizgileri. Kemik kemik oturtulur (rijit), kaslar ve eğriler kemiklerin kaymasını izler (RBF) -> z.pkl
import bpy,sys,os,pickle,re,numpy as np
B=os.path.dirname(os.path.abspath(__file__)); UST=os.environ.get('UST',os.path.dirname(B)); sys.path.insert(0,UST)
from esle import iskelet
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
bpy.ops.wm.open_mainfile(filepath=sys.argv[1],use_scripts=False,load_ui=False)
Z=np.load(os.environ.get('DON',os.path.join(UST,'don.npz'))); s,Rm,t0=float(Z['s']),Z['R'],Z['t']; don=lambda v:s*v@Rm.T+t0
def yer(ob,v): M=np.array(ob.matrix_world); v=v@M[:3,:3].T+M[:3,3]; return don(np.c_[v[:,0],v[:,2],-v[:,1]]*1000)
KAS=['Psoas major','Iliacus muscle','Tensor fasciae latae','Iliotibial tract','Gluteus maximus muscle','Gluteus medius muscle','Gluteus minimus muscle','Piriformis muscle','Superior gemellus muscle','Obturator internus','Inferior gemellus muscle','Quadratus femoris muscle','Obturator externus',
'Sartorius muscle','Rectus femoris muscle','Vastus lateralis muscle','Vastus intermedius muscle','Vastus medialis muscle','Pectineus muscle','Adductor longus','Adductor brevis','Adductor magnus','(Adductor minimus)','Gracilis muscle','Semitendinosus muscle','Semimembranosus muscle','Long head of biceps femoris','Short head of biceps femoris',
'Tibialis anterior muscle','Extensor hallucis longus','Extensor digitorum longus','Tendon of extensor digitorum longus','Fibularis tertius muscle','Fibularis longus muscle','Fibularis brevis muscle','Lateral head of gastrocnemius','Medial head of gastrocnemius','Calcaneal tendon','Soleus muscle','Plantaris muscle','Popliteus muscle','Flexor hallucis longus','Flexor digitorum longus','Tibialis posterior muscle',
'Abductor hallucis','Flexor digitorum brevis','Abductor digiti minimi of foot','Quadratus plantae muscle','Lumbrical muscles of foot','Medial head of flexor hallucis brevis','Lateral head of flexor hallucis brevis','Oblique head of adductor hallucis','Transverse head of adductor hallucis','Flexor digiti minimi of foot','Plantar interossei muscles','Dorsal interossei muscles of foot','Extensor hallucis brevis','Extensor digitorum brevis','Inguinal ligament','Obturator membrane']
P=iskelet(); E={'Hip bone':['pelvis','asetabulum'],'Femur':['femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur'],'Tibia':['tibia-plato','tibia-saft','distal-tibia','malleol/0'],'Fibula':['fibula','malleol/1'],'Patella':['patella'],'Talus':['talus'],'Calcaneus':['kalkaneus'],
 'Navicular bone':['orta-ayak/0'],'Medial cuneiform bone':['orta-ayak/1'],'Intermediate cuneiform bone':['orta-ayak/2'],'Lateral cuneiform bone':['orta-ayak/3'],'Cuboid bone':['orta-ayak/4']}
def hed(l,y):
    o=[]
    for r in l:
        r,_,i=r.partition('/'); q=P[(r,y)]
        if i=='' : o+=[x[1] for x in q]
        elif r=='orta-ayak': return None
        else: o.append(q[int(i)][1])
    return np.concatenate(o)
def nok(ob): v=np.empty(len(ob.data.vertices)*3,np.float32); ob.data.vertices.foreach_get('co',v); return yer(ob,v.reshape(-1,3))
def rij(A,B,k=60):
    T=cKDTree(B); X=A.copy(); Ro=np.eye(3); to=np.zeros(3)
    for _ in range(k):
        d,i=T.query(X); q=d<np.quantile(d,.85); a,b=X[q],B[i[q]]; ca,cb=a.mean(0),b.mean(0); U,S_,Vt=np.linalg.svd((a-ca).T@(b-cb)); G=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]); r=Vt.T@G@U.T; X=(X-ca)@r.T+cb
    return X
K={};S={};BN={}; rng=np.random.default_rng(3)
for yan in 'rl':
    Y=yan.upper(); A=[];D=[]; ay=np.concatenate([x[1] for x in P[('orta-ayak',Y)]+P[('metatars',Y)]+P[('ayak-falanks',Y)]])
    for n,l in list(E.items())+[(f'{o} metatarsal bone',None) for o in ('First','Second','Third','Fourth','Fifth')]:
        ob=bpy.data.objects.get(n+'.'+yan)
        if ob is None: print('yok',n); continue
        a=nok(ob); b=hed(l,Y) if l else None
        if b is None: b=ay[(np.abs(ay-a.mean(0))<np.ptp(a,0)/2+9).all(1)]
        d0=cKDTree(b).query(a)[0]; x=rij(a,b) if n not in('Patella',) else a; T=cKDTree(b); d1,j=T.query(x); ok=d1<4; i=rng.choice(np.where(ok)[0],min(ok.sum(),260 if len(a)>800 else 90),False); A.append(a[i]); D.append(b[j[i]]-a[i]); print(yan,n,'ham %.1f -> %.1f (p95 %.1f)'%(np.median(d0),np.median(d1),np.quantile(d1,.95)))
        BN[n+'.'+yan]=(x,)
    m=1 if Y=='R' else -1
    for n in ('Sacrum','Vertebra L1','Vertebra L2','Vertebra L3','Vertebra L4','Vertebra L5','Vertebra T12'):
        a=nok(bpy.data.objects[n]); b=np.concatenate([x[1] for x in (P[('sakrum','M')] if n=='Sacrum' else P[('_omurga','M')] if ('_omurga','M') in P else P[('_gogus','M')])]); x=rij(a,b[(b[:,1]>a[:,1].min()-15)&(b[:,1]<a[:,1].max()+15)]); d,j=cKDTree(b).query(x); i=rng.choice(np.where(d<5)[0],120,False); A.append(a[i]); D.append(b[j[i]]-a[i]); print(n,'%.1f'%np.median(d))
    A=np.concatenate(A); D=np.concatenate(D); _,u=np.unique(np.round(A,1),axis=0,return_index=True); W=RBFInterpolator(A[u],D[u],neighbors=60,smoothing=60.,kernel='thin_plate_spline'); print(yan,'kayma med %.1f en çok %.1f'%(np.median(np.linalg.norm(D,axis=1)),np.linalg.norm(D,axis=1).max()))
    for n in KAS:
        ob=bpy.data.objects.get(n+'.'+yan)
        if ob is None: print('yok',n,yan); continue
        me=ob.data; v=nok(ob); v=v+W(v); me.calc_loop_triangles(); f=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',f); mt=np.empty(len(me.loop_triangles),np.int32); me.loop_triangles.foreach_get('material_index',mt)
        K[n+'.'+yan]=(v,f.reshape(-1,3),mt,[x.name if x else None for x in me.materials])
    for ob in bpy.data.objects:
        if ob.type=='CURVE' and ob.name.endswith('.'+yan) and re.search('nerve|plexus|femoral artery|popliteal|tibial artery|spinal|saphen',ob.name,re.I):
            L=[]
            for sp in ob.data.splines:
                p=[list(q.co)[:3] for q in (sp.bezier_points if sp.type=='BEZIER' else sp.points)]
                if len(p)>1: q=yer(ob,np.array(p)); L.append(q+W(q) if q[:,1].min()<1150 else q)
            if L: S[ob.name]=(L,ob.data.bevel_depth*1000)
pickle.dump((K,S,BN),open('z.pkl','wb'))
for a,(v,f,m,mt) in K.items():
    if a.endswith('.r'): print(a,len(v),len(f),mt,np.bincount(m).tolist())
