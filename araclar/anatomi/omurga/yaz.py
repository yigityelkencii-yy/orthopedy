# kas.json + sinir_R/L.json -> depo/veri/omurga-anatomi.js, veri/govde-anatomi.js
from ortak import *; import json; sys.path.insert(0,B)
import hepsi
P=json.load(open('kas.json')); L=hepsi.L; OM={a[0] for a in L[:hepsi.OMURGA]}
# lif yönü sabit olan yassı kaslar (sağ): yön; diyafram: santral tendona yakınsar
YO={'ks-eksternal-oblik':(.5,-.75,.45),'ks-internal-oblik':(.5,.75,.45),'ks-transversus-abdominis':(.75,.05,.65),'ks-interkostal-eksterna':(.35,-.8,.5),'ks-interkostal-interna':(-.35,-.8,-.5),'ks-serratus-posterior-superior':(-.75,-.6,.3),'ks-serratus-posterior-inferior':(-.8,.55,.2),'ks-rotatorlar':(.45,.85,-.25),'ks-multifidus':(.3,.93,-.2)}
for p in P:
    a=[a for a in L if (a[0],a[1])==(p['id'],p['bo'])][0]; v=np.asarray(hepsi.topla(a[2],p['s'].lower())[0],float); s=1 if p['s']=='R' else -1
    if p['id']=='ks-diyafram': v=v[s*v[:,0]<=0]
    C=v.mean(0); w,e=np.linalg.eigh(np.cov((v-C).T)); ax=e[:,2]; h=(v-C)@ax; q=np.quantile(h,[.06,.94]); a=v[h>q[1]].mean(0); b=v[h<q[0]].mean(0)
    if a[1]<b[1]: a,b=b,a
    n=e[:,0]; ip,k=a,150.
    if p['id'] in YO: d=np.array(YO[p['id']])*[s,1,1]; b=C; ip=C+d*60; k=500.
    if p['id']=='ks-diyafram': b=C; ip=np.array([-38*s,1195.,112.]); n=np.array([0,1.,0]); k=5.
    u=(ip-b)/np.linalg.norm(ip-b); p['uc']=np.round(ip+u*k,1).tolist(); p['n']=np.round(n,3).tolist(); p['mn']=np.round(p['mn'],2).tolist()
GS={'sn-interkostal'}
def dz(X): q=np.round(np.array(X)*10).astype(int); return np.diff(q,axis=0,prepend=0).ravel().tolist()
def sin_(y):
    o=[]
    for ad,(X,r,i) in json.load(open(f'sinir_{y}.json')).items():
        c=isinstance(X[0][0],list); o.append({'id':i,'s':y,'ad':'' if ad.startswith(('N. phr','Trunc')) else ad,'r':r,'bg':['govde','omurga'] if i in GS or i=='sn-frenik' else ['omurga'],**({'pc':[dz(q) for q in X]} if c else {'p':dz(X)})})
    return o
N=sin_('R')+sin_('L')
def yaz(f,ad,ne,KA,SI,son):
    b=f'/* {ne} (sağ ve sol). Üreten: araclar/anatomi/omurga/ (oku: araclar/anatomi/OKU.md).\n   Kas ağları Z-Anatomy modelinden (https://www.z-anatomy.com, CC BY-SA 4.0) alındı; iskelete oturtuldu, sadeleştirildi. Bu dosya da CC BY-SA 4.0 ile paylaşılır.{son} Açan: js/anatomi-model.js */\n'
    t=b+f'window.{ad}='+json.dumps({'kas':KA,'sinir':SI},ensure_ascii=False,separators=(',',':'))+';\n'; open(R+'veri/'+f,'w').write(t); print(f,len(t),len(KA),len(SI))
yaz('omurga-anatomi.js','OMURGA_ANATOMI','Boyun ve sırt kasları, omurilik, kökler ve gövde sinirleri',[p for p in P if p['id'] in OM],N,' Kökler, interkostal sinirler ve sempatik zincir aynı modelden, oksipital, frenik ve rekürren laringeal sinirler kitaplardaki seyre göredir.')
yaz('govde-anatomi.js','GOVDE_ANATOMI','Karın duvarı kasları, interkostal kaslar ve diyafram',[p for p in P if p['id'] not in OM],[],'')
