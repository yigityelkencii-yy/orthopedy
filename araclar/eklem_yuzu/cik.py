import bpy,sys,re,pickle,numpy as np
bpy.ops.wm.open_mainfile(filepath=sys.argv[1],use_scripts=False,load_ui=False)
Z=np.load('../anatomi/don.npz'); s,R,t=float(Z['s']),Z['R'],Z['t']
B={};A={}
for o in bpy.data.objects:
    if o.type!='MESH': continue
    mt=[x.material.name if x.material else '' for x in o.material_slots]; bone=any(m.startswith('Bone') for m in mt); at=re.search(r'\.[oe]\d?[rl]$',o.name)
    if not bone and not at: continue
    me=o.data; v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); M=np.array(o.matrix_world); v=v@M[:3,:3].T+M[:3,3]; v=s*(np.c_[v[:,0],v[:,2],-v[:,1]]*1000)@R.T+t
    if at: A[o.name]=v.astype(np.float32); continue
    me.calc_loop_triangles(); n=len(me.loop_triangles); f=np.empty(n*3,np.int32); me.loop_triangles.foreach_get('vertices',f); m=np.empty(n,np.int32); me.loop_triangles.foreach_get('material_index',m)
    B[o.name]=(v.astype(np.float32),f.reshape(-1,3),m,mt)
pickle.dump((B,A),open('zb.pkl','wb')); print(len(B),len(A))
for k,(v,f,m,mt) in sorted(B.items()):
    if not k.endswith('.l'): print(k,len(v),[(mt[i] if i<len(mt) else i,int((m==i).sum())) for i in np.unique(m)])
