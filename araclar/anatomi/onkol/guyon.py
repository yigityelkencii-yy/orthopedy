# Ulnar sinirin bilekteki son bölümü: transvers karpal ligamentin VOLARINDA, pisiformun hemen radialinde (Guyon kanalı). sinir.py ve sinir.py L'den sonra çalışır, iki dosyayı da düzeltir; sonra el/sinir.py yeniden çalıştırılır (el dalları bu uçtan başlar)
import json,numpy as np
from scipy.interpolate import PchipInterpolator
for y,s in (('R',-1),('L',1)):
    D=json.load(open(f'sinir_{y}.json')); X=np.array(D['N. ulnaris'][0]); a=X[X[:,1]>826]; pr=-240.9 if y=='R' else 239.6   # pr: pisiformun radial kenarı
    k=np.concatenate([a[::4],a[-1:],[[pr+s*1.6,819,127.6],[pr+s*2.4,814.5,131.2],[pr+s*2.7,810.5,132.9],[pr+s*2.7,806.5,133.4],[pr+s*2.7,802.9,133.4]]]); k=k[np.unique(-k[:,1],return_index=True)[1]]
    Y=np.concatenate([a[:,1],np.linspace(a[-1,1],802.9,10)[1:]]); f=[PchipInterpolator(k[::-1,1],k[::-1,i]) for i in (0,2)]; U=np.c_[f[0](Y),Y,f[1](Y)]; U[:len(a)]=a
    D['N. ulnaris'][0]=np.round(U,2).tolist(); json.dump(D,open(f'sinir_{y}.json','w'),ensure_ascii=False); print(y,U[-10:].round(1).tolist())
