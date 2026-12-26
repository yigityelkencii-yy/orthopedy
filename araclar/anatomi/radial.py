# radial sinirin üçgen aralıktaki köşesini yumuşatır ve kas/kemik girişini yazdırır; kaydetmek için: python3 radial.py yaz
import sys
from ort import *; import json
def kir(X): d=np.diff(X,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; return np.degrees(np.arccos(np.clip((d[1:]*d[:-1]).sum(1),-1,1)))
for y in 'RL':
    D=json.load(open(f'sinir_{y}.json')); X=np.array(D['N. radialis'][0]); a=kir(X); s=[i for i in range(len(a)) if 1235<X[i+1][1]<1290]; j=max(s,key=lambda i:a[i])+1
    ob={n:Mesh(*kas(n,y.lower())) for n in('Teres major muscle','Latissimus dorsi muscle','Long head of triceps brachii','Coracobrachialis muscle')}; ob['humerus']=Mesh(*kemik('humerus-saft',y)); ob['prox']=Mesh(*kemik('proksimal-humerus',y))
    der=lambda X:{n:round(max([m.d(p,20)[0]*-1 for p in X[j-9:j+10] if m.ic(p)] or [0]),1) for n,m in ob.items()}
    Y=X.copy()
    for _ in range(5):
        Z=Y.copy()
        for i in range(j-7,j+8): w=1-abs(i-j)/8; Z[i]=Y[i]+w*.5*(.5*(Y[i-1]+Y[i+1])-Y[i])
        Y=Z
    print(y,j,X[j].round(),'açı',round(a[j-1]),'→',round(kir(Y)[j-8:j+8].max()),'kayma',round(float(np.linalg.norm(X-Y,axis=1).max()),1),'önce',der(X),'sonra',der(Y))
    if len(sys.argv)>1: D['N. radialis'][0]=np.round(Y,2).tolist(); json.dump(D,open(f'sinir_{y}.json','w'),ensure_ascii=False)
