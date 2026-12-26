/* Arayüz: adres tabanlı sayfalar (bölge → yapı → kayıt), tip seçici, dizin, arama. */
'use strict';
const el=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; };
const bag=(href,c,x)=>{ const a=el('a',c,x); a.href=href; return a; };
const dg=(x,f,c)=>{ const b=el('button','dg'+(c?' '+c:''),x); b.type='button'; b.onclick=f; return b; };
const D={tip:null,ek:[],sayfa:'ev',bolge:null,yapi:null,kayit:null,taraf:'R',etiket:null,kirik:null,tiklama:false};
const govde=$('sayfaGovde'), ustB=$('sayfaUst'), sayfa=$('sayfa');
const git=h=>{ if(location.hash!==h) history.pushState(null,'',h); uygula(); };
const YAPI=k=>'#/yapi/'+k, BLG=b=>BOLGE[b].tek?YAPI(BOLGE[b].k[0]):'#/bolge/'+b;   // tek kemikli bölge doğrudan kemiğin sayfasıdır
const bolgeYol=b=>b.tek?[]:[[b.ad,BLG(b.id)]];
const ekSayfa=()=>Object.hasOwn(EK.sayfa,D.sayfa)?EK.sayfa[D.sayfa]:{};
let acildi=false, hazirMi=false, adresYok=false, yumusakSuren=false, bekTik, duzenle=null, sahneSon='';

/* ---------- yönlendirme ---------- */
function uygula(){
  if(!ekHazir&&!evMi()){ note('Yükleniyor.'); return void ekIste().then(()=>{ note(''); uygula(); },()=>{}); }   // js/ekler.js
  const h=decodeURIComponent(location.hash.replace(/^#\/?/,'')).split('/'), onceki=D.sayfa+D.yapi+D.bolge+D.kayit; duzenle=null; adresYok=false; aramaKapat(); menuKapat(); katKapat(); const gp=$('gorsel'); if(gp&&gp.open) gp.close();
  const [t,a,b,c,no]=h, tik=D.tiklama, ekOnce=EK.sayfa[D.sayfa]; D.tiklama=false; D.tip=null; D.ek=[]; if(ekOnce&&ekOnce.kapat) ekOnce.kapat(t);
  if(LH.active&&t!=='lauge-hansen') LH.close();
  const bl=Object.hasOwn(ESKI_BOLGE,a||'')?ESKI_BOLGE[a]:a;
  if(t==='bolge'&&Object.hasOwn(BOLGE,bl||'')){ if(BOLGE[bl].tek) Object.assign(D,{sayfa:'yapi',bolge:bl,yapi:BOLGE[bl].k[0],kayit:null}); else Object.assign(D,{sayfa:'bolge',bolge:bl,yapi:null,kayit:null}); }
  else if(t==='yapi'&&RINFO[a]) Object.assign(D,{sayfa:'yapi',bolge:BOLGE_OF[a],yapi:a,kayit:null});
  else if(t==='kayit'&&KAYIT_ID[a]){ const o=KAYIT_ID[a]; const y=b&&RINFO[b]?b:(o.yapilar.includes(D.yapi)?D.yapi:o.sonYapi||o.yapilar[0]); o.sonYapi=y; Object.assign(D,{sayfa:'kayit',kayit:o,yapi:y,bolge:BOLGE_OF[y]}); if(b==='tip'&&c) D.tip={slug:c,i:Math.max(0,(parseInt(no,10)||1)-1)}; sonEkle(o.id); }
  else if(t==='lauge-hansen') Object.assign(D,{sayfa:'lh',bolge:'ayak-bilegi',yapi:'malleol',kayit:null,lh:Object.hasOwn(A.lh,a||'')?a:'SER',lhEvre:Math.max(0,parseInt(b,10)||0)});
  else if(t==='dizin') Object.assign(D,{sayfa:'dizin',bolge:null,yapi:null,kayit:null});
  else if(Object.hasOwn(EK.sayfa,t)) Object.assign(D,{sayfa:t,bolge:null,yapi:null,kayit:null,ek:h.slice(1)});
  else { Object.assign(D,{sayfa:'ev',bolge:null,yapi:null,kayit:null}); adresYok=!!t; }
  const eks=EK.sayfa[D.sayfa]; if(t==='cocuk') YAS='cocuk'; if(window.yasDurumu) yasDurumu();
  if(!tik) { D.etiket=null; if(D.taraf[0]==='V') D.taraf='R'; }
  document.body.dataset.sayfa=D.sayfa==='ev'?'kapali':D.sayfa==='dizin'?'genis':eks&&eks.duzen||'acik';
  sayfa.dataset.boy=D.sayfa==='kayit'?'tam':'yarim';
  ciz_(); if(onceki!==D.sayfa+D.yapi+D.bolge+D.kayit) govde.scrollTop=0;
  /* tıklanan bağlantı silindiyse klavye ve ekran okuyucu yeni sayfanın başlığından sürer */
  if(acildi&&onceki!==D.sayfa+D.yapi+D.bolge+D.kayit&&document.activeElement===document.body&&!eks){ const h=govde.querySelector('h1'); if(h){ h.tabIndex=-1; h.focus({preventScroll:true}); } } acildi=true;
  document.title=(D.kayit?D.kayit.ad+' | ':D.sayfa==='lh'?'Lauge–Hansen mekanizma modeli | ':D.yapi?RINFO[D.yapi].name+' | ':D.bolge&&D.sayfa==='bolge'?BOLGE[D.bolge].ad+' | ':D.sayfa==='dizin'?'Dizin | ':eks?eks.baslik+' | ':'')+'Kırık Sınıflandırma İskeleti';
  $('evBas').hidden=D.sayfa!=='ev'; if(yumusakSuren&&D.sayfa!=='ev'){ hazirMi=false; bekTik=tik; } sahneEsle(tik); if(eks&&eks.ac) eks.ac(); tipAc(); adresNot();
}
/* sayfa dosyaları inerken karar verilmez: adresi henüz gelmemiş bir dosya tanıyor olabilir (js/baslat.js yeniden yönlendirir) */
function adresNot(){ if(!adresYok||document.readyState==='loading') return; ipucuGizle(); note('Bu bağlantı bulunamadı; adres eksik ya da yanlış olabilir. Aradığınız sınıflamayı aramadan ya da dizinden açabilirsiniz.'); }
/* "İçeriğe geç": adres değişmez, yoksa ana sayfaya dönülür */
document.querySelector('.atla').onclick=e=>{ e.preventDefault(); const h=D.sayfa==='ev'?[...document.querySelectorAll('#etiketler a,#serit a')].find(x=>x.offsetWidth):govde.querySelector('h1'); if(h){ if(h.tagName==='H1') h.tabIndex=-1; h.focus(); } else govde.focus(); };
addEventListener('hashchange',uygula);
function ciz_(){ D.serit=null; ustB.textContent=''; govde.textContent=''; (({ev(){},bolge:bolgeCiz,yapi:yapiCiz,kayit:kayitCiz,dizin:dizinCiz,lh:lhCiz})[D.sayfa]||EK.sayfa[D.sayfa].ciz)(); etiketKur(); seritCiz(); bakisKur(); aracEsle(); if(window.yasYer) yasYer(); }

/* sayfa durumu → 3B sahne */
function sahneEsle(tik){
  if(!hazirMi) return; if(typeof HRKA!=='undefined') HRKA.kapat(); tkKapat(); clearEffects(); resize();
  const k=D.sayfa==='yapi'||D.sayfa==='kayit'?D.yapi:null, anahtar=D.sayfa==='kayit'||D.sayfa==='yapi'?'y'+k+D.taraf:D.sayfa+D.bolge+(D.lh||'');
  sahneBolge=D.yapi?SAHNE_OF[D.yapi]:D.bolge?SAHNE_OF[BOLGE[D.bolge].k[0]]:null; sel={k:k&&!SID[k]?k:null,side:D.etiket||!/^[RL]$/.test(D.taraf)?(/^V/.test(D.taraf)?D.taraf:D.taraf):D.taraf};
  if(k&&(byRegion[k]||[]).every(m=>m.userData.side!==D.taraf)) sel.side=null;
  const yeni=sahneSon!==anahtar;
  if(yeni||!k){ if(!tik) heal(); SELX.k=k&&SID[k]?k:null; SELX.side=D.taraf==='L'?'L':'R'; SELX.ek=null; SELX.mode=SELX.k&&IC.has(k)?'saydam':'yok'; }
  if(D.sayfa==='lh'){ if(yeni||!LH.active){ LH.open(D.lh); LH.odak(); } if(LH.active&&LH.stage!==D.lhEvre){ LH.play=false; LH.normal=false; lhGo(D.lhEvre); } }
  else applyLayers();
  if(yeni&&!tik){ if(D.sayfa==='ev') setView('on'); else if(D.sayfa==='bolge') focusBolge(D.bolge,D.taraf); else if(k&&k!=='genel') focusRegion(k,D.taraf); else if(k==='genel') setView('on'); }
  sahneSon=anahtar;
}
const IC=new Set(['diz-ocb','diz-acb','diz-med-menisk','diz-lat-menisk','ayb-iol','ayb-deltoid-derin','ayb-dl-dat','ayb-dl-dpt','omz-biseps-uzun']);

/* ---------- ortak parçalar ---------- */
function yol(parcalar){ const n=el('nav','yol'); n.setAttribute('aria-label','Konum'); parcalar.forEach(([x,h],i)=>{ if(i) n.append(el('span','ay','/')); n.append(h?bag(h,'',x):el('span','',x)); }); return n; }
function sayfaBasi(parcalar){ const k=el('button','kapat'); k.type='button'; k.setAttribute('aria-label','Paneli kapat'); k.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>'; k.onclick=()=>git('#/'); ustB.append(yol(parcalar),k); }
function satir(o,yapi){ // kayıt satırı: ad, tip kodları, durum
  const a=bag('#/kayit/'+o.id+(yapi?'/'+yapi:''),'ks'), s=el('span','ks-a'); s.append(el('b','',o.ad));
  const alt=o.kod.length?kodOzet(o.kod):o.ozet?kis(o.ozet,96):''; if(alt) s.append(el('small','',alt)); a.append(s);
  a.append(...isaretler(o));
  return a; }
const isaretler=o=>{ const u=uyari(o), y=el('span','ims'); if(u) y.append(el('span','im '+(o.durum[1]==='bad'?'kirmizi':'sari'),u)); if(uc3(o)) y.append(el('span','im mor','3B')); return y.childNodes.length?[y]:[]; };
const uc3=o=>webgl&&o.cls&&TIPLER[o.cls.t]||o.tur==='rec'&&o.rec.types.some(t=>t.scene&&t.scene.effect);
const kis=(s,n)=>s.length>n?s.slice(0,n).replace(/\s+\S*$/,'')+'…':s;
function kodOzet(k){ const s=k.slice(0,7).map(x=>x.replace(/^(Tip|Evre|Grade|Derece|Grup)\s+/i,'')).map(x=>kis(x,26)).join(', '); const on=(k[0].match(/^(Tip|Evre|Derece|Grup)\s/i)||[])[0]; return (on&&k.every(x=>x.startsWith(on))?on:'')+kis(s,92)+(k.length>7&&s.length<=92?' …':''); }
function yapiListe(ks){ const u=el('ul','yl'); ks.forEach(k=>{ const n=yapiSayisi(k)+ITEMS.filter(e=>e.region===k).length, li=el('li'), a=bag(YAPI(k),''); const s=el('span'); s.append(el('b','',RINFO[k].name),el('small','',RINFO[k].lat.replace(' · şematik geometri',''))); a.append(s,el('i','',n||'')); a.title=n+' kayıt'; a.onmouseenter=()=>setHover(k,null); a.onmouseleave=()=>setHover(null,null); li.append(a); u.append(li); }); return u; }
const bolum=(ad,n)=>{ const h=el('h2','bl',ad); if(n!=null) h.append(el('i','',n)); return h; };
function tarafSec(){ const g=el('div','sec'); g.setAttribute('role','group'); g.setAttribute('aria-label','Taraf'); [['R','Sağ'],['L','Sol']].forEach(([t,x])=>{ const b=el('button','',x); b.type='button'; b.setAttribute('aria-pressed',D.taraf===t); b.onclick=()=>{ D.taraf=t; D.etiket=null; D.kirik=null; ciz_(); sahneEsle(); }; g.append(b); }); return g; }

/* öbür iskelette duran kayıtlar */
function yasNot(n){ if(!n) return; const c=YAS==='cocuk'; govde.append(dg((c?'Erişkin':'Çocuk')+' bölümünde '+n+' kayıt daha var',()=>yasKoy(c?'eriskin':'cocuk'))); }

/* bölge sayfasının başındaki ayrı giriş: tek tek listeden aranmasın */
const OZEL_GIRIS={omuz:['#/manset','manset','Rotator manşet rüptürü','Sınıflamaları tek sayfada'],'ayak-bilegi':['#/lauge-hansen/SER','lauge','Lauge–Hansen','3B mekanizma modeli']};
function ozelGiris(h,simge,ad,alt){ const a=bag(h,'giris-k'), s=el('span'); a.innerHTML='<svg class="ik" aria-hidden="true"><use href="#i-'+simge+'"/></svg>'; s.append(el('b','',ad),el('small','',alt)); a.append(s); return a; }

/* ---------- bölge sayfası ---------- */
function bolgeCiz(){
  const b=BOLGE[D.bolge]; sayfaBasi([['İskelet','#/'],[b.ad]]);
  const bas=el('div','bas'); const ic=el('div'); ic.append(el('h1','',b.ad)); bas.append(ic); if(D.bolge!=='omurga') bas.append(tarafSec()); govde.append(bas);
  if(OZEL_GIRIS[b.id]) govde.append(ozelGiris(...OZEL_GIRIS[b.id]));
  govde.append(bolum('Kemikler'),yapiListe(b.k));
  if(b.yumusak.length||b.ekYum.length){ const hep=[...b.yumusak,...b.ekYum], T=[['Kaslar',k=>SID[k].katman==='kas'||k==='omz-rotator-manset'],['Sinirler',k=>SID[k].katman==='sinir'],['Damarlar',damarMi],['Bağ ve tendonlar',()=>true]], gor=new Set(), bol=hep.some(k=>SID[k].katman==='sinir')?T:[['Bağ, kas, tendon ve menisküs',()=>true]];
    bol.forEach(([ad,f])=>{ const l=hep.filter(k=>!gor.has(k)&&f(k)); l.forEach(k=>gor.add(k)); if(!l.length) return; const say=l.filter(k=>!SID[k].ust||!l.includes(SID[k].ust)), d=el('details','yum'), s=el('summary','bl'); d.open=bol!==T&&l.length<13; s.append(ad,el('i','',l.filter(k=>SID[k].katman!=='kompleks').length)); d.append(s);
      say.sort((x,y)=>(SID[y].katman==='kompleks')-(SID[x].katman==='kompleks')).forEach(k=>{ const alt=l.filter(x=>x!==k&&anc(x).includes(k)); if(alt.length||bol!==T){ d.append(yapiListe([k])); if(alt.length){ const w=yapiListe(alt); w.classList.add('alt'); d.append(w); } } }); if(bol===T) d.append(yapiListe(say.filter(k=>!l.some(x=>x!==k&&anc(x).includes(k))))); govde.append(d); }); }
  yaklasimCiz(b);
  const hepsi=KAYIT.filter(o=>o.bolgeler.includes(b.id)&&yasUygun(o)), oteki=KAYIT.filter(o=>o.bolgeler.includes(b.id)&&!yasUygun(o)).length;
  const f=el('input','suz'); f.type='search'; f.placeholder=b.ad+' kayıtlarında süz'; f.setAttribute('aria-label',f.placeholder);
  const L=el('div','kl'); const doldur=()=>{ L.textContent=''; const t=sade(f.value).split(' ').filter(Boolean); const l=hepsi.filter(o=>t.every(w=>(' '+[o.a1,...o.a2,o.a3].join(' ')).includes(' '+w))).sort((x,y)=>(uyari(x)?1:0)-(uyari(y)?1:0)||x.ad.localeCompare(y.ad,'tr')); l.forEach(o=>L.append(satir(o,o.yapilar.find(k=>BOLGE_OF[k]===b.id)))); if(!l.length) L.append(el('p','bos','Bu sözcükle eşleşen kayıt yok. Üstteki aramayı kullanırsanız tüm bölgelere bakılır.')); };
  f.oninput=doldur; doldur(); govde.append(bolum(YAS==='cocuk'?'Bu bölgenin çocuk sınıflamaları':'Bu bölgenin tüm sınıflamaları',hepsi.length),f,L); yasNot(oteki);
}

function yaklasimCiz(b){ const l=(A.yaklasim||{})[b.id]; if(!l) return; const d=el('details','yum'), s=el('summary','bl'); s.append('Cerrahi yaklaşımlar',el('i','',l.length)); d.append(s);
  l.forEach(([ad,plan,sinir,kay])=>{ const q=el('dl','ozel'); [['İnternervöz plan',plan],['Risk altındaki sinir',sinir],['Kaynak',kay]].forEach(([a,x])=>q.append(el('dt','',a),el('dd','',x))); d.append(el('h3','',ad),q); }); govde.append(d); }

/* ---------- yapı sayfası ---------- */
function yapiCiz(){
  const k=D.yapi, b=BOLGE[D.bolge], S=SID[k], info=RINFO[k];
  sayfaBasi(k==='genel'?[['İskelet','#/'],['Genel']]:[['İskelet','#/'],...bolgeYol(b),[info.name]]);
  const bas=el('div','bas'), ic=el('div'); ic.append(el('h1','',info.name),el('p','lat',info.lat.replace(' · şematik geometri',''))); bas.append(ic);
  if(k!=='genel'&&(D.bolge!=='omurga'||S&&k!=='sn-medulla')&&k!=='sakrum') bas.append(tarafSec()); govde.append(bas);
  if(D.etiket&&!S&&sade(D.etiket)!==sade(info.name)){ const p=el('p','vurulan'); p.append(el('b','',D.etiket),el('span','','seçili')); govde.append(p); }
  if(S){ govde.append(anatomi(k),yapiAraci(k,S)); const h=typeof HRKA!=='undefined'&&YAS!=='cocuk'&&HRKA.bolum(k); if(h) govde.querySelector('.anat').before(h); } if(b&&b.tek) yaklasimCiz(b);
  const kend=ITEMS.filter(e=>e.region===k).sort((a,b)=>a.t-b.t);
  yapiKayitlari(k,true).forEach(g=>{
    if(g.t==='komsu') return;
    govde.append(bolum(g.ad,g.l.length)); if(!g.l.length) govde.append(el('p','bos',g.bos)); const L=el('div','kl'); g.l.forEach(o=>L.append(satir(o,k))); govde.append(L); });
  yasNot(yapiKayitlari(k).flatMap(g=>g.l).filter(o=>!yasUygun(o)).length);
  const kom=komsuYapilar(k), kg=yapiKayitlari(k,true).find(g=>g.t==='komsu');
  if(kom.length||kg){ const d=el('details','yum'), s=el('summary','bl'); s.append('İlişkili yumuşak dokular',el('i','',kom.length)); d.append(s,el('p','acik','Bu kayıtlar seçilen kemiğin kendi sınıflamaları değildir; kemiğe tutunan veya komşu yumuşak dokuları değerlendirir.'),yapiListe(kom)); if(kg){ const L=el('div','kl'); kg.l.forEach(o=>L.append(satir(o,k))); d.append(L); } govde.append(d); }
  govde.append(bolum('Notlarınız',kend.length||null)); kend.forEach(e=>govde.append(duzenle===e.id?notForm(e):notKart(e)));
  if(duzenle==='yeni') govde.append(notForm(null)); else govde.append(dg('Not ekle',()=>{ duzenle='yeni'; ciz_(); const t=$('fTitle'); t.focus(); t.scrollIntoView({block:'center'}); }));
  if(depoHazir&&!store.persistent()) govde.append(el('p','acik','Bu tarayıcı kalıcı saklamaya izin vermiyor; eklenen notlar sayfa kapanınca kaybolur. Menüden yedeğini alın.'));
}
/* kırığın adı sahnede yazar; sayfadaki metin yerinden oynamaz */
function kirikBildir(ad){ D.kirik=ad; note((D.etiket||(D.yapi?RINFO[D.yapi].name:''))+': '+(ad||'')+'. Şematik canlandırma.'); }
window.kirikBildir=kirikBildir;
function anatomi(k){
  const S=SID[k], an=S.anatomi, box=el('section','anat');
  if(S.katman==='kompleks'||S.katman==='tabaka'){ box.append(el('p','',S.tabaka||S.not_||'')); if(S.tabaka&&S.not_) box.append(el('p','acik',S.not_)); const ch=A.yapilar.filter(x=>x.ust===k); if(ch.length) box.append(el('h3','','Bileşenler'),yapiListe(ch.map(x=>x.id))); return box; }
  if(!an){ box.append(el('p','',(S.not_||'')+' Ayrıntılı tutunma verisi bu yapı için henüz girilmedi.')); box.append(el('p','acik','Geometri eğitim amaçlı şematik yerleşimdir; tutunma noktaları kemik ağından yaklaşık olarak türetilmiştir.')); return box; }
  if(S.not_) box.append(el('p','',S.not_));
  const dl=el('dl','ozel'), tr=(a,b)=>{ if(!b) return; const d=el('dd'); d.append(b); dl.append(el('dt','',a),d); };
  tr('Kompleks',an.kompleks&&an.kompleks+(S.ust&&SID[S.ust]?' (üst: '+SID[S.ust].name_tr+')':'')); tr('Kökler',an.kok);
  an.tutunma.forEach(([rol,kemik,yer])=>{ const f=document.createDocumentFragment(), sw=el('span','renk'); sw.style.background='#'+FOOTCOL[rol].toString(16).padStart(6,'0'); if(kemik) f.append(sw); f.append((kemik?kemik+': ':'')+yer); tr(rol==='başlangıç'?'Başlangıç':'Sonlanma',f); });
  tr('İnnervasyon',an.innervasyon); tr('İşlev',an.islev); tr('Seyir, yön',an.seyir); if(an.dallar){ const u=el('ul'); an.dallar.forEach(([a,b])=>{ const li=el('li'); li.append(el('b','',a+': '),b); u.append(li); }); tr('Dallar',u); } tr('Beslediği yer',S.katman==='arter'?an.besler:''); tr('Topladığı yer',S.katman==='ven'?an.besler:''); tr('Motor',an.motor); tr('Duyu',an.duyu); tr('Risk',an.risk); tr('Modelde',an.model); tr('Boyut',an.boyut); tr(an.sayfa?'Kaynak farkı':'Adlandırma farkları',an.adlandirma); tr('Kitap sayfaları',an.sayfa); tr('Doğrulama bekleyen',an.eksik); box.append(dl);
  { const l=damarMi(k)?an.yan||[]:S.katman==='sinir'?A.yapilar.filter(y=>damarMi(y.id)&&(y.anatomi.yan||[]).includes(k)).map(y=>y.id):[]; if(l.length) box.append(el('h3','',damarMi(k)?'Komşu sinirler':'Komşu damarlar'),yapiListe(l)); }
  const d=el('details','kay'); d.append(el('summary','','Anatomi kaynakları ('+an.kaynak.length+')'),kaynakListe(an.kaynak,false)); box.append(d,el('p','acik',modelYapi(k)?damarMi(k)?'Damar yolu kitaplardaki seyre ve komşuluklara göre çizildi; kalınlığı ve yeri yaklaşıktır, kişiden kişiye değişir, cerrahi ölçü için kullanılmaz.':S.katman==='sinir'?'Sinir yolu kitaplardaki seyre göre çizildi; kalınlığı ve yeri yaklaşıktır, cerrahi ölçü için kullanılmaz.':'Kas ağı Z-Anatomy modelinden alınıp iskelete oturtuldu (CC BY-SA 4.0); hacim ve sınırlar yaklaşıktır.':'Şematik model: tutunma noktaları kemik ağından kaynaklardaki tanıma göre seçilmiştir; birebir anatomik rekonstrüksiyon değildir.')); return box;
}
function yapiAraci(k,S){
  const w=el('div','yarac'), g=el('div','sec'); g.setAttribute('role','group'); g.setAttribute('aria-label','Çevre dokular');
  [['yok','Tüm kemikler'],['saydam','Saydam kemikler'],['izole','Yalnız bu yapı']].forEach(([m,x])=>{ const b=el('button','',x); b.type='button'; b.setAttribute('aria-pressed',SELX.k===k?SELX.mode===m:(IC.has(k)?m==='saydam':m==='yok')); b.onclick=()=>{ SELX.mode=m; applyLayers(); [...g.children].forEach(c=>c.setAttribute('aria-pressed',c===b)); }; g.append(b); }); w.append(g);
  if(S.katman==='menisk'){ const s=el('div','sec'); s.setAttribute('role','group'); s.setAttribute('aria-label','Menisküs bölümü'); A.segmentler.forEach(([id,nm])=>{ const b=el('button','',nm); b.type='button'; b.onclick=()=>{ clearEffects(); const o=MENI[(D.taraf==='L'?'L':'R')+(k==='diz-med-menisk'?'med':'lat')]; if(o){ recolor(o.segs[id],0xf2d14b); ciz(); note('Seçili bölüm: '+nm+' (şematik sınırlar).'); } [...s.children].forEach(c=>c.setAttribute('aria-pressed',c===b)); }; s.append(b); }); w.append(s); }
  return w;
}

/* ---------- kayıt sayfası (okuma) ---------- */
function kayitCiz(){
  const o=D.kayit, k=D.yapi, b=BOLGE[D.bolge];
  sayfaBasi([['İskelet','#/'],...(k==='genel'?[['Genel',YAPI('genel')]]:[...bolgeYol(b),[RINFO[k].name,YAPI(k)]])]);
  const m=el('article','oku'); m.append(el('h1','',o.ad));
  const t=el('p','kunye'); t.append(el('span','',o.cins)); if(o.durum[0]&&!taslakMi(o)) t.append(el('span','im '+({ok:'yesil',warn:'sari',bad:'kirmizi'}[o.durum[1]]||''),o.tur==='rec'?'İçerik: '+o.durum[0]:o.durum[0][0].toLocaleUpperCase('tr')+o.durum[0].slice(1)));
  if(COCUK_ID.yalniz.has(o.id)){ const c=bag(/^risser/.test(o.id)?'#/cocuk/risser':'#/cocuk','im',/^risser/.test(o.id)?'3B’de göster':'Çocuk bölümü'); t.append(c); }
  if(o.cls&&o.cls.guncel) t.append(el('span','im','Güncellendi '+o.cls.guncel)); m.append(t);
  if(o.tur==='rec') recOku(m,o,k); else clsOku(m,o);
  if(o.yapilar.length>1||o.yapilar[0]!==k){ m.append(el('h2','','İlgili yapılar')); const p=el('div','cips'); o.yapilar.forEach(x=>{ const a=bag(YAPI(x),'cip',RINFO[x].name); a.onmouseenter=()=>setHover(x,null); a.onmouseleave=()=>setHover(null,null); p.append(a); }); m.append(p); }
  govde.append(m);
  const l=yapiKayitlari(k).flatMap(g=>g.l), i=l.indexOf(o); if(i>=0&&l.length>1){ const n=el('nav','sira'); n.setAttribute('aria-label',RINFO[k].name+' kayıtları'); [[l[i-1],'Önceki'],[l[i+1],'Sonraki']].forEach(([x,y])=>{ if(!x){ n.append(el('span')); return; } const a=bag('#/kayit/'+x.id+'/'+k,''); a.append(el('small','',y),el('b','',x.ad)); n.append(a); }); govde.append(n); }
}
function recOku(m,o,k){
  const r=o.rec; m.append(el('p','giris',r.summary));
  const tl=el('div','tipler'); m.append(el('h2','','Tipler ve ayırt edici ölçütler'),tl);
  r.types.forEach(ty=>{ const d=el('div','tip'); d.dataset.tip=tipSlug(ty.code); const x=el('div'); x.append(el('h3','',ty.code)); if(ty.name&&ty.name!==ty.code) x.append(el('p','tad',ty.name)); x.append(el('p','',ty.criteria)); const s=el('p','kr'); ty.source_ids.forEach(id=>s.append(refBag(id))); x.append(s); d.append(x);
    if(ty.scene&&ty.scene.effect){ const b=dg('3B göster',()=>{ tl.querySelectorAll('.tip').forEach(q=>q.classList.toggle('on',q===d)); goster3B(r,ty,k); tipYaz(o,ty.code,0); },'k'); d.append(b); } tl.append(d); });
  const dl=el('dl','ozel');
  [['Neyi sınıflar',r.population],['Tanı ölçütleri ve ölçüm',r.diagnostic_criteria],['Görüntüleme',r.imaging],['Klinik kullanım',r.clinical_relevance],['Cerrahi planlamaya katkı ve sınırı',r.surgical_relevance],['Sınırlılıklar',r.limitations],['Güvenilirlik, geçerlilik',r.reliability_evidence],
   ['Özgün ad ve sürüm',r.name_original+'. '+r.original_version],['Modifikasyonlar',r.modifications],['Kaynak farkları',(r.conflicts||[]).length?r.conflicts:'Saptanmadı'],['Sık karıştırılan',r.confused_with],['Eş anlamlılar',r.aliases.join(', ')],['Listede geçen ad',(r.liste_adlari||[]).join(', ')]]
   .forEach(([a,v])=>{ if(!v||Array.isArray(v)&&!v.length) return; const d=el('dd'); if(Array.isArray(v)&&v.length>1){ const u=el('ul'); v.forEach(x=>u.append(el('li','',x))); d.append(u); } else d.textContent=Array.isArray(v)?v[0]:v; dl.append(el('dt','',a),d); });
  m.append(el('h2','','Değerlendirme'),dl,el('h2','','Kaynaklar'),kaynakListe(r.sources,true));
  m.append(el('p','acik','Kaynak durumu: '+r.source_status+'. 3B gösterim: '+r.visualization_status+'. Son kontrol: '+r.last_verified+'.'));
}
const refBag=id=>{ const S=A.kaynaklar[id], a=el('a','ref',id); if(S){ if(S.url){ a.href=S.url; a.target='_blank'; a.rel='noopener'; } a.title=(S.author?S.author+(S.year?' ('+S.year+')':'')+'. ':'')+S.title; } return a; };
function kaynakListe(ids,uzun){ const ol=el('ol','kaynak'); ids.forEach(id=>{ const S=A.kaynaklar[id]; if(!S) return; const li=el('li'); li.append(el('b','',id),' ');
    li.append(uzun?(S.author?S.author+(S.year?' ('+S.year+')':'')+'. ':'')+S.title+(S.journal?'. '+S.journal:'')+'. ':S.title+'. '); if(uzun){ if(S.doi) li.append('DOI '+S.doi+'. '); if(S.pmid) li.append('PMID '+S.pmid+'. '); if(S.pmc) li.append(S.pmc+'. '); if(S.isbn) li.append('ISBN '+S.isbn+'. '); }
    if(S.url){ const a=bag(S.url,'','Kaynağı aç'); a.target='_blank'; a.rel='noopener'; li.append(a); }
    li.append(el('small','',(uzun?'Erişim: '+(S.erisim_tarihi||A.erisim)+'. Düzey: ':'')+S.erisim+'. '+(uzun?'Desteklediği: ':'')+S.destek)); ol.append(li); }); return ol; }
const REF=/\[((?:[KE]\d+)(?:\s*[–\-,;]\s*[KE]?\d+)*)\]/g;
function clsOku(m,o){
  const e=o.cls; const es=o.esad.filter(x=>sade(x)!==o.a1); if(es.length) m.append(el('p','esad','Eş ad: '+es.join(', ')));
  if(e.lezyon) m.append(el('p','giris',e.lezyon));
  if(e.t==='Lauge Hansen') m.append(dg('Etkileşimli 3B mekanizma modelini aç',()=>git('#/lauge-hansen/SER'),'ana'));
  if(!e.html){ m.append(el('p','bos','Bu kayıt için yalnız ad bulunuyor; içerik bekliyor.')); return; }
  const tk=webgl&&TIPLER[e.t]&&tipSerit(m,TIPLER[e.t],o); const z=el('div','zengin'); z.innerHTML=e.html; z.querySelectorAll('colgroup').forEach(x=>x.remove());
  z.querySelectorAll('table').forEach(t=>{ if(!t.parentElement.classList.contains('tw')){ const w=el('div','tw'); t.replaceWith(w); w.append(t); } t.parentElement.tabIndex=0; });
  if(tk) tk.tablo(z);
  // yalnız biçim: “Görüntüleme: …” gibi satır başlarını kalın göster, metne dokunma
  z.querySelectorAll('p').forEach(p=>{ const n=p.firstChild; if(!n||n.nodeType!==3) return; const h=n.data.match(/^\s*([A-ZÇĞİÖŞÜ][^:.\[\]()]{2,46}):(?=\s)/); if(h){ n.data=n.data.slice(h[0].length); p.prepend(el('b','on',h[1]+':')); if(h[1]==='Etiket') p.className='etk'; } });
  /* kitapçık kaynakçası “Sık karıştırılan isimler” bölümünün altına düşmüş; satırlar kapalı bir başlık altında toplanır */
  const kaynakca=/kaynaklar \([KE] num/i.test(e.t), kk=[...z.querySelectorAll('p')].filter(p=>KUNYE.test(p.textContent.trim())); if(!kaynakca&&kk.length>3){ const d=el('details','kky'), no=kk.map(p=>p.textContent.trim().match(KUNYE)[1]); d.append(el('summary','','Kitapçık kaynakçası ('+no[0]+'–'+no[no.length-1]+')')); kk[0].before(d); d.append(...kk); }
  const kul=new Set(), w=document.createTreeWalker(z,NodeFilter.SHOW_TEXT), ns=[]; while(w.nextNode()) ns.push(w.currentNode);
  if(!kaynakca) ns.forEach(n=>{ if(!/\[[KE]\d/.test(n.data)||kk.includes(n.parentNode)) return; const f=document.createDocumentFragment(); let s=0; n.data.replace(REF,(tam,ic,at)=>{ f.append(n.data.slice(s,at)); s=at+tam.length; let P='',son=0; ic.split(/(\s*[–\-,;]\s*)/).forEach((q,i,arr)=>{ const x=q.match(/^([KE]?)(\d+)$/); if(!x) return; P=x[1]||P; if(/[–-]/.test(arr[i-1]||'')) for(let j=son+1;j<+x[2];j++) kul.add(P+j); son=+x[2]; kul.add(P+son); });
      const r=el('span','ref',tam); f.append(r); return tam; }); f.append(n.data.slice(s)); n.replaceWith(f); });
  // düz metindeki adresleri bağlantı yap
  ns.forEach(n=>{ if(!kaynakca&&!kk.includes(n.parentNode)) return; const u=n.data.match(/https?:\/\/\S+/); if(u){ const a=bag(u[0],'',u[0]); a.target='_blank'; a.rel='noopener'; const i=n.data.indexOf(u[0]); n.replaceWith(n.data.slice(0,i),a,n.data.slice(i+u[0].length)); } });
  m.append(z);
  if(typeof grafiBolum==='function') grafiBolum(m,o);
  if(tk) tk.dayanak(m);
  const var_=[...kul].sort((a,b)=>a[0].localeCompare(b[0])||+a.slice(1)-+b.slice(1)), bil=var_.filter(x=>KAYNAK[x]), yok=var_.filter(x=>!KAYNAK[x]);
  if(var_.length){ m.append(el('h2','','Kaynaklar')); if(bil.length){ const ol=el('ol','kaynak'); bil.forEach(x=>{ const li=el('li'); li.append(el('b','',x),' ',KAYNAK[x].t+' '); if(KAYNAK[x].u){ const a=bag(KAYNAK[x].u,'','Kaynağı aç'); a.target='_blank'; a.rel='noopener'; li.append(a); } ol.append(li); }); m.append(ol); }
    if(yok.length) m.append(el('p','acik',yok.join(', ')+' için künye sitedeki kaynak listesinde yer almıyor; kitapçığa bakın.')); }
}
/* ---------- tipe özgü kırık: seçici, tablo düğmeleri, dayanak ---------- */
function tipSerit(m,K,o){
  const L=Object.entries(K.tip), s=el('section','tk'), ust=el('div','tk-ust'), g=el('div','sec'), alt=el('div','sec alt'), p=el('p','tk-ac'), is=el('div','tk-is'), ka=el('div','tk-bas'), tan=el('div','tk-tan'), satirlar={}, tanim={}; let kod=null, no=0;
  /* varyant: gelişimsel fark, kırık değildir (bipartit patella) */
  const V=K.varyant; s.setAttribute('aria-label',V?'3B varyant modeli':'3B kırık modeli'); g.setAttribute('role','group'); g.setAttribute('aria-label',V?'Varyant tipi':'Kırık tipi'); alt.setAttribute('role','group'); alt.setAttribute('aria-label','Yerleşim'); p.setAttribute('role','status');
  const kis_=c=>c.replace(/^(Tip|Zon|Evre) /,'').replace(/ – .*$/,'').replace(/ \([^)]*\)$/,''), on=K.on||(L[0][0].match(/^(Tip|Zon|Evre) /)||[/^([IVX]+[A-Ca-c]?|[A-F]?\d?(\.\d)?)( |$)/.test(L[0][0])&&!/parça/.test(L[0][0])?'Tip':'3B'])[0].trim(), adla=c=>/ |^\d\w*[A-Z]/.test(c)||on==='3B'?c:on+' '+c, sag=el('button','tk-kapat','Sağlam kemik'); sag.type='button'; sag.onclick=()=>heal();
  ust.append(el('h2','',on+' göster')); const tr=el('div','sec'); tr.setAttribute('role','group'); tr.setAttribute('aria-label','Taraf'); [['R','Sağ'],['L','Sol']].forEach(([t,x])=>{ const b=el('button','',x); b.type='button'; b.dataset.t=t; b.onclick=()=>{ if(D.taraf===t) return; const k=kod,n=no; D.taraf=t; D.etiket=null; if(k) goster(k,n); else { sahneEsle(); durum(); } }; tr.append(b); }); ust.append(sag,tr); ka.append(ust,g,alt); s.append(ka,tan,p,is); m.append(s);
  /* telefonda düğmeler tek sıraya iner, seçilen tipin tablo satırı hemen altında okunur */
  const kaydir=()=>{ [g,alt].forEach(x=>{ const b=x.querySelector('[aria-pressed=true]'); x.classList.toggle('tasar',x.scrollWidth>x.clientWidth+4); if(b&&!x.hidden) x.scrollLeft=b.offsetLeft-x.offsetLeft-(x.clientWidth-b.offsetWidth)/2; }); }, oku=()=>{ if(getComputedStyle(s).display!=='contents') return; const y=(tan.hidden?p:tan).getBoundingClientRect().top-govde.getBoundingClientRect().top-ka.offsetHeight-12; if(Math.abs(y)>2) govde.scrollTo({top:govde.scrollTop+y,behavior:reduce?'auto':'smooth'}); };
  const goster=(c,i)=>{ const T0=K.tip[c], T=T0.alt?T0.alt[i||0]:T0, onceki=TK.acik, yan=SELX.side; if(!hazirMi) return; if(dar()&&sayfa.dataset.boy!=='yarim'){ sayfa.dataset.boy='yarim'; resize(); }
    if(LAY.kesit!=='yok'){ LAY.kesit='yok'; } SELX.side=D.taraf==='L'?'L':'R'; tkGoster(T,SELX.side); kod=c; no=i||0; if(!V) crackKisa(); note(adla(c)+(T0.alt?', '+T.ad.replace(/^\p{Lu}(?=\p{Ll})/u,x=>x.toLocaleLowerCase('tr')):'')+'. Şematik gösterim.');
    if(!onceki||yan!==SELX.side||String([onceki.yon,onceki.odak,onceki.cap])!==String([T.yon,T.odak,T.cap])) tkOdak(T,SELX.side); else tkPerde(camTween?camTween.toT.clone().add(new THREE.Vector3().setFromSpherical(camTween.e)):camera.position); tipYaz(o,c,no); durum(); };
  const durum=()=>{ if(!TK.acik&&kod){ kod=null; tipYaz(o); } [...g.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===kod)); sag.hidden=!kod; const yn=D.taraf==='L'?'L':'R'; ust.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===yn)); alt.textContent=''; const T0=kod&&K.tip[kod]; alt.hidden=!(T0&&T0.alt);
    if(T0&&T0.alt) T0.alt.forEach((x,i)=>{ const b=el('button','',x.ad); b.type='button'; b.setAttribute('aria-pressed',i===no); b.onclick=()=>{ goster(kod,i); oku(); const y=alt.children[i]; if(y) y.focus({preventScroll:true}); }; alt.append(b); });
    tan.textContent=''; const tl=kod&&tanim[kod]||[]; tl.forEach(([b,h])=>{ const q=el('p'); if(tl.length>1&&b) q.append(el('small','',b)); q.append(...h.map(n=>n.cloneNode(true))); tan.append(q); }); tan.hidden=!tl.length; s.classList.toggle('secili',!!kod); kaydir(); bakisKur();
    p.textContent=kod?TK.etiket.map(e=>e.ad).join('. ')+'.':V?'Tipi seçin; varyant modelde açılır.':'Tipi seçin; kırık modelde açılır.'; Object.entries(satirlar).forEach(([k,r])=>r.classList.toggle('on',k===kod)); etiketKur();
    is.textContent=''; is.hidden=!kod; if(kod) [tipBag,...EK.serit].forEach(f=>{ const b=f({kayit:o,K,kod,alt:no,tip:T0.alt?T0.alt[no]:T0}); if(b) is.append(b); }); };
  L.forEach(([c])=>{ const k=kis_(c), b=el('button','',L.some(([q])=>q!==c&&kis_(q)===k)?c.replace(/^.* – /,''):k); b.type='button'; b.dataset.k=c; b.setAttribute('aria-label',c+' 3B göster'); b.onclick=()=>{ if(kod===c) heal(); else { goster(c,0); oku(); } }; g.append(b); });
  window.tipDurum=()=>{ if(s.isConnected) durum(); }; D.serit={o,ac:(slug,i)=>{ const x=L.find(([q])=>tipSlug(q)===slug); if(!x) return false; goster(x[0],x[1].alt&&x[1].alt[i]?i:0); return true; }};
  durum();
  return { tablo(z){ const S={}, l=tipSatirlari(K,z); l.forEach(({kod:c,tr,h})=>S[c]={h,sr:tr,t:tr.closest('table')}); l.forEach(({kod:c})=>tanim[c]=tipOlcut(S,c).filter(([,h])=>sade(h.textContent)!==sade(c)).map(([b,h])=>[b,[...h.childNodes].map(n=>n.cloneNode(true))])); l.forEach(({kod:c,tr,h})=>{ satirlar[c]=K.hucre?h:tr; const b=dg('3B',()=>goster(c,0),'k tk-b'); b.setAttribute('aria-label',c+' 3B göster'); h.append(b); }); },
    dayanak(m){ m.append(el('h2','','3B gösterimin dayanağı')); m.append(el('p','acik',V?'Tip ölçütü yukarıdaki tablodandır. Aksesuar parçanın yeri aşağıdaki kaynaklardaki tariflere dayanır; boyutu ve aralığı şematiktir, ölçüm değildir.':'Tip ölçütü yukarıdaki tablodandır. Kırık hattının yeri ve parçaların kayma yönü aşağıdaki kaynaklardaki tariflere dayanır. Kaynakların ayrıntı vermediği parça sınırları ve kayma miktarı şematiktir, ölçüm değildir.')); if(K.not) m.append(el('p','acik',K.not)); const u=el('ul','kaynak'); K.kay.forEach(([t,h])=>{ const li=el('li'), a=bag(h,'',t); a.target='_blank'; a.rel='noopener'; li.append(a); u.append(li); }); m.append(u); } };
}
/* adresteki tipi aç: 3B seçici, yoksa tip kartı ya da tablo satırı */
function tipAc(){
  const t=D.tip; if(!t||D.sayfa!=='kayit') return; if(D.serit&&D.serit.o===D.kayit&&webgl){ if(!hazirMi) return; if(D.serit.ac(t.slug,t.i)) return; }
  const ty=D.kayit.rec&&D.kayit.rec.types.find(x=>tipSlug(x.code)===t.slug); if(ty&&ty.scene&&ty.scene.effect==='lh'&&webgl){ if(hazirMi) location.replace('#/lauge-hansen/'+ty.scene.lh); return; } // geri tuşu buraya dönüp yeniden yönlendirmesin
  const kart=govde.querySelector('.tip[data-tip="'+CSS.escape(t.slug)+'"]'), h=kart||[...govde.querySelectorAll('.zengin tbody tr')].find(r=>r.cells[0]&&tipSlug(r.cells[0].textContent)===t.slug); if(!h) return;
  govde.querySelectorAll('.on').forEach(x=>{ if(x.matches('.tip,tr')) x.classList.remove('on'); }); h.classList.add('on'); const b=kart&&hazirMi&&kart.querySelector('button'); if(b) b.click(); h.scrollIntoView({block:'center'});
}
/* seçilen tip adres çubuğuna yazılır; geri tuşu etkilenmez */
function tipYaz(o,kod,i){ if(D.kayit!==o||D.sayfa!=='kayit') return; const h=kod?tipAdres(o,kod,i):'#/kayit/'+o.id+'/'+D.yapi; if(location.hash!==h) history.replaceState(null,'',h); D.tip=kod?{slug:tipSlug(kod),i:i||0}:null; }
function tipBag({kayit,kod}){ const b=dg('Bağlantıyı kopyala',()=>{ const u=location.href, tamam=x=>{ b.textContent=x; setTimeout(()=>{ if(b.isConnected) b.textContent='Bağlantıyı kopyala'; },2200); };
    const el_=()=>{ const t=el('textarea'); t.value=u; t.style.cssText='position:fixed;opacity:0'; document.body.append(t); t.select(); let ok=false; try{ ok=document.execCommand('copy'); }catch(e){} t.remove(); b.focus(); tamam(ok?'Kopyalandı':'Kopyalanamadı, adres çubuğundan alın'); };
    if(navigator.clipboard) navigator.clipboard.writeText(u).then(()=>tamam('Kopyalandı'),el_); else el_(); },'k'); b.setAttribute('aria-live','polite'); b.title=kayit.ad+', '+tipAdi(kod); return b; }
const crackKisa=()=>{ audioReady(); crack(); };
function goster3B(r,ty,k){
  const sc=ty.scene; if(sc.effect==='lh') return git('#/lauge-hansen/'+sc.lh);
  const sid=sc.structure||r.structure_ids.find(x=>x===k)||r.structure_ids[0], side=D.taraf==='L'?'L':'R';
  heal(); if(SELX.k!==sid||SELX.side!==side||!sahneSon.endsWith('*')){ SELX.k=sid; SELX.side=side; SELX.mode=IC.has(sid)?'saydam':'yok'; sel={k:null,side:null}; sahneSon=sahneSon.replace(/\*?$/,'*'); if(dar()){ sayfa.dataset.boy='yarim'; resize(); } focusRegion(sid,side); }
  SELX.ek=new Set([...(sc.multi||[]).map(x=>x.structure),...(sc.also||[])]); applyType(r,ty,side,sid);
}

/* ---------- Lauge–Hansen ---------- */
function lhCiz(){
  const T=D.lh, L=A.lh[T]; sayfaBasi([['İskelet','#/'],['Ayak bileği',BLG('ayak-bilegi')],['Lauge–Hansen']]);
  const m=el('article','oku'); m.append(el('h1','','Lauge–Hansen mekanizma modeli'));
  const g=el('div','lhtip'); Object.entries(A.lh).forEach(([k,v])=>{ const a=bag('#/lauge-hansen/'+k,''); const p=v.ad.match(/^(.*?)\s*\(([^)]+)\)/); a.append(el('b','',p?p[2]:k),el('small','',p?p[1]:v.ad)); if(k===T) a.setAttribute('aria-current','true'); g.append(a); }); m.append(g);
  const o=el('div','oynat'); o.id='lhOynat'; const s=el('ol','evreler'); s.id='lhEvre'; m.append(o,s);
  const lg=el('ul','lejant'); [['#'+COL_TIP.bag.toString(16),'sağlam bağ'],['#f0705c','bağ yırtığı, kopuk uçlar'],['#f0a050','avulsiyon parçası, bağ sağlam'],['#e0301c','kırık hattı'],['#ff8a1f','uygulanan kuvvet'],['#58b7ff','ayak pozisyonu']].forEach(([c,x])=>{ const li=el('li'), i=el('i'); i.style.background=c; li.append(i,x); lg.append(li); }); m.append(lg,el('p','acik',A.lh_not)); 
  const r=KAYIT_REC[(REC.find(x=>x.types.some(t=>t.scene&&t.scene.effect==='lh'))||{}).id]; if(r){ const p=el('p'); p.append(bag('#/kayit/'+r.id,'dg','Sınıflama kaydını oku')); m.append(p); } govde.append(m);
  LH.ciz=lhDurum; if(LH.active&&LH.type===T) lhDurum();
}
const lhAdres=(kod,evre)=>'#/lauge-hansen/'+kod+(evre?'/'+evre:'');
function lhDurum(){
  if(D.sayfa!=='lh') return; const L=A.lh[LH.type], n=LH.stage, o=$('lhOynat'), s=$('lhEvre'); if(!o) return;
  if(LH.type===D.lh&&!LH.kur){ const h=lhAdres(LH.type,n); if(location.hash!==h) history.replaceState(null,'',h); } // gösterilen evre adreste kalır, geri tuşu etkilenmez
  const od=document.activeElement&&document.activeElement.dataset.o; o.textContent='';
  const b=(x,f,t,c,dis)=>{ const q=dg(x,f,c); q.dataset.o=t; q.disabled=!!dis; o.append(q); };
  b('Geri',()=>{ LH.play=false; LH.normal=false; lhGo(n-1); },'g','',n<=0);
  b(LH.play?'Durdur':n>=L.evreler.length?'Baştan oynat':'Evreleri oynat',()=>{ LH.play=!LH.play; if(LH.play){ LH.normal=false; lhGo(LH.stage>=L.evreler.length?0:LH.stage+1); } else lhDurum(); },'o','ana');
  b('İleri',()=>{ LH.play=false; LH.normal=false; lhGo(n+1); },'i','',n>=L.evreler.length);
  const l=el('label','anah'), c=el('input'); c.type='checkbox'; c.checked=LH.normal; c.dataset.o='n'; c.onchange=()=>{ LH.play=false; LH.normal=c.checked; lhGo(LH.stage); }; l.append(c,el('span','','Normal anatomi')); o.append(l);
  s.textContent=''; const ev=(no,bas,ic)=>{ const li=el('li',!LH.normal&&no===n?'on':no<n&&!LH.normal?'gecti':''); const q=el('button'); q.type='button'; q.append(el('b','',no?'Evre '+no:'Başlangıç'),el('span','',bas)); q.onclick=()=>{ LH.play=false; LH.normal=false; lhGo(no); }; li.append(q); if(ic) li.append(ic); s.append(li); };
  const p0=el('div'); p0.append(el('p','','Ayak tibiaya göre '+L.ayak+' konumunda (mavi ok); uygulanacak kuvvet: '+L.kuvvet+' (turuncu ok). Fibula düzeyi: '+L.weber+'.')); ev(0,'Ayak pozisyonu ve kuvvet',n===0&&!LH.normal?p0:null);
  L.evreler.forEach(e=>{ const al=e.alt.find(x=>x.id===LH.alts[e.no])||e.alt[0], d=el('div'); 
    if(e.alt.length>1){ const g=el('div','alts'); g.setAttribute('role','radiogroup'); g.setAttribute('aria-label','Evre '+e.no+' seçeneği'); e.alt.forEach(a=>{ const l=el('label'), i=el('input'); i.type='radio'; i.name='alt'+e.no; i.checked=a===al; i.onchange=()=>{ LH.alts[e.no]=a.id; const k=Math.max(LH.stage,e.no); lhBuild(); LH.cur={}; lhGo(k,true); }; l.append(i,a.ad); g.append(l); }); d.append(g); }
    const p=el('p'); p.append(e.alt.length>1?'':el('b','',al.ad+' ')); p.append(el('span','tur',{bag:'bağ yırtığı',avulsiyon:'kemik avulsiyonu',kirik:'kırık'}[al.tur]),' ',al.acik||''); d.append(p); const kr=el('p','kr'); al.src.forEach(i=>kr.append(refBag(i))); d.append(kr);
    ev(e.no,e.baslik,!LH.normal&&e.no===n?d:null); });
  etiketKur();
  if(od){ const q=o.querySelector('[data-o="'+od+'"]'); if(q) q.focus(); }
}

/* ---------- dizin ---------- */
const DZ={b:null,q:''};
function dizinCiz(){
  sayfaBasi([['İskelet','#/'],['Dizin']]); const bas=el('div','bas'); bas.append(el('h1','','Sınıflama dizini')); govde.append(bas);
  const f=el('input','suz'); f.type='search'; f.placeholder='Ad, eş ad, tip veya yapı ile süz'; f.value=DZ.q; f.setAttribute('aria-label',f.placeholder);
  const c=el('div','cips'), say=el('p','say'); say.setAttribute('role','status'); const L=el('div','dizin');
  const cip=(id,ad)=>{ const b=el('button','cip',ad); b.type='button'; b.setAttribute('aria-pressed',DZ.b===id); b.onclick=()=>{ DZ.b=id; [...c.children].forEach(x=>x.setAttribute('aria-pressed',x===b)); doldur(); }; c.append(b); };
  cip(null,'Tümü'); BOLGELER.forEach(b=>cip(b.id,b.ad));
  const doldur=()=>{ DZ.q=f.value; const t=sade(DZ.q).split(' ').filter(Boolean); const l=KAYIT.filter(o=>(!DZ.b||o.bolgeler.includes(DZ.b))&&t.every(w=>(' '+[o.a1,...o.a2,o.a3].join(' ')).includes(' '+w))).sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));
    say.textContent=l.length+' kayıt'; L.textContent=''; let h='',g=null; l.forEach(o=>{ const x=/^\p{L}/u.test(o.ad)?o.ad[0].toLocaleUpperCase('tr'):'#'; if(x!==h){ h=x; const s=el('section'); s.append(el('h2','',h)); g=el('div','kl'); s.append(g); L.append(s); } const a=satir(o); a.querySelector('.ks-a').append(el('small','yer',o.bolgeler.map(b=>BOLGE[b].ad).join(', '))); g.append(a); });
    if(!l.length) L.append(el('p','bos','Eşleşen kayıt yok. Bölge seçimini “Tümü” yapın ya da daha kısa bir sözcük deneyin.')); };
  f.oninput=doldur; const u=el('div','dzust'); u.append(f,say); govde.append(u,c,L); doldur();
}

/* ---------- arama ---------- */
const q=$('q'), sonuc=$('sonuc'); let secili=-1, ogeler=[];
const SON='kirik-son'; const sonOku=()=>{ try{ return JSON.parse(localStorage.getItem(SON))||[]; }catch(e){ return []; } };
function sonEkle(id){ try{ localStorage.setItem(SON,JSON.stringify([id,...sonOku().filter(x=>x!==id)].slice(0,8))); }catch(e){} }
function isaretle(s,t){ const f=document.createDocumentFragment(); if(!t.length){ f.append(s); return f; } const parca=s.split(/(\s+|[-–/()])/); parca.forEach(p=>{ const x=sade(p), w=t.find(w=>x&&x.startsWith(w)); if(w&&x.length>=w.length){ f.append(el('mark','',p.slice(0,w.length)),p.slice(w.length)); } else f.append(p); }); return f; }
function aramaCiz(){
  const v=q.value.trim(); let t=sade(v).split(' ').filter(Boolean); sonuc.textContent=''; ogeler=[]; secili=-1;
  const oge=(href,ad,alt,im)=>{ const a=bag(href,'so'); a.id='so'+ogeler.length; a.setAttribute('role','option'); a.tabIndex=-1; const s=el('span'); const b=el('b'); b.append(isaretle(ad,t)); s.append(b); if(alt) s.append(el('small','',alt)); a.append(s); if(im) a.append(...im); a.onmousedown=e=>e.preventDefault(); a.onclick=()=>{ q.value=''; q.blur(); }; ogeler.push(a); sonuc.append(a); };
  if(!t.length){ const l=sonOku().map(i=>KAYIT_ID[i]).filter(Boolean); if(!l.length){ aramaKapat(); return; } sonuc.append(el('h3','','Son baktıklarınız')); l.forEach(o=>oge('#/kayit/'+o.id,o.ad,o.bolgeler.map(b=>BOLGE[b].ad).join(', '))); }
  else { const d=araHepsi(v), r=d.r, tl=d.tl; t=d.t; if(tl.length){ sonuc.append(el('h3','','Tipler')); tl.forEach(e=>oge(A.lh[e.t.kod]&&/^Lauge/.test(e.o.ad)?lhAdres(e.t.kod,e.i):tipAdres(e.o,e.t.kod,e.i),e.o.ad+': '+tipAdi(e.t.kod)+(e.i&&e.x?', '+e.x:''),[e.o.bolgeler.map(b=>BOLGE[b].ad).join(', '),e.t.uc3b||A.lh[e.t.kod]&&/^Lauge/.test(e.o.ad)?'3B açılır':'tablodaki satırı açar'].filter(Boolean).join('. '))); }
    if(d.yeni) sonuc.prepend(el('p','bos','“'+v+'” bulunamadı, “'+d.s+'” için sonuçlar:'));
    if(r.yapi.length){ sonuc.append(el('h3','','Yapılar')); r.yapi.forEach(k=>oge(YAPI(k),RINFO[k].name,BOLGE[BOLGE_OF[k]].ad)); }
    if(r.kayit.length){ sonuc.append(el('h3','','Sınıflamalar')); r.kayit.forEach(o=>{ const es=o.esad.find(x=>t.some(w=>(' '+sade(x)).includes(' '+w)))&&!t.every(w=>(' '+o.a1).includes(' '+w)); oge('#/kayit/'+o.id,o.ad,[o.bolgeler.map(b=>BOLGE[b].ad).join(', '),es?'eş ad: '+o.esad.find(x=>t.some(w=>(' '+sade(x)).includes(' '+w))):o.kod.length?kodOzet(o.kod):''].filter(Boolean).join('. '),isaretler(o)); }); }
    if(r.notlar.length){ sonuc.append(el('h3','','Notlarınız')); r.notlar.forEach(e=>oge(YAPI(e.region),e.title,RINFO[e.region].name)); }
    if(!ogeler.length) sonuc.append(el('p','bos','“'+v+'” için sonuç yok. Yazar adı (Garden), yapı (skafoid) ya da eş ad deneyin.')); }
  sonuc.hidden=false; q.setAttribute('aria-expanded','true'); sonuc.scrollTop=0; if(t.length&&ogeler.length) sec(0);
}
function sec(i){ if(ogeler[secili]) ogeler[secili].removeAttribute('aria-selected'); secili=(i+ogeler.length)%ogeler.length; const a=ogeler[secili]; a.setAttribute('aria-selected','true'); a.scrollIntoView({block:'nearest'}); q.setAttribute('aria-activedescendant',a.id); }
function aramaKapat(){ sonuc.hidden=true; q.setAttribute('aria-expanded','false'); q.removeAttribute('aria-activedescendant'); }
q.oninput=q.onfocus=aramaCiz; q.onblur=()=>setTimeout(aramaKapat,120);
q.onkeydown=e=>{ if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); if(sonuc.hidden) aramaCiz(); else if(ogeler.length) sec(secili+(e.key==='ArrowDown'?1:-1)); } else if(e.key==='Enter'){ const a=ogeler[Math.max(0,secili)]; if(a){ e.preventDefault(); a.click(); } } else if(e.key==='Escape'){ e.stopPropagation(); q.value=''; q.blur(); } };
