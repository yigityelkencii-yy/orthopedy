# Sağda çizilen yolların sola aktarımı: ayna + iki yanın sinir farkı, sonra sol sahnede gevşetme.   python3 sol.py ust|alt
from yol import *
w=sys.argv[1]; J=json.load(open(f'{IS}/{w}_R.json')); N=model()[1]
Y=Yol('L',(lambda v:v[:,1].max()>690 and v[:,0].max()>5) if w=='ust' else (lambda v:v[:,1].min()<1010 and v[:,0].max()<165 and v[:,0].max()>3))
A=[];F=[]
for n,(p,r) in N['R'].items():
    if n not in N['L'] or any(g in n for g in('frenik','rekurren','spinal','oksipital')): continue
    a=orn(p*[-1,1,1],3); b=orn(N['L'][n][0],1); d,i=cKDTree(b).query(a); A.append(a); F.append(b[i]-a)
A=np.concatenate(A); F=np.concatenate(F); T=cKDTree(A); TEK={'Aorta abdominalis (son bölüm)','V. cava inferior (son bölüm)'}; X=np.array([-1,1,1.])
for o in J:
    P=np.array(o['p']); a=o['ad'] if o['ad'] not in Y.ad else o['kayit']+'|'+o['ad']
    if o['ad'] in TEK: Y.ad[a]=dict(o,p=P); continue
    if o['ad']=='V. iliaca communis': P=np.array([(22,936,105),(16,945,109),(8,955,113),(-1,964,114),(-8,970,113.5),(-13,972,113)],float)
    elif o['ad']=='A. subclavia': Z=pickle.load(open(IS+'/z.pkl','rb'))['Left subclavian artery'][0]; Q=P*X; k=np.argmin(abs(Q[:,0]-30)); P=np.r_[[q for q in Z if q[0]<22],Q[k:]]
    else:
        P=P*X; d,i=T.query(P,k=6); g=np.exp(-(d/6)**2); P=P+(F[i]*g[...,None]).sum(1)/(g.sum(1)+.35)[:,None]
    st=max(1,int(7/max(.5,np.linalg.norm(np.diff(P,axis=0),axis=1).mean()))) if o['ad'] not in('V. iliaca communis','A. subclavia') else 1
    P=np.r_[P[:-1][::st],P[-1:]]; Y.ek(o['kayit'],o['ad'],P,tuple(o['r']),ebe=o['ebe'],uc=o['uc'],gir=o['gir'],ngir=o['ngir'],ham=o['ham'],it=36)
Y.yaz(f'{IS}/{w}_L.json')
