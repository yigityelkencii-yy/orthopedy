/* Kaynaklar sayfası (#/kaynaklar): kayıt sayfalarından kaldırılan bütün künyeler, kitap sayfaları ve 3B dayanakları kayda göre tek yerde.
   Yeni bilgi yoktur: künyeler veri/ içinden sayfa ilk açılınca okunur. Grafilerin künyesi görüntünün altında (js/grafi.js), modellerin lisansı menüdedir (index.html); lisans gereği orada kalırlar. */
'use strict';
(()=>{
const KUNYE=/^\[?([KE]\d+)\]?\s+(\S[\s\S]{20,})$/; // “K31 Jensen JS. …” ve “[K94] Rorabeck CH. …” biçimindeki kaynakça satırı
const NO=/\[((?:[KE]\d+)(?:\s*[–\-,;]\s*[KE]?\d+)*)(?:;[^\]]*)?\]|(?:kaynağı:?|Tablo:) (K\d+)/g, KITAPLAR=()=>Object.entries(A.kaynaklar).filter(([k])=>k.startsWith('KT-'));
const tek=l=>[...new Set(l)];
/* "K15–K17, K19" → K15, K16, K17, K19 */
function numaralar(x){ const g=new Set(); for(const m of x.matchAll(NO)){ let P='',son=0; (m[1]||m[2]).split(/(\s*[–\-,;]\s*)/).forEach((q,i,a)=>{ const y=q.match(/^([KE]?)(\d+)$/); if(!y) return; P=y[1]||P; if(/[–-]/.test(a[i-1]||'')) for(let j=son+1;j<+y[2];j++) g.add(P+j); son=+y[2]; g.add(P+son); }); } return [...g].sort((a,b)=>a[0].localeCompare(b[0])||+a.slice(1)-+b.slice(1)); }
/* kitapçığın kaynakça satırları: numara → {t, u}; hangi bölümde olursa olsun okunur */
function kunyeler(){ const K={}, d=document.createElement('div'); CLS.e.filter(e=>e.html&&/<(p|li)[^>]*>\s*\[?[KE]\d+\]?\s/.test(e.html)).forEach(e=>{ d.innerHTML=e.html; d.querySelectorAll('p,li').forEach(p=>{ const m=p.textContent.trim().match(KUNYE); if(!m||K[m[1]]) return; const u=m[2].match(/https?:\/\/[^\s;]+/);
  K[m[1]]={t:m[2].replace(/https?:\/\/[^\s;]+/g,'').replace(/\s+/g,' ').replace(/(\s*;)+\s*(?=—|$)/,' ').replace(/\.\s+—/,'. —').trim(),u:u&&u[0]}; }); }); return K; }
/* metin içindeki "(Tachdjian 2022, s. 1245)" ve yalnız "(s. 435)" biçimindeki atıflar */
const atiflar=x=>tek([...x.matchAll(KY_AYRAC)].map(m=>m[0].trim().slice(1,-1)).filter(t=>/\bs\. ?\d/.test(t)).map(t=>t.replace(/^20\d\d, (?=s\.)/,'').replace(/^s\./,'Tachdjian s.')).map(t=>t.replace(/’s Pediatric Orthopaedics, 6\. baskı, 2022,| 2022,/,'')));
const kunye=S=>({t:[S.author?S.author+(S.year?' ('+S.year+')':''):'',S.title,S.journal,S.doi&&'DOI '+S.doi,S.pmid&&'PMID '+S.pmid,S.pmc,S.isbn&&'ISBN '+S.isbn].filter(Boolean).join('. ').replace(/\.\. /g,'. ')+'.',u:S.url,a:S.destek&&'Desteklediği: '+S.destek});
const kimlik=l=>l.map(k=>A.kaynaklar[k]).filter(Boolean).map(kunye);

let GRUP=null;
function topla(){
  if(GRUP) return GRUP; const K=kunyeler(), ad=(a,b)=>a.ad.localeCompare(b.ad,'tr'), sat=(ad,h,l)=>({ad,h,l,ara:' '+sade(ad+' '+l.map(x=>x.t+' '+(x.a||'')).join(' '))});
  const kayit=KAYIT.map(o=>{ let l; if(o.rec){ const r=REC.find(x=>x.id===o.rec.id); l=[...kimlik(tek([...r.sources,...r.types.flatMap(t=>t.source_ids||[])])),...[r.original_version.match(KY_SON)].filter(Boolean).map(m=>m[0].replace(/^[;.]?\s*(tablo: )?/i,'')),...atiflar(JSON.stringify(r))].map(x=>x.t?x:{t:x}); }
    else { const h=o.cls.html||'', T=TIPLER[o.cls.t]; l=[...numaralar(h).map(n=>K[n]||{t:n+': künyesi kitapçıkta verilmemiş.'}),...atiflar(h).map(t=>({t})),...(T?T.kay.map(([t,u])=>({t,u,a:'3B gösterim için'})):[])]; }
    return sat(o.ad,'#/kayit/'+o.id,l); }).filter(x=>x.l.length).sort(ad);
  const yapi=A.yapilar.map(y=>{ const an=y.anatomi||{}, H=typeof HRK!=='undefined'&&HRK.kas[y.id], hr=H&&H.ey?tek(H.ey.map(e=>HRK.HAR[e[0]].ad+': '+e[3])):[];
    return sat(y.name_tr,YAPI(y.id),[...(an.sayfa?[{t:an.sayfa}]:[]),...kimlik((an.kaynak||[]).filter(k=>!an.sayfa||!k.startsWith('KT-'))),...(hr.length?[{t:hr.join(' · '),a:'Kasılınca bölümü'}]:[])]); }).filter(x=>x.l.length).sort(ad);
  const yaklasim=Object.entries(A.yaklasim||{}).map(([b,l])=>sat(BOLGE[b].ad,BLG(b),l.map(y=>({t:y[0]+': '+y[3]}))));
  const olcu=[sat('Çocuk iskeleti ve yaşlar','#/cocuk',[{t:A.cocuk.yas_kaynak.split('geçerlidir. ').pop()},{t:'Çocuk iskeletinin oranları: Tachdjian Şekil 1.3 ve 1.5, Tablo 20.1 ve 20.2.'}]),...(typeof HRK!=='undefined'?[sat('Eklem hareket sınırları',null,tek(Object.values(HRK.HAR).map(h=>h.kay)).filter(x=>/ s\. /.test(x)).map(t=>({t})))]:[]),
    sat('Lauge–Hansen mekanizma modeli','#/lauge-hansen/SER',kimlik(tek(Object.values(A.lh).flatMap(v=>v.evreler.flatMap(e=>e.alt.flatMap(a=>a.src))))))];
  return GRUP=[['Kitaplar',KITAPLAR().map(([,S])=>sat(S.title,null,[{...kunye({...S,title:null}),a:S.destek}]))],['Sınıflamalar ve skorlar',kayit],['Kas, bağ, sinir ve damarlar',yapi],['Cerrahi yaklaşımlar',yaklasim],['Çocuk, hareket ve mekanizma',olcu]];
}
function satirCiz(x){ const li=el('li'), u=el('ul'); li.append(x.h?bag(x.h,'',x.ad):el('b','',x.ad),u); x.l.forEach(k=>{ const q=el('li','',k.t); if(/^https?:/.test(k.u||'')){ const a=bag(k.u,'','Kaynağı aç'); a.target='_blank'; a.rel='noopener'; q.append(' ',a); } if(k.a) q.append(el('small','',k.a)); u.append(q); }); return li; }
let SUZ='';
EK.sayfa.kaynaklar={baslik:'Kaynaklar',duzen:'acik',ciz(){
  sayfaBasi([['İskelet','#/'],['Kaynaklar']]); const bas=el('div','bas'); bas.append(el('h1','','Kaynaklar')); govde.append(bas,el('p','acik','Sayfalardaki bilgilerin künyeleri, ait oldukları kayda göre. Grafilerin künyesi ve lisansı görüntünün altında, iskelet ve kas modellerinin lisansı menüdedir.'));
  const f=el('input','suz'), say=el('p','say'), L=el('div','kyn'); f.type='search'; f.placeholder='Sınıflama, yapı, yazar ya da kitap ile süz'; f.setAttribute('aria-label',f.placeholder); f.value=SUZ; say.setAttribute('role','status');
  const doldur=()=>{ SUZ=f.value; const t=sade(SUZ).split(' ').filter(Boolean); let n=0; L.textContent=''; topla().forEach(([ad,l])=>{ const m=t.length?l.filter(x=>t.every(w=>x.ara.includes(' '+w))):l; n+=m.length; if(!m.length) return; const d=el('details','yum'), s=el('summary','bl'), u=el('ul','kaynak'); s.append(ad,el('i','',m.length)); d.append(s,u);
      const yaz=()=>{ if(!u.childNodes.length) u.append(...m.map(satirCiz)); }; d.ontoggle=()=>{ if(d.open) yaz(); }; if(t.length&&m.length<40||!t.length&&ad==='Kitaplar'){ yaz(); d.open=true; } L.append(d); });
    say.textContent=t.length?n?n+' sonuç':'Eşleşen kaynak yok. Daha kısa bir sözcük deneyin.':''; };
  f.oninput=doldur; govde.append(f,say,L); doldur(); }};
})();
