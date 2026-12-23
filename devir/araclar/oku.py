"""Makale okuma aracı (yalnız okuma). python3 -I oku.py <komut> …
 ara "sorgu" [n]          Europe PMC araması (ör. 'TITLE:"pilon" AND AUTH:"Topliss"')
 ozet <PMID|DOI>          PubMed/Europe PMC özeti
 metin <PMCID> [regex]    PMC tam metni; regex verilirse eşleşen paragraf ve tablo satırları
 kunye <DOI>              Crossref künyesi;  kunye "serbest metin" de olur
 sayfa <url> [regex]      herhangi bir sayfa ya da PDF'nin düz metni"""
import sys,subprocess,json,re,html,time,fcntl,hashlib,os,urllib.parse as U
S=os.path.join(__import__('tempfile').gettempdir(),'ortopedi-onbellek','')
os.makedirs(S,exist_ok=True)
def al(u,ara=.35,ham=False):
    f=S+hashlib.sha1(u.encode()).hexdigest()
    if not os.path.exists(f):
        h=U.urlparse(u).netloc
        for d in range(4):
            with open(S+'kilit-'+h,'w') as k:
                fcntl.flock(k,fcntl.LOCK_EX); time.sleep(ara)
            r=subprocess.run(['curl','-sL','-m','40','-o',f+'.t'+str(os.getpid()),'-w','%{http_code}',u],capture_output=True,text=True); c=r.stdout.strip()
            if c=='200': os.replace(f+'.t'+str(os.getpid()),f); break
            if c in('403','404','406'): break
            time.sleep(2*(d+1))
        else: pass
        if not os.path.exists(f): print('AÇILMADI',c,u); sys.exit(2)
    b=open(f,'rb').read(); return b if ham else b.decode('utf8','replace')
def duz(x):
    x=re.sub(r'(?is)<(script|style|nav|footer|head)\b.*?</\1>',' ',x); x=re.sub(r'(?i)</(td|th)>',' | ',x); x=re.sub(r'(?i)</?(p|div|li|tr|h\d|br|sec|title|caption|table|section|abstract)\b[^>]*>','\n',x)
    x=html.unescape(re.sub(r'<[^>]+>','',x)); return [l for l in (re.sub(r'\s+',' ',l).strip(' |') for l in x.split('\n')) if len(l)>1]
def bas(L,rx,sin=9000):
    if rx: L=[l for l in L if re.search(rx,l,re.I)]
    t='\n'.join('• '+l[:1400] for l in L); print(t[:sin] or 'EŞLEŞME YOK'); 
    if len(t)>sin: print('… kısaltıldı; daha dar bir regex verin')
k,a=sys.argv[1],sys.argv[2]; b=sys.argv[3] if len(sys.argv)>3 else None
E='https://www.ebi.ac.uk/europepmc/webservices/rest/'
if k=='ara':
    r=json.loads(al(E+'search?format=json&pageSize='+(b or '8')+'&query='+U.quote(a)))
    print('toplam',r.get('hitCount'))
    for x in r['resultList']['result']: print('-',x.get('pmid',''),x.get('pmcid',''),x.get('doi',''),'|',x.get('authorString','')[:70],'|',x.get('title','')[:150],'|',x.get('journalTitle',''),x.get('pubYear',''),x.get('journalVolume',''),x.get('pageInfo',''),'| OA' if x.get('isOpenAccess')=='Y' else '')
elif k=='ozet':
    q=('EXT_ID:'+a+' AND SRC:MED') if a.isdigit() else 'DOI:"'+a+'"'
    r=json.loads(al(E+'search?format=json&resultType=core&pageSize=1&query='+U.quote(q)))['resultList']['result']
    if not r: print('BULUNAMADI')
    else:
        x=r[0]; print(x.get('authorString'),'|',x.get('title'),'|',x.get('journalInfo',{}).get('journal',{}).get('title'),x.get('pubYear'),x.get('journalInfo',{}).get('volume'),x.get('journalInfo',{}).get('issue'),x.get('pageInfo'),'| PMID',x.get('pmid'),x.get('pmcid','')); print(re.sub(r'<[^>]+>',' ',x.get('abstractText','ÖZET YOK')))
elif k=='metin':
    a='PMC'+re.sub(r'\D','',a); L=None
    try: L=duz(al(E+a+'/fullTextXML'))
    except SystemExit: pass
    if not L: L=duz(al('https://pmc.ncbi.nlm.nih.gov/articles/'+a+'/',1))
    print(a,len(L),'paragraf'); bas(L,b)
elif k=='kunye':
    if a.startswith('10.'): X=[json.loads(al('https://api.crossref.org/works/'+U.quote(a,safe='')))['message']]
    else: X=json.loads(al('https://api.crossref.org/works?rows=4&query.bibliographic='+U.quote(a)))['message']['items']
    for m in X: print('-',', '.join((y.get('family','')+' '+y.get('given','')) for y in m.get('author',[])),'|',(m.get('title') or [''])[0],'|',(m.get('container-title') or [''])[0],(m.get('issued',{}).get('date-parts') or [['']])[0][0],m.get('volume',''),m.get('issue',''),m.get('page',''),'|',m.get('DOI'))
elif k=='sayfa':
    r=al(a,1,True)
    if r[:4]==b'%PDF':
        p=S+hashlib.sha1(a.encode()).hexdigest(); t=subprocess.run(['pdftotext','-layout',p,'-'],capture_output=True,text=True).stdout; L=[re.sub(r'\s+',' ',l).strip() for l in t.split('\n') if l.strip()]
    else: L=duz(r.decode('utf8','replace'))
    print(len(L),'satır'); bas(L,b)
