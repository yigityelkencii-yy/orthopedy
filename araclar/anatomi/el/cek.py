# Z-Anatomy'den el: kemik kemik oturtma (rijit), kas ve eğriler kemik kaymasını izler (RBF) -> z.pkl.  python3 cek.py Startup.blend
import bpy,sys,os,pickle,re,numpy as np
B=os.path.dirname(os.path.abspath(__file__)); UST=os.environ.get('UST',os.path.dirname(B)); sys.path.insert(0,UST)
from esle import iskelet
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
bpy.ops.wm.open_mainfile(filepath=sys.argv[1],use_scripts=False,load_ui=False)
Z=np.load(os.environ.get('DON',os.path.join(UST,'don.npz'))); s,Rm,t0=float(Z['s']),Z['R'],Z['t']; don=lambda v:s*v@Rm.T+t0
def yer(ob,v): M=np.array(ob.matrix_world); v=v@M[:3,:3].T+M[:3,3]; return don(np.c_[v[:,0],v[:,2],-v[:,1]]*1000)
def nok(ob): v=np.empty(len(ob.data.vertices)*3,np.float32); ob.data.vertices.foreach_get('co',v); return yer(ob,v.reshape(-1,3))
KAS=['Abductor pollicis brevis','Superficial head of flexor pollicis brevis','Deep head of flexor pollicis brevis','Opponens pollicis muscle','Oblique head of adductor pollicis','Transverse head of adductor pollicis','Abductor digiti minimi of hand','Flexor digiti minimi of hand','Opponens digiti minimi muscle of hand','Lumbrical muscles of hand','Dorsal interossei muscles of hand','Palmar interossei muscles',
'Flexor digitorum profundus','Flexor pollicis longus','Humero-ulnar head of flexor digitorum superficialis','Extensor digitorum','Extensor pollicis longus','Extensor pollicis brevis','Abductor pollicis longus','Flexor retinaculum of wrist','Palmar aponeurosis','Palmaris longus muscle','Extensor indicis','Extensor digiti minimi','Flexor carpi radialis','Deep transverse metacarpal ligament']
O=['First','Second','Third','Fourth','Fifth']; o_=[x.lower() for x in O]
E={O[i]+' metacarpal bone':('metakarp',i) for i in range(5)}; E.update({f'Proximal phalanx of {o_[i]} finger of hand':('el-falanks',i) for i in range(5)}); E.update({f'Middle phalanx of {o_[i]} finger of hand':('el-falanks',4+i) for i in range(1,5)}); E.update({f'Distal phalanx of {o_[i]} finger of hand':('el-falanks',9+i) for i in range(5)}); E['Scaphoid bone']=('skafoid',0)
CARP=['Lunate bone','Triquetrum bone','Pisiform bone','Trapezium bone','Trapezoid bone','Capitate bone','Hamate bone']
P=iskelet()
def rij(A,B,k=60):
    T=cKDTree(B); X=A.copy()
    X=X+np.median(B,0)-np.median(X,0) if np.linalg.norm(B.mean(0)-X.mean(0))>6 else X
    for _ in range(k):
        d,i=T.query(X); q=d<=np.quantile(d,.85); a,b=X[q],B[i[q]]; ca,cb=a.mean(0),b.mean(0); U,S_,Vt=np.linalg.svd((a-ca).T@(b-cb)); G=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]); r=Vt.T@G@U.T; X=(X-ca)@r.T+cb
    return X
K={};S={};BN={};rng=np.random.default_rng(3)
if __name__=='__main__':
  for yan in 'rl':
    Y=yan.upper(); A=[];D=[]; FA=[x[1] for x in P[('el-falanks',Y)]]; MK=[x[1] for x in P[('metakarp',Y)]]; print(yan,'falanks',len(FA),'karpal',len(P[('karpal',Y)]))
    kal=list(range(len(P[('karpal',Y)])))
    for n in list(E)+CARP+['Radius','Ulna']:
        ob=bpy.data.objects.get(n+'.'+yan); a=nok(ob)
        if n in('Radius','Ulna'):
            b=np.concatenate([x[1] for r in (['distal-radius','radius-saft'] if n=='Radius' else ['distal-ulna','ulna-saft']) for x in P[(r,Y)]]); a=a[a[:,1]<900]; b=b[b[:,1]<910]
        elif n in E:
            r,i=E[n]; l=[x[1] for x in P[(r,Y)]]; b=min(l,key=lambda q:np.linalg.norm(q.mean(0)-a.mean(0)))   # sol listede sıra farklı olabilir
        else:
            l=[P[('karpal',Y)][i][1] for i in kal]; j=int(np.argmin([np.linalg.norm(q.mean(0)-a.mean(0)) for q in l])); b=l[j]
        x=rij(a,b); d1,j=cKDTree(b).query(x); d0=cKDTree(b).query(a)[0]; ok=np.where(d1<3)[0]; i=rng.choice(ok,min(len(ok),120),False); A.append(a[i]); D.append(x[i]-a[i]); BN[n+'.'+yan]=(x,)
        print('  ',n,'kayma %.1f'%np.median(np.linalg.norm(x-a,axis=1)),'önce %.1f sonra %.1f (%%90 %.1f)'%(np.median(d0),np.median(d1),np.quantile(d1,.9)),'boy',np.round(np.ptp(a,0),0),np.round(np.ptp(b,0),0))
    A=np.concatenate(A); D=np.concatenate(D); _,u=np.unique(np.round(A,1),axis=0,return_index=True); W=RBFInterpolator(A[u],D[u],neighbors=50,smoothing=15.,kernel='thin_plate_spline')
    for n in KAS:
        ob=bpy.data.objects.get(n+'.'+yan)
        if ob is None: print('yok',n,yan); continue
        me=ob.data; v=nok(ob); w=np.clip((900-v[:,1])/40,0,1)[:,None]; v=v+W(v)*w; me.calc_loop_triangles(); f=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',f); mt=np.empty(len(me.loop_triangles),np.int32); me.loop_triangles.foreach_get('material_index',mt)
        K[n+'.'+yan]=(v,f.reshape(-1,3),mt,[x.name if x else None for x in me.materials])
    for ob in bpy.data.objects:
        if ob.type=='CURVE' and ob.name.endswith('.'+yan) and re.search('nerve|palmar|digital|adial artery|lnar artery',ob.name,re.I) and not re.search('foot|toe|plantar|fibular',ob.name,re.I):
            L=[]
            for sp in ob.data.splines:
                p=[list(q.co)[:3] for q in (sp.bezier_points if sp.type=='BEZIER' else sp.points)]
                if len(p)>1:
                    q=yer(ob,np.array(p))
                    if q[:,1].min()<900 and abs(q[:,0]).mean()>150: L.append(q+W(q)*np.clip((900-q[:,1])/40,0,1)[:,None])
            if L: S[ob.name]=(L,ob.data.bevel_depth*1000)
  pickle.dump((K,S,BN),open('z.pkl','wb'))
  for a,(v,f,m,mt) in K.items():
    if a.endswith('.r'): print(a,len(v),len(f),mt,np.bincount(m).tolist(),np.round(v.min(0)),np.round(v.max(0)))
  print({k:len(v[0]) for k,v in S.items() if k.endswith('.r')})
