"""Onaylanan bir maddenin sitedeki yerini bulur. python3 -I devir/araclar/bul.py 05-8 [02-8 …]
Yalnız okur. Metin etiketlerle bölünmüşse en uzun ortak parçayla arar."""
import json,os,re,sys,html
K=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
V=json.load(open(K+'/devir/onay-sayfasi/veri.json',encoding='utf8')); M={m['no']:(r,m) for r in V for m in r['m']}
D=['veri/siniflamalar.js','veri/atlas.js','ek-siniflamalar.js']+['js/'+f for f in sorted(os.listdir(K+'/js'))]
def ara(s,say=True):
    p=[re.sub(r'\s+',' ',x).strip() for x in re.split(r'…|\.\.\.|\n| / | \| ',s)]; p=[x for x in p if len(x)>5]; son=[]
    for x in p:
        w=x.split(); bul=[]
        for n in range(len(w),1,-1):
            for i in range(len(w)-n+1):
                q=' '.join(w[i:i+n])
                if len(q)<10: continue
                for f,t in T.items():
                    for a in {q,q.replace('"','\\"')}:
                        j=t.find(a)
                        if j>=0: bul.append((f,j,t.count(a),q))
            if bul: break
        son+=bul
    return son
T={f:open(K+'/'+f,encoding='utf8').read() for f in D}
if __name__=='__main__':
    for no in sys.argv[1:]:
        r,m=M[no]; print('\n##',no,r['ad'],'|',r['id'],'|',m['yer'],'\nSİTEDE:',m['s'],'\nÖNERİ :',m['n'] or m['x'] or '-')
        for f,j,n,q in ara(m['s'])[:6]: print('  ',f,'konum',j,'geçiş',n,'→',q[:110])
