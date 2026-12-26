import json,pickle,base64,numpy as np,sys,gzip
H=json.load(open('ham.json')); K=pickle.load(open('K2.pkl','rb')); q=np.concatenate([np.zeros(len(p['P'])//3) if k is None else np.clip(np.round(k*15),0,15) for p,k in zip(H,K)]).astype(int)
# art arda aynı değer: bayt = değer<<4 | (uzunluk-1), uzunluk 15 ise ardından ek uzunluk baytları (255 sürer)
o=bytearray(); i=0
while i<len(q):
    j=i
    while j<len(q) and q[j]==q[i]: j+=1
    n=j-i-1
    if n<15: o.append(q[i]<<4|n)
    else:
        o.append(q[i]<<4|15); n-=15
        while n>=255: o.append(255); n-=255
        o.append(n)
    i=j
b=base64.b64encode(bytes(o)).decode(); t="/* Eklem yüzeyleri: iskelet köşelerinin kıkırdak payı (0–15, uzunluk kodlu, base64). Sınırlar Z-Anatomy modelinden (CC BY-SA 4.0) iskelete aktarıldı; yaklaşıktır. Üretici: araclar/eklem_yuzu/ */\nwindow.EKLEM_YUZU='"+b+"';\n"
open('../../veri/eklem-yuzu.js','w').write(t); print(len(q),len(o),len(t),len(gzip.compress(t.encode())))
