# sağdaki yollar aynalanır, sol kemiklere oturtulur, sol kemik ve kaslardan kaçırılır
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
from esle import rijit
SG=json.load(open('sinir_R.json')); G=json.load(open('girdi.json')); A=[];B=[]
rng=np.random.default_rng(1)
for r in ('skapula','klavikula','proksimal-humerus','humerus-saft','distal-humerus'):
    a=kemik(r,'R')[0]*[-1,1,1]; b=kemik(r,'L')[0]; x=rijit(a[rng.choice(len(a),min(1500,len(a)),False)],b); i=rng.choice(len(a),160,False); a=a[i]
    # rijit dönüşümü yeniden uygula
    a0=kemik(r,'R')[0]*[-1,1,1]; x0=rijit(a0,b); x=x0[i]; d,j=cKDTree(b).query(x); A.append(a); B.append(b[j])
g=kemik('_gogus','M')[0]; q=g[g[:,0]<-3]*[-1,1,1]; q=q[rng.choice(len(q),500,False)]; d,j=cKDTree(g).query(q); m=d<12; A.append(q[m]); B.append(g[j][m])
if ('_omurga','M') in Pk: g=kemik('_omurga','M')[0]; g=g[(g[:,1]>1360)&(g[:,1]<1480)]; q=g[rng.choice(len(g),250,False)]*[-1,1,1]; d,j=cKDTree(g).query(q); m=d<8; A.append(q[m]); B.append(g[j][m])
A=np.concatenate(A);B=np.concatenate(B); W=RBFInterpolator(A,B-A,neighbors=80,smoothing=30.,kernel='thin_plate_spline'); print('kayma',np.abs(B-A).max(0),np.median(np.linalg.norm(B-A,axis=1)))
for ad,(X,r,i) in SG.items():
    X=np.array(X)*[-1,1,1]; X=X+W(X); kw=G[ad]; e=kw.pop('ebe',None); u=kw.pop('uc',None)
    if e: j=SN[e][0]; X[0]=j[np.argmin(np.linalg.norm(j-X[0],axis=1))]
    if u: X[-1]=SN[u[0]][0][u[1]]
    kw['gir']=tuple(kw.get('gir',())); X=gevset(X,it=30,**kw); SN[ad]=(X,r,i); print(ad,denet(X,kw['gir'],kw.get('son',0)))
json.dump({k:[np.round(X,2).tolist(),r,i] for k,(X,r,i) in SN.items()},open('sinir_L.json','w'),ensure_ascii=False)
