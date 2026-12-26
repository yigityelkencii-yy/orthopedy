# yatay kesitler: python3 kesit.py cikti.png x0 x1 z0 z1 y1 y2 … [json]   (N= kapalıysa Z-Anatomy eğrileri)
from ortak import *; import json
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
KIS={'Psoas major':'PSO','Iliacus muscle':'ILI','Tensor fasciae latae':'TFL','Iliotibial tract':'ITB','Gluteus maximus muscle':'GMAX','Gluteus medius muscle':'GMED','Gluteus minimus muscle':'GMIN','Piriformis muscle':'PIR','Superior gemellus muscle':'SGEM','Obturator internus':'OI','Inferior gemellus muscle':'IGEM','Quadratus femoris muscle':'QF','Obturator externus':'OE','Sartorius muscle':'SAR','Rectus femoris muscle':'RF','Vastus lateralis muscle':'VL','Vastus intermedius muscle':'VI','Vastus medialis muscle':'VM','Pectineus muscle':'PEC','Adductor longus':'AL','Adductor brevis':'AB','Adductor magnus':'AM','(Adductor minimus)':'Am','Gracilis muscle':'GR','Semitendinosus muscle':'ST','Semimembranosus muscle':'SM','Long head of biceps femoris':'BFl','Short head of biceps femoris':'BFs','Tibialis anterior muscle':'TA','Extensor hallucis longus':'EHL','Extensor digitorum longus':'EDL','Tendon of extensor digitorum longus':'edl','Fibularis tertius muscle':'PT','Fibularis longus muscle':'PL','Fibularis brevis muscle':'PB','Lateral head of gastrocnemius':'GL','Medial head of gastrocnemius':'GM','Calcaneal tendon':'TA!','Soleus muscle':'SOL','Plantaris muscle':'PLA','Popliteus muscle':'POP','Flexor hallucis longus':'FHL','Flexor digitorum longus':'FDL','Tibialis posterior muscle':'TP','Abductor hallucis':'AH','Flexor digitorum brevis':'FDB','Abductor digiti minimi of foot':'ADM','Quadratus plantae muscle':'QP','Lumbrical muscles of foot':'LUM','Medial head of flexor hallucis brevis':'FHBm','Lateral head of flexor hallucis brevis':'FHBl','Oblique head of adductor hallucis':'ADHo','Transverse head of adductor hallucis':'ADHt','Flexor digiti minimi of foot':'FDMB','Plantar interossei muscles':'PI','Dorsal interossei muscles of foot':'DI','Extensor hallucis brevis':'EHB','Extensor digitorum brevis':'EDB','Inguinal ligament':'ing'}
def dil(v,f,y,e=1):
    o=[k for k in range(3) if k!=e]; d=np.asarray(v,float)[:,e]-y; f=np.asarray(f); a=d[f]; k=(a>0).any(1)&(a<=0).any(1); L=[]
    for t in f[k]:
        P=[v[t[i]]+(v[t[j]]-v[t[i]])*(d[t[i]]/(d[t[i]]-d[t[j]])) for i,j in((0,1),(1,2),(2,0)) if (d[t[i]]>0)!=(d[t[j]]>0)]
        if len(P)==2: L.append(P)
    return np.array(L)[:,:,o] if L else np.zeros((0,2,2))
if __name__=='__main__':
    a=sys.argv[1:]; Y_='L' if 'L' in a else 'R'; e={'x':0,'z':2}.get(next((q for q in a if q in 'xz'),''),1); out=a[0]; J=[q for q in a if q.endswith('.json')]; s=[float(q) for q in a[1:] if q.lstrip('-').replace('.','').isdigit()]; L4,Y=s[:4],s[4:]
    N=[]
    if J: 
        for j in J: N+=[(k,np.array(q[0])) for k,q in json.load(open(j)).items()]
    else: N=[(k[:-2],np.array(p)) for k,(l,_) in S.items() if k.endswith('.'+Y_.lower()) for p in l]
    n=len(Y); c=min(n,3); r=-(-n//c); fig,ax=plt.subplots(r,c,figsize=(6.6*c,6.6*r*(L4[3]-L4[2])/(L4[1]-L4[0])),squeeze=False); cm=plt.cm.tab20; o=[k for k in range(3) if k!=e]
    for q,y in enumerate(Y):
        A=ax[q//c][q%c]; A.set_title('%s=%g'%('xyz'[e],y),fontsize=9); A.set_aspect('equal'); A.set_xlim(L4[0],L4[1]); A.set_ylim(L4[2],L4[3]); A.grid(alpha=.25)
        for g in Pk:
            if g[1] in(Y_,'M') and g[0] not in('_gogus','_kafa'):
                for _,v,f in Pk[g]:
                    for d in dil(v,f,y,e): A.plot(d[:,0],d[:,1],'k-',lw=1.5)
        for i,(m,kk) in enumerate(KIS.items()):
            if m+'.'+Y_.lower() not in K: continue
            v,f,_,_=K[m+'.'+Y_.lower()]; d=dil(np.asarray(v,float),f,y,e)
            if not len(d): continue
            for z_ in d: A.plot(z_[:,0],z_[:,1],'-',c=cm(i%20),lw=.9)
            cc=np.median(d.reshape(-1,2),0); A.text(cc[0],cc[1],kk,fontsize=8,ha='center',color=cm(i%20),clip_on=True)
        for k,p in N:
            for i in range(len(p)-1):
                if (p[i][e]-y)*(p[i+1][e]-y)<=0 and p[i][e]!=p[i+1][e]:
                    w=p[i]+(p[i+1]-p[i])*((p[i][e]-y)/(p[i][e]-p[i+1][e])); A.plot(w[o[0]],w[o[1]],'ro' if 'arter' not in k and 'vein' not in k else 'b.',ms=5); A.text(w[o[0]]+1,w[o[1]]+1,k.replace(' nerve','').replace('N. ','')[:22],fontsize=6.5,color='r',clip_on=True)
    plt.tight_layout(); plt.savefig(out,dpi=78)
