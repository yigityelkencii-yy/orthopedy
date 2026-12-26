# yatay kesitler: kas alanları + sinir noktaları. python3 kesit.py cikti.png y1 y2 …  [sinir json]
import sys,pickle,json,numpy as np,os
sys.path.insert(0,'../omuz'); from esle import iskelet
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
KIS={'Superficial head of pronator teres':'PT-h','Deep head of pronator teres':'PT-u','Flexor carpi radialis':'FCR','Palmaris longus muscle':'PL','Humeral head of flexor carpi ulnaris':'FCU-h','Ulnar head of flexor carpi ulnaris':'FCU-u','Humero-ulnar head of flexor digitorum superficialis':'FDS-hu','Radial head of flexor digitorum superficialis':'FDS-r','Flexor digitorum profundus':'FDP','Flexor pollicis longus':'FPL','Pronator quadratus':'PQ','Brachioradialis muscle':'BR','Extensor carpi radialis longus':'ECRL','Extensor carpi radialis brevis':'ECRB','Extensor digitorum':'ED','Extensor digiti minimi':'EDM','Humeral head of extensor carpi ulnaris':'ECU-h','Ulnar head of extensor carpi ulnaris':'ECU-u','Anconeus muscle':'ANC','Supinator':'SUP','Abductor pollicis longus':'APL','Extensor pollicis brevis':'EPB','Extensor pollicis longus':'EPL','Extensor indicis':'EI','Brachialis muscle':'BRA','Long head of biceps brachii':'BB-u','Short head of biceps brachii':'BB-k','Long head of triceps brachii':'TRu','Medial head of triceps brachii':'TRm','Lateral head of triceps brachii':'TRl','Coracobrachialis muscle':'CB','Flexor retinaculum of wrist':'FR','Extensor retinaculum of wrist':'ER'}
def dil(v,f,y):
    d=v[:,1]-y; a=d[f]; L=[]
    k=(a>0).any(1)&(a<=0).any(1)
    for t in f[k]:
        P=[]
        for i,j in((0,1),(1,2),(2,0)):
            p,q=d[t[i]],d[t[j]]
            if (p>0)!=(q>0): s=p/(p-q); P.append(v[t[i]]+(v[t[j]]-v[t[i]])*s)
        if len(P)==2: L.append(P)
    return np.array(L)[:,:,[0,2]] if L else np.zeros((0,2,2))
if __name__=='__main__':
    K,S,BN=pickle.load(open('z.pkl','rb')); P=iskelet(); out=sys.argv[1]; Y=[float(a) for a in sys.argv[2:] if a.replace('.','').isdigit()]; js=[a for a in sys.argv[2:] if a.endswith('.json')]
    N=[]
    if js:
        for j in js: N+=[(k,np.array(q[0])) for k,q in json.load(open(j)).items()]
    else:
        for k,(L,_) in S.items():
            if k.endswith('.r'): N+=[(k[:-2],np.array(p)) for p in L]
    n=len(Y); c=min(n,3); r=-(-n//c); fig,ax=plt.subplots(r,c,figsize=(6.6*c,6.*r),squeeze=False); cm=plt.cm.tab20
    for q,y in enumerate(Y):
        a=ax[q//c][q%c]; a.set_title('y=%g'%y,fontsize=9); a.set_aspect('equal'); xs=[]
        for (g,s),L in P.items():
            if s=='R' and g[0]!='_' and g not in('femur-basi','pelvis','asetabulum','intertrokanterik','femur-saft','femur-boynu','subtrokanterik'):
                for _,v,f in L:
                    d=dil(v,f,y); [a.plot(e[:,0],e[:,1],'k-',lw=1.6) for e in d]; xs+=list(d.reshape(-1,2))
        for i,(m,kk) in enumerate(KIS.items()):
            v,f,_,_=K[m+'.r']; d=dil(np.asarray(v,float),f,y)
            if not len(d): continue
            for e in d: a.plot(e[:,0],e[:,1],'-',c=cm(i%20),lw=.9)
            m_=d.reshape(-1,2); cc=np.median(m_,0); a.text(cc[0],cc[1],kk,fontsize=7,ha='center',color=cm(i%20)); xs+=list(m_)
        xs=np.array(xs); lo,hi=xs.min(0)-4,xs.max(0)+4
        for k,p in N:
            for i in range(len(p)-1):
                if (p[i][1]-y)*(p[i+1][1]-y)<=0 and p[i][1]!=p[i+1][1]:
                    s=(p[i][1]-y)/(p[i][1]-p[i+1][1]); w=p[i]+(p[i+1]-p[i])*s
                    if lo[0]<w[0]<hi[0] and lo[1]<w[2]<hi[1]: a.plot(w[0],w[2],'r*',ms=8); a.annotate(k[:26],(w[0],w[2]),fontsize=6,color='r',xytext=(3,3),textcoords='offset points')
        a.set_xlim(hi[0],lo[0]) if False else a.set_xlim(lo[0],hi[0]); a.set_ylim(lo[1],hi[1]); a.tick_params(labelsize=6)
    plt.tight_layout(); plt.savefig(out,dpi=88)
