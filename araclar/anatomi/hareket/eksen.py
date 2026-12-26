"""Eklem eksenlerini kemik ağlarından ölçer → veri/eklem-eksen.js (mm, ağ koordinatı). Kullanım: OKU.md"""
import os; from kemik import *; from scipy.optimize import brentq
def cem(q):
    A=np.c_[2*q,np.ones(len(q))]; x=np.linalg.lstsq(A,(q**2).sum(1),rcond=None)[0]; r=(x[2]+x[0]**2+x[1]**2)**.5; return x[0],x[1],r,np.abs(np.hypot(*(q-x[:2]).T)-r)
def dilim(h,a,ust=22):
    q=h[np.abs(h[:,0]-a)<1.5]; q=q[q[:,1]<q[:,1].min()+ust][:,1:]
    for _ in range(12): y,z,r,e=cem(q); q=q[e<max(np.median(e)*2.2,.3)]
    return y,z
yon=lambda a,b:(b-a)/np.linalg.norm(b-a)
aci=lambda a,b:np.degrees(np.arccos(np.clip(yon(np.zeros(3),a)@yon(np.zeros(3),b),-1,1)))
r3=lambda v:[round(float(x),3) for x in v]
O={}
for s in 'RL':
    X=-1 if s=='R' else 1; S=np.array([X,1,1]); o=O[s]={}
    # omuz ve kalça: küre
    p=V('proksimal-humerus',s); c,r,e,n=kure_r(yakin(p,V('skapula',s),9)); gh,r,e,n=kure_r(p[(np.linalg.norm(p-c,axis=1)<r+2)&(p[:,1]>c[1]-5)&((p-c)[:,0]*X<5)]); o['gh']=r3(gh)
    kc,r,e,n=kure_r(V('femur-basi',s)); o['kalca']=r3(kc)
    # dirsek: troklea oluğunun iki yanı ile kapitellum dilim merkezleri (Miller s. 140: eksen troklea merkezinden)
    h=V('distal-humerus',s)*S; t=np.mean([dilim(h,a) for a in (199,202)],0); k=np.mean([dilim(h,a) for a in (226,229,232,235)],0)
    T=np.array([200.5,*t])*S; Kp=np.array([230.5,*k])*S; o['dirsek']=dict(c=r3((T+Kp)/2),d=r3(yon(T,Kp)*X)) # d: +x yönü
    ub,_,_,_=kure_r(yakin(V('distal-ulna',s),V('distal-radius',s),5)); o['onkol']=dict(c=r3(Kp),d=r3(yon(Kp,ub)),u=r3(ub))   # kapitellum → ulna başı
    # dirseğin dinlenme açısı: humerus ekseni ile ulna ekseni, sagital düzlemde
    um=V('ulna-saft',s).mean(0); hd=(T+Kp)/2-gh; ud=ub-V('olekranon',s).mean(0); d=np.array(o['dirsek']['d']); pr=lambda v:v-d*(v@d); o['dirsek']['sifir']=round(aci(pr(hd),pr(ud)),1)
    # diz: arka kondil küreleri
    f=V('distal-femur',s); cx=f[:,0].mean(); zp=f[:,2].min(); g=f[(f[:,2]<zp+28)&(f[:,1]<f[:,1].min()+36)]; m,_,_,_=kure_r(g[(g[:,0]-cx)*X<0],8); l,_,_,_=kure_r(g[(g[:,0]-cx)*X>0],8)
    o['diz']=dict(m=r3(m),l=r3(l),d=r3(yon(m,l)*X)); 
    d=np.array(o['diz']['d']); mal=V('malleol',s); ab=mal.mean(0); o['diz']['sifir']=round(aci(pr(f.mean(0)-V('subtrokanterik',s).mean(0)),pr(ab-V('tibia-plato',s).mean(0))),1)
# patella: tendon boyu sabit, eklem yüzü femura değerek kayar, dönmesi dizin 0,7'si
KY=dict(t=[0,10,20,30,40,60,90,110,130],y=[0,0,1,2,2.6,3.5,3.1,2.8,2.6]); IR=dict(t=[0,15,30,90,130],y=[0,5,7,11,14])
KN=json.loads(open(os.environ.get('TEN','/tmp/ten.json')).read().split('\nSAYFA')[0]); TA=list(range(0,151,10))
for i,s in enumerate('RL'):
    o=O[s]['diz']; m,l,d=map(np.array,(o['m'],o['l'],o['d'])); mid=(m+l)/2; isr=1 if s=='R' else -1
    def tib(p,th): p=p+[0,np.interp(th,KY['t'],KY['y']),0]; p=dondur(p,m,[0,1,0],isr*np.interp(th,IR['t'],IR['y'])); return dondur(p,mid,d,th)
    F=Yuz(B('distal-femur',s)+B('femur-saft',s)); P,N=yuz(B('patella',s)); ark=P[N[:,2]<-.3]; p0,p1=np.array(KN[i]['pt0']),np.array(KN[i]['pt1']); g0=F.d(ark).min(); be=[]
    for th in TA:
        tt=tib(p1[None],th)[0]
        def fn(b): a=tt+dondur((p0-p1)[None],np.zeros(3),d,th+b)[0]; return F.d(dondur(ark,p0,d,.7*th)-p0+a).min()-np.interp(th,[0,20],[g0,max(g0,3.5)])
        if th==0: be.append(0.); continue
        bs=np.arange(-42,22,3.); v=[fn(b) for b in bs]; j=[j for j in range(len(bs)-1) if v[j]>0>=v[j+1] or v[j]<=0<v[j+1]]; j=min(j,key=lambda j:abs(bs[j]-(be[-1]))) ; be.append(brentq(fn,bs[j],bs[j+1],xtol=.05))
    o.update(p0=r3(p0),p1=r3(p1),be=[round(float(b),1) for b in be])
O['diz']=dict(ky=[KY['t'],KY['y']],ir=[IR['t'],IR['y']])
json.dump(O,open('/tmp/eksen.json','w'),indent=1)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../veri/eklem-eksen.js'),'w').write('/* Üretilmiş dosya: araclar/anatomi/hareket/eksen.py. Eklem merkezleri ve eksenleri (mm), kemik ağlarından ölçülür. */\nwindow.EKLEM_EKSEN='+json.dumps(O,separators=(',',':'))+';\n')
print(json.dumps(O,indent=None))
