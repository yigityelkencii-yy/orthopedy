# Denetim kesitleri: python3 kesit.py çıktı.png R|L eksen(x|y|z) a0 a1 b0 b1 düzey,düzey… [z|yol.json]   (kas: renkli, kemik: gri, sinir: sarı, atardamar: kırmızı, toplardamar: mavi)
from ortak import *
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt, colorsys
o,Y,ek=sys.argv[1:4]; a0,a1,b0,b1=map(float,sys.argv[4:8]); DU=[float(x) for x in sys.argv[8].split(',')]; kay=sys.argv[9] if len(sys.argv)>9 else 'z'
E={'y':(1,0,2),'z':(2,0,1),'x':(0,2,1)}[ek]; sgn=1
def bant(v): return v[:,E[1]].max()>a0-5 and v[:,E[1]].min()<a1+5 and v[:,E[2]].max()>b0-5 and v[:,E[2]].min()<b1+5 and v[:,E[0]].max()>min(DU)-3 and v[:,E[0]].min()<max(DU)+3
Q=Sahne(Y,bant)
if kay=='z':
    S=pickle.load(open(IS+'/z.pkl','rb')); D={n:[(orn(p),1.) for p in l] for n,l in S.items() if n.endswith('.r')}; ven=lambda n:'vein' in n or 'enous' in n
else:
    J=json.load(open(kay)); D={j['kayit']+'|'+j['ad']:[(np.array(j['p']),j['r'][0])] for j in J}; ven=lambda n:n.startswith('vn-')
def kes(v,f,d):
    s=v[:,E[0]]-d+1e-5; t=s[f]; m=(t>0).any(1)&(t<0).any(1); L=[]
    for q,w in zip(f[m],t[m]):
        p=[]
        for i,j in((0,1),(1,2),(2,0)):
            if w[i]*w[j]<0: u=w[i]/(w[i]-w[j]); p.append(v[q[i]]+(v[q[j]]-v[q[i]])*u)
        if len(p)==2: L.append([[p[0][E[1]],p[0][E[2]]],[p[1][E[1]],p[1][E[2]]]])
    return np.array(L)
def gec(P,d):
    s=P[:,E[0]]-d; k=np.where((s[:-1]*s[1:]<=0)&(s[:-1]!=s[1:]))[0]; return [P[i]+(P[i+1]-P[i])*(s[i]/(s[i]-s[i+1])) for i in k]
from matplotlib.collections import LineCollection
n=len(DU); nc=min(n,int(os.environ.get('SUT','3'))); nr=-(-n//nc); fig,ax=plt.subplots(nr,nc,figsize=(nc*6.4,nr*6.4*abs(b1-b0)/abs(a1-a0)+.3*nr),squeeze=False); ax=ax.ravel()
for a in ax[n:]: a.axis('off')
for a,d in zip(ax,DU):
    for i,(k,m) in enumerate(sorted(Q.K.items())):
        L=kes(m.v,m.f,d)
        if not len(L): continue
        kb=k[:2]=='k:'; h=(hash(k)%97)/97; c='#555' if kb else colorsys.hsv_to_rgb((sum(map(ord,k))*37%100)/100,.55,.6); a.add_collection(LineCollection(L,colors=[c],linewidths=1.6 if kb else .9)); mn=L.reshape(-1,2).mean(0)
        if a0<mn[0]<a1 and b0<mn[1]<b1: a.text(*mn,k[2:] if kb else k.replace('ks-','')[:22],fontsize=5.5,clip_on=True,color=c,ha='center')
    for k,(P,r) in Q.N.items():
        for p in gec(P,d): a.add_patch(plt.Circle((p[E[1]],p[E[2]]),r,color='#e8b500')); a.text(p[E[1]]+r,p[E[2]],k.replace('sn-','')[:20],fontsize=5.5,clip_on=True,color='#8a6a00')
    for k,l in D.items():
        for P,r in l:
            for p in gec(P,d):
                if a0<p[E[1]]<a1 and b0<p[E[2]]<b1: c='#1d4fd0' if ven(k) else '#d01010'; a.add_patch(plt.Circle((p[E[1]],p[E[2]]),r,color=c)); a.text(p[E[1]]+r,p[E[2]],k.replace('.r','').replace('dm-','').replace('vn-','')[:30],fontsize=5.5,clip_on=True,color=c)
    a.set_xlim(a0,a1); a.set_ylim(b0,b1); a.set_aspect('equal'); a.set_title(f'{ek}={d:g}',fontsize=8); a.tick_params(labelsize=5); a.grid(alpha=.25)
plt.tight_layout(); plt.savefig(o,dpi=105)
