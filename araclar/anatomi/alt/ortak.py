# üst klasördeki araçları alt ekstremite verisiyle kullan
import sys,os,pickle; B=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.environ.get('UST',os.path.dirname(B)))
import ort
_k=pickle.load(open('z.pkl','rb')); [a.clear() or a.update(b) for a,b in zip((ort.K,ort.S,ort.BN),_k)]
from ort import *
KEM=['pelvis','asetabulum','sakrum','femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur','patella','tibia-plato','tibia-saft','distal-tibia','fibula','malleol','talus','kalkaneus','orta-ayak','metatars','ayak-falanks']
def kemA(r,Y): return kemik(r,'M' if r=='sakrum' else Y)
def tendon(mt,m): return np.array([1 if x=='Tendon' or x=='Ligament' else 0 for x in mt])[m]
def popliteus(v,Y):
    # femur ucu kitaba göre lateral kollateral bağ origosunun ön-distaline alınır (modelde arkasındaydı)
    s=1 if Y=='R' else -1; v=np.asarray(v,float).copy(); w=np.clip((v[:,1]-392)/40,0,1); w=w*w*(3-2*w); w=w*np.clip((-s*v[:,0]-88)/18,0,1); v+=w[:,None]*np.array([s*-.5,-13.,21.]); return v
for y in 'rl': a=K['Popliteus muscle.'+y]; K['Popliteus muscle.'+y]=(popliteus(a[0],y.upper()),)+tuple(a[1:])
def lumbrikal(y):
    # Z-Anatomy'de yalnız 1. lumbrikal var. Öteki üçü, aynı kasın 3.–5. parmağın FDL tendonuna göre aynı konuma taşınmış kopyasıdır (yaklaşık)
    v,f,m,mt=K['Lumbrical muscles of foot.'+y]; v=np.asarray(v,float); s=-1 if y=='r' else 1; F=K['Flexor digitorum longus.'+y]; fv,ff=np.asarray(F[0],float),np.asarray(F[1]); T=[]
    for z in np.arange(121,186,4.):
        d=fv[:,2]-z; a=d[ff]; q=ff[(a>0).any(1)&(a<=0).any(1)].ravel(); P=fv[q]; P=P[abs(P[:,2]-z)<6]; o=np.argsort(s*P[:,0]); P=P[o]; g=np.split(P,np.where(np.diff(s*P[:,0])>1.4)[0]+1); g=[x.mean(0) for x in g if len(x)>3]
        if len(g)==4: T.append([z]+[c for x in g for c in x[:2]])
    T=np.array(T); H=lambda k,z:np.stack([np.polyval(np.polyfit(T[:,0],T[:,1+2*k+e],3),z) for e in (0,1)],-1)
    MT=[179,174,166,153]; V=[v];FF=[np.asarray(f)]; z0=v[:,2].min()
    for k in (1,2,3):
        a=[0,109,111,113][k]; b=183-(179-MT[k]); u=(v[:,2]-z0)/(v[:,2].max()-z0); zz=a+u*(b-a); t2=H(0,np.clip(v[:,2],119,183)); tk=H(k,np.clip(zz,119,183)); w=v.copy(); w[:,2]=zz; w[:,:2]=tk+(v[:,:2]-t2)*[.85,.9]; V.append(w); FF.append(np.asarray(f)+k*len(v))
    K['Lumbrical muscles of foot.'+y]=(np.concatenate(V),np.concatenate(FF),np.tile(np.asarray(m),4),mt)
for y in 'rl': lumbrikal(y)
