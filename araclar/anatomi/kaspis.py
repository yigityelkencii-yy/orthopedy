# Z-Anatomy kasları -> sadeleştirilmiş, sıkıştırılmış ağ. python3 kaspis.py > kas.json parçaları
from ort import *
import sys,json,heapq
UC=1500
def sade_(n,yan,hedef):
    v,f,m,mt=K[n+'.'+yan]; m=np.minimum(m,1); me=bpy.data.meshes.new('q'); me.from_pydata((v/100).tolist(),[],f.tolist()); 
    x=bpy.data.objects.new('q',me); me.materials.append(bpy.data.materials.new('a')); me.materials.append(bpy.data.materials.new('b')); me.polygons.foreach_set('material_index',m.tolist()); bpy.context.scene.collection.objects.link(x)
    w=x.modifiers.new('w','WELD'); w.merge_threshold=1e-4
    if len(f)>hedef: d=x.modifiers.new('d','DECIMATE'); d.ratio=hedef/len(f)
    e=x.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    V=np.empty(len(e.vertices)*3,np.float32); e.vertices.foreach_get('co',V); F=np.empty(len(e.loop_triangles)*3,np.int32); e.loop_triangles.foreach_get('vertices',F); M=np.empty(len(e.loop_triangles),np.int32); e.loop_triangles.foreach_get('material_index',M)
    bpy.data.objects.remove(x); return V.reshape(-1,3).astype(float)*100,F.reshape(-1,3),M
def it(V,F,yan): # kemik ve manşet içine giren köşeleri dışarı al
    Y=yan.upper(); L=[Mesh(*kemik(r,Y)) for r in('skapula','klavikula','proksimal-humerus','humerus-saft','distal-humerus')]+[Mesh(*kemik('_gogus','M'))]; k=0
    X=V.copy()
    for i,p in enumerate(V):
        for m in L:
            h=m.t.find_nearest(Vector(p),6.)
            if h[0] is not None and m.ic(p): q=np.array(h[0]); w=q-p; X[i]=q+w/max(np.linalg.norm(w),1e-6)*.35; k+=1
    return X,k
def vk(a): # işaretli -> değişken boylu bayt
    a=np.asarray(a,np.int64).ravel(); a=np.where(a>=0,a*2,-a*2-1); o=bytearray()
    for x in a.tolist():
        while x>127: o.append(x&127|128); x>>=7
        o.append(x)
    return bytes(o)
def sirala(F): # komşudan komşuya üçgen sırası
    n=len(F); ke={}; 
    for t,(a,b,c) in enumerate(F.tolist()):
        for e in((a,b),(b,c),(c,a)): ke.setdefault((min(e),max(e)),[]).append(t)
    g=np.zeros(n,bool); s=[]
    for b0 in range(n):
        if g[b0]: continue
        y=[b0]; g[b0]=True
        while y:
            t=y.pop(); s.append(t); a,b,c=F[t].tolist()
            for e in((a,b),(b,c),(c,a)):
                for u in ke[(min(e),max(e))]:
                    if not g[u]: g[u]=True; y.append(u)
    return F[s],s
def paket(V,F,M,adim=.05):
    F,s=sirala(F); M=M[s]; yeni=-np.ones(len(V),int); k=0; sira=[]
    for i in F.ravel():
        if yeni[i]<0: yeni[i]=k; k+=1; sira.append(i)
    V=V[sira]; F=yeni[F]; mn=V.min(0); q=np.round((V-mn)/adim).astype(int); mx=0; I=[]
    # köşe tahmini: ilk görüldüğü üçgenin öbür köşelerinin ortalaması
    D=[]; son=np.zeros(3,int); gor=-1
    for t in F.tolist():
        for j,i in enumerate(t):
            if i>gor: 
                o=[x for x in t if x<=gor]; p=np.floor(q[o].sum(0)/len(o)+.5).astype(int) if o else (q[gor] if gor>=0 else son); D.append(q[i]-p); gor=i; I.append(0)
            else: I.append(gor+1-i)
    te=np.zeros(len(V),int)
    for t,m in zip(F,M):
        if m: te[t]|=2
        else: te[t]|=1
    b=vk(np.array(I)//1)+vk(np.array(D).T)+bytes(np.packbits(np.array([(te&1),(te>>1)&1]).ravel().astype(np.uint8)).tolist())
    return {'nv':len(V),'nf':len(F),'mn':np.round(mn,3).tolist(),'ad':adim,'b':base64.b64encode(b).decode()}
