# ust_R/L ve alt_R/L yollarını siteye yazar: veri/ust-damar.js, veri/alt-damar.js   (birim 0,1 mm; noktalar farkla)
import json,os,sys,numpy as np
IS=os.environ.get('IS','/home/claude/is/d'); R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../veri/')
def sade(P,tol=.14):     # Douglas–Peucker
    k=[0,len(P)-1]; q=[(0,len(P)-1)]
    while q:
        a,b=q.pop()
        if b-a<2: continue
        u=P[b]-P[a]; L=u@u; t=np.clip(((P[a+1:b]-P[a])@u)/max(L,1e-9),0,1); d=np.linalg.norm(P[a+1:b]-P[a]-t[:,None]*u,axis=1); i=d.argmax()
        if d[i]>tol: k.append(a+1+i); q+=[(a,a+1+i),(a+1+i,b)]
    return sorted(k)
def aralik(P):           # uzun boş parçaya ara nokta: eğri sapmasın
    k=sade(P); o=[k[0]]
    for a,b in zip(k,k[1:]): n=int(np.ceil((b-a)/7)); o+=[a+round((b-a)*(i+1)/n) for i in range(n)]
    return P[o]
HU,ON,EL,OM,KA,UY,BA,AY='humerus','onkol','el','omuz','kalca','uyluk','bacak','ayakkas'
def bolge(o,y):          # o düzeyde damarın hangi katmanlarda görüneceği
    k,ad=o['kayit'],o['ad']
    if k in('dm-subklavia','dm-supraskapularis','dm-torakoakromiyal','dm-subskapularis','vn-aksillaris'): return [OM]
    if k in('dm-aksillaris','dm-sirkumfleks-humeral'): return [OM,HU]
    if k in('dm-brakiyal','dm-profunda-brakii') or 'brachialis' in ad: return [HU] if y>1115 else [HU,ON]
    if k in('vn-bazilik','vn-sefalik'): return [OM,HU] if y>1225 else [HU] if y>1115 else [HU,ON] if y>990 else [ON] if y>860 else [ON,EL]
    if k=='vn-mediana-kubiti': return [HU,ON] if y>990 else [ON]
    if k in('dm-radial','dm-ulnar') or k=='vn-ust-derin': return [HU,ON] if y>1000 else [ON] if y>860 else [ON,EL]
    if k=='dm-interosseoz': return [ON]
    if k in('dm-ark-yuzeyel','dm-ark-derin','dm-dijital-el','vn-el-sirti'): return [EL]
    if k in('dm-iliaka-komunis','dm-iliaka-eksterna','dm-iliaka-interna','dm-gluteal-superior','vn-iliaka'): return [KA]
    if k in('dm-gluteal-inferior','dm-obturator','dm-msfa','dm-femur-basi'): return [KA]
    if k in('dm-femoral','dm-profunda-femoris','dm-lsfa','vn-femoral'): return [KA,UY] if y>700 else [UY]
    if k in('dm-popliteal','dm-genikuler','vn-popliteal'): return [UY,BA]
    if k=='vn-safena-magna': return [KA,UY] if y>700 else [UY] if y>470 else [UY,BA] if y>380 else [BA] if y>150 else [BA,AY]
    if k in('dm-tibialis-anterior','dm-tibialis-posterior','dm-peroneal','vn-bacak-derin','vn-safena-parva'): return [BA] if y>150 else [BA,AY]
    return [AY]
BAG={'V. iliaca externa':'V. iliaca communis','V. poplitea':'V. femoralis'}     # sonu bağlantı olarak yazılmamış venler
def akim(KY,ONCE):       # noktaları akım yönüne dizer; o['a']: ilk noktanın akım koordinatı (mm). Arterde kalpten uzaklık, vende kalbe kalan yolun eksilisi: ikisinde de akım yönünde artar, dallarda süreklidir
    for a,o in KY.items():
        ven=o['kayit'][:3]=='vn-'; o['p']=np.array(o['p'],float)
        if ven and o['ebe'] and (not o['uc'] or o['ad'] in('Arcus venosus dorsalis pedis','Dorsal venöz ağ')): o['p']=o['p'][::-1]; o['r']=o['r'][::-1]; o['bag']=o['ebe']
        else: o['bag']=(o['uc'] or BAG.get(o['ad'])) if ven else o['ebe']
        o['L']=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o['p'],axis=0),axis=1))]
    H={**ONCE,**KY}
    def bul(o):
        if 'a' not in o:
            ven=o['kayit'][:3]=='vn-'; b=H.get(o['bag']); o['a']=0. if not ven else -o['L'][-1]
            if o['ad']=='Rete patellare': b=min((q for q in KY.values() if q['kayit']=='dm-genikuler' and q is not o),key=lambda q:np.linalg.norm(q['p'][-1]-o['p'][0])); o['a']=bul(b)+b['L'][-1]
            elif b: u=o['p'][-1 if ven else 0]; t=bul(b)+b['L'][np.linalg.norm(b['p']-u,axis=1).argmin()]; o['a']=t-o['L'][-1] if ven else t
        return o['a']
    for o in KY.values(): bul(o)
for d in('ust','alt'):
    ONCE={}
    D=[]; KOM={}
    for Y in'RL':
        J=json.load(open(f'{IS}/{d}_{Y}s.json')); KY={}
        for o in J: KY[o['ad'] if o['ad'] not in KY else o['kayit']+'|'+o['ad']]=o
        akim(KY,ONCE); ONCE=KY; KY={k:o['kayit'] for k,o in KY.items()}
        for o in J:
            for e in(o['ebe'],o['uc']):
                e=KY.get(e)
                if e and e!=o['kayit']: KOM.setdefault(e,set()).add(o['kayit']); KOM.setdefault(o['kayit'],set()).add(e)
            P=np.array(o['p'],float); Q=np.round(aralik(P)*10).astype(int); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q/10,axis=0),axis=1))]; t=np.linspace(0,1,61); y=np.interp(t*L[-1],L,Q[:,1]/10); b=[]
            for a,v in zip(t,y):
                g=bolge(o,v)
                if b and b[-1][1]==g: b[-1][0]=round(float(a),2)
                else: b.append([round(float(a),2),g])
            for i in range(len(b)-1): b[i][0]=round((b[i][0]+t[1]/2),2)
            b[-1][0]=1
            e=dict(id=o['kayit'],s=Y,ad=o['ad'],a=round(o['a']),r=[round(x,2) for x in o['r']],p=np.r_[Q[:1],np.diff(Q,axis=0)].ravel().tolist())
            if len(b)==1: e['bg']=b[0][1]
            else: e['bl']=b
            D.append(e)
    s=json.dumps({'komsu':{k:sorted(v) for k,v in sorted(KOM.items())},'damar':D},ensure_ascii=False,separators=(',',':')); open(f'{R}{d}-damar.js','w',encoding='utf8').write(f"/* Ekstremite damar yolları: üretici araclar/anatomi/damar/. Z-Anatomy (CC BY-SA 4.0) eğrilerinden ve kitaplardaki komşuluklardan çizilmiş yaklaşık yollar */\nwindow.{d.upper()}_DAMAR={s};\n"); print(d,len(D),len(s))
