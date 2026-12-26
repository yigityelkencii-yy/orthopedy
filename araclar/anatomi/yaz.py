# kas.json + sinir_R/L.json -> depo/veri/omuz-anatomi.js
import json,numpy as np
from ort import K
P=json.load(open('kas.json'))
I={('ks-trapezius','üst (inen) lifler'):((-150,1358,55),60),('ks-trapezius','orta (transvers) lifler'):((-130,1360,35),200),('ks-trapezius','alt (çıkan) lifler'):((-90,1345,15),40),('ks-latissimus-dorsi',''):((-172,1262,80),40),('ks-levator-skapula',''):((-78,1335,12),300),('ks-romboid-minor',''):((-75,1335,8),400),('ks-romboid-major',''):((-70,1260,-5),400),('ks-teres-major',''):((-170,1270,80),200),('ks-pektoralis-major','klavikular baş'):((-185,1262,84),30),('ks-pektoralis-major','sternokostal baş'):((-185,1262,84),30),('ks-pektoralis-major','abdominal bölüm'):((-185,1262,84),60),('ks-pektoralis-minor',''):((-131,1335,95),25),('ks-serratus-anterior',''):((-65,1270,-5),120),('ks-subklavius',''):((-95,1345,88),300),('ks-korakobrakialis',''):((-132,1333,97),250),('ks-biseps-kisa',''):((-132,1333,97),400),('ks-biseps-uzun',''):((-170,1330,95),400),('ks-brakialis',''):((-205,1040,75),300),('ks-triseps-uzun',''):((-215,1050,35),400),('ks-triseps-lateral',''):((-215,1050,35),400),('ks-triseps-medial',''):((-215,1050,35),400)}
AD=dict()
import re
exec(re.search(r"L=\[.*?\)\]\n",open('hepsi.py').read(),re.S).group(0)); AG={(a,b):n for a,b,n,_ in L}
for p in P:
    ip,k=I[(p['id'],p['bo'])]; v=K[AG[(p['id'],p['bo'])]+'.'+p['s'].lower()][0]; ip=np.array(ip,float)*([1,1,1] if p['s']=='R' else [-1,1,1])
    C=v.mean(0); u=(ip-C)/np.linalg.norm(ip-C); w,e=np.linalg.eigh(np.cov((v-C).T)); p['uc']=np.round(ip+u*k,1).tolist(); p['n']=np.round(e[:,0],3).tolist(); p['mn']=np.round(p['mn'],2).tolist()
def sin_(y):
    o=[]
    for ad,(X,r,i) in json.load(open(f'sinir_{y}.json')).items():
        q=np.round(np.array(X)*10).astype(int); d=np.diff(q,axis=0,prepend=0); o.append({'id':i,'s':y,'ad':'' if re.match(r'(N\.|Üst n\.|Alt n\.)',ad) else ad,'r':r,'p':d.ravel().tolist()})
    return o
N=sin_('R')+sin_('L')
b='/* Omuz ve humerus çevresi kasları ile brakiyal pleksus (sağ ve sol). Üreten: araclar/anatomi/ (oku: araclar/anatomi/OKU.md).\n   Kas ağları Z-Anatomy modelinden (https://www.z-anatomy.com, CC BY-SA 4.0) alındı; iskelete oturtuldu, sadeleştirildi. Bu dosya da CC BY-SA 4.0 ile paylaşılır.\n   Sinir yolları Z-Anatomy eğrileri başlangıç alınarak kitaplardaki seyre göre yeniden çizildi; kemik ve kasların dışında tutulan yaklaşık yollardır. */\n'
t=b+'window.OMUZ_ANATOMI='+json.dumps({'kas':P,'sinir':N},ensure_ascii=False,separators=(',',':'))+';\n'
open('/home/claude/orthopedy/veri/omuz-anatomi.js','w').write(t); print(len(t),len(P),len(N))
