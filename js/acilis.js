/* İstanbul sahnesinin kapısı: yükleyici ve ilk ziyaretteki açılış animasyonunun kararı. Sahnenin kendisi gezinti/ klasöründedir ve yalnız gerekince iner.
   Açılış yalnız ana adreste ve cihazda ilk kez oynar. Oynamadığı yerler: doğrudan bir kayda ya da sayfaya açılan bağlantı, hareketi azaltan ayar, veri tasarrufu,
   yavaş bağlantı ya da cihaz. #/acilis adresi onu yeniden oynatır. Atlasın açılışını bekletmez: resimler iskeletten sonra gelir, YETIS süresinde yetişmezse atlanır.
   gezinti/ yolları bilerek parçalı yazıldı: sw.js bu dosyaları herkes için önceden indirmesin. */
'use strict';
const GEZ=(()=>{
  const K='gezinti/', js=u=>new Promise((ok,hata)=>{ const s=document.createElement('script'); s.src=u; s.async=false; s.onload=ok; s.onerror=()=>hata(new Error(u+' okunamadı')); document.head.append(s); });
  const AD=['gok','sehir','sehirisik','kizkulesi','kizisik','vapur','marti','su','tas','lale','esya','firca']; let kod=null, isk=null; const res={};
  const kucuk=()=>Math.min(screen.width,screen.height)<600, resim=ad=>K+'fon/'+(kucuk()?'k/':'')+ad+'.webp';
  const kodAl=()=>kod||(kod=Promise.all(['../veri/eklem-eksen','durus','yuruyus','sahne'].map(a=>js(a[0]==='.'?a.slice(3)+'.js':K+a+'.js'))).catch(e=>{ kod=null; throw e; }));
  const iskAl=o=>isk||(isk=fetch(K+'iskelet.json',o).then(r=>{ if(!r.ok) throw new Error('iskelet '+r.status); return r.arrayBuffer(); }).catch(e=>{ isk=null; throw e; }));
  /* spor sahneleri: kodu, kasları ve fonları yalnız kendi adresleri açılınca iner */
  let sKod=null, kas=null; const sporAl=()=>sKod||(sKod=kodAl().then(()=>Promise.all(['kosu','pozlar','cisim','spor'].map(a=>js(K+a+'.js')))).catch(e=>{ sKod=null; throw e; })), kasAl=()=>kas||(kas=fetch(K+'kas.json').then(r=>{ if(!r.ok) throw new Error('kas '+r.status); return r.arrayBuffer(); }).catch(e=>{ kas=null; throw e; }));
  return {K,js,AD,resim,
    spor:async(kap,sahne)=>{ const [,ab,kb]=await Promise.all([sporAl(),iskAl(),kasAl()]); return GEZINTI.spor(kap,{sahne,kur:o=>GEZINTI.kur({resim,iskelet:GEZINTI.iskeletCoz(ab),kas:kb,...o})}); },
    /* önceden indir (düşük öncelikle): sonra kur() bunları önbellekten alır */
    getir:()=>Promise.all([kodAl(),iskAl({priority:'low'}),...AD.map(a=>new Promise((ok,no)=>{ const i=res[a]=new Image(); i.fetchPriority='low'; i.onload=ok; i.onerror=()=>no(new Error(a)); i.src=resim(a); }))]),
    kur:async o=>{ const [,ab]=await Promise.all([kodAl(),iskAl()]); return GEZINTI.kur({resim,iskelet:GEZINTI.iskeletCoz(ab),...o}); }};
})();
const ACILIS=(()=>{
  const ANAHTAR='acilis-animasyonu', YETIS=1500, zorla=/^#\/?acilis$/.test(location.hash); if(zorla) try{ history.replaceState(null,'','#/'); }catch(e){ location.hash='#/'; }
  const al=()=>{ try{ return localStorage.getItem(ANAHTAR); }catch(e){ return 'yok'; } }, yaz=v=>{ try{ localStorage.setItem(ANAHTAR,v); }catch(e){} }, b=navigator.connection||{};
  const uygun=/^#?\/?$/.test(location.hash)&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&location.protocol!=='file:'&&'WebGL2RenderingContext' in window&&(zorla||(!al()||al()==='1')&&!b.saveData&&!(b.effectiveType&&b.effectiveType!=='4g')&&!(b.downlink&&b.downlink<3)&&!(navigator.deviceMemory<4)&&!(navigator.hardwareConcurrency<4));
  const A={etkin:uygun,getir(){},birak(){},atlasHazir:()=>false}; if(!uygun) return A;
  const k=document.createElement('div'); k.id='acilis'; k.innerHTML='<style>#acilis{position:fixed;inset:0;z-index:60;overflow:hidden;background:#d9b183;transition:opacity .8s;color:#fff6e2}#acilis.git{opacity:0;pointer-events:none}#acilis.hizli{transition-duration:.3s}#acilis canvas,#acilis picture img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#acilis canvas{opacity:0;transition:opacity .45s;touch-action:none}#acilis.oyna canvas{opacity:1}#acilis p{position:absolute;left:max(24px,6vw);right:max(24px,6vw);top:clamp(24px,9vh,90px);margin:0;font-size:clamp(30px,5.2vw,64px);line-height:1.04;font-weight:700;font-stretch:108%;letter-spacing:-.02em;max-width:11em;text-wrap:balance;color:#fff8e6;text-shadow:0 2px 22px rgb(58 40 60/.55);transition:opacity .6s}#acilis.sus p{opacity:0}#acilis span{position:absolute;left:max(24px,6vw);bottom:max(28px,env(safe-area-inset-bottom));font-size:15px;text-shadow:0 1px 8px rgb(40 26 44/.9)}#acilis.oyna span{display:none}#acilis button{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));min-height:44px;padding:0 20px;border-radius:8px;background:#0f3d3de0;color:#eaf5f2;font-weight:600}</style><picture><source media="(max-aspect-ratio:1/1)" srcset="'+GEZ.K+'fon/afis-dik.webp"><img alt="" src="'+GEZ.K+'fon/afis.webp"></picture><canvas aria-hidden="true"></canvas><p>Kırık Sınıflandırma İskeleti</p><span>İskelet yükleniyor</span><button type="button">Atla</button>';
  document.body.append(k); let durum='bekle', sonra=null, film=null, zaman=0, dosya=null;
  /* js/baslat.js atlasın iskeleti inince çağırır: sahnenin dosyaları onunla yarışmaz */
  A.getir=()=>{ if(durum==='bekle'&&!dosya){ dosya=GEZ.getir(); dosya.catch(()=>{}); } };
  /* perde kalkar. kurul: atlasın kendi açılışı (kemiklerin toplanması) oynasın */
  const kaldir=(hizli,kurul)=>{ if(durum==='bitti') return; durum='bitti'; A.etkin=false; clearTimeout(zaman); removeEventListener('keydown',tus,true); if(hizli) k.classList.add('hizli'); k.classList.add('git'); if(sonra){ if(kurul) sonra(); else { document.body.classList.add('hazir'); ciz(true); } } setTimeout(()=>{ if(film) film.kapat(); k.remove(); },hizli?320:850); };
  const atla=()=>{ yaz('2'); kaldir(true,durum!=='film'); }, tus=e=>{ if(/^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); atla(); };
  k.addEventListener('click',atla); addEventListener('keydown',tus,true);
  /* atlas açılamadı (WebGL yok, dosya inmedi): perde kalkar, altındaki uyarı görünür */
  A.birak=()=>kaldir(true,false);
  /* js/baslat.js atlas hazır olunca çağırır; true dönerse kemiklerin toplanması bekletilir */
  A.atlasHazir=f=>{ if(durum!=='bekle') return false; A.getir(); sonra=f; yaz(al()==='1'?'2':'1'); let gec=false; zaman=setTimeout(()=>{ gec=true; kaldir(false,true); },zorla?15000:YETIS);
    dosya.then(async()=>{ if(gec||durum!=='bekle') return; clearTimeout(zaman); await GEZ.js(GEZ.K+'gecis.js'); if(durum!=='bekle') return; const f=await GEZINTI.gecis({kap:k,tuval:k.querySelector('canvas'),bitti:yavas=>kaldir(false,!!yavas)}); film=f; if(durum!=='bekle') return f.kapat(); durum='film'; yaz('2'); k.classList.add('oyna'); }).catch(e=>{ console.warn('Açılış atlandı:',e.message); kaldir(false,true); });
    return true; };
  return A;
})();
