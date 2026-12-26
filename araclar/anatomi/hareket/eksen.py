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
dik=lambda v,d:yon(np.zeros(3),v-d*(v@d)); bir=lambda v:v/np.linalg.norm(v)
def ek(k,s,bas): return [m for m in K if m['k']==k and m['s']==s and m['l'].startswith(bas)][0]['P']
def uzun(p,asagi):
    c=p.mean(0); w,v=np.linalg.eigh(np.cov((p-c).T)); d=v[:,2]; return c,(d if d@asagi>0 else -d)
def enli(p,c,d,hangi): # uca yakın kesitin geniş yönü
    t=(p-c)@d; z=p[t>t.max()-4] if hangi>0 else p[t<t.min()+4]; z=z-np.outer((z-c)@d,d); z=z-z.mean(0); return np.linalg.eigh(np.cov(z.T))[1][:,2]
def bas_mer(p,d,a): # distal ucun eğrilik merkezi, eksene dik düzlemde
    t=p@d; q=p[t>t.max()-6]; w=np.cross(a,d); m=np.median(q@a); q=q[np.abs(q@a-m)<np.ptp(q@a)*.36]; Q=np.c_[q@d,q@w]
    for _ in range(8): x,y,r,e=cem(Q); r_=min(r,9); Q=Q[e<max(np.median(e)*2.5,.35)] if len(Q)>12 else Q
    r=min(r,8.); x=max(x,t.max()-9.) if r>7.9 else x; return d*x+w*y+a*m
PRM=['Baş','İşaret','Orta','Yüzük','Serçe']
for s in 'RL':
    X=-1 if s=='R' else 1; o=O[s]; lat=np.array([X,0,0.])
    # klavikula ve skapula: SK eklem (klavikulanın iç ucu), AK eklem, skapula düzleminin normali
    kl=V('klavikula',s); ic=kl[np.abs(kl[:,0])<np.abs(kl[:,0]).min()+6].mean(0); sk=V('skapula',s); ak=kl[np.abs(kl[:,0])>np.abs(kl[:,0]).max()-5].mean(0); n=np.linalg.eigh(np.cov((sk-sk.mean(0)).T))[1][:,0]; n=n if n[2]>0 else -n
    o['sk']=r3(ic); o['ak']=r3(ak); o['skn']=r3(n); o['skm']=r3(sk.mean(0)); o['humd']=r3(yon(np.array(o['gh']),np.array(o['dirsek']['c'])))
    # önkolun dinlenme rotasyonu: ulna başı → distal radius çizgisi ile dirsek ekseni arasındaki açı
    fd=np.array(o['onkol']['d']); ub=np.array(o['onkol']['u']); r=dik(V('distal-radius',s).mean(0)-ub,fd); e=dik(np.array(o['dirsek']['d'])*X,fd); o['onkol']['sup']=round(float(np.degrees(np.arctan2(np.cross(r,e)@fd*(1 if s=='R' else -1),r@e))),1)
    # el bileği: radyokarpal merkez (skafoid ve lunatumun proksimal yüzü), kapitat başı
    rad=V('distal-radius',s); pr=np.vstack([ek('skafoid',s,'Skafoid'),ek('karpal',s,'Lunat')]); q=yakin(pr,rad,4); rc,rr,re_,_=kure_r(q); kp=ek('karpal',s,'Kapitat'); q=yakin(kp,pr,4); kb,kr,ke,_=kure_r(q); ra=dik(rad.mean(0)-ub,fd)
    vol=np.cross(ra,fd); vol=vol if vol[2]>0 else -vol; o['bilek']=dict(rc=r3(rc),kb=r3(kb),r=r3(ra),v=r3(vol),d=r3(fd)); print(s,'radyokarpal r%.1f e%.2f kapitat r%.1f e%.2f'%(rr,re_,kr,ke),'sup',o['onkol']['sup'])
    o['parmak']={}
    for i,ad in enumerate(PRM,1):
        mk=ek('metakarp',s,f'{i}.'); F=[m for m in K if m['k']=='el-falanks' and m['s']==s and m['l'].startswith(ad)]; ke=[mk]+[[m['P'] for m in F if f' {b} ' in m['l']][0] for b in (['proksimal','distal'] if i==1 else ['proksimal','orta','distal'])]; U=[uzun(p,fd) for p in ke]; o['parmak'][i]=[]
        for j in range(1,len(ke)):
            d0,d1=U[j-1][1],U[j][1]; a=enli(ke[j-1],*U[j-1],1) if j>1 else enli(ke[1],*U[1],1); 
            if i==1 or j==1: a=enli(ke[-2],*U[-2],1)
            a=dik(a,d0); 
            if i>1: a=bir(a*(1 if a@lat>0 else -1)+.7*dik(lat,d0)); a=dik(a,d0)
            v=np.cross(a,d1); hed=np.array([-X*.7,0,.6]) if i==1 else np.array([0,0,1.]); a=a if v@hed>0 else -a
            c=bas_mer(ke[j-1],d0,a); sg=np.degrees(np.arctan2(np.cross(d0,d1)@a,d0@d1)); o['parmak'][i].append(dict(c=r3(c),a=r3(a),d=r3(d0),sifir=round(float(sg),1)))
        if i==1: tz=ek('karpal',s,'Trapezium'); q=yakin(mk,tz,4); a=np.array(o['parmak'][1][0]['a']); d0=U[0][1]; ab=dik(np.cross(d0,a),d0); hz=np.cross(ab,d0); ab=ab if hz[2]>0 else -ab; o['kmk']=dict(c=r3((q.mean(0)+yakin(tz,mk,4).mean(0))/2),f=r3(dik(a,d0)),ab=r3(ab),d=r3(d0))
        if i==5: hm=ek('karpal',s,'Hamat'); q=yakin(mk,hm,4); o['kmk5']=dict(c=r3(q.mean(0)),f=o['parmak'][5][0]['a'],d=r3(U[0][1]))
    # ayak bileği: malleol uçları ve talus kubbesinden (Miller s. 137); subtalar: 42° yukarı, 16° içe (Miller s. 137)
    ti=np.vstack([V('distal-tibia',s),V('malleol',s)]); t=V('talus',s); q=yakin(t,ti,4); q=q[q[:,1]>t[:,1].min()+12]; c,d,e,r=eks_fit(q,q.mean(0)-[0,18,0],[1,0,.1*-X]); mm,lm=[V('malleol',s,x) for x in ('Medial malleol','Lateral malleol')]; mu,lu=mm[mm[:,1].argmin()],lm[lm[:,1].argmin()]; d2=yon(mu,lu)*X; print('  ayak bileği uyum ekseni',np.round(d,2),'malleol',np.round(d2,2),'r%.1f e%.2f'%(r,e),np.round(c,1))
    dd=bir(d+d2); o['abilek']=dict(c=r3(np.array([(mu+lu)[0]/2,c[1]+(((mu+lu)[0]/2-c[0])*dd[1]/dd[0]),c[2]+(((mu+lu)[0]/2-c[0])*dd[2]/dd[0])])),d=r3(dd))
    a42,a16=np.radians(42),np.radians(16); o['subtalar']=dict(c=r3(np.array([t[:,0].mean(),kalk[:,1].max()-4 if (kalk:=V('kalkaneus',s)) is not None else 0,t[:,2].mean()])),d=r3([-X*np.cos(a42)*np.sin(a16),np.sin(a42),np.cos(a42)*np.cos(a16)]))
    o['ayakp']={}
    for i in range(1,6):
        mt=ek('metatars',s,f'{i}.'); F=[m for m in K if m['k']=='ayak-falanks' and m['s']==s and m['l'].startswith(f'{i}.')]; ke=[mt]+[[m['P'] for m in F if f' {b} ' in m['l']][0] for b in (['proksimal','distal'] if i==1 else ['proksimal','orta','distal'])]; on=np.array([0,-.2,1.]); U=[uzun(p,on) for p in ke]; o['ayakp'][i]=[]
        for j in range(1,len(ke)):
            d0=U[j-1][1] if j>1 else U[0][1]; a=dik(np.array([1.,0,0]),dik(np.array([d0[0],0,d0[2]]),np.array([0,1.,0]))); a=a if np.cross(a,[0,0,1.])[1]<0 else -a; c=ke[j][np.argsort((ke[j]-U[j][0])@U[j][1])[:14]].mean(0) if j>1 else (lambda p:p[np.argsort(-(p@U[0][1]))[:40]].mean(0)-U[0][1]*5)(ke[0]); o['ayakp'][i].append(dict(c=r3(c),a=r3(a),d=r3(U[j][1])))
# omurga: komşu gövdelerin arasındaki disk merkezleri; C1–C2 dens, oksiput–C1 kondil
SI=['L5','L4','L3','L2','L1']+['T%d'%i for i in range(12,0,-1)]+['C%d'%i for i in range(7,0,-1)]; dsk=[m['P'].mean(0) for m in K if m['k']=='_disk']; dsk.sort(key=lambda p:p[1]); print('disk',len(dsk)); om=O['omurga']={}
for v,p in zip(SI,dsk): om['V'+v]=r3([0,p[1],p[2]])
c1=[m for m in K if m['s']=='VC1'][0]['P']; c2=[m for m in K if m['s']=='VC2'][0]['P']; dn=c2[c2[:,1]>c2[:,1].max()-10].mean(0); om['VC1']=r3([0,dn[1]-4,dn[2]]); om['kafa']=r3([0,c1[:,1].max()+22,c1[:,2].mean()+4]); print(om)
json.dump(O,open('/tmp/eksen.json','w'),indent=1)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../veri/eklem-eksen.js'),'w').write('/* Üretilmiş dosya: araclar/anatomi/hareket/eksen.py. Eklem merkezleri ve eksenleri (mm), kemik ağlarından ölçülür. */\nwindow.EKLEM_EKSEN='+json.dumps(O,separators=(',',':'),ensure_ascii=False)+';\n')
for k in ('sk','ak','skn','bilek','kmk','kmk5','abilek','subtalar'): print(k,O['R'][k],O['L'][k])
for i in range(1,6): print(i,[(x['c'],x['a'],x['sifir']) for x in O['R']['parmak'][i]],'\n   L',[(x['c'],x['a'],x['sifir']) for x in O['L']['parmak'][i]]); print('  ayak',[(x['c'],x['a']) for x in O['R']['ayakp'][i]])
