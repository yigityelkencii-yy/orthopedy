# Z-Anatomy'den boyun, sırt ve gövde duvarı: kemik, kas (malzeme bölmeli), sinir çizgileri. Kemik kemik oturtulur (rijit), kaslar ve eğriler kemiklerin kaymasını izler (RBF) -> z.pkl
import bpy,sys,os,pickle,re,numpy as np
B=os.path.dirname(os.path.abspath(__file__)); UST=os.environ.get('UST',os.path.dirname(B)); sys.path.insert(0,UST)
from esle import iskelet
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
bpy.ops.wm.open_mainfile(filepath=sys.argv[1],use_scripts=False,load_ui=False)
Z=np.load(os.environ.get('DON',os.path.join(UST,'don.npz'))); s,Rm,t0=float(Z['s']),Z['R'],Z['t']; don=lambda v:s*v@Rm.T+t0
def yer(ob,v): M=np.array(ob.matrix_world); v=v@M[:3,:3].T+M[:3,3]; return don(np.c_[v[:,0],v[:,2],-v[:,1]]*1000)
KAS=['Sternocleidomastoid muscle','Scalenus anterior muscle','Scalenus medius muscle','Scalenus posterior muscle','Longus colli muscle','Longus capitis muscle','Rectus posterior major capitis muscle','Rectus posterior minor capitis muscle','Obliquus superior capitis muscle','Obliquus inferior capitis muscle',
'Splenius capitis muscle','Splenius colli muscle','Iliocostalis colli muscle','Iliocostalis thoracis muscle','Iliocostalis lumborum muscle','Longissimus capitis muscle','Longissimus colli muscle','Longissimus thoracis muscle','Spinalis capitis muscle','Spinalis colli muscle','Spinalis thoracis muscle','Semispinalis colli muscle','Semispinalis thoracis muscle',
'Multifidus colli muscle','Multifidus thoracis muscle','Multifidus lumborum muscle','Rotatores','Serratus posterior superior muscle','Serratus posterior inferior muscle','Quadratus lumborum muscle',
'Rectus abdominis muscle','External abdominal oblique muscle','Internal abdominal oblique muscle','Transversus abdominis muscle','External intercostal muscles','Internal intercostal muscles','Diaphragm','Spinal dura','White matter of spinal cord','Linea alba']
P=iskelet(); O=lambda *r:np.concatenate([x[1] for q in r for x in P[q]])
OM=O(('_omurga','M')); GO=O(('_gogus','M')); KA=O(('_kafa','M'))
sira='First Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth Eleventh Twelfth'.split()
E=[('Atlas (C1)',OM),('Axis (C2)',OM)]+[('Vertebra C%d'%i,OM) for i in range(3,8)]+[('Vertebra T%d'%i,OM) for i in range(1,13)]+[('Vertebra L%d'%i,OM) for i in range(1,6)]+[('Sacrum',O(('sakrum','M'))),('Body of sternum',GO),('Manubrium of sternum',GO),('Occipital bone',KA)]
for y in 'rl': Y=y.upper(); E+=[(f'{o} rib.{y}',GO) for o in sira]+[('Temporal bone.'+y,KA),('Hip bone.'+y,O(('pelvis',Y),('asetabulum',Y))),('Clavicle.'+y,O(('klavikula',Y))),('Scapula.'+y,O(('skapula',Y)))]
def nok(ob): v=np.empty(len(ob.data.vertices)*3,np.float32); ob.data.vertices.foreach_get('co',v); return yer(ob,v.reshape(-1,3))
def rij(A,B,k=60):
    T=cKDTree(B); X=A.copy()
    for _ in range(k):
        d,i=T.query(X); q=d<np.quantile(d,.85); a,b=X[q],B[i[q]]; ca,cb=a.mean(0),b.mean(0); U,S_,Vt=np.linalg.svd((a-ca).T@(b-cb)); G=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]); r=Vt.T@G@U.T; X=(X-ca)@r.T+cb
    return X
rng=np.random.default_rng(3); A=[];D=[];BN={}
for n,b in E:
    ob=bpy.data.objects.get(n)
    if ob is None: print('yok',n); continue
    a=nok(ob); lo,hi=a.min(0)-12,a.max(0)+12; b=b[((b>lo)&(b<hi)).all(1)]
    if len(b)<40: print('hedef az',n,len(b)); continue
    d0=cKDTree(b).query(a)[0]; x=rij(a,b); T=cKDTree(b); d1,j=T.query(x); ok=d1<4; i=rng.choice(np.where(ok)[0],min(ok.sum(),160),False); A.append(a[i]); D.append(x[i]-a[i]); BN[n]=(x,)
    print(n,'ham %.1f -> %.1f (p95 %.1f)'%(np.median(d0),np.median(d1),np.quantile(d1,.95)),'kayma',np.round((x-a).mean(0),1))
A=np.concatenate(A); D=np.concatenate(D); _,u=np.unique(np.round(A,1),axis=0,return_index=True); W=RBFInterpolator(A[u],D[u],neighbors=60,smoothing=60.,kernel='thin_plate_spline'); print('kayma med %.1f en çok %.1f'%(np.median(np.linalg.norm(D,axis=1)),np.linalg.norm(D,axis=1).max()))
K={};S={}
for n in KAS:
    for e in ('.r','.l',''):
        ob=bpy.data.objects.get(n+e)
        if ob is None: continue
        me=ob.data; v=nok(ob); v=v+W(v); me.calc_loop_triangles(); f=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',f); mt=np.empty(len(me.loop_triangles),np.int32); me.loop_triangles.foreach_get('material_index',mt)
        K[n+(e or '.m')]=(v,f.reshape(-1,3),mt,[x.name if x else None for x in me.materials])
for ob in bpy.data.objects:
    if ob.type=='CURVE' and re.search(r'cauda equina|root of spinal|roots of brach|intercostal nerve|sympathetic|vagus|vertebral artery|common carotid|occipital artery',ob.name,re.I):
        L=[]
        for sp in ob.data.splines:
            p=[list(q.co)[:3] for q in (sp.bezier_points if sp.type=='BEZIER' else sp.points)]
            if len(p)>1: q=yer(ob,np.array(p)); L.append(q+W(q))
        if L: S[ob.name]=(L,ob.data.bevel_depth*1000)
pickle.dump((K,S,BN),open('z.pkl','wb'))
for a,(v,f,m,mt) in K.items():
    if not a.endswith('.l'): print(a,len(v),len(f),mt,np.bincount(m).tolist(),v.min(0).round(),v.max(0).round())
for a,(l,r) in S.items(): print(a,len(l),'%.2f'%r)
