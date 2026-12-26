# kas.json + sinir_R/L.json -> depo/veri/onkol-anatomi.js
from ortak import *; import json,re
P=json.load(open('kas.json')); exec(re.search(r"L=\[.*?\)\]\n",open('hepsi.py').read(),re.S).group(0)); AG={(a,b):n for a,b,n,_ in L}
OZ={'ks-pronator-kuadratus':((-215,862,105),200),'ks-ankoneus':((-238,1058,52),20),'ks-supinator':((-236,1052,58),30)}
for p in P:
    v=np.asarray(K[AG[(p['id'],p['bo'])]+'.'+p['s'].lower()][0],float); C=v.mean(0); q=np.quantile(v[:,1],[.06,.94]); a=v[v[:,1]>q[1]].mean(0); b=v[v[:,1]<q[0]].mean(0); ip,k=a,150.
    if p['id'] in OZ: ip,k=OZ[p['id']]; ip=np.array(ip,float)*([1,1,1] if p['s']=='R' else [-1,1,1]); b=C
    u=(ip-b)/np.linalg.norm(ip-b); w,e=np.linalg.eigh(np.cov((v-C).T)); n=e[:,0]; p['uc']=np.round(ip+u*k,1).tolist(); p['n']=np.round(n,3).tolist(); p['mn']=np.round(p['mn'],2).tolist()
def sin_(y):
    o=[]
    for ad,(X,r,i) in json.load(open(f'sinir_{y}.json')).items():
        q=np.round(np.array(X)*10).astype(int); d=np.diff(q,axis=0,prepend=0); o.append({'id':i,'s':y,'ad':'' if ad.startswith('N.') and i!='sn-muskulokutanoz' else 'Lateral önkol kutanöz siniri' if ad.startswith('N.') else ad,'r':r,'p':d.ravel().tolist()})
    return o
N=sin_('R')+sin_('L')
b='/* Önkol kasları ve önkol sinirleri (sağ ve sol). Üreten: araclar/anatomi/onkol/ (oku: araclar/anatomi/OKU.md).\n   Kas ağları Z-Anatomy modelinden (https://www.z-anatomy.com, CC BY-SA 4.0) alındı; iskelete oturtuldu, sadeleştirildi. Bu dosya da CC BY-SA 4.0 ile paylaşılır. Sinir yolları kitaplardaki seyre göre çizildi. Açan: js/anatomi-model.js */\n'
t=b+'window.ONKOL_ANATOMI='+json.dumps({'kas':P,'sinir':N},ensure_ascii=False,separators=(',',':'))+';\n'
open(R+'veri/onkol-anatomi.js','w').write(t); print(len(t),len(P),len(N))
