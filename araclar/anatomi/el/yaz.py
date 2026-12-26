# kas.json + sinir_R/L.json -> depo/veri/el-anatomi.js
from ortak import *; import json,re; sys.path.insert(0,B)
import hepsi
P=json.load(open('kas.json')); L=hepsi.L; OZ={'ks-palmaris-brevis':((-245,793,136),60),'ks-adduktor-pollisis':((-300,772,142),25),'el-tkl':((-262,806,134),90)}
for p in P:
    n=[a[2] for a in L if (a[0],a[1])==(p['id'],p['bo'])][0]; v=np.concatenate([np.asarray(K[x+'.'+p['s'].lower()][0],float) for x in n]); C=v.mean(0); w,e=np.linalg.eigh(np.cov((v-C).T)); ax=e[:,2]; h=(v-C)@ax; q=np.quantile(h,[.06,.94]); a=v[h>q[1]].mean(0); b=v[h<q[0]].mean(0)
    if p['id'] in('ks-lumbrikal-el','ks-interosseoz-dorsal-el','ks-interosseoz-palmar'): o=v[v[:,1]>np.quantile(v[:,1],.9)].mean(0); b=v[v[:,1]<np.quantile(v[:,1],.1)].mean(0); a=o   # dört ayrı karın: ortak eksen parmak yönü
    if a[1]<b[1]: a,b=b,a
    ip,k=a,150.
    if p['id'] in OZ: ip,k=OZ[p['id']]; ip=np.array(ip,float)*([1,1,1] if p['s']=='R' else [-1,1,1]); b=C
    u=(ip-b)/np.linalg.norm(ip-b); p['uc']=np.round(ip+u*k,1).tolist(); p['n']=np.round(e[:,0],3).tolist(); p['mn']=np.round(p['mn'],2).tolist()
ONK=os.environ.get('ONK',os.path.join(os.path.dirname(B),'onkol')); KU={y:[np.array(v[0]) for v in json.load(open(f'{ONK}/sinir_{y}.json')).values()] for y in 'RL'}
def sin_(y):
    o=[]
    for ad,(X,r,i) in json.load(open(f'sinir_{y}.json')).items():
        for e in KU[y]:   # önkol sinirinin ucundan başlayan dal birkaç nokta geriden başlasın, ek yeri görünmesin
            if np.linalg.norm(np.array(X[0])-e[-1])<.5: X=[list(p) for p in e[-4:-1]]+list(X); break
        q=np.round(np.array(X)*10).astype(int); d=np.diff(q,axis=0,prepend=0); o.append({'id':i,'s':y,'ad':'' if ad.startswith('N.') else ad.strip(),'r':r,'bg':['el'],'p':d.ravel().tolist()})
    return o
N=sin_('R')+sin_('L')
b='/* El kasları, transvers karpal ligament ve el sinirleri (sağ ve sol). Üreten: araclar/anatomi/el/ (oku: araclar/anatomi/OKU.md).\n   Kas ağları Z-Anatomy modelinden (https://www.z-anatomy.com, CC BY-SA 4.0) alındı; iskelete oturtuldu, sadeleştirildi. Bu dosya da CC BY-SA 4.0 ile paylaşılır. Palmaris brevis, transvers karpal ligament ve 1.–2. palmar interosseözler şematiktir. Dijital sinir yolları aynı modelden, motor dallar kitaplardaki seyre göredir. Açan: js/anatomi-model.js */\n'
t=b+'window.EL_ANATOMI='+json.dumps({'kas':P,'sinir':N},ensure_ascii=False,separators=(',',':'))+';\n'; open(R+'veri/el-anatomi.js','w').write(t); print(len(t),len(P),len(N))
