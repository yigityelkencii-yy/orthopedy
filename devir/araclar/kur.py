"""kanit/*.json dosyalarından onay-sayfasi/veri.json üretir. Madde numaraları sıradan gelir: kanıtta madde ekleyip silmeyin, sırasını değiştirmeyin."""
import json,glob,re,os,sys
I=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; ALAN={('07','Ek ad'):'Keifhaber–Stern',('08','Kaynak'):'Traynelis VC, Marano GD, Dunker RO, Morris JH.',('13','Eş adl'):'Watson-Jones – Ogden – Curtis – Donahue–McCoy',('14','Eş ad '):'Boack (snowboarder’s fracture)'}; kayit=[]
for f in sorted(glob.glob(I+'kanit/g*.json')):
    g=os.path.basename(f)[1:3]; n=0
    for r in json.load(open(f)):
        a=[]
        for m in r['maddeler']:
            if m['bulgu']=='uyumlu': continue
            n+=1; a.append({'no':g+'-'+str(n),'yer':m['yer'],'b':m['bulgu'],'o':m['onem'],'s':m.get('sitede') or ALAN.get((g,m['yer'][:6]),''),'k':m['kaynakta'],'a':m.get('alinti') or '','n':m.get('oneri') or '','t':m['teyit'],'c':[[k.get('baslik') or k['ad'],k['url']] for k in m.get('kaynaklar',[]) if str(k.get('url','')).startswith('https://')][:5],'x':m.get('secenekler') or []})
        kayit.append({'id':r['id'],'ad':r['ad'],'z':r['ozet'],'m':a,'u':sum(m['bulgu']=='uyumlu' for m in r['maddeler'])})
E68=dict(no='E-1',yer='Künye E68',b='hata',o='orta',s='Schenkelhalsbruch: ein mechanisches Problem. Z Orthop Ihre Grenzgeb. 1935;63(Beilageheft).',k='Eser bir dergi makalesi değil, Zeitschrift für orthopädische Chirurgie’nin 63. cildine ek kitap. Sitede yazan dergi adı bu ek için yanlış.',a='',n='Pauwels F. Der Schenkelhalsbruch: ein mechanisches Problem. Grundlagen des Heilungsvorganges, Prognose und kausale Therapie. Beilageheft zur Z Orthop Chir, Bd 63. Stuttgart: Ferdinand Enke; 1935.',t='ikincil kaynak',c=[['Wellcome Collection kütüphane kaydı','https://preview.wellcomecollection.org/works/yzwqh9q5']],x=[])
E126=dict(no='E-2',yer='Künye E126',b='hata',o='orta',s='Traynelis VC, Marano GD, Dunker RO, Morris JH.',k='Dördüncü yazar Howard H. Kaufman.',a='',n='Traynelis VC, Marano GD, Dunker RO, Kaufman HH.',t='özet',c=[['Crossref künyesi','https://doi.org/10.3171/jns.1986.65.6.0863']],x=[])
kayit.append({'id':'','ad':'Kaynakça (E numaraları)','z':'129 künye denetlendi. 127’sinin yazar, dergi, yıl ve sayfa bilgisinde yanlış bulunmadı, ikisi düzeltilmeli: E68 aşağıda, E126 Traynelis kaydının altında.','m':[E68],'u':127})
json.dump(kayit,open(I+'onay-sayfasi/veri.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print(len(kayit),Counter((m['b'],m['o']) for r in kayit for m in r['m']),os.path.getsize(I+'onay-sayfasi/veri.json'))
print(Counter(m['t'] for r in kayit for m in r['m']), 'boş öneri+seçeneksiz', sum(not m['n'] and not m['x'] for r in kayit for m in r['m']))
