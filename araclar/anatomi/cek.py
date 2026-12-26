# Z-Anatomy'den üst ekstremite ve pleksus: kemik, kas (malzeme bölmeli) ve sinir merkez çizgileri -> z.pkl
import bpy,sys,pickle,json,numpy as np,re
bpy.ops.wm.open_mainfile(filepath=sys.argv[1],use_scripts=False,load_ui=False)
Z=np.load('don.npz'); s,Rm,t0=float(Z['s']),Z['R'],Z['t']; don=lambda v:s*v@Rm.T+t0

def yer(ob,v): M=np.array(ob.matrix_world); v=v@M[:3,:3].T+M[:3,3]; return don(np.c_[v[:,0],v[:,2],-v[:,1]]*1000)
kas=['Clavicular head of pectoralis major muscle','Sternocostal head of pectoralis major muscle','(Abdominal part of pectoralis major muscle)','Pectoralis minor muscle','Latissimus dorsi muscle','Teres major muscle','Serratus anterior muscle','Subclavius muscle','Rhomboid major muscle','Rhomboid minor muscle','Levator scapulae','Ascending part of trapezius muscle','Descending part of trapezius muscle','Transverse part of trapezius muscle','Coracobrachialis muscle','Short head of biceps brachii','Long head of biceps brachii','Long head of triceps brachii','Lateral head of triceps brachii','Medial head of triceps brachii','Brachialis muscle','Scalenus anterior muscle','Scalenus medius muscle','Scalenus posterior muscle','Infraspinatus muscle','Supraspinatus muscle','Teres minor muscle','Subscapularis muscle','Clavicular part of deltoid muscle','Acromial part of deltoid muscle','Scapular spinal part of deltoid muscle']
kem=['Scapula','Humerus','Clavicle','Radius','Ulna','First rib','Second rib','Third rib','Fourth rib','Fifth rib','Sixth rib','Seventh rib','Eighth rib','Ninth rib','Tenth rib','Eleventh rib','Twelfth rib']
K={};S={};BN={}
for yan in 'rl':
    for n in kas+kem:
        a=n+'.'+yan
        if a not in bpy.data.objects: print('yok',a); continue
        ob=bpy.data.objects[a]; me=ob.data; v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',v); me.calc_loop_triangles()
        f=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',f); m=np.empty(len(me.loop_triangles),np.int32); me.loop_triangles.foreach_get('material_index',m)
        (K if n in kas else BN)[a]=(yer(ob,v.reshape(-1,3)),f.reshape(-1,3),m,[x.name if x else None for x in me.materials])
for ob in bpy.data.objects:
    if ob.type=='CURVE' and re.search('nerve|plexus|xillary artery|rachial artery|ubclavian artery|circumflex humeral artery',ob.name) :
        L=[]
        for sp in ob.data.splines:
            p=[list(q.co)[:3] for q in (sp.bezier_points if sp.type=='BEZIER' else sp.points)]
            if len(p)>1: L.append(yer(ob,np.array(p)))
        S[ob.name]=(L,ob.data.bevel_depth*1000)
for ob in bpy.data.objects:
    if ob.type=='MESH' and re.match(r'(Vertebra [CTL]\d+|Atlas|Axis|Sternum|Manubrium|Body of sternum|.*vertebra.*)',ob.name) and len(ob.data.vertices)>200:
        me=ob.data; v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',v); BN[ob.name]=(yer(ob,v.reshape(-1,3)),None,None,None)
pickle.dump((K,S,BN),open('z.pkl','wb'))
for a,(v,f,m,mt) in K.items():
    if a.endswith('.r'): print(a,len(v),len(f),mt,np.bincount(m))
print([k for k in BN if BN[k][1] is None]); print(sorted(k for k in S if not re.search('foot|leg|digital|femoral|fibular|plantar|sural|tibial',k)))
