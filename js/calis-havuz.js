/* Anatomi çalışmasının soru havuzu. Bütün soru ve yanıtlar sayfa açıkken sitenin kendi kayıtlarından kurulur (A.yapilar, A.yaklasim, A.cocuk, BOLGELER, 3B ağ adları):
   sonradan eklenen kas, sinir ve damar kendiliğinden girer, kaldırılan çıkar. Burada tıbbi bilgi yoktur; yalnız hangi seçeneğin güvenle “yanlış” sayılabileceği denetlenir.
   Kural: kayıtta kaynak farkı, birden çok sinir ya da ortak yer varsa çoktan seçmeli sorulmaz, bilgi kartı olarak kalır.
   Eleme (31 Aralık 2026): yanlış seçenek yalnız aynı uzuvdan gelir; yanıtı soru kökünde yazan, doğru şıkkı uzunluğundan belli olan ve IPTAL listesindeki sorular çoktan seçmeli sorulmaz. Deneme .claude/denemeler/soru-eleme.cjs
   Kalem: {id, konu, tur, bic:[bul|ad|sec|kart], b:[bölge], …}. id kalıcıdır, ilerleme ona yazılır. */
'use strict';
const CALIS_HAVUZ=(sadeHam=>{
  const bol=b=>BOLGE[b]&&b!=='genel';
  /* aynı metin havuz kurulurken binlerce kez çözülür: sonuç ilk seferinde saklanır (dönen dizi ve kümeler değiştirilmez) */
  const sakla=f=>{ const m=new Map(); return s=>{ let r=m.get(s); if(r===undefined) m.set(s,r=f(s)); return r; }; }, sade=sakla(sadeHam);

  /* ---------- metin → anahtar kökler ---------- */
  const DUR=new Set('n nn sinir sinirin siniri sinirler dal dali dallari dalin ilk bolum bolumu bolumun yuzu yuzun yuz yani yaninin kenar kenari kenarlari ust ustu ustunun alt alti on onu arka arkasi arkada orta ortasi ic dis yarisi ucte bir biri iki uc dort dortte ve ya da ile bazen ait bas basi basin basinin tabani taban tabanlari cikinti cikintisi cikintilari proksimal distal uzun kisa medial mediali medialden medialinde lateral laterali anterior posterior superior inferior majus minus major minor derin yuzeyel plantar dorsal palmar radial ulnar oblik transvers aracılığıyla araciligiyla uzerinden uzeri uzerinde yok gore yaklasik ayrica yalniz bolgesi cevresi bant cizgi cizgisi hizasi tarafi parca kompartman cilt'.split(' '));
  const KOK=[[/^radi[iu]/,'radius'],[/^uln/,'ulna'],[/^hume/,'humerus'],[/^fem[uo]/,'femur'],[/^tibi/,'tibia'],[/^fib/,'fibula'],[/^skap/,'skapula'],[/^olu[kg]/,'oluk'],[/^tuberk/,'tuberkul'],[/^tubero/,'tuberositas'],[/^pubi/,'pubis'],[/^ili(um|ak)/,'ilium'],[/^sia/,'ilium'],[/^aii/,'ilium'],[/^iskia|^iskiu|^iskio/,'iskium'],[/^basparmak|^halluks/,'parmak'],[/^kunei|^cunei/,'kuneiform'],[/^kalkan/,'kalkaneus'],[/^kosta/,'kosta'],[/^faset/,'faset'],[/^fossa/,'fossa'],[/^parma/,'parmak'],[/^sakr/,'sakrum'],[/^suprakond|^epikond/,'epikondil']];
  /* aynı adın yanları ayrı yer sayılır: medial ve lateral epikondil gibi */
  const YANLI=/^(epikond|kondil|suprakond|dudag|malleol|kuneiform|sesamoid)/, NOLU=/^(metakar|metatar|falank|parmak|kosta)/;
  const YAN=w=>/^medial/.test(w)?'m':/^lateral/.test(w)?'l':null, DUZEY=w=>/^proksimal/.test(w)?'p':/^orta/.test(w)?'o':/^distal/.test(w)?'d':null;
  const genis=s=>String(s||'').replace(/(\d+)\s*\.?\s*[–-]\s*(\d+)\s*\./g,(m,a,b)=>+b>+a&&b-a<12?Array.from({length:b-a+1},(_,i)=>(+a+i)+'.').join(' ')+' ':m);
  const kokler=sakla(metin=>{ // [{k:kök, yan, no:Set, duz}]
    const o=[]; genis(metin).split(/[;,()]| ve | ya da |\. /).forEach(par=>{ const w=sade(par).split(' ').filter(Boolean), no=new Set(w.filter(x=>/^\d+$/.test(x)).map(Number)), yan=new Set(w.map(YAN).filter(Boolean)), duz=new Set(w.map(DUZEY).filter(Boolean)); if(w.some(x=>/^basparmak|^halluks/.test(x))) no.add(1);
      w.forEach(x=>{ if(DUR.has(x)||/^\d+$/.test(x)||x.length<2) return; const e=KOK.find(q=>q[0].test(x)), k=e?e[1]:x.slice(0,6); o.push({k,yan:YANLI.test(x)?yan:null,no:NOLU.test(x)||NOLU.test(k)?no:null,duz:/^falank/.test(x)?duz:null}); }); });
    return o; });
  const ayri=(a,b)=>a&&b&&a.size&&b.size&&![...a].some(x=>b.has(x));
  /* yalnız kemik adıyla anlatılan yer (“humerus orta bölümü”), aynı kemikteki adlı bir yeri de kapsayabilir: ikisi birbirinin yanlışı sayılmaz */
  const KEMIK=new Set(['humerus','radius','ulna','femur','tibia','fibula','skapula','ilium','iskium','pubis','sakrum','kalkaneus','klavi']), YERI=[[/^deltoi|^tuberkul|^intert|^spiral|^epikon|^suprako|^fasete?/,'humerus'],[/^olekra|^koronoi/,'ulna'],[/^korako|^akromi|^spina|^supragl|^infragl|^supras|^infras|^subska/,'skapula'],[/^trokan|^intertr|^linea|^adduk|^epikon|^suprako|^pektine|^glutea/,'femur'],[/^gerdy|^anseri|^soleal/,'tibia']];
  const kemikleri=l=>new Set(l.flatMap(a=>KEMIK.has(a.k)?[a.k]:YERI.filter(y=>y[0].test(a.k)).map(y=>y[1]))), jenerik=l=>l.length>0&&l.every(a=>KEMIK.has(a.k));
  const ortak=(A_,B_)=>A_.some(a=>B_.some(b=>a.k===b.k&&!ayri(a.yan,b.yan)&&!ayri(a.no,b.no)&&!ayri(a.duz,b.duz)))||(jenerik(A_)||jenerik(B_))&&[...kemikleri(A_)].some(k=>kemikleri(B_).has(k));

  /* ---------- sinir adları: Latince ve Türkçe yazılış aynı anahtara iner ---------- */
  const SN=[[/^obtint/,'obturator-internus'],[/^cutfem/,'femoral-kutanoz'],[/^fib|^peron/,'peroneal'],[/^isch|^siyat/,'siyatik'],[/^mus[ck]ulo|^muskulo/,'muskulokutanoz'],[/^media[nl]us$|^median$/,'median'],[/^tib/,'tibial'],[/^plant/,'plantar'],[/^radi/,'radial'],[/^uln/,'ulnar'],[/^inter?ros/,'interosseoz'],[/^glut/,'gluteal'],[/^pe[ck]tor/,'pektoral'],[/^sub[sc][ck]?[ae]?[a-z]*ap/,'subskapular'],[/^supra[sc]/,'supraskapular'],[/^thora[ck]odors|^torakodors/,'torakodorsal'],[/^t(h)?ora[cs]/,'torasik'],[/^ax|^aks(il)/,'aksiller'],[/^acces|^akses/,'aksesuar'],[/^fem/,'femoral'],[/^obtur/,'obturator'],[/^sub[ck]lav/,'subklavius'],[/^sural/,'sural'],[/^sap?h?en/,'safen'],[/^pudend/,'pudendal'],[/^kuadrat/,'kuadratus'],[/^pirif/,'piriformis'],[/^lomber/,'lomber'],[/^s[ck]apul/,'skapular'],[/^ilioh/,'iliohipogastrik'],[/^ilioi/,'ilioinguinal'],[/^genit/,'genitofemoral'],[/^ante?bra/,'antebrakiyal'],[/^bra[ck]h?i/,'brakiyal']];
  const SY=[[/^medial(is)?$/,'med'],[/^lateral(is)?$/,'lat'],[/^(ust|superior)$/,'ust'],[/^(alt|inferior)$/,'alt'],[/^(on|anterior)$/,'on'],[/^(arka|posterior)$/,'arka'],[/^(yuzeyel|superficialis)$/,'yuzeyel'],[/^(derin|profundus)$/,'derin'],[/^(ortak|communis)$/,'ortak']];
  /* kas adı taşıyan sinirler ve uyluğun deri dalları, adlarında geçen büyük sinirle karışmasın */
  const SOZ=[[/obturator(ius)? internus|internal obturator/gi,'obtint'],[/[qk]uadratus femoris/gi,'kuadratus'],[/femoral k[uü]tan[oö]z|cutaneus femoris|femoral cutaneous/gi,'cutfem']];
  const soz=s=>SOZ.reduce((a,q)=>a.replace(q[0],q[1]),String(s||''));
  const sinirAd=sakla(s=>{ const o=[]; soz(s).split(/[;,(]/).forEach(p=>{ const w=sade(p).split(' '), y=new Set(w.map(x=>(SY.find(q=>q[0].test(x))||[])[1]).filter(Boolean)); w.forEach(x=>{ const e=SN.find(q=>q[0].test(x)); if(e&&!/^medialis$/.test(x)) o.push({k:e[1],y}); }); }); return o; });
  const snOrtak=(a,b)=>a.some(x=>b.some(z=>x.k===z.k&&!ayri(x.y,z.y)));

  /* ---------- kayıtlar ---------- */
  const an=k=>SID[k].anatomi||{}, var_=x=>!!x&&!/^[—–-]?$/.test(String(x).trim());
  const say={}; A.yapilar.forEach(y=>{ const s=y.name_tr.replace(/ \([^)]*\)/,''); say[s]=(say[s]||0)+1; });
  const ad=k=>{ const n=SID[k].name_tr, s=n.replace(/ \([^)]*\)/,''); return say[s]>1||/\((ayak|el)\)/.test(n)?n:s; };
  const KAS=A.yapilar.filter(y=>y.katman==='kas'&&y.anatomi).map(y=>y.id), SINIR=A.yapilar.filter(y=>y.katman==='sinir'&&y.anatomi).map(y=>y.id), DAMAR=A.yapilar.filter(y=>(y.katman==='arter'||y.katman==='ven')&&y.anatomi).map(y=>y.id);
  const pleksus=k=>/^plexus/i.test(SID[k].name_original||'');
  const bolgeleri=sakla(k=>BOLGELER.filter(b=>bol(b.id)&&((b.yumusak||[]).includes(k)||(b.ekYum||[]).includes(k)||b.k.includes(k))).map(b=>b.id));
  const UST_=new Set(['omuz','humerus','onkol','el']), uzuv=k=>{ const s=SAHNE_OF[k]; return UST_.has(s)?'ust':s==='omurga'?'omurga':'alt'; };
  const yerler=sakla(rol=>sakla(k=>(an(k).tutunma||[]).filter(t=>t[0]===rol).map(t=>(t[1]&&!sade(t[2]).includes(sade(t[1]))?t[1]+': ':'')+t[2]).join('; '))), yer=(k,rol)=>yerler(rol)(k);
  const not_=sakla(k=>[SID[k].not_,an(k).seyir,an(k).adlandirma,an(k).boyut,an(k).eksik].filter(var_).join('. '));
  /* bir sinirin adı ve yakınları: kendisi, dalı olduğu ve dalı olan sinirler */
  const snKim={}, snEbe={}; SINIR.forEach(k=>snKim[k]=sinirAd(SID[k].name_original).concat(sinirAd(SID[k].name_tr)));
  const govdeAd=k=>sade(SID[k].name_tr.replace(/ \([^)]*\)/,'')).replace(/ ?sinir$/,'');
  SINIR.forEach(k=>snEbe[k]=new Set(pleksus(k)?[]:SINIR.filter(e=>e!==k&&!pleksus(e)&&(/dal/.test(an(k).kok||'')&&snOrtak(sinirAd(an(k).kok),snKim[e])||sade(an(k).seyir).includes(govdeAd(e)+' sinirden ayril')||String(an(e).seyir||'').split(/[.;] /).some(c=>/ayrıl/.test(c)&&sade(c).includes(govdeAd(k)))))));
  const ata=sakla(k=>{ const g=new Set(), gez=x=>snEbe[x].forEach(e=>{ if(!g.has(e)){ g.add(e); gez(e); } }); gez(k); return g; });
  const akraba=(a,b)=>a===b||ata(a).has(b)||ata(b).has(a);
  const sinirleri=sakla(s=>{ const q=sinirAd(s); return SINIR.filter(k=>!pleksus(k)&&snOrtak(q,snKim[k])); });   // metinde adı geçen sinir kayıtları
  const cakisir=(s1,s2)=>{ if(snOrtak(sinirAd(s1),sinirAd(s2))) return true; const a=sinirleri(s1), b=sinirleri(s2); return a.some(x=>b.some(y=>akraba(x,y))); };
  const tekSinir=sakla(k=>{ const s=an(k).innervasyon||''; return var_(s)&&!/;|\d\.|bazen|biri| bölüm n|dalları/.test(s)&&sinirAd(s).length>0&&!sinirAd(an(k).adlandirma).length&&s.length<48; });

  /* ---------- seçenek seçimi: aynı grup, aynı bölge, aynı uzuv önce ---------- */
  const rast=n=>Math.floor(Math.random()*n), karis=l=>{ l=l.slice(); for(let i=l.length;i>1;){ const j=rast(i--); [l[i],l[j]]=[l[j],l[i]]; } return l; };
  const yakin=(k,x)=>(SID[k].grup===SID[x].grup?0:bolgeleri(k).some(b=>bolgeleri(x).includes(b))?1:uzuv(k)===uzuv(x)?2:4);
  /* aday: [{t:metin, k:kaynak yapı}] → en yakınlardan 3 yanlış */
  function enYakin(k,dogru,aday,en=9){ const g=new Set([sade(dogru)]), l=[]; karis(aday).map(a=>({...a,u:yakin(k,a.k)+Math.min(1.5,Math.abs(a.t.length-dogru.length)/45)})).sort((a,b)=>a.u-b.u).forEach(a=>{ const s=sade(a.t); if(!g.has(s)){ g.add(s); l.push(a.t); } }); return l.slice(0,en); }
  const yeter=(k,dogru,aday)=>{ const g=new Set([sade(dogru)]), l=komsu(k,aday); let uz=false, n=false; for(const a of l){ if(g.add(sade(a.t)).size>3) n=true; uz=uz||uzunMu(dogru,a.t); if(n&&uz) return true; } return false; };   // aynı uzuvdan en az üç ayrı ve biri yeterince uzun yanlış seçenek var mı
  /* başka uzvun yapısı yanlış seçenek olmaz: bakmadan elenir */
  const komsu=(k,aday)=>aday.filter(a=>yakin(k,a.k)<=2);
  /* doğru yanıt uzunsa seçeneklerden en az biri ona yakın uzunluktadır, yoksa yanıt boyundan anlaşılır */
  const UZ=34, uzunMu=(d,t)=>d.length<=UZ||t.length>=d.length*.6;
  function sec3(k,dogru,aday){ const hep=enYakin(k,dogru,komsu(k,aday),99), l=karis(hep.slice(0,6)).slice(0,3); if(l.length<3) return null; if(!l.some(t=>uzunMu(dogru,t))){ const z=hep.find(t=>uzunMu(dogru,t)); if(!z) return null; l[2]=z; } return karis(l.concat(dogru)); }
  /* yanıtın adı soru kökünde yazıyor mu: “Piriformis: N. musculi piriformis” gibi */
  const kokHarf=w=>w.replace(/ph/g,'f').replace(/th/g,'t').replace(/x/g,'ks').replace(/c/g,'k'), sozcuk=sakla(s=>sade(s).split(' ').map(kokHarf).filter(w=>w.length>4&&!/^(sinir|parmak|kaslar|bolum|metakarp|metatars|falanks)/.test(w)));
  const sizar=(kok,yanit)=>sozcuk(kok).some(a=>sozcuk(yanit).some(b=>{ const n=Math.min(a.length,b.length,7); return a.slice(0,n)===b.slice(0,n); }));
  /* gövde ve ense kasları: kayıttaki yer adları geneldir (“oksipital kemik”, “transvers çıkıntılar”), birden çok kasa uyar */
  const GOVDE=k=>uzuv(k)==='omurga';
  /* çoktan seçmelisi iptal edilenler; kartları durur. [kimlik, neden] */
  const IPTAL=[[/^bilgi\|sn-(medulla|spinal|oksipital|sempatik|interkostal|frenik|rekurren[^|]*|dijital[^|]*)\|/,'Tek bir sinir değil ya da yanıtı kas veya deri alanı adı değildir.'],
    [/^bilgi\|sn-(?!(aksiller|muskulokutanoz|radial|medianus|ulnaris|torasikus-longus|torakodorsal|femoral|obturator|gluteal-superior|gluteal-inferior|siyatik|pudendal)\|)[^|]*\|kok$/,'Kök düzeyi kaynaklarda değişir ya da ezber ayrıntısıdır.'],
    [/^bilgi\|sn-ulnar-derin\|/,'Ulnar sinirin kendi kaslarından ayrılamıyor.']];
  const iptal=id=>IPTAL.some(q=>q[0].test(id));
  /* tek tek sorulmayan orta omurlar: sayarak bulunur, bir şey öğretmez */
  const ORTA_OMUR=/^(C[3-6]|T[2-9]|T1[01]|L[2-4]) omuru$/;

  const alan={ // çoktan seçmeli: (k) → [aday] ya da null
    sinir:k=>tekSinir(k)?KAS.filter(x=>tekSinir(x)&&!cakisir(an(x).innervasyon,[an(k).innervasyon,not_(k)].join('; '))&&!SINIR.some(s=>!pleksus(s)&&snOrtak(snKim[s],sinirAd(an(x).innervasyon))&&ortak(kokler(an(s).motor),kokler(ad(k))))).map(x=>({t:an(x).innervasyon,k:x})):null,
    bas:k=>tutun(k,'başlangıç'), son:k=>tutun(k,'sonlanma'),
    cift:k=>{ const b=yer(k,'başlangıç'), s=yer(k,'sonlanma'); if(!b||!s) return null; const B=kokler(b), S=kokler(s); return KAS.filter(x=>x!==k&&yer(x,'başlangıç')&&yer(x,'sonlanma')&&SID[x].ust!==k&&(!ortak(B,kokler(yer(x,'başlangıç')+'; '+not_(x)))||!ortak(S,kokler(yer(x,'sonlanma')+'; '+not_(x))))).map(x=>({t:ad(x),k:x})); },
    kok:k=>{ const r=kokAralik(an(k).kok); if(!r||pleksus(k)||/[CTLS]\d|kök/.test(an(k).adlandirma||'')) return null; return SINIR.filter(x=>x!==k&&!pleksus(x)).map(x=>[x,kokAralik(an(x).kok)]).filter(([x,q])=>q&&q.every(a=>r.every(b=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])>1))&&uzuv(x)===uzuv(k)).map(([x])=>({t:an(x).kok,k:x})); },
    motor:k=>snMetin(k,'motor'), duyu:k=>snMetin(k,'duyu'),
    uyar:k=>pleksus(k)?null:KAS.filter(x=>var_(an(x).innervasyon)&&!sinirleri(an(x).innervasyon+'; '+(an(x).adlandirma||'')).some(s=>akraba(s,k))&&!ortak(kokler(ad(x)),kokler(an(k).motor))).map(x=>({t:ad(x),k:x}))
  };
  /* sitedeki kayıtta yazmasa da başka kitaplarda geçen tutunmalar: doğru yanıt değişmez, yalnız bu yerler o kasın yanlış seçeneği yapılmaz */
  const KACIN=[['ks-apb','başlangıç',/transvers karpal|retinakulum/],['ks-opponens-pollisis','başlangıç',/transvers karpal|retinakulum/],['ks-adm','başlangıç',/transvers karpal|retinakulum|hamatum/],['ks-abduktor-digiti-minimi-ayak','sonlanma',/5 metatars/],['ks-latissimus-dorsi','başlangıç',/alt acisi|kosta/],['ks-fpl','başlangıç',/medial epikondil/],['ks-fku','sonlanma',/retinakulum/],['ks-edk','sonlanma',/ekstansor mekanizma/],['ks-ei','sonlanma',/sagital/],['ks-edm','sonlanma',/sagital/],['ks-ekrl','başlangıç',/epikondil/],['ks-ekrb','başlangıç',/suprakond/],['ks-edk','başlangıç',/suprakond/],
    ...['apl','epb','epl','ei','fdp','fpl','tibialis-anterior','edl','ehl','fhl','fdl','peroneus-tertius','tibialis-posterior'].map(k=>['ks-'+k,'başlangıç',/interosseoz membran/]),
    ...['vastus-lateralis','vastus-medialis','vastus-intermedius','biseps-femoris-kisa'].map(k=>['ks-'+k,'başlangıç',/femur saft|linea aspera|trokanter|suprakond/]),
    ['ks-gastroknemius','başlangıç',/suprakond/],['ks-plantaris','başlangıç',/femur kondil/],['ks-popliteus','başlangıç',/fibula basi/],['ks-soleus','başlangıç',/interosseoz membran/],['ks-peroneus-longus','başlangıç',/tibia/],['ks-tibialis-posterior','sonlanma',/kalkaneus/],['ks-pektineus','sonlanma',/linea aspera/]];
  /* deri alanları iç içe geçen kasık sinirleri birbirinin yanlış seçeneği olmaz */
  const KASIK=/^sn-(iliohipogastrik|ilioinguinal|genitofemoral|pudendal|femoral-kutanoz-arka)$/;
  const kacin=(k,rol,t)=>KACIN.some(q=>q[0]===k&&q[1]===rol&&q[2].test(sade(t)));
  function tutun(k,rol){ const d=yer(k,rol); if(!d||d.length>95) return null; const H=kokler(d+'; '+not_(k)); if(!kokler(d).length) return null; return KAS.filter(x=>x!==k&&yer(x,rol)&&yer(x,rol).length<=95&&!ortak(H,kokler(yer(x,rol)))&&!ortak(kokler(d),kokler(yer(x,rol)))&&!kacin(k,rol,yer(x,rol))).map(x=>({t:yer(x,rol),k:x})); }
  const bosMu=s=>!var_(s)||/\byok\b/i.test(s);
  function snMetin(k,f){ const d=an(k)[f]; if(pleksus(k)||bosMu(d)||d.length>110) return null; const H=kokler(d); return SINIR.filter(x=>x!==k&&!pleksus(x)&&!akraba(x,k)&&!bosMu(an(x)[f])&&an(x)[f].length<=110&&!ortak(H,kokler(an(x)[f]))&&(f!=='duyu'||!(KASIK.test(k)&&KASIK.test(x)))&&(f!=='duyu'||/kapsül/.test(d)||!/kapsül/.test(an(x)[f]))).map(x=>({t:an(x)[f],k:x})); }
  /* “C(5)6–T1” → [[5,9],[6,9]]; bir sinirin ya da pleksusun dalı diye yazılanlar null */
  function kokAralik(s){ s=String(s||''); const T={C:0,T:8,L:20,S:25}, m=s.match(/^([CTLS])(?:\((\d)\))?(\d+)(?:[–-]([CTLS])?(\d+))?/); if(!m) return null; const son=m[5]?T[m[4]||m[1]]+ +m[5]:T[m[1]]+ +m[3]; return [m[3],m[2]].filter(Boolean).map(b=>[T[m[1]]+ +b,son]); }
  /* kayıttaki sinir adı bu sinirin kendisi mi: ana sinir ile dalı birbirinin yerine geçmez (kısa baş biseps femoris derin peronealin, FKU derin ulnarın kası değildir) */
  const ayniAd=(a,b)=>a.length===1&&b.length>0&&b.every(x=>x.k===a[0].k&&x.y.size===a[0].y.size&&[...x.y].every(z=>a[0].y.has(z)));
  const adlar=k=>[sinirAd(SID[k].name_original),sinirAd(SID[k].name_tr)];
  const kendisi=(metin,k)=>!pleksus(k)&&!/ dalı$/.test(SID[k].name_tr)&&adlar(k).some(b=>ayniAd(sinirAd(metin),b));
  const sinirKim=sakla(s=>SINIR.filter(k=>kendisi(s,k)&&!iptal('bilgi|'+k+'|uyar')));
  const uyarilan=sakla(k=>KAS.filter(x=>tekSinir(x)&&kendisi(an(x).innervasyon,k))), uyarSor=k=>uyarilan(k).filter(x=>!sizar(ad(k),ad(x)));

  /* ---------- havuz ---------- */
  const metin=sade(JSON.stringify(A.yapilar.map(y=>[y.name_tr,y.not_,y.anatomi]))+' '+JSON.stringify(A.yaklasim||{})+' '+KAYIT.map(o=>o.govde).join(' '));
  const nokta=NOKTA.filter(n=>n.ara.some(a=>metin.includes(a)));
  const tutunan=n=>{ if(n.kasyok) return {bas:[],son:[]}; const g=rol=>KAS.filter(k=>n.ara.some(a=>(' '+sade(yer(k,rol))).includes(' '+a))); return {bas:g('başlangıç'),son:g('sonlanma')}; };
  const slug=s=>sade(s).replace(/ /g,'-');
  function secIptal(o){ if(iptal(o.id)) return true; const k=o.k;
    if(o.tur==='nokta') return !noktaSor(o.n).length; if(o.tur==='kas') return GOVDE(k)||sizar(ad(k),o.alan==='cift'?yer(k,'başlangıç')+' '+yer(k,'sonlanma'):deger(o)());
    return o.alan==='duyu'?sizar(ad(k),deger(o)()):o.alan==='motor'?!/^sn-(femoral|tibial)$/.test(k)&&sizar(ad(k),deger(o)()):false; }
  /* noktaya tutunan kaslardan sorulabilenler: adı yanıtı vermeyen ve o kemikle aynı uzuvdan olanlar */
  const noktaSor=n=>{ const t=tutunan(n); return [...new Set([...t.bas,...t.son])].filter(k=>uzuv(k)===uzuv(n.k)&&!sizar(n.ad,ad(k))&&yeter(k,ad(k),noktaAday(n))); };
  let ERISKIN=null, COCUK_=null, cocukSay=-1;
  function eriskin(){
    if(ERISKIN) return ERISKIN; const L=ERISKIN=[], ek=o=>{ if(o.bic[0]==='sec'&&secIptal(o)) o.bic=o.bic.slice(1); if(o.bic.length) L.push(o); };
    const kemik=new Map(); parts.forEach(m=>{ const u=m.userData; if(u.soft||u.cocuk||u.side==='L'||!BOLGE_OF[u.k]) return; if(!ORTA_OMUR.test(u.label)) kemik.set(u.k+'/'+slug(u.label),u); });
    kemik.forEach((u,id)=>{ const o={konu:'kemik',tur:'kemik',k:u.k,etiket:u.label,b:[BOLGE_OF[u.k]]}; ek({...o,id:'bul|'+id,bic:['bul']}); ek({...o,id:'ad|'+id,bic:['ad']}); });
    nokta.forEach(n=>{ const o={konu:'kemik',tur:'nokta',n,k:n.k,b:[BOLGE_OF[n.k]]}, t=tutunan(n); ek({...o,id:'bul|nokta/'+n.id,bic:['bul']}); ek({...o,id:'ad|nokta/'+n.id,bic:['ad']}); if(t.bas.length||t.son.length){ const q={...o,alan:'tutunan',id:'bilgi|nokta/'+n.id+'|tutunan',bic:['kart']}; if(noktaSor(n).length) q.bic.unshift('sec'); ek(q); } });
    KAS.forEach(k=>{ const o={konu:'kas',tur:'kas',k,b:bolgeleri(k)}, a=an(k); ek({...o,id:'bul|'+k,bic:['bul']}); ek({...o,id:'ad|'+k,bic:['ad']});
      [['sinir',a.innervasyon],['bas',yer(k,'başlangıç')],['son',yer(k,'sonlanma')],['islev',a.islev],['cift',1]].forEach(([f,v])=>{ if(!var_(v)) return; const bic=f==='cift'?[]:['kart']; if(alan[f]){ const q=alan[f](k), d=f==='cift'?ad(k):v; if(q&&yeter(k,d,q)) bic.unshift('sec'); } if(bic.length) ek({...o,alan:f,id:'bilgi|'+k+'|'+f,bic}); }); });
    SINIR.forEach(k=>{ const o={konu:'sinir',tur:'sinir',k,b:bolgeleri(k)}, a=an(k); if(!pleksus(k)){ ek({...o,id:'bul|'+k,bic:['bul']}); ek({...o,id:'ad|'+k,bic:['ad']}); }
      [['kok',a.kok],['seyir',a.seyir],['motor',a.motor],['duyu',a.duyu],['risk',a.risk],['uyar',uyarSor(k).length]].forEach(([f,v])=>{ if(!v||f!=='uyar'&&!var_(v)) return; if((f==='motor'||f==='duyu')&&/^yok\.?$/i.test(String(v).trim())) return; const bic=f==='uyar'?[]:['kart']; if(alan[f]){ const q=alan[f](k), d=f==='uyar'?ad(uyarSor(k)[0]):v; if(q&&yeter(k,d,q)) bic.unshift('sec'); } if(bic.length) ek({...o,alan:f,id:'bilgi|'+k+'|'+f,bic}); }); });
    /* damarlarda yanlış seçeneğin yanlışlığı kayıttan denetlenemez (aynı yeri birden çok damar besler): bilgi soruları yalnız karttır */
    DAMAR.forEach(k=>{ const o={konu:'damar',tur:'damar',k,b:bolgeleri(k)}; ek({...o,id:'bul|'+k,bic:['bul']}); ek({...o,id:'ad|'+k,bic:['ad']}); ['seyir','dallar','besler','risk'].forEach(f=>{ if(var_(damarD(k,f))) ek({...o,alan:f,id:'bilgi|'+k+'|'+f,bic:['kart']}); }); });
    Object.entries(A.yaklasim||{}).forEach(([b,l])=>{ if(bol(b)) l.forEach(y=>ek({konu:'sinir',tur:'yaklasim',y,b:[b],k:BOLGE[b].k[0],alan:'yaklasim',id:'bilgi|yaklasim/'+b+'/'+slug(y[0])+'|sinir',bic:['kart']})); });
    return L;
  }
  function noktaAday(n){ const t=tutunan(n), g=new Set([...t.bas,...t.son]); return KAS.filter(k=>uzuv(k)===uzuv(n.k)&&!g.has(k)&&!(n.dis||[]).includes(k)&&!KACIN.some(q=>q[0]===k&&q[2].test(sade(n.ad)+' '+n.ara.join(' ')))&&!n.kem.some(x=>(' '+sade([yer(k,'başlangıç'),yer(k,'sonlanma'),not_(k)].join(' '))).includes(' '+x))).map(k=>({t:ad(k),k})); }
  /* çocuk: ağlar yüklendikten sonra kurulur; parmak falanksları tek tek sorulmaz */
  function cocuk(){
    if(COCUK_&&cocukSay===COCUK.m.length) return COCUK_; cocukSay=COCUK.m.length; const L=COCUK_=[], g=new Set();
    COCUK.m.forEach(m=>{ const u=m.userData; if(u.side==='L'||u.tur==='kemik'||/falanks$/.test(u.kod||'')) return; const id=slug(u.ad); if(g.has(id)||!BOLGE_OF[u.k]) return; g.add(id); const o={konu:'kemik',tur:'plak',k:u.k,etiket:u.ad,cins:u.tur==='fiz'?'fiz':'epifiz',kod:u.kod,b:[BOLGE_OF[u.k]]}; L.push({...o,id:'cocuk|bul|'+id,bic:['bul']},{...o,id:'cocuk|ad|'+id,bic:['ad']}); });
    ((A.cocuk||{}).yas||[]).forEach(([gr,r])=>r.forEach(([mer,bel,kap])=>{ const b=cocukBolge(gr,mer), o={konu:'kemik',tur:'yas',mer,b,k:b.length?BOLGE[b[0]].k[0]:null}; [['belirme',bel],['kapanma',kap]].forEach(([f,v])=>{ if(var_(v)&&!/^yazmıyor$/i.test(v)) L.push({...o,alan:f,deger:v,id:'cocuk|bilgi|'+slug(mer)+'|'+f,bic:['kart']}); }); }));
    return L;
  }
  /* tablo başlığı ve merkez adından bölge: bölgenin ya da kemiğinin adı geçiyorsa o, yoksa başlıktaki ilk bölge */
  function cocukBolge(gr,mer){ const t=sade(mer), G=sade(gr), l=BOLGELER.filter(b=>bol(b.id)&&G.includes(sade(b.ad).split(' ')[0])); const ozel=[[/tuberkulum|humerus basi/,'proksimal-humerus'],[/kapitell|trokle|epikondil/,'distal-humerus'],[/trokanter|femur basi/,'proksimal-femur'],[/femur distal/,'distal-femur'],[/distal epifiz/,/ayak/.test(G)?'ayak-bilegi':'el-bilegi'],[/fibula proksimal/,'kruris']].find(q=>q[0].test(t)); if(ozel&&BOLGE[ozel[1]]) return [ozel[1]]; return l.length?[l[0].id]:[]; }

  /* ---------- soru: kalem + biçim → {bas, soru, secenek, dogru, yanit:[[başlık, metin]]} ---------- */
  const YUM=new Set(['kas','sinir','damar']);
  const SORU={sinir:'Siniri hangisidir?',bas:'Başlangıcı neresidir?',son:'Sonlanması neresidir?',islev:'İşlevi nedir?',cift:'Bu kas hangisidir?',kok:'Kökleri hangisidir?',seyir:'Seyri nasıldır?',motor:'Hangi kasları uyarır?',duyu:'Duyu alanı neresidir?',risk:'Nerede risk altındadır?',dallar:'Dalları nelerdir?',besler:'Nereyi besler?',uyar:'Hangi kası uyarır?',tutunan:'Hangi kas buraya tutunur?',yaklasim:'İnternervöz plan ve risk altındaki sinir nedir?',belirme:'Kemikleşme merkezi kaç yaşında belirir?',kapanma:'Kaç yaşında kapanır?'};
  const KART={sinir:'Siniri nedir?',kok:'Kökleri nelerdir?',tutunan:'Hangi kaslar buraya tutunur?'};
  const kasOz=k=>[['Başlangıç',yer(k,'başlangıç')],['Sonlanma',yer(k,'sonlanma')],['Sinir',an(k).innervasyon],['İşlev',an(k).islev],['Seyir, yön',an(k).seyir]];
  const sinirOz=k=>[['Kökler',an(k).kok],['Seyir',an(k).seyir],['Motor',an(k).motor],['Duyu',an(k).duyu],['Risk',an(k).risk]];
  function damarD(k,f){ const v=an(k)[f]; return f==='dallar'?(v||[]).map(d=>d[1]?d[0]+': '+d[1]:d[0]).join(' · '):v; }
  const damarOz=k=>[['Seyir',an(k).seyir],[SID[k].katman==='ven'?'Topladığı dallar':'Dallar',damarD(k,'dallar')],[SID[k].katman==='ven'?'Topladığı yer':'Beslediği yer',an(k).besler],['Risk',an(k).risk]];
  const noktaOz=n=>{ const t=tutunan(n); return [['Kemik',RINFO[n.k].name],['Buradan başlayan',t.bas.map(ad).join(', ')],['Buraya yapışan',t.son.map(ad).join(', ')]]; };
  const ozet=o=>(o.tur==='kas'?kasOz(o.k):o.tur==='sinir'?sinirOz(o.k):o.tur==='damar'?damarOz(o.k):o.tur==='nokta'?noktaOz(o.n):o.tur==='yaklasim'?[['İnternervöz plan',o.y[1]],['Risk altındaki sinir',o.y[2]]]:o.tur==='yas'?[[o.alan==='belirme'?'Belirme':'Kapanma',kaynaksiz(o.deger)]]:o.tur==='plak'?plakOz(o):[['Bölge',BOLGE[o.b[0]].ad],['Latince',RINFO[o.k].lat.replace(' · şematik geometri','')]]).filter(x=>var_(x[1]));
  function plakOz(o){ const y=t=>t&&(t.includes(' / ')?'erkekte '+t.replace(' / ',', kızda '):t)+' yaş', c=A.cocuk; return [['Belirme',o.cins==='epifiz'?y((c.belirme||{})[o.kod]):''],['Kapanma',y((c.kapanis||{})[o.kod])]]; }
  const adi=o=>YUM.has(o.tur)?ad(o.k):o.tur==='nokta'?o.n.ad:o.tur==='yaklasim'?BOLGE[o.b[0]].ad+': '+o.y[0].toLocaleLowerCase('tr')+(/yaklaşım/i.test(o.y[0])?'':' yaklaşım'):o.tur==='yas'?o.mer:kemikAd(o.k,o.etiket);
  /* “5. parmak orta falanks” elde de vardır: ayaktaki adında yazar */
  const kemikAd=(k,e)=>k==='ayak-falanks'?e+' (ayak)':e;
  const ALAN_AD={sinir:'Sinir',bas:'Başlangıç',son:'Sonlanma',islev:'İşlev',kok:'Kökler',seyir:'Seyir',motor:'Motor',duyu:'Duyu',risk:'Risk',dallar:'Dallar',besler:'Beslediği yer'};
  const deger=o=>({sinir:()=>an(o.k).innervasyon,bas:()=>yer(o.k,'başlangıç'),son:()=>yer(o.k,'sonlanma'),islev:()=>an(o.k).islev})[o.alan]||(()=>o.tur==='damar'?damarD(o.k,o.alan):an(o.k)[o.alan]);
  /* adlandırma seçenekleri: aynı türden, aynı ya da komşu bölgeden adlar */
  function adSec(o){ let l; const d=adi(o);
    if(o.tur==='kas'||o.tur==='sinir') return sec3(o.k,d,(o.tur==='kas'?KAS:SINIR.filter(k=>!pleksus(k))).filter(k=>k!==o.k&&SID[k].ust!==o.k&&SID[o.k].ust!==k).map(k=>({t:ad(k),k})));
    if(o.tur==='damar') return sec3(o.k,d,DAMAR.filter(k=>k!==o.k&&SID[k].katman===SID[o.k].katman).map(k=>({t:ad(k),k})));
    if(o.tur==='nokta') l=nokta.filter(n=>n!==o.n).map(n=>[n.ad,n.k===o.k?0:SAHNE_OF[n.k]===SAHNE_OF[o.k]?1:uzuv(n.k)===uzuv(o.k)?2:5]);
    else if(o.tur==='kemik') l=eriskin().filter(x=>x.tur==='kemik'&&x.bic[0]==='ad'&&x.id!==o.id&&!benzer(x.k,o.k)).map(x=>[adi(x),x.k===o.k?0:x.b[0]===o.b[0]?1:SAHNE_OF[x.k]===SAHNE_OF[o.k]?2:5]);
    else l=cocuk().filter(x=>x.tur==='plak'&&x.bic[0]==='ad'&&x.id!==o.id&&x.cins===o.cins).map(x=>[x.etiket,(x.k===o.k?0:x.b[0]===o.b[0]?1:SAHNE_OF[x.k]===SAHNE_OF[o.k]?2:uzuv(x.k)===uzuv(o.k)?3:6)+(/^meta/.test(x.k)&&!/^meta/.test(o.k)?4:0)]);
    const g=new Set([d]), y=karis(l).sort((a,b)=>a[1]-b[1]).map(x=>x[0]).filter(x=>!g.has(x)&&g.add(x)).slice(0,6); return y.length<3?null:karis(karis(y).slice(0,3).concat(d)); }
  /* birbirinin parçası olan ya da sınırı modelde keyfî çizilen kemik bölümleri: biri öbürünün yanlışı sayılmaz */
  const BENZER=[['asetabulum','pelvis'],['malleol','distal-tibia'],['malleol','fibula'],['subtrokanterik','femur-saft'],['subtrokanterik','intertrokanterik'],['intertrokanterik','femur-boynu'],['femur-boynu','femur-basi'],['radius-basi','radius-saft'],['olekranon','ulna-saft'],['tibia-plato','tibia-saft'],['tibia-saft','distal-tibia'],['femur-saft','distal-femur'],['humerus-saft','distal-humerus'],['humerus-saft','proksimal-humerus'],['radius-saft','distal-radius'],['ulna-saft','distal-ulna']], benzer=(a,b)=>BENZER.some(q=>q.includes(a)&&q.includes(b)&&a!==b);
  function kur(o,bic){
    const q={o,bic,ad:adi(o)};
    if(bic==='bul') return {...q,bas:q.ad,soru:'Modelde bulun ve dokunun.'};
    if(bic==='ad'){ const s=adSec(o); return s&&{...q,bas:o.tur==='kas'?'İşaretli kas':o.tur==='sinir'?'İşaretli sinir':o.tur==='damar'?SID[o.k].katman==='ven'?'İşaretli toplardamar':'İşaretli atardamar':o.tur==='nokta'?'İşaretli nokta':o.tur==='plak'?(o.cins==='fiz'?'İşaretli büyüme plağı':'İşaretli epifiz ya da apofiz'):'İşaretli kemik',soru:'Adı nedir?',secenek:s,dogru:q.ad}; }
    if(bic==='kart') return {...q,bas:q.ad,soru:o.tur==='damar'&&SID[o.k].katman==='ven'&&{besler:'Nerenin kanını toplar?',dallar:'Hangi dalları alır?'}[o.alan]||KART[o.alan]||SORU[o.alan],yanit:YUM.has(o.tur)?[[o.tur==='damar'&&SID[o.k].katman==='ven'&&{besler:'Topladığı yer',dallar:'Topladığı dallar'}[o.alan]||ALAN_AD[o.alan],deger(o)()]]:ozet(o)};
    let d, aday, bas=q.ad, ipucu=null;
    if(o.alan==='uyar'){ d=ad(karis(uyarSor(o.k))[0]); aday=alan.uyar(o.k); }
    else if(o.alan==='cift'){ d=ad(o.k); aday=alan.cift(o.k); bas='Hangi kas?'; ipucu=[['Başlangıç',yer(o.k,'başlangıç')],['Sonlanma',yer(o.k,'sonlanma')]]; }
    else if(o.alan==='tutunan'){ const k=karis(noktaSor(o.n))[0]; if(!k) return null; d=ad(k); const s=sec3(k,d,noktaAday(o.n)); return s&&{...q,bas,soru:SORU.tutunan,secenek:s,dogru:d}; }
    else { d=deger(o)(); aday=alan[o.alan](o.k); }
    const s=aday&&sec3(o.k,d,aday); return s&&{...q,bas,soru:SORU[o.alan],secenek:s,dogru:d,ipucu};
  }
  return {eriskin,cocuk,kur,ozet,adi,benzer,nokta,karis,alan,KAS,SINIR,DAMAR,ad,yer,uyarilan,sinirKim,noktaAday,snEbe,akraba,enYakin};
})(sade);
