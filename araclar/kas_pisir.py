#!/usr/bin/env python3
"""Rotator manşet ve deltoid kas-tendon birimlerini kemik yatağına oturtur: veri/iskelet.js -> veri/kaslar.js

Yöntem: başlangıç ve sonlanma alanları skapula ve humerusun kendi yüzeyinden okunur (veri/atlas.js'teki
tutunma tanımları). Lifler iki uç arasında gergin ip gibi çekilir; kemiğe girmeleri uzaklık alanıyla önlenir.
Kas gövdesi altındaki yatağı doldurur, bileşkeden sonra tendon kalınlığına iner. Şematik eğitim modelidir.
Kullanım: python3 araclar/kas_pisir.py
"""
import base64, json, os, sys
import numpy as np
from multiprocessing import Pool
KOK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')

def oku():
    t=open(os.path.join(KOK,'veri/iskelet.js'),encoding='utf8').read(); D=json.loads(t[t.index('{'):t.rindex('}')+1]); b=base64.b64decode(D['b64']); mn=np.array(D['min']); P={}
    for p in D['parts']:
        v=np.frombuffer(b,np.uint16,p['nv']*3,p['po']).reshape(-1,3)/65535*D['ext']+mn
        P[(p['r'],p['s'],p['l'])]=(v,np.frombuffer(b,np.uint32 if p['i32'] else np.uint16,p['nf']*3,p['io']).reshape(-1,3).astype(int))
    return P

def birim(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)

class Alan:
    """Kemiklerin 1 mm'lik işaretli uzaklık alanı (mm; kemik içi eksi)."""
    def __init__(s,aglar,lo,hi):
        s.lo=np.array(lo,float); n=(np.array(hi)-s.lo).astype(int)+1; dolu=np.zeros(n,bool); ofs=np.array([.137,.211,0])
        for v,ix in aglar:                                   # w ekseni boyunca giriş-çıkış doldurma
            K,Z=[],[]
            for a,b,c in (v-s.lo)[ix]:
                den=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
                if abs(den)<1e-9: continue
                i0,i1=max(0,int(np.ceil(min(a[0],b[0],c[0])-ofs[0]))),min(n[0]-1,int(np.floor(max(a[0],b[0],c[0])-ofs[0])))
                j0,j1=max(0,int(np.ceil(min(a[1],b[1],c[1])-ofs[1]))),min(n[1]-1,int(np.floor(max(a[1],b[1],c[1])-ofs[1])))
                if i1<i0 or j1<j0: continue
                X,Y=np.meshgrid(np.arange(i0,i1+1)+ofs[0],np.arange(j0,j1+1)+ofs[1],indexing='ij')
                q=((X-a[0])*(c[1]-a[1])-(Y-a[1])*(c[0]-a[0]))/den; r=((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/den; m=(q>=0)&(r>=0)&(q+r<=1)
                if m.any(): I,J=np.nonzero(m); K.append((I+i0)*n[1]+J+j0); Z.append((a[2]+q*(b[2]-a[2])+r*(c[2]-a[2]))[m])
            K,Z=np.concatenate(K),np.concatenate(Z); o=np.lexsort((Z,K)); K,Z=K[o],Z[o]; bas=np.r_[0,np.nonzero(np.diff(K))[0]+1,len(K)]
            for x,y in zip(bas[:-1],bas[1:]):
                z=Z[x:y]; z=z[np.r_[True,np.diff(z)>1e-6]]
                for e in range(0,len(z)-1,2): dolu[K[x]//n[1],K[x]%n[1],max(0,int(np.ceil(z[e]))):max(0,int(np.floor(z[e+1]))+1)]=True
        s.n=n; d=s.edt(~dolu)-s.edt(dolu); d+=np.where(dolu,.5,-.5)
        for ax in range(3): d=.25*np.roll(d,1,ax)+.5*d+.25*np.roll(d,-1,ax)
        s.d=d.astype(np.float32); s.g=[np.gradient(s.d,axis=a) for a in range(3)]
    @staticmethod
    def edt(m,K=34):                                          # m doğru olan hücreden m yanlış olana uzaklık
        f=np.where(m,1e6,0).astype(np.float32)
        for ax in range(3):
            o=f.copy()
            for k in range(1,K+1):
                a=[slice(None)]*3; b=[slice(None)]*3; a[ax]=slice(k,None); b[ax]=slice(None,-k); a,b=tuple(a),tuple(b)
                np.minimum(o[b],f[a]+k*k,out=o[b]); np.minimum(o[a],f[b]+k*k,out=o[a])
            f=o
        return np.sqrt(np.minimum(f,K*K))
    def orn(s,A,X):
        p=np.clip(X-s.lo,0,s.n-1.001); i=p.astype(int); f=p-i; r=0
        for a in (0,1):
            for b in (0,1):
                for c in (0,1): r=r+(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])*A[i[...,0]+a,i[...,1]+b,i[...,2]+c]
        return r
    def u(s,X): return s.orn(s.d,X)
    def yon(s,X): return birim(np.stack([s.orn(g,X) for g in s.g],-1))
    def it(s,X,c):                                            # kemikten en az c mm uzakta tut
        for _ in range(3): d=s.u(X); X=X+s.yon(X)*np.clip(c-d,0,3)[...,None]
        return X

def egri(P,n):                                                # kırık çizgiyi yay uzunluğuna göre yumuşak örnekle
    P=np.asarray(P,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; x=np.linspace(0,d[-1],n); return np.stack([np.interp(x,d,P[:,k]) for k in range(P.shape[1])],-1)
def yumusa(X,k,eks,w=.5):
    for _ in range(k):
        Y=X.copy(); a=[slice(None)]*X.ndim; b=a.copy(); c=a.copy(); a[eks]=slice(1,-1); b[eks]=slice(None,-2); c[eks]=slice(2,None); a,b,c=map(tuple,(a,b,c)); Y[a]=(1-w)*X[a]+w*.5*(X[b]+X[c]); X=Y
    return X
sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))

def cerceve(P,yan):
    al=lambda k:[P[q] for q in P if q[0]==k and q[1]==yan]; S=al('skapula')[0]; H=al('proksimal-humerus')[0]; HS=al('humerus-saft')[0]; C=al('klavikula')[0]
    sv,hv=S[0],H[0]; ON=np.array([0,0,1.]); UST=np.array([0,1.,0]); HC=hv[hv[:,1]>hv[:,1].max()-30].mean(0); m=sv.mean(0); DIS=np.array([np.sign(HC[0]-m[0]),0,0])
    cov=(sv-m).T@(sv-m)
    def ozy(v,dik):
        for _ in range(80):
            v=cov@v
            for o in dik: v=v-o*(v@o)
            v=v/np.linalg.norm(v)
        return v
    e1=ozy(UST.copy(),[]); e1*=np.sign(e1@UST); e2=ozy(DIS.copy(),[e1]); e2*=np.sign(e2@DIS); e3=np.cross(e1,e2); e3*=-np.sign(e3@ON)
    r=np.linalg.norm(sv-HC,axis=1); GL=sv[r<r.min()+8].mean(0); E=np.stack([e2,e1,e3]); f=lambda p:(p-GL)@E.T
    return dict(E=E,GL=GL,S=(f(sv),S[1]),H=(np.r_[f(hv),f(HS[0])],np.r_[H[1],HS[1]+len(hv)]),C=(f(C[0]),C[1]),HC=f(HC),dis=E@DIS,ust=E@UST,on=E@ON,Rh=np.sort(np.linalg.norm(hv[hv[:,1]>hv[:,1].max()-30]-HC,axis=1))[int((hv[:,1]>hv[:,1].max()-30).sum()*.6)])

def yuzey(v,ix,p,sg):                                         # (u,v) noktasında arka (sg>0) ya da ön yüzün w'si
    a,b,c=v[ix[:,0]],v[ix[:,1]],v[ix[:,2]]; o=[]
    den=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0]); den=np.where(np.abs(den)<1e-9,1e-9,den)
    for x,y in p:
        q=((x-a[:,0])*(c[:,1]-a[:,1])-(y-a[:,1])*(c[:,0]-a[:,0]))/den; r=((b[:,0]-a[:,0])*(y-a[:,1])-(b[:,1]-a[:,1])*(x-a[:,0]))/den; m=(q>=-1e-4)&(r>=-1e-4)&(q+r<=1.0001)
        w=(a[:,2]+q*(b[:,2]-a[:,2])+r*(c[:,2]-a[:,2]))[m]
        if not len(w): j=np.argmin((v[:,0]-x)**2+(v[:,1]-y)**2); w=v[j,2:3]
        o.append((w.max() if sg>0 else w.min())+sg*1.)
    return np.c_[np.array(p),np.array(o)]

def pisir(yan):
    F=cerceve(oku(),yan); A=Alan([F['S'],F['H'],F['C']],(-86,-168,-56),(118,42,62)); HC,Rh=F['HC'],F['Rh']; sonuc={}; rapor=[]
    def kure(az,el):                                          # humerus başı merkezinden (0=dış yan, +90=ön) yüzey noktası
        a,e=np.radians(az),np.radians(el); d=birim(F['dis']*np.cos(a)*np.cos(e)+F['on']*np.sin(a)*np.cos(e)+F['ust']*np.sin(e)); t=np.arange(8,34,.1); X=HC+t[:,None]*d; i=np.nonzero(A.u(X)>0)[0]; return HC+d*t[i[0]]
    def lif(O,yollar,I,aralik,nt,it=700,ks=.18):              # O,I: ns nokta; yollar: üst ve alt kenarın ara noktaları
        ns=len(O); X=np.zeros((nt,ns,3)); s=np.linspace(0,1,ns)
        ust=egri(np.r_[O[:1],yollar[0],I[:1]],nt); alt=egri(np.r_[O[-1:],yollar[1],I[-1:]],nt); t=np.linspace(0,1,nt)[:,None]
        for j in range(ns): X[:,j]=ust*(1-s[j])+alt*s[j]; X[:,j]+=(1-t)**3*(O[j]-X[0,j])+t**4*(I[j]-X[-1,j])
        c=aralik(np.linspace(0,1,nt))[:,None]*np.ones(ns); X[1:-1]=A.it(X[1:-1],c[1:-1])
        for k in range(it):
            Y=X[1:-1]+.46*(.5*(X[:-2]+X[2:])-X[1:-1]); Y[:,1:-1]+=ks*(.5*(X[1:-1,:-2]+X[1:-1,2:])-X[1:-1,1:-1]); d=A.u(Y); Y+=A.yon(Y)*np.clip(c[1:-1]-d,0,1.2)[...,None]; X[1:-1]=Y
        return X
    def govde(ad,X,ustK,altK,altBos,kenar=2.4,tendon=28.,disa=None,ustBos=.8,altDuz=6):
        nt,ns=X.shape[:2]; t=np.linspace(0,1,nt); s=np.linspace(0,1,ns)
        N=birim(np.cross(np.gradient(X,axis=0),np.gradient(X,axis=1))); yn=disa(X) if callable(disa) else disa; N*=np.sign((N*yn).sum(-1,keepdims=True)); N=birim(yumusa(yumusa(N,8,0),4,1))
        kn=np.clip(1-np.abs(2*s-1)**kenar,0,1)**(1/kenar)
        def yuru(yon,en,bos):                                 # normal boyunca kemiğe bos mm kalana dek git
            h=np.zeros((nt,ns)); acik=np.ones((nt,ns),bool)
            for d in np.arange(.5,en.max()+.5,.5): acik&=A.u(X+yon*d*N)>bos; h=np.where(acik,np.minimum(d,en),h)
            return h
        hu=yuru(1,ustK(t)[:,None]*kn,ustBos); hd=yuru(-1,altK(t)[:,None]*kn**.8,altBos(t)[:,None]*np.ones(ns)); hd=yumusa(yumusa(hd,altDuz,0),3,1); hu=yumusa(yumusa(hu,3,0),1,1)
        U=X+N*hu[...,None]; B=X-N*hd[...,None]
        L=np.r_[np.zeros((1,ns)),np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=2),0)]; kalan=L[-1]-L; tm=np.array([np.interp(-tendon,-kalan[:,j],t) for j in range(ns)]) if tendon else np.full(ns,2.)
        gom=np.r_[A.u(U)[1:-1,1:-1].ravel(),A.u(B)[1:-1,1:-1].ravel()]
        rapor.append(f"{yan} {ad:22s} uzunluk {L[-1].mean():5.1f} mm  en geniş {np.linalg.norm(np.diff(X,axis=1),axis=2).sum(1).max():5.1f}  kalınlık en çok {(hu+hd).max():4.1f}  tendonda {(hu+hd)[int(tm.mean()*nt)+1 if tendon else -2:-1,ns//2].mean():4.1f}  uç genişliği {np.linalg.norm(np.diff(X[-1],axis=0),axis=1).sum():4.1f}  kemiğe giren köşe %{100*(gom<-.6).mean():.1f} (en derin {gom.min():.1f} mm)")
        sonuc[ad]=(U@F['E']+F['GL'],B@F['E']+F['GL'],tm)
        return U,B
    Y=lambda p,sg:yuzey(*F['S'],p,sg); ARKA=np.array([0,0,1.]); ns=13; nt=44; s=np.linspace(0,1,ns)
    arka=lambda p,k=5.:Y(p,1)+np.array([0,0,k]); on=lambda p,k=5.:Y(p,-1)-np.array([0,0,k])
    kafa=lambda X:birim(X-HC)
    def gecis(yon,u0,u1): return lambda X:birim((1-sm((X[...,0]-u0)/(u1-u0)))[...,None]*yon+sm((X[...,0]-u0)/(u1-u0))[...,None]*kafa(X))
    G=lambda az,el,k:HC+birim(kure(az,el)-HC)*(np.linalg.norm(kure(az,el)-HC)+k)
    ust,alt=F['ust'],-F['ust']
    # --- supraspinatus: supraspinöz fossa -> akromionun altı -> büyük tüberkül üst faseti (arka uç s=0, oluğa komşu ön uç s=1)
    O=egri(Y([(-60,-79),(-68,-73),(-73,-61),(-72,-48),(-64,-41)],1),ns); I=np.array([kure(4+42*q,40+3*np.sin(np.pi*q)) for q in s])
    X=lif(O,[np.array([(-46,-50,11),(-30,-24,14),(-14,-4,10),(0,18,10)]),np.array([(-48,-36,-12),(-30,-27,-9),(-14,-6,-5),(0,16,-8)])],I,lambda t:1.+2.6*sm((t-.45)/.2)*(1-sm((t-.86)/.14)),nt)
    govde('omz-supraspinatus',X,lambda t:.4+3.6*sm(t/.12)*(1-sm((t-.35)/.3))+1.6*sm((t-.45)/.2),lambda t:.4+26*sm(t/.10)*(1-sm((t-.52)/.2))+2.4*sm((t-.5)/.2),lambda t:.3+1.1*sm((t-.6)/.15)*(1-sm((t-.88)/.1)),disa=gecis(birim(ust*.8+ARKA*.6),-14,6),tendon=28)
    # --- infraspinatus: infraspinöz fossa -> humerus başının arkası -> orta faset (üst kenar s=0)
    O=egri(Y([(-60,-90),(-50,-106),(-38,-121),(-22,-137),(-8,-145),(5,-149)],1),ns); I=np.array([kure(1-58*q,37-28*q) for q in s])
    X=lif(O,[np.r_[arka([(-44,-78),(-28,-58),(-14,-42)],6),[G(-60,34,5)]],np.r_[arka([(2,-120),(3,-90),(4,-62),(6,-42)],5),[G(-92,4,5)]]],I,lambda t:2.+1.6*sm((t-.5)/.2)*(1-sm((t-.86)/.14)),nt)
    govde('omz-infraspinatus',X,lambda t:.4+7.5*sm(t/.22)*(1-sm((t-.5)/.32))+1.6*sm((t-.5)/.2),lambda t:.4+18*sm(t/.10)*(1-sm((t-.55)/.2))+2.2*sm((t-.5)/.2),lambda t:.3+1.1*sm((t-.62)/.15)*(1-sm((t-.88)/.1)),disa=gecis(ARKA,0,16),tendon=28)
    # --- teres minör: lateral kenarın arka yüzü -> alt faset (infraspinatusa komşu kenar s=0)
    O=egri(Y([(1,-101),(6,-110),(12,-113),(17,-108)],1),ns); I=np.array([kure(-64-20*q,3-24*q) for q in s])
    X=lif(O,[np.r_[arka([(3,-84),(4,-64),(7,-46)],4),[G(-96,-6,5)]],np.r_[arka([(18,-88),(17,-68),(18,-48)],4),[G(-114,-28,5)]]],I,lambda t:2.+1.4*sm((t-.5)/.2)*(1-sm((t-.86)/.14)),nt)
    govde('omz-teres-minor',X,lambda t:.4+5.5*sm(t/.25)*(1-sm((t-.5)/.35))+1.4*sm((t-.5)/.2),lambda t:.4+9*sm(t/.15)*(1-sm((t-.55)/.2))+2*sm((t-.5)/.2),lambda t:.3+1.*sm((t-.6)/.15)*(1-sm((t-.88)/.1)),disa=gecis(ARKA,14,26),tendon=26)
    # --- subskapularis: subskapular fossa -> glenoid boynunun önü, korakoidin altı -> küçük tüberkül (üst kenar s=0)
    O=egri(Y([(-66,-46),(-71,-60),(-69,-78),(-59,-96),(-44,-114),(-24,-134),(-5,-146),(9,-149)],-1),ns); I=np.array([kure(76+14*q,17-46*q) for q in s])
    X=lif(O,[np.r_[on([(-46,-46),(-28,-40),(-14,-32)],5),[G(118,22,5)]],np.r_[on([(8,-120),(8,-90),(8,-62),(10,-42)],5),[G(118,-26,6)]]],I,lambda t:2.+1.6*sm((t-.5)/.2)*(1-sm((t-.86)/.14)),nt)
    govde('omz-subskapularis',X,lambda t:.4+7*sm(t/.22)*(1-sm((t-.5)/.32))+1.8*sm((t-.5)/.2),lambda t:.4+18*sm(t/.10)*(1-sm((t-.55)/.2))+2.4*sm((t-.5)/.2),lambda t:.3+1.1*sm((t-.62)/.15)*(1-sm((t-.88)/.1)),disa=gecis(-ARKA,0,16),tendon=24)
    return yan,sonuc,rapor

if __name__=='__main__':
    with Pool(2) as h: R=h.map(pisir,['R','L'])
    cik=[]
    for yan,son,rap in R:
        print('\n'.join(rap))
        for ad,(U,B,tm) in son.items():
            q=np.concatenate([U.reshape(-1,3),B.reshape(-1,3)]); mn=q.min(0); ext=(q.max(0)-mn).max()
            cik.append(dict(id=ad,s=yan,nt=U.shape[0],ns=U.shape[1],min=[round(float(x),3) for x in mn],ext=round(float(ext),4),tm=[round(float(x),3) for x in tm],b64=base64.b64encode(np.round((q-mn)/ext*65535).clip(0,65535).astype('<u2').tobytes()).decode()))
    yol=os.path.join(KOK,'veri/kaslar.js'); open(yol,'w',encoding='utf8').write('/* araclar/kas_pisir.py üretir: rotator manşet ve deltoid kas-tendon ızgaraları (mm) */\nwindow.KASLAR='+json.dumps(cik,separators=(',',':'))+';\n'); print('veri/kaslar.js',os.path.getsize(yol)//1024,'KB')
