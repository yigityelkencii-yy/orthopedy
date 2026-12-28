/* İstanbul sahnesinin kapısı: yükleyici ve ilk ziyaretteki açılış animasyonunun kararı. Sahnenin kendisi gezinti/ klasöründedir ve yalnız gerekince iner.
   Açılış yalnız ana adreste ve cihazda ilk kez oynar. Oynamadığı yerler: doğrudan bir kayda ya da sayfaya açılan bağlantı, hareketi azaltan ayar, veri tasarrufu,
   yavaş bağlantı ya da cihaz. #/acilis adresi onu yeniden oynatır. Atlasın açılışını bekletmez: resimler iskeletten sonra gelir, YETIS süresinde inmezse ya da inenler KURMA süresinde ilk kareyi çizmezse atlanır; atlanınca ya da “Atla”ya basılınca kalan indirme kesilir.
   gezinti/ yolları bilerek parçalı yazıldı: sw.js bu dosyaları herkes için önceden indirmesin. */
'use strict';
const GEZ=(()=>{
  const K='gezinti/', B=navigator.connection||{}, azVeri=()=>!!B.saveData||matchMedia('(prefers-reduced-data:reduce)').matches; let kes=new AbortController(), dosya={}, res={}; const kodlar={};
  /* bir kez başarıyla inen betik yeniden eklenmez; inmeyen, sonraki denemede yeniden istenir */
  const js=u=>kodlar[u]||(kodlar[u]=new Promise((ok,hata)=>{ const s=document.createElement('script'); s.src=u; s.async=false; s.onload=ok; s.onerror=()=>{ delete kodlar[u]; s.remove(); hata(new Error(u+' okunamadı')); }; document.head.append(s); }));
  const kod=()=>Promise.all([window.EKLEM_EKSEN||js('veri/eklem-eksen.js'),...['durus','yuruyus','sahne'].map(a=>js(K+a+'.js'))]);
  const veri=(ad,oncelik)=>dosya[ad]||(dosya[ad]=fetch(K+ad+'.json',{signal:kes.signal,priority:oncelik||'auto'}).then(r=>{ if(!r.ok) throw new Error(ad+' '+r.status); return r.arrayBuffer(); }).catch(e=>{ delete dosya[ad]; throw e; }));
  /* telefonda ve veri tasarrufunda yarı boy resim */ const kucuk=()=>Math.min(screen.width,screen.height)<600||azVeri(), yol=ad=>K+'fon/'+(kucuk()?'k/':'')+ad+'.webp';
  const resim=(ad,oncelik)=>(res[ad]||(res[ad]=(()=>{ const i=new Image(), x={i}; x.p=new Promise((ok,no)=>{ x.no=no; i.decoding='async'; if(oncelik) i.fetchPriority=oncelik; i.onload=()=>ok(i); i.onerror=()=>{ if(res[ad]===x) delete res[ad]; no(new Error(ad+' okunamadı')); }; i.src=yol(ad); }); x.p.catch(()=>{}); return x; })())).p;
  /* kal dışındaki resimleri bırak; inmekte olanın indirmesi kesilir */
  const resimBirak=(kal=[])=>{ for(const ad in res) if(!kal.includes(ad)){ const {i,no}=res[ad]; delete res[ad]; if(!i.complete){ i.onload=i.onerror=null; i.src=''; no(new Error('vazgeçildi')); } } };
  /* çözünürlük: Hafif görünümde (seçilmiş ya da ölçülmüş) ve az bellekli cihazda daha düşük başlar; sahne kare süresine göre kendi ayarlar */
  const zayif=()=>navigator.deviceMemory<4||typeof KIP!=='undefined'&&(KIP.secim==='hafif'||KIP.secim==='oto'&&KIP.hiz==='hafif'), oran=()=>Math.min(zayif()?1.5:2,window.devicePixelRatio||1);
  return {K,js,kod,veri,resim,resimBirak,azVeri,
    /* bütün indirmeleri kes, eldekileri bellekten bırak */
    birak(){ kes.abort(); kes=new AbortController(); dosya={}; resimBirak(); },
    /* açılış animasyonu: düşük öncelikle önceden indir; kur() eldekileri kullanır. Liste, sahnedeki GEZINTI.resimler('salacak',true) ile aynıdır */
    film:()=>Promise.all([kod(),veri('iskelet','low'),...['gok','sehir','kizkulesi','vapur','marti','su','tas','lale','esya','firca'].map(a=>resim(a,'low'))]),
    kur:async o=>{ const [ab]=await Promise.all([veri('iskelet'),kod()]); return GEZINTI.kur({al:resim,iskelet:o.iskelet||GEZINTI.iskeletCoz(ab),px:oran(),...o}); }};
})();
const ACILIS=(()=>{
  const ANAHTAR='acilis-animasyonu', YETIS=1500, KURMA=5000, zorla=/^#\/?acilis$/.test(location.hash); if(zorla) try{ history.replaceState(null,'','#/'); }catch(e){ location.hash='#/'; }
  const al=()=>{ try{ return localStorage.getItem(ANAHTAR); }catch(e){ return 'yok'; } }, yaz=v=>{ try{ localStorage.setItem(ANAHTAR,v); }catch(e){} }, b=navigator.connection||{};
  const uygun=/^#?\/?$/.test(location.hash)&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&location.protocol!=='file:'&&'WebGL2RenderingContext' in window&&(zorla||(!al()||al()==='1')&&!GEZ.azVeri()&&!(b.effectiveType&&b.effectiveType!=='4g')&&!(b.downlink&&b.downlink<3)&&!(navigator.deviceMemory<4)&&!(navigator.hardwareConcurrency<4));
  const A={etkin:uygun,getir(){},birak(){},atlasHazir:()=>false}; if(!uygun) return A;
  const k=document.createElement('div'); k.id='acilis'; k.innerHTML='<style>#acilis{position:fixed;inset:0;z-index:60;overflow:hidden;background:#d9b183;transition:opacity .8s;color:#fff6e2}#acilis.git{opacity:0;pointer-events:none}#acilis.hizli{transition-duration:.3s}#acilis canvas,#acilis picture img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#acilis canvas{opacity:0;transition:opacity .45s;touch-action:none}#acilis.oyna canvas{opacity:1}#acilis p{position:absolute;left:max(24px,6vw);right:max(24px,6vw);top:clamp(24px,9vh,90px);margin:0;font-size:clamp(30px,5.2vw,64px);line-height:1.04;font-weight:700;font-stretch:108%;letter-spacing:-.02em;max-width:11em;text-wrap:balance;color:#fff8e6;text-shadow:0 2px 22px rgb(58 40 60/.55);transition:opacity .6s}#acilis.sus p{opacity:0}#acilis span{position:absolute;left:max(24px,6vw);bottom:max(28px,env(safe-area-inset-bottom));font-size:15px;text-shadow:0 1px 8px rgb(40 26 44/.9)}#acilis.oyna span{display:none}#acilis button{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));min-height:44px;padding:0 20px;border-radius:8px;background:#0f3d3de0;color:#eaf5f2;font-weight:600}</style><picture><source media="(max-aspect-ratio:1/1)" srcset="'+GEZ.K+'fon/afis-dik.webp"><img alt="" src="'+GEZ.K+'fon/afis.webp"></picture><canvas aria-hidden="true"></canvas><p>Kırık Sınıflandırma İskeleti</p><span>İskelet yükleniyor</span><button type="button">Atla</button>';
  document.body.append(k); let durum='bekle', sonra=null, film=null, zaman=0, dosya=null;
  /* js/baslat.js atlasın iskeleti inince çağırır: sahnenin dosyaları onunla yarışmaz */
  A.getir=()=>{ if(durum==='bekle'&&!dosya){ dosya=yavas()?Promise.reject(new Error('bağlantı yavaş')):GEZ.film(); dosya.catch(()=>{}); } };
  /* atlasın iskeleti ne hızla indiyse animasyon da öyle iner: 4 sn'den uzun sürecekse hiç başlanmaz (iPhone ve Firefox bağlantı türünü söylemez) */
  const yavas=()=>{ const r=performance.getEntriesByName(new URL('veri/iskelet.json',document.baseURI).href).pop(), s=r&&r.responseEnd-r.responseStart; return !zorla&&!!r&&r.transferSize>1e5&&s>0&&(Math.min(screen.width,screen.height)<600?6e5:11e5)/(r.transferSize/s)>4000; };
  /* perde kalkar. kurul: atlasın kendi açılışı (kemiklerin toplanması) oynasın */
  const kaldir=(hizli,kurul)=>{ if(durum==='bitti') return; durum='bitti'; GEZ.birak(); /* inmekte olan kesilir, bitmiş olan bellekten çıkar */ A.etkin=false; clearTimeout(zaman); removeEventListener('keydown',tus,true); if(hizli) k.classList.add('hizli'); k.classList.add('git'); if(sonra){ if(kurul) sonra(); else { document.body.classList.add('hazir'); ciz(true); } } setTimeout(()=>{ if(film) film.kapat(); k.remove(); },hizli?320:850); };
  const atla=()=>{ yaz('2'); kaldir(true,durum!=='film'); }, tus=e=>{ if(/^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); atla(); };
  k.addEventListener('click',atla); addEventListener('keydown',tus,true);
  /* atlas açılamadı (WebGL yok, dosya inmedi): perde kalkar, altındaki uyarı görünür */
  A.birak=()=>kaldir(true,false);
  /* js/baslat.js atlas hazır olunca çağırır; true dönerse kemiklerin toplanması bekletilir */
  A.atlasHazir=f=>{ if(durum!=='bekle') return false; A.getir(); sonra=f; yaz(al()==='1'?'2':'1'); /* sahne ilk karesini çizene dek hep bir süre sınırı işler: inmeyen dosya ya da yavaş kurulum perdeyi takılı bırakmaz */ const sinir=ms=>{ clearTimeout(zaman); zaman=setTimeout(()=>kaldir(false,true),ms); }; sinir(zorla?15000:YETIS);
    dosya.then(async()=>{ if(durum!=='bekle') return; sinir(zorla?15000:KURMA); await GEZ.js(GEZ.K+'gecis.js'); if(durum!=='bekle') return; const f=await GEZINTI.gecis({kap:k,tuval:k.querySelector('canvas'),iptal:()=>durum==='bitti',bitti:yavas=>kaldir(false,!!yavas)}); if(durum!=='bekle') return f.kapat(); film=f; clearTimeout(zaman); durum='film'; yaz('2'); k.classList.add('oyna'); }).catch(e=>{ console.warn('Açılış atlandı:',e.message); kaldir(false,true); });
    return true; };
  return A;
})();
