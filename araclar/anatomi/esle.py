import pickle,json,base64,numpy as np
from scipy.spatial import cKDTree
import os; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','')
def iskelet():
    t=open(R+'veri/iskelet.js',encoding='utf8').read(); D=json.loads(t[t.index('{'):t.rindex('}')+1]); b=base64.b64decode(D['b64']); mn=np.array(D['min']); P={}
    for p in D['parts']:
        v=np.frombuffer(b,np.uint16,p['nv']*3,p['po']).reshape(-1,3)/65535*D['ext']+mn; f=np.frombuffer(b,np.uint32 if p['i32'] else np.uint16,p['nf']*3,p['io']).reshape(-1,3).astype(int)
        P.setdefault((p['r'],p['s']),[]).append((p['l'],v,f))
    return P
def rijit(A,B,k=40):
    T=cKDTree(B); X=A.copy()
    for _ in range(k):
        d,i=T.query(X); q=d<np.quantile(d,.9); a,b=X[q],B[i[q]]; ca,cb=a.mean(0),b.mean(0); U,S,Vt=np.linalg.svd((a-ca).T@(b-cb)); G=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]); Ro=Vt.T@G@U.T; X=(X-ca)@Ro.T+cb
    return X
if __name__=='__main__':
    P=iskelet(); print({k:[x[0] for x in v][:6] for k,v in P.items() if k[0][0]=='_' or k[1]=='M' or 'omur' in k[0] or 'vikal' in k[0] or 'torakal' in k[0]})
    K,S,BN=pickle.load(open('z.pkl','rb'))
    for y,Y in(('r','R'),('l','L')):
        for n,reg in(('Scapula',['skapula']),('Clavicle',['klavikula']),('Humerus',['proksimal-humerus','humerus-saft','distal-humerus'])):
            A=BN[n+'.'+y][0]; B=np.concatenate([q[1] for r in reg for q in P[(r,Y)]]); T=cKDTree(B); d=T.query(A)[0]; X=rijit(A,B); e=T.query(X)[0]; print(n,Y,'ham med %.1f p95 %.1f | rijit med %.1f p95 %.1f | kayma'%(np.median(d),np.quantile(d,.95),np.median(e),np.quantile(e,.95)),np.round((X-A).mean(0),1))
    for r in P:
        if r[0]=='_gogus': 
            B=np.concatenate([q[1] for q in P[r]]); T=cKDTree(B)
            for n in BN:
                if 'rib' in n or 'tern' in n or n.startswith('Vertebra T') : d=T.query(BN[n][0])[0]; print(n,r,'%.1f %.1f'%(np.median(d),np.quantile(d,.95)))
