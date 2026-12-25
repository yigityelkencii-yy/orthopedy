/* Kendini sınama: #/sinav başlangıç, #/sinav/soru süren sınav, #/sinav/sonuc sonuç.
   Soru havuzu TIPLER kayıtlarıdır; js/sinav-havuz.js yüklüyse SINAV_DIS ile süzülür. Ölçüt metni kaydın kendi tablo satırından birebir alınır. */
'use strict';
(()=>{
  /* aynı tabloda birden çok sistem: seçenekler yalnız aynı sistemden gelir. [tip adının başı, görünen ad] */
  const SISTEM={'Pediatrik lateral kondil: Jakob, Weiss ve Song':[['Jakob','Jakob'],['Weiss','Weiss'],['Song','Song']],
    'Pediatrik radius boynu kırıkları: Judet ve O’Brien':[['Judet','Judet'],['O’Brien','O’Brien']],
    'Anderson–Montesano oksipital kondil ve Traynelis atlanto-oksipital dissosiyasyon':[['AM','Anderson–Montesano'],['Traynelis','Traynelis']]};
  const DEPO='kirik-sinav', EN_COK=6, rast=n=>Math.floor(Math.random()*n), biri=l=>l[rast(l.length)];
  const depo=(()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem(DEPO))||{}; }catch(e){} return {b:Array.isArray(o.b)?o.b.filter(x=>BOLGE[x]):[],n:[10,20,0].includes(o.n)?o.n:10,s:o.s&&typeof o.s==='object'?o.s:{}}; })();
  const yaz=()=>{ try{ localStorage.setItem(DEPO,JSON.stringify(depo)); }catch(e){} };
  let S=null, sira=0, taraf0=null;

  /* ---------- havuz: [{o, K, sis, kod:[seçenekler], sor:[sorulacaklar], sat:{kod:{tr,h,tek}}}] ---------- */
  let HAVUZ=null;
  function havuz(){
    if(HAVUZ) return HAVUZ; HAVUZ=[]; const dis=typeof SINAV_DIS==='undefined'?{}:SINAV_DIS;
    Object.entries(TIPLER).forEach(([t,K])=>{ const d=dis[t], o=KAYIT.find(k=>k.cls&&k.cls.t===t); if(d===true||d&&d.hepsi||!o||!o.cls.html) return;
      const z=el('div'); z.innerHTML=o.cls.html; const yok=new Set(d&&d.tip||[]), l=tipSatirlari(K,z), sat={}, grup=new Map(), say=new Map(); l.forEach(x=>say.set(x.tr,(say.get(x.tr)||0)+1));
      const sistem=new Set(); l.forEach(x=>{ const tb=x.tr.closest('table'), s=(SISTEM[t]||[]).find(q=>x.kod.startsWith(q[0]+' ')), g=s?s[1]:tb; sistem.add(g); if(yok.has(x.kod)) return; sat[x.kod]={...x,tek:say.get(x.tr)>1}; if(!grup.has(g)) grup.set(g,[]); grup.get(g).push(x.kod); });
      const cok=sistem.size>1; grup.forEach((kod,g)=>{ if(kod.length<2) return; kod=Object.keys(K.tip).filter(k=>kod.includes(k)); HAVUZ.push({o,K,sis:!cok?null:typeof g==='string'?g:(g.tHead?g.tHead.rows[0].cells[0].textContent.trim():null),kod,sor:kod,sat}); }); });
    return HAVUZ;
  }
  const secilen=()=>havuz().filter(h=>!depo.b.length||h.o.bolgeler.some(b=>depo.b.includes(b))), tipSay=l=>l.reduce((n,h)=>n+h.sor.length,0);
  /* js/arayuz.js tipSerit ile aynı adlandırma */
  const birim=K=>{ const k=Object.keys(K.tip)[0]; return K.on||(k.match(/^(Tip|Zon|Evre) /)||[/^([IVX]+[A-Ca-c]?|[A-F]?\d?(\.\d)?)( |$)/.test(k)&&!/parça/.test(k)?'Tip':'3B'])[0].trim(); };
  const adla=(K,c)=>{ const on=birim(K); return / |^\d\w*[A-Z]/.test(c)||on==='3B'?c:on+' '+c; };
  const T_=s=>{ const t=s.h.K.tip[s.kod]; return t.alt?t.alt[s.alt]:t; };

  /* ---------- hesabı böl: kur() her dilimde baştan yürür, bitmiş kesimler kayıttan döner, süre dolunca yarıda bırakılır.
     Böylece kullanıcı yanıtı okurken sonraki soru arayüzü dondurmadan hazırlanır ---------- */
  const DUR={}, OZ=['ham','par','n','iz','turler','camlar','parcalar','hareket'], AGIR=['hazir','burma','blok','parcala','kes','fiz','kallus','bicim'];
  const al=K=>({ham:K.ham,n:K.n,iz:K.iz,parcalar:K.parcalar,par:K.par.map(p=>({...p,sinir:p.sinir.slice()})),turler:K.turler&&{...K.turler},camlar:K.camlar&&new Set(K.camlar),hareket:{...K.hareket}});
  function isle(T,taraf){
    const km={}, oteki=taraf==='L'?'R':'L'; let tur=0, son=0, yeni=0, kayit=[];
    const kemik=(ad,karsi)=>{ const k=ad+(karsi?'*':''); let x=km[k];
      if(!x){ const K=new TKemik(ad,karsi?oteki:taraf); x=km[k]={K,ad,karsi,log:[],i:0,tur}; x.ilk=al(K);
        AGIR.forEach(f=>K[f]=(...a)=>{ const i=x.i++, y=x.log[i]; if(y){ Object.assign(K,al(y.d)); x.i=y.i; return K; } if(yeni&&performance.now()>son) throw DUR; TKemik.prototype[f].apply(K,a); x.log[i]={d:al(K),i:x.i}; yeni++; return K; }); }
      if(x.tur!==tur){ x.tur=tur; x.i=0; Object.assign(x.K,al(x.ilk)); } return x.K; };
    const o={kemik}; ['etiket','tasi','bag','ekle'].forEach(f=>o[f]=(...a)=>{ kayit.push([f,a]); });
    const is={bitti:false,adim(ms){ if(is.bitti) return true; tur++; yeni=0; kayit=[]; son=performance.now()+ms; try{ T.kur(o); }catch(e){ if(e===DUR) return false; throw e; } Object.values(km).forEach(x=>x.log=null); return is.bitti=true; },
      /* asil: özgün tanım */
      T:{...T,asil:T,kur:q=>{ Object.values(km).forEach(x=>{ const K=q.kemik(x.ad,x.karsi), y=al(x.K); OZ.forEach(a=>{ if(y[a]!==undefined) K[a]=y[a]; }); }); kayit.forEach(([f,a])=>q[f](...a)); }}};
    return is;
  }
  const bosta=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:1500}):setTimeout(f,120);
  function arkada(){ const s=S&&S.sonraki; if(!s||s.is.bitti||D.sayfa!=='sinav') return;
    bosta(()=>{ if(!S||S.sonraki!==s||D.sayfa!=='sinav') return; if(!bas&&!camTween&&!(fx&&fx.p<1)) try{ s.is.adim(12); }catch(e){ console.error(s.h.o.ad+' '+s.kod+' hazırlanamadı',e); S.sonraki=soruSec(); } arkada(); }); }

  /* ---------- soru seçimi ---------- */
  function sinavKur(l,n,tekrar){ S={havuz:l,n,tekrar,sorulan:new Set(),say:new Map(),no:0,yanit:0,dogru:0,yanlis:[],son:null,soru:null,sonraki:null,bitti:false}; sonrakiSoru(); }
  function soruSec(){
    const id=(h,k)=>h.o.id+'|'+k, kalan=h=>h.sor.filter(k=>!S.sorulan.has(id(h,k))), n=h=>S.say.get(h.o)||0; let top=S.havuz.reduce((t,h)=>t+kalan(h).length,0); if(!top){ S.sorulan.clear(); top=tipSay(S.havuz); }
    /* aynı kayıt art arda gelmez; kalan tiplerin çoğu tek kayıttaysa o kayıt öne alınır, yoksa en az sorulan kayıt */
    let l=S.havuz.filter(h=>h.o!==S.son); if(!l.length) l=S.havuz; const dolu=l.filter(h=>kalan(h).length), bol=dolu.find(h=>kalan(h).length>top/2), az=Math.min(...dolu.map(n)), h=bol||biri(dolu.length?dolu.filter(x=>n(x)===az):l), kod=biri(kalan(h).length?kalan(h):h.sor);
    S.sorulan.add(id(h,kod)); S.say.set(h.o,n(h)+1); S.son=h.o;
    const t=h.K.tip[kod], sec=new Set([kod]), ote=h.kod.filter(k=>k!==kod); while(sec.size<Math.min(EN_COK,h.kod.length)) sec.add(ote.splice(rast(ote.length),1)[0]);
    const s={h,kod,alt:t.alt?rast(t.alt.length):0,taraf:Math.random()<.5?'R':'L',secenek:h.kod.filter(k=>sec.has(k)),secim:null,hazir:false}; s.is=isle(T_(s),s.taraf); return s;
  }
  const sonSoru=()=>S.n&&S.no>=S.n;
  function sonrakiSoru(){ S.soru=S.sonraki||soruSec(); S.sonraki=null; S.no++; }
  function yanitla(k){
    const s=S.soru; if(!s||!s.hazir||s.secim!=null) return; s.secim=k; const d=k===s.kod; S.yanit++; if(d) S.dogru++; else S.yanlis.push({h:s.h,kod:s.kod,alt:s.alt,secim:k});
    if(!S.tekrar){ s.h.o.bolgeler.forEach(b=>{ depo.s[b]=[...(Array.isArray(depo.s[b])?depo.s[b]:[]),d?1:0].slice(-50); }); yaz(); }
    if(!sonSoru()) S.sonraki=soruSec(); ciz_(); const h=$('snSonuc'); h.focus({preventScroll:true}); if(dar()||innerHeight<560) h.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'}); arkada();
  }
  function ileri(){ if(!S||S.soru.secim==null) return; if(sonSoru()) return bitir(); sonrakiSoru(); if(dar()&&sayfa.dataset.boy!=='yarim'){ sayfa.dataset.boy='yarim'; resize(); } soruAc(); }
  function soruAc(){ ciz_(); govde.scrollTop=0; const h=govde.querySelector('h1'); if(h) h.focus({preventScroll:true}); sahneKur(); }
  const gec=h=>{ history.replaceState(null,'',h); uygula(); };
  window.sinavSuruyor=()=>!!S&&!S.bitti;
  function bitir(){ sira++; if(!S.yanit) S=null; else { S.bitti=true; S.soru=S.sonraki=null; } gec(S?'#/sinav/sonuc':'#/sinav'); basaOdak(); }
  const basaOdak=()=>{ const h=govde.querySelector('h1'); if(h) h.focus({preventScroll:true}); };

  /* ---------- sahne ---------- */
  function perde(on){ let p=$('snPerde'); if(!p&&on){ p=el('div'); p.id='snPerde'; p.setAttribute('aria-hidden','true'); p.append(el('i'),el('span','','Hazırlanıyor')); sahneEl.append(p); } if(p) p.hidden=!on; sahneEl.classList.toggle('sn-bekle',on); }
  function durum(s){ s.hazir=true; govde.querySelectorAll('.sn-s button').forEach(b=>b.disabled=s.secim!=null); const d=$('snDur'); if(d) d.textContent=''; }
  function sahneKur(){
    const s=S.soru, j=++sira; if(!hazirMi) return; perde(true);
    const adim=()=>{ if(j!==sira||!S||S.soru!==s) return;
      try{ if(!s.is.adim(30)) return setTimeout(adim,0); goster(s); }
      catch(e){ console.error(s.h.o.ad+' '+s.kod+' açılamadı',e); healNow(); if(s.secim==null){ S.soru=soruSec(); return soruAc(); } perde(false); } };
    setTimeout(adim,reduce?20:140);
  }
  function goster(s){
    if(taraf0==null) taraf0=D.taraf; LAY.kesit='yok'; D.taraf=SELX.side=s.taraf; SELX.k=null; SELX.mode='yok'; sahneBolge=SAHNE_OF[s.h.o.yapilar[0]]; if(window.katmanEsle) katmanEsle();
    tkGoster(s.is.T,s.taraf); tkOdak(s.is.T,s.taraf); camTween.ms=0; camHist.length=0; note(''); perde(false); durum(s); if(s.secim!=null){ etiketKur(); parcaYaz(); arkada(); }
  }
  /* telefonda sahne etiketleri gösterilmez; parça adları panelde de yazar */
  function parcaYaz(){ const p=$('snParca'); if(p&&TK.acik) p.textContent=TK.etiket.length?'Modelde: '+TK.etiket.map(e=>e.ad).join('. ')+'.':''; }

  /* ---------- sayfalar ---------- */
  const ekran=()=>{ const e=D.ek[0]; return S&&!S.bitti&&e==='soru'?'soru':S&&S.bitti&&(e==='soru'||e==='sonuc')?'sonuc':'bas'; };
  const sematik=()=>el('p','acik','3B gösterimler şematiktir; ölçüm ve tanı için kullanılmaz.');
  const baslik=x=>{ const h=el('h1','',x); h.tabIndex=-1; return h; };
  const ayak=(...l)=>{ const d=el('div','sn-ayak'); d.append(...l.filter(Boolean)); return d; };
  function basCiz(){
    if(D.ek.length) history.replaceState(null,'','#/sinav'); sayfaBasi([['İskelet','#/'],['Sınav']]); const m=el('div','sn'); m.append(baslik('Sınav')); govde.append(m);
    if(!webgl||$('yukle')&&$('yukle').classList.contains('hata')){ m.append(el('p','','Sınav 3B modelle çalışır; bu tarayıcıda 3B model açılamadı. WebGL’i destekleyen güncel bir tarayıcıyla yeniden deneyin. Sınıflamaları dizinden okuyabilirsiniz.')); const p=el('p','satir'); p.append(bag('#/dizin','dg','Dizini aç')); m.append(p); return; }
    sayfa.dataset.boy='tam'; m.append(el('p','','Modelde bir sınıflamanın tipi gösterilir, hangisi olduğunu siz seçersiniz. Yanıttan sonra tablodaki ölçütü okursunuz.'));
    if(S&&!S.bitti){ const p=el('div','sn-suren'); p.append(el('span','','Süren sınavınız var: soru '+S.no+(S.n?' / '+S.n:'')+'.'),dg('Sürdür',()=>git('#/sinav/soru'),'k')); m.append(p); }
    const g=el('div','sn-b'), hep=havuz(), ozet=el('p','sn-oz'); g.setAttribute('role','group'); g.setAttribute('aria-label','Bölge'); ozet.setAttribute('role','status');
    const say=l=>l.length+' sınıflama, '+tipSay(l)+' tip', esle=()=>{ [...g.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.b?depo.b.includes(b.dataset.b):!depo.b.length)); const l=secilen(), t=tipSay(l); ozet.textContent=(hazirMi?'':'3B model yüklenince başlayabilirsiniz. ')+say(l)+(depo.n>t?'. Sınav '+t+' soru sürer':'')+'.'; };
    const dugme=(id,ad,l)=>{ if(!l.length) return; const b=el('button'), x=el('span'); b.type='button'; b.dataset.b=id; x.append(el('b','',ad),el('small','',say(l))); const p=depo.s[id]; if(Array.isArray(p)&&p.length) x.append(el('small','sn-oran','Son '+p.length+' sorudaki doğru oranı %'+Math.round(p.reduce((a,c)=>a+c,0)/p.length*100))); b.append(el('i'),x); b.onclick=()=>{ if(!id) depo.b=[]; else depo.b=depo.b.includes(id)?depo.b.filter(q=>q!==id):[...depo.b,id]; yaz(); esle(); }; g.append(b); };
    dugme('','Tümü',hep); BOLGELER.forEach(b=>dugme(b.id,b.ad,hep.filter(h=>h.o.bolgeler.includes(b.id)))); depo.b=depo.b.filter(b=>g.querySelector('[data-b="'+b+'"]')); 
    const n=el('div','sec'); n.setAttribute('role','group'); n.setAttribute('aria-label','Soru sayısı'); [[10,'10'],[20,'20'],[0,'Sınırsız']].forEach(([k,x])=>{ const b=el('button','',x); b.type='button'; b.setAttribute('aria-pressed',depo.n===k); b.onclick=()=>{ depo.n=k; yaz(); [...n.children].forEach(q=>q.setAttribute('aria-pressed',q===b)); esle(); }; n.append(b); }); m.append(bolum('Soru sayısı'),n,bolum('Bölge'),g,sematik());
    const b=dg('Başla',()=>{ const l=secilen(); sinavKur(l,depo.n&&Math.min(depo.n,tipSay(l)),false); git('#/sinav/soru'); basaOdak(); },'ana'); b.disabled=!hazirMi; esle(); m.append(ayak(b,ozet));
  }
  /* tablo satırı birebir: sütun başlığı ve hücre. Satırda başka tip de varsa yalnız bu tipin hücresi */
  function satirCiz(h,kod){
    const {tr,h:hc,tek}=h.sat[kod], tb=tr.closest('table'), b=tb.tHead?[...tb.tHead.rows[0].cells]:[], d=el('dl','ozel');
    [...tr.cells].forEach((c,i)=>{ const x=c.textContent.trim().replace(/\s+/g,' ').replace(/^Tip /,''); if(tek?c!==hc:c===hc&&(' '+kod).endsWith(' '+x)) return; const y=el('dd'); y.innerHTML=c.innerHTML.replace(REF,'<span class="ref">$&</span>'); d.append(el('dt','',b[i]?b[i].textContent.trim():''),y); }); return d;
  }
  const IM={d:'<path d="m4 10.5 4 4 8-9"/>',y:'<path d="m5 5 10 10M15 5 5 15"/>'}, im=d=>{ const s=el('span','sn-im'); s.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true">'+IM[d?'d':'y']+'</svg>'; return s; };
  function soruCiz(){
    const s=S.soru, h=s.h, bitti=s.secim!=null, dogru=s.secim===s.kod, m=el('div','sn'); sayfaBasi([['İskelet','#/'],['Sınav','#/sinav'],['Soru '+S.no+(S.n?' / '+S.n:'')]]);
    m.append(baslik(h.o.ad)); const q=el('p','sn-q'), on=birim(h.K), u=uyari(h.o); q.append(el('span','',(h.sis?h.sis+': bu':'Bu')+' hangi '+(on==='3B'?'tip':on.toLocaleLowerCase('tr'))+'?')); if(u) q.append(el('span','im sari',u)); const du=el('span','sn-dur',bitti||s.hazir?'':'Hazırlanıyor'); du.id='snDur'; du.setAttribute('role','status'); q.append(du); m.append(q);
    const ad=s.secenek.map(k=>adla(h.K,k)), uz=Math.max(...ad.map(x=>x.length)), g=el('div','sn-s '+(uz<=10?'kisa':uz<=26?'orta':'uzun')); g.setAttribute('role','group'); g.setAttribute('aria-label','Seçenekler');
    s.secenek.forEach((k,i)=>{ const b=el('button',!bitti?'':k===s.kod?'dogru':k===s.secim?'yanlis':'oteki'), x=el('span','',ad[i]); b.type='button'; b.disabled=bitti||!s.hazir; b.onclick=()=>yanitla(k); if(bitti&&(k===s.kod||k===s.secim)){ b.append(im(k===s.kod)); x.append(el('small','',k===s.kod?(dogru?'Seçtiğiniz, doğru':'Doğru yanıt'):'Seçtiğiniz')); } else b.append(el('kbd','',i+1)); b.append(x); g.append(b); }); m.append(g);
    if(!bitti){ m.append(ayak(sematik(),dg('Sınavı bitir',bitir,'sn-bit'))); govde.append(m); return; }
    const r=el('section','sn-r'), b2=el('h2',dogru?'dogru':'yanlis'); b2.id='snSonuc'; b2.tabIndex=-1; b2.append(im(dogru),(dogru?'Doğru: ':'Yanlış. Doğru yanıt: ')+adla(h.K,s.kod)); r.append(b2,satirCiz(h,s.kod));
    if(!dogru) r.append(el('h3','','Seçtiğiniz: '+adla(h.K,s.secim)),satirCiz(h,s.secim));
    const t=h.K.tip[s.kod]; if(t.alt) r.append(el('p','acik','Açılan gösterim: '+t.alt[s.alt].ad+'.')); const pr=el('p','acik'); pr.id='snParca'; r.append(pr,sematik()); m.append(r);
    const son=dg('Bitir',bitir,'sn-bit'); son.setAttribute('aria-label','Sınavı bitir'); m.append(ayak(dg(sonSoru()?'Sonucu gör':'Sonraki soru',ileri,'ana'),bag(tipAdres(h.o,s.kod,s.alt),'dg','Sayfasını aç'),sonSoru()?null:son)); govde.append(m); parcaYaz();
  }
  function sonucCiz(){
    if(D.ek[0]!=='sonuc') history.replaceState(null,'','#/sinav/sonuc'); sayfa.dataset.boy='tam'; sayfaBasi([['İskelet','#/'],['Sınav','#/sinav'],['Sonuç']]);
    const m=el('div','sn'), y=S.yanlis; m.append(baslik(S.yanit+' soruda '+S.dogru+' doğru')); if(!y.length) m.append(el('p','','Bütün yanıtlar doğru.'));
    else { m.append(bolum('Yanlış yapılanlar',y.length)); const L=el('div','kl'); y.forEach(x=>{ const a=bag(tipAdres(x.h.o,x.kod,x.alt),'ks'), s=el('span','ks-a'); s.append(el('b','',x.h.o.ad+': '+adla(x.h.K,x.kod)),el('small','','Seçtiğiniz: '+adla(x.h.K,x.secim))); a.append(s); L.append(a); }); m.append(L); }
    m.append(sematik()); const yeni=dg('Yeni sınav',()=>{ git('#/sinav'); basaOdak(); },y.length?'':'ana');
    m.append(ayak(y.length?dg('Yanlışları yeniden sor',()=>{ const g=new Map(); y.forEach(x=>{ if(!g.has(x.h)) g.set(x.h,new Set()); g.get(x.h).add(x.kod); }); const l=[...g].map(([h,k])=>({...h,sor:[...k]})); sinavKur(l,tipSay(l),true); gec('#/sinav/soru'); basaOdak(); },'ana'):null,yeni)); govde.append(m);
  }

  EK.sayfa.sinav={baslik:'Sınav',duzen:'acik',kilit:true,etiketli:()=>ekran()==='soru'&&S.soru.secim!=null,
    ciz(){ ({bas:basCiz,soru:soruCiz,sonuc:sonucCiz})[ekran()](); },
    ac(){ if(!hazirMi) return; if(ekran()==='soru') sahneKur(); else { const b=govde.querySelector('.sn-ayak .dg:disabled'); if(b){ ciz_(); } setView('on'); } },
    kapat(){ sira++; perde(false); if(S&&S.soru) S.soru.hazir=S.soru.secim!=null; if(taraf0!=null){ D.taraf=taraf0; taraf0=null; } }};
  addEventListener('keydown',e=>{ if(D.sayfa!=='sinav'||ekran()!=='soru'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.defaultPrevented||document.querySelector('dialog[open]')||e.target.closest&&e.target.closest('input,textarea,select')) return; const s=S.soru;
    if(/^[1-6]$/.test(e.key)&&s.secenek[e.key-1]){ if(s.hazir&&s.secim==null){ e.preventDefault(); yanitla(s.secenek[e.key-1]); } } else if(e.key==='Enter'&&s.secim!=null&&!(e.target.closest&&e.target.closest('a,button'))){ e.preventDefault(); ileri(); } });
  /* menüden canlandırma kapatılınca soru modelde kalır */
  $('kirikAc').addEventListener('change',()=>{ if(D.sayfa==='sinav'&&ekran()==='soru'&&S.soru.hazir) sahneKur(); });
})();
