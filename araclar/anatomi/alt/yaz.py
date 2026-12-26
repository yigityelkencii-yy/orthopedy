# kas.json + sinir_R/L.json -> depo/veri/kalca-anatomi.js, veri/bacak-anatomi.js
from ortak import *; import json,re
P=json.load(open('kas.json')); t=open('hepsi.py').read(); exec(re.search(r"L=\[.*?\)\]\n",t,re.S).group(0)); KALCA=int(re.search(r'KALCA=(\d+)',t).group(1)); ILK={a for a,*_ in L[:KALCA]}
# lifleri tendon ucuna değil geniş bir hatta toplanan kaslar: yelpaze merkezi (sağ), uzaklık
OZ={'ks-kuadratus-femoris':((-110,770,66),160),'ks-popliteus':((-113,425,55),40),'ks-gluteus-medius':((-142,805,85),30),'ks-gluteus-minimus':((-140,810,95),30),'ks-gluteus-maksimus':((-125,740,70),120),'ks-iliakus':((-75,790,105),40),'ks-obturator-eksternus':((-120,803,76),30),'ks-obturator-internus':((-45,808,48),30),'ks-piriformis':((-125,815,85),40),'ks-gemellus-superior':((-110,815,68),60),'ks-gemellus-inferior':((-110,803,65),60),'ks-adduktor-brevis':((-15,780,130),60),'ks-adduktor-longus':((-18,790,140),40),'ks-adduktor-magnus':((-25,780,85),90),'ks-pektineus':((-30,810,145),120),'ks-adduktor-hallusis':((-75,4,178),30),'ks-kuadratus-plantae':((-90,14,115),60)}
for p in P:
    n=[a[2] for a in L if (a[0],a[1])==(p['id'],p['bo'])][0]; v=np.concatenate([np.asarray(K[x+'.'+p['s'].lower()][0],float) for x in n]); C=v.mean(0); w,e=np.linalg.eigh(np.cov((v-C).T)); ax=e[:,2]; h=(v-C)@ax; q=np.quantile(h,[.06,.94]); a=v[h>q[1]].mean(0); b=v[h<q[0]].mean(0)
    if a[1]<b[1]: a,b=b,a
    ip,k=a,150.
    if p['id'] in OZ and not p['bo'].startswith(('üst','trans')): ip,k=OZ[p['id']]; ip=np.array(ip,float)*([1,1,1] if p['s']=='R' else [-1,1,1]); b=C
    u=(ip-b)/np.linalg.norm(ip-b); no=e[:,0]; p['uc']=np.round(ip+u*k,1).tolist(); p['n']=np.round(no,3).tolist(); p['mn']=np.round(p['mn'],2).tolist()
BG={'sn-lumbosakral':'kalca','sn-iliohipogastrik':'kalca','sn-ilioinguinal':'kalca','sn-genitofemoral':'kalca','sn-pudendal':'kalca','sn-gluteal-superior':'kalca','sn-gluteal-inferior':'kalca','sn-lfks':'kalca uyluk','sn-femoral':'kalca uyluk','sn-obturator':'kalca uyluk','sn-siyatik':'kalca uyluk','sn-femoral-kutanoz-arka':'kalca uyluk','sn-tibial':'uyluk bacak','sn-peroneal-ortak':'uyluk bacak','sn-peroneal-derin':'bacak ayakkas','sn-peroneal-yuzeyel':'bacak ayakkas','sn-sural':'bacak ayakkas','sn-safen':'uyluk bacak ayakkas','sn-plantar-medial':'ayakkas','sn-plantar-lateral':'ayakkas'}
PLEKSUS={k for k,v in BG.items() if 'kalca' in v}
def sin_(y):
    o=[]
    for ad,(X,r,i) in json.load(open(f'sinir_{y}.json')).items():
        q=np.round(np.array(X)*10).astype(int); d=np.diff(q,axis=0,prepend=0); o.append({'id':i,'s':y,'ad':'' if ad.startswith('N.') else ad.strip(),'r':r,'bg':BG[i].split(),'p':d.ravel().tolist()})
    return o
N=sin_('R')+sin_('L')
def yaz(f,ad,ne,KA,SI):
    b=f'/* {ne} (sağ ve sol). Üreten: araclar/anatomi/alt/ (oku: araclar/anatomi/OKU.md).\n   Kas ağları Z-Anatomy modelinden (https://www.z-anatomy.com, CC BY-SA 4.0) alındı; iskelete oturtuldu, sadeleştirildi. Bu dosya da CC BY-SA 4.0 ile paylaşılır. Sinir yolları kitaplardaki seyre göre çizildi. Açan: js/anatomi-model.js */\n'
    t=b+f'window.{ad}='+json.dumps({'kas':KA,'sinir':SI},ensure_ascii=False,separators=(',',':'))+';\n'; open(R+'veri/'+f,'w').write(t); print(f,len(t),len(KA),len(SI))
yaz('kalca-anatomi.js','KALCA_ANATOMI','Kalça ve uyluk kasları, lumbosakral pleksus ve dalları',[p for p in P if p['id'] in ILK],[n for n in N if n['id'] in PLEKSUS])
yaz('bacak-anatomi.js','BACAK_ANATOMI','Bacak ve ayak kasları, bacak ve ayak sinirleri',[p for p in P if p['id'] not in ILK],[n for n in N if n['id'] not in PLEKSUS])
