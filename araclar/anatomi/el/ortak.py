# üst klasördeki araçları el verisiyle kullan
import sys,os,pickle,numpy as np; B=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.environ.get('UST',os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import ort
_k=pickle.load(open(os.path.join(B,'z.pkl'),'rb')); [a.clear() or a.update(b) for a,b in zip((ort.K,ort.S,ort.BN),_k)]
from ort import *
KEM=['distal-radius','distal-ulna','skafoid','karpal','metakarp','el-falanks']
def tendon(mt,m): return np.array([1 if x in('Tendon','Ligament','Fascia') else 0 for x in mt])[m]
MK=['First','Second','Third','Fourth','Fifth']
def cerceve(k,y):   # metakarp çerçevesi: taban, eksen (distale), yan (radiale), volar, boy, yarı en
    v=np.asarray(BN[f'{MK[k]} metacarpal bone.{y}'][0],float); c=v.mean(0); w,e=np.linalg.eigh(np.cov((v-c).T)); a=e[:,2]; a=a*(-1 if a[1]>0 else 1); s=-1 if y=='r' else 1
    r=np.array([s,0,0.]); r-=a*(r@a); r/=np.linalg.norm(r); n=np.cross(a,r); n=n*(1 if n[2]>0 else -1); h=(v-c)@a; o=c+a*h.min(); m=abs(h)<8; return o,a,r,n,np.ptp(h),np.ptp((v[m]-c)@r)/2,np.ptp((v[m]-c)@n)/2,((v[m]-o)@r).mean(),((v[m]-o)@n).mean()
def profil(k,y,s):   # metakarp ve proksimal falanks boyunca s yanındaki kenar ve ön-arka orta çizgi, mm
    o,a,r,n,L,*_=cerceve(k,y); e=['first','second','third','fourth','fifth'][k]; v=np.concatenate([np.asarray(BN[f'{MK[k]} metacarpal bone.{y}'][0],float),np.asarray(BN[f'Proximal phalanx of {e} finger of hand.{y}'][0],float)])-o; h=v@a/L; T=np.linspace(0,1.5,31); E=[];N=[];D=[]
    for t in T:
        m=abs(h-t)<.045; m=m if m.sum()>4 else abs(h-t)<.09; u=v[m]@r*s; w=v[m]@n; E.append(u.max()); N.append(w[u>u.max()-3].mean()); D.append(np.ptp(w)/2)
    g=lambda x: np.convolve(np.pad(x,1,mode='edge'),[.25,.5,.25],'valid'); return o,a,r,n,L,lambda t:np.interp(t,T,g(E)),lambda t:np.interp(t,T,g(N)),lambda t:np.interp(t,T,g(D))
def palmar(y):
    # Z-Anatomy'de yalnız 3. palmar interosseöz (5. parmak) var. 1. (2. metakarpın ulnar yüzü) ve 2. (4. metakarpın radial yüzü) onun, kemiğin yan kenarına göre taşınmış kopyasıdır (yaklaşık)
    v,f,m,mt=K['Palmar interossei muscles.'+y]; v=np.asarray(v,float); f=np.asarray(f); o,a,r,n,L,E,N,D=profil(4,y,1); q=v-o; t=q@a/L; u=q@r-E(t); w=(q@n-N(t))/D(t); V=[v];F=[f]
    for i,(k,s) in enumerate(((3,1),(1,-1))):
        o,a,r,n,L,E,N,D=profil(k,y,s); V.append(o+a*(t*L)[:,None]+r*(s*(E(t)+u))[:,None]+n*(N(t)+w*D(t))[:,None]); F.append((f if s>0 else f[:,::-1])+(i+1)*len(v))
    K['Palmar interossei muscles.'+y]=(np.concatenate(V),np.concatenate(F),np.tile(np.asarray(m),3),mt)
for y in 'rl': palmar(y)
