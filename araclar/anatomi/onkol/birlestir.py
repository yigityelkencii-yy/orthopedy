# kol ve önkol dosyalarındaki aynı sinirin eklenti yerini yumuşatır; önkol parçası kol parçasının içinden başlar. sinir.py'den sonra, yaz.py'lerden önce bir kez
import json,numpy as np
E=[('N. medianus',['N. medianus']),('N. ulnaris',['N. ulnaris']),('N. radialis',['Yüzeyel dal','N. interosseus posterior']),('N. musculocutaneus',['N. cutaneus antebrachii lateralis']),('N. cutaneus antebrachii medialis',['Ön dal','Arka dal'])]
def duz(X,J,r=9,n=6):
    X=X.copy()
    for _ in range(n):
        Y=X.copy()
        for i in range(max(1,J-r),min(len(X)-1,J+r)): w=1-abs(i-J)/(r+1); Y[i]=X[i]+w*.5*(.5*(X[i-1]+X[i+1])-X[i])
        X=Y
    return X
for y in 'RL':
    a=json.load(open(f'../omuz/sinir_{y}.json')); b=json.load(open(f'sinir_{y}.json'))
    for k,l in E:
        A=np.array(a[k][0]); J=len(A)-1; s=0
        for i,n in enumerate(l):
            B=np.array(b[n][0]); 
            if b[n][0][0]!=a[k][0][-1] and np.linalg.norm(B[0]-A[-1])>3: B=B[np.argmin(np.linalg.norm(B-A[-1],axis=1)):]
            X=duz(np.r_[A,B[1:]],J)
            if i==0: a[k][0]=np.round(X[:J+1],2).tolist(); A0=X[:J+1]
            X[:J+1]=A0; b[n][0]=np.round(X[J-4:],2).tolist()
    json.dump(a,open(f'../omuz/sinir_{y}.json','w'),ensure_ascii=False); json.dump(b,open(f'sinir_{y}.json','w'),ensure_ascii=False)
