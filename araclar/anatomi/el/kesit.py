# elde yatay kesitler. python3 kesit.py çıktı.png y1 y2 … [L] [sinir.json]
import sys,pickle,json,numpy as np
sys.path.insert(1,'..'); from esle import iskelet; exec(open('../onkol/kesit.py').read().split("def dil(")[0].split('KIS=')[0]); exec('def dil('+open('../onkol/kesit.py').read().split("def dil(")[1].split("if __name__")[0])
KIS={'Abductor pollicis brevis':'APB','Superficial head of flexor pollicis brevis':'FPB-y','Deep head of flexor pollicis brevis':'FPB-d','Opponens pollicis muscle':'OP','Oblique head of adductor pollicis':'ADP-o','Transverse head of adductor pollicis':'ADP-t','Abductor digiti minimi of hand':'ADM','Flexor digiti minimi of hand':'FDMB','Opponens digiti minimi muscle of hand':'ODM','Lumbrical muscles of hand':'LUM','Dorsal interossei muscles of hand':'DI','Palmar interossei muscles':'PI','Flexor digitorum profundus':'FDP','Flexor pollicis longus':'FPL','Humero-ulnar head of flexor digitorum superficialis':'FDS','Extensor digitorum':'EDC','Extensor pollicis longus':'EPL','Extensor pollicis brevis':'EPB','Abductor pollicis longus':'APL','Flexor retinaculum of wrist':'TKL','Palmar aponeurosis':'PA','Extensor indicis':'EI','Extensor digiti minimi':'EDM','Flexor carpi radialis':'FCR','Palmaris longus muscle':'PL','Palmaris brevis':'PB'}
if __name__=='__main__':
    ar=sys.argv[2:]; yan='L' if 'L' in ar else 'R'; Y=[float(a) for a in ar if a.replace('.','').isdigit()]; js=[a for a in ar if a.endswith('.json')]
    try: from ortak import K,S
    except Exception: K,S,_=pickle.load(open('z.pkl','rb'))
    P=iskelet(); N=[]
    if js:
        for j in js: N+=[(k,np.array(q[0])) for k,q in json.load(open(j)).items()]
    else: N=[(k[:-2],np.array(p)) for k,(L,_) in S.items() if k.endswith('.'+yan.lower()) and 'nerve' in k and 'vein' not in k for p in L]
    n=len(Y); c=min(n,3); r=-(-n//c); fig,ax=plt.subplots(r,c,figsize=(7.4*c,5.6*r),squeeze=False); cm=plt.cm.tab20
    for q,y in enumerate(Y):
        a=ax[q//c][q%c]; a.set_title('y=%g'%y,fontsize=9); a.set_aspect('equal')
        for (g,s),L in P.items():
            if s==yan and g in('skafoid','karpal','metakarp','el-falanks','distal-radius','distal-ulna'):
                for e in L:
                    for x in dil(e[1],e[2],y): a.plot(x[:,0],x[:,1],'k-',lw=1.6)
        for i,(m,kk) in enumerate(KIS.items()):
            if m+'.'+yan.lower() not in K: continue
            v,f=K[m+'.'+yan.lower()][:2]; d=dil(np.asarray(v,float),np.asarray(f),y)
            if not len(d): continue
            for e in d: a.plot(e[:,0],e[:,1],'-',c=cm(i%20),lw=1.1)
            m_=d.reshape(-1,2); cc=np.median(m_,0); a.text(cc[0],cc[1],kk,fontsize=8,ha='center',color=cm(i%20))
        for k,p in N:
            for i in range(len(p)-1):
                if (p[i][1]-y)*(p[i+1][1]-y)<=0 and p[i][1]!=p[i+1][1]:
                    s=(p[i][1]-y)/(p[i][1]-p[i+1][1]); w=p[i]+(p[i+1]-p[i])*s; a.plot(w[0],w[2],'r*',ms=8); a.annotate(k.replace('digital branches of','db')[:26],(w[0],w[2]),fontsize=5.5,color='r',xytext=(3,3),textcoords='offset points')
        x0=(-322,-212) if yan=='R' else (212,322); a.set_xlim(*x0); a.set_ylim(95,185); a.tick_params(labelsize=6); a.grid(alpha=.25)
    plt.tight_layout(); plt.savefig(out if 'out' in globals() else sys.argv[1],dpi=80)
