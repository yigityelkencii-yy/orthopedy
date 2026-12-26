# lateral önkol kutanöz siniri dirsekte biseps tendonunun lateralinden geçsin (Hoppenfeld s. 269). birlestir.py'den önce bir kez
import json,numpy as np
for y,s in (('R',1),('L',-1)):
    a=json.load(open(f'../omuz/sinir_{y}.json')); b=json.load(open(f'sinir_{y}.json'))
    def f(l):
        X=np.array(l); h=X[:,1]; t=np.where(h>=1044,np.clip((1085-h)/38,0,1),np.clip((h-1026)/18,0,1)); t=t*t*(3-2*t); X[:,0]-=s*6.5*t; return np.round(X,2).tolist()
    a['N. musculocutaneus'][0]=f(a['N. musculocutaneus'][0]); b['N. cutaneus antebrachii lateralis'][0]=f(b['N. cutaneus antebrachii lateralis'][0])
    json.dump(a,open(f'../omuz/sinir_{y}.json','w'),ensure_ascii=False); json.dump(b,open(f'sinir_{y}.json','w'),ensure_ascii=False)
